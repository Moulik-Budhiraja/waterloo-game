import type {Context} from '../feature-modules/index.ts'
import type {PlacementService,Placement,PlacementHandle} from './index.ts'
import {insideWorld} from '../../geo.ts'
import {bounds,intersects,side} from './spatial.ts'
import {key,freeze,manifest,cellRows,type CellRow} from './decode.ts'

type Entry<T>={ctrl:AbortController,promise:Promise<T>,refs:number,pending:boolean,drop?:()=>void}
type Headers=Awaited<ReturnType<typeof manifest>>
type Rows=CellRow[]
type Pool=Map<string,{record:CellRow,refs:number}>
type Layer={name:string,generation:number,close:Set<()=>void>,files:Map<string,Entry<Rows>>,headers:Map<string,Entry<Headers>>,pool:Pool}
const aborted=()=>new DOMException('Placement read cancelled','AbortError')

// A road spanning twelve cells still has one immutable placement. Different
// versions stay separate so a query spanning both will detect the conflict.
function share(rows:Rows,pool:Pool){
  for(let i=0;i<rows.length;i++){
    const record=rows[i],id=record.value.id,prior=pool.get(id)
    if(!prior)pool.set(id,{record,refs:1})
    else if(record.identical(prior.record)){
      rows[i]=prior.record
      prior.refs++
    }
  }
  return ()=>{
    for(const record of rows){
      const id=record.value.id,prior=pool.get(id)
      if(prior?.record===record&&--prior.refs===0)pool.delete(id)
    }
  }
}

function acquire<T>(cache:Map<string,Entry<T>>,layer:string,file:string,decode:(bytes:ArrayBuffer)=>Promise<T>,
    {keep,retain}:{keep?:boolean,retain?:(value:T)=>()=>void}){
  let entry=cache.get(file)
  if(!entry){
    const ctrl=new AbortController()
    const [owner,family]=layer.split('/')
    const url='/assets/things/'+owner+'/placements/'+family+'/'+file
    const load=async()=>{
      // Ask again for a manifest. A cell's name is the digest that cellRows checks, so
      // a copy the browser kept is never stale.
      const response=await fetch(url,{signal:ctrl.signal,cache:keep?'no-cache':'default'})
      if(!response.ok)throw Error('HTTP '+response.status)
      const value=await decode(await response.arrayBuffer())
      if(retain&&cache.get(file)===created)created.drop=retain(value)
      return value
    }
    const created:Entry<T>={ctrl,pending:true,refs:0,promise:load().catch(error=>{
      if(cache.get(file)===created)cache.delete(file)
      throw Error(layer+' '+file+': '+error)
    }).finally(()=>{created.pending=false})}
    cache.set(file,created)
    entry=created
  }
  const current=entry
  current.refs++
  return {promise:current.promise,release(){
    if(--current.refs===0&&(!keep||current.pending)){
      if(cache.get(file)===current)cache.delete(file)
      current.drop?.()
      if(current.pending)current.ctrl.abort()
    }
  }}
}

function reader(layer:Layer,signal:AbortSignal){
  let reject!:(reason:Error)=>void
  const cancelled=new Promise<never>((_,fail)=>{reject=fail})
  const leases:(()=>void)[]=[]
  let closed=false
  function clear(){for(const release of leases.splice(0))release()}
  function close(){
    if(closed)return
    closed=true
    signal.removeEventListener('abort',close)
    layer.close.delete(close)
    clear()
    reject(aborted())
  }
  if(signal.aborted)throw aborted()
  signal.addEventListener('abort',close,{once:true})
  layer.close.add(close)
  function check(){if(closed)throw aborted()}
  function take<T>(lease:{promise:Promise<T>,release:()=>void}){
    leases.push(lease.release)
    return Promise.race([lease.promise,cancelled])
  }
  return {take,clear,check,close,onRelease:(fn:()=>void)=>leases.push(fn)}
}

