import {createHost} from '../../../src/things/feature-modules/index.ts'
import {createStore} from '../../../src/things/save-state/store.ts'

const key=id=>'waterloo.thing.1.'+id
const count=data=>Number.isInteger(data?.count)&&Object.keys(data).length===1
const check=(ok,message)=>{if(!ok)throw Error(message)}
const world={clock:{current:()=>720}}
const config=window.seed
const faults=new Set(config.faults),calls=[],models={},saves={},stops={},steps=[]
let store,held
const backend={
  getItem(k){
    calls.push(['read',k])
    if(k===key('probe-a')&&faults.has('read'))throw new DOMException('denied','SecurityError')
    return localStorage.getItem(k)
  },
  setItem(k,v){
    calls.push(['write',k])
    if(k===key('probe-a')&&faults.has('quota'))throw new DOMException('full','QuotaExceededError')
    localStorage.setItem(k,v)
  }
}
function schema(version,mode,log){
  const migrations={
    1:{accepts:count,up(d){
      log.push(1)
      if(mode==='throw')throw Error('conversion')
      return {count:mode==='middle'?'bad':d.count+2}
    }},
    2:{accepts:count,up(d){log.push(2);return {count:mode==='final'?false:d.count*2}}}
  }
  if(mode==='missing')delete migrations[2]
  return {version,accepts:count,migrations}
}
function probe(id){
  const a=id==='probe-a'
  return {id,...schema(a?config.version:1,config.mode,steps),setup(ctx){
    const model=models[id]={initial:ctx.saved?.count??0,count:ctx.saved?.count??0,checkpoint:ctx.checkpoint}
    const instance={
      save(){
        saves[id]=(saves[id]??0)+1
        if(a&&faults.has('throw'))throw Error('probe save failure')
        return {count:model.count}
      },
      teardown(){stops[id]=(stops[id]??0)+1}
    }
    if(!a&&faults.has('hold')){
      held=Promise.withResolvers()
      return held.promise.then(()=>instance)
    }
    return instance
  }}
}
window.controller={
  set(id,value){models[id].count=value},
  checkpoint(id){models[id].checkpoint()},
  inspect(id){
    const m=models[id]
    return {initial:m.initial,count:m.count,saves:saves[id]??0,stops:stops[id]??0,
      steps:[...steps],raw:localStorage.getItem(key(id)),status:store.status(id)}
  },
  fault(name){faults.add(name)},
  release(name){faults.delete(name);if(name==='hold')held.resolve()},
  counts(){return structuredClone(calls)},
  matrix,lifecycle,measure
}
export function overlay(entries){
  const factory=entries.find(e=>e.id==='save-state')
  const provider={...factory,createStore(list){return store=createStore(list,()=>backend)},
    setup(ctx){check(ctx.ownedStore===store,'factory identity');return factory.setup(ctx)}}
  return [...entries.filter(e=>e!==factory),provider,probe('probe-a'),probe('probe-b')]
}

async function matrix(){
  const id='probe-matrix',k=key(id),max=Number.MAX_SAFE_INTEGER
  for(const [source,target] of [[1,1],[1,2],[1,3],[max-1,max],[max,max]]){
    let n=0
    const owner={id,version:target,accepts:count,migrations:{}}
    for(let v=source;v<target;v++)owner.migrations[v]={accepts:count,up(d){n++;return d}}
    localStorage.setItem(k,JSON.stringify({version:source,data:{count:10}}))
    const db=createStore([owner])
    check(db.read(id).data.count===10&&n===target-source,'safe version')
  }
  localStorage.removeItem(k)
  let value,accesses=0
  const owner={id,version:1,accepts:()=>true,setup(){return {save:()=>value}}}
  const db=createStore([owner])
  const host=createHost([owner],world,db)
  await host.start()
  value={count:10}
  host.flush()
  const good=localStorage.getItem(k)
  const cycle={};cycle.self=cycle
  const bad=[{x:undefined},()=>{},Symbol(),1n,{get x(){accesses++;return 1}},new Date(),cycle,
    Array(1),Object.assign([1],{x:2}),Infinity,-Infinity,NaN,{[Symbol()]:true}]
  const log=console.error
  let rejected=0
  try{
    console.error=(name,phase,error)=>{
      if(name!==id||phase!=='save'||!(error instanceof Error))throw error
      rejected++
    }
    for(value of bad){host.flush();check(localStorage.getItem(k)===good,'lossy save')}
  }finally{console.error=log}
  check(!accesses&&rejected===bad.length,'lossy rejection')
  for(value of [null,false,0,'',[],JSON.parse('{"__proto__":{"polluted":1}}')]){
    host.flush()
    check(JSON.stringify(db.read(id).data)===JSON.stringify(value)&&!({}).polluted,'JSON round trip')
  }
  host.stop()
  return rejected
}

async function lifecycle(){
  const id='probe-interrupt',k=key(id),raw='{"version":1,"data":{"count":3}}'
  localStorage.setItem(k,raw)
  const held=Promise.withResolvers(),started=Promise.withResolvers()
  let first=true,active=0,saved=0,late=0
  const a={id,...schema(3,'',[]),setup(ctx){
    check(ctx.saved.count===10,'interrupted migration')
    active++
    ctx.onCleanup(()=>active--)
    return {save(){saved++;return ctx.saved}}
  }}
  const b={id:'probe-dependent',requires:[id],setup(){
    if(!first)return {}
    first=false
    started.resolve()
    return held.promise
  }}
  const provider={id:'factory',createStore,setup:()=>({})}
  const host=createHost([a,b,provider],world)
  const interrupted=host.start().catch(e=>e.name)
  await started.promise
  host.stop()
  check(await interrupted==='AbortError','interrupt')
  await host.start()
  held.resolve({teardown(){late++}})
  await held.promise
  check(host.ready&&active===1&&late===1&&!saved&&localStorage.getItem(k)===raw,'generation')
  host.stop()
  const fallback=createHost([a],world)
  await fallback.start()
  check(active===1,'fallback')
  fallback.stop()
  let reads=0
  const duplicate=createHost([a,provider,{...provider,id:'other'}],world,{read(){reads++}})
  const error=await duplicate.start().catch(e=>e)
  check(/Multiple store factories/.test(error)&&!reads&&!active,'duplicate')
  return true
}

function measure(){
  const entries=Array.from({length:100},(_,i)=>({id:'probe-'+String(i).padStart(3,'0'),version:1,
    accepts:d=>Number.isInteger(d.n)&&typeof d.pad==='string'}))
  let changes=0
  const db=createStore(entries,()=>({getItem:k=>localStorage.getItem(k),setItem(k,v){changes++;localStorage.setItem(k,v)}}))
  const pad='x'.repeat(1024),times=[]
  function draw(){walk.render();const {calls,triangles}=walk.info();return [calls,triangles]}
  const before=draw()
  for(const n of [0,1,2,3,4,5,5]){
    changes=0
    const start=performance.now()
    for(const {id} of entries){
      db.write(id,{version:1,data:{n,pad}})
      check(db.read(id).data.n===n,'batch read')
    }
    const elapsed=performance.now()-start
    check(changes===(times.length===6?0:100),'batch writes')
    check(entries.reduce((sum,e)=>sum+localStorage.getItem(key(e.id)).length,0)===106100,'size')
    times.push(elapsed)
  }
  const after=draw()
  check(String(before)===String(after),'render changed')
  return {before,after,times,median:times.slice(1,6).sort((a,b)=>a-b)[2]}
}