export function createService(ctx:Pick<Context,'signal'|'plan'|'ground'>){
  const layers=new Map<string,Layer>()
  let generation=0,disposed=false
  function remove(l:Layer){
    if(layers.get(l.name)!==l)return
    layers.delete(l.name)
    for(const close of l.close)close()
    l.headers.clear()
    l.files.clear()
  }
  function dispose(){
    disposed=true
    ctx.signal.removeEventListener('abort',dispose)
    for(const l of layers.values())remove(l)
  }
  ctx.signal.addEventListener('abort',dispose,{once:true})
  function find(name:string){
    const l=layers.get(name)
    if(!l)throw Error('Unregistered placement layer '+name)
    return l
  }
  const file='manifest.json'
  const header=(l:Layer)=>acquire(l.headers,l.name,file,b=>manifest(b,l.name),{keep:true})
  const service:PlacementService={
    register(owner,family){
      const name=owner+'/'+family
      if(disposed||ctx.signal.aborted||!key(owner)||!key(family)||layers.has(name))throw Error('Invalid or duplicate placement layer '+name)
      const layer:Layer={name,generation:++generation,close:new Set(),files:new Map(),headers:new Map(),pool:new Map()}
      layers.set(name,layer)
      return ()=>remove(layer)
    },
    layers:()=>[...layers.keys()].sort(),
    async coverage(name,signal){
      const l=find(name),r=reader(l,signal)
      try{
        const {coverage,counts}=await r.take(header(l))
        r.check()
        return {coverage,counts}
      }finally{r.close()}
    },
    async query(name,rect,signal){
      const l=find(name),box=bounds(rect),r=reader(l,signal)
      const [a,b,c,d]=box
      try{
        for(let attempt=0;;attempt++){
          const h=header(l)
          const {revision,cells}=await r.take(h)
          r.check()
          try{
            const selected=a===c||b===d?[]:cells.filter(({x,z})=>x*side<c&&z*side<d&&(x+1)*side>a&&(z+1)*side>b)
            const batches=await Promise.all(selected.map(cell=>r.take(acquire(l.files,name,cell.file,
              bytes=>cellRows(bytes,name,cell,id=>l.pool.get(id)?.record),{retain:rows=>share(rows,l.pool)}))))
            r.check()
            const seen=new Map<string,CellRow>(),results=new Map<string,Placement>()
            for(const batch of batches)for(const record of batch){
              const {raw,value}=record,prior=seen.get(value.id)
              if(prior&&prior!==record&&prior.signature!==record.signature)throw Error(name+' inconsistent '+value.id)
              seen.set(value.id,record)
              if(intersects(raw,box))results.set(value.id,value)
            }
            let rows=freeze([...results.keys()].sort().map(id=>results.get(id)!))
            r.onRelease(()=>{results.clear();rows=[]})
            const handle:PlacementHandle={
              get rows(){r.check();return rows},
              get revision(){r.check();return revision},
              get(id){r.check();return results.get(id)??results.get(name+'/'+id)},
              release:r.close
            }
            return Object.freeze(handle)
          }catch(error){
            r.check()
            if(attempt)throw error
            r.clear()
            if(l.headers.get(file)?.promise===h.promise)l.headers.delete(file)
          }
        }
      }catch(error){r.close();throw error}
    },
    supportY({anchor:[x,z],support:s},ready){
      if(s.kind==='absolute')return s.y
      if(s.kind==='parent'||!ready||!insideWorld(x,z)||!ctx.plan.terrain||
        Math.max(Math.abs(x),Math.abs(z))>=ctx.plan.terrain.half*2)return
      const terrain=ctx.plan.terrain
      if('pages' in terrain&&terrain.pages instanceof Map&&!terrain.pages.has(Math.floor(x/256)+'_'+Math.floor(z/256)))return
      return ctx.ground.at(x,z)+s.offset
    }
  }
  return {...service,dispose,inspect:()=>[...layers.values()].map(l=>({
    name:l.name,generation:l.generation,readers:l.close.size,
    cells:[...l.files].map(([file,e])=>({file,refs:e.refs,pending:e.pending}))
  }))}
}
