import type {Room} from '../../room.ts'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {enabled,fallback,frames,parent,surveyed,previewFloor} from './inventory.ts'
import {inspectWall} from './contact.ts'
import {makeKit,type Kit,type Environment,type Input} from './render.ts'

type Row=Kit['rows'][number]
type Notice={event:'platesReady'|'platesRemoved'|'platesFailed',parent:string,floor:number,
  revision:string,generation:number,ids:string[],cause:string|null}
type Live={kit:Kit,dispose:()=>void,generation:number}
type Pending={id:number,pass:()=>void,reject:(e:Error)=>void}
type Schedule=(delay:number,run:()=>void)=>()=>void
const realTime:Schedule=(delay,run)=>{
  const timer=setTimeout(run,delay)
  return ()=>clearTimeout(timer)
}
export class TestClock{
  now=0
  private waiting=new Map<()=>void,number>()
  schedule:Schedule=(ms,run)=>{
    this.waiting.set(run,this.now+ms)
    return ()=>this.waiting.delete(run)
  }
  advance(ms:number){
    if(!Number.isFinite(ms)||ms<0)throw Error('Invalid elapsed time')
    this.now+=ms
    for(const [run,due] of this.waiting)if(due<=this.now&&this.waiting.delete(run))run()
  }
}

function scope(){
  const ctrl=new AbortController()
  const resources:(()=>void)[]=[]
  return {signal:ctrl.signal,retain(fn:()=>void){
    if(ctrl.signal.aborted)fn()
    else resources.push(fn)
  },dispose(){
    if(ctrl.signal.aborted)return
    ctrl.abort()
    for(const fn of resources.splice(0).reverse())fn()
  }}
}

export function createPlates(env:Environment,rooms:CampusRooms){
  const {renderer,ctx,qa,library}=env
  if(rooms.status==='ready'&&(qa||rooms.coverage().manifest.complete))enabled.add(ctx.gfx)
  if(qa&&rooms.status==='ready')previewFloor.add(ctx.gfx)
  const live=new Map<Room,ReturnType<typeof mount>>()
  const listeners=new Set<(event:Notice)=>void>()
  const damage=new Set<string>()
  let paperClosed=false
  const hidden=(row:Row)=>damage.has(row.id)||(paperClosed&&'kind' in row&&row.kind==='paper')
  const history:Notice[]=[]
  const pending=new Map<number,Pending>()
  const clock=new TestClock()
  let catalogue:Row[]=[],sequence=0,hold=false,manual=false,peak=0
  const schedule:Schedule=(ms,run)=>(manual?clock.schedule:realTime)(ms,run)
  const publish=(message:Notice)=>{
    if(qa){history.push(message);if(history.length>40)history.shift()}
    for(const callback of listeners)callback(structuredClone(message))
  }
  function mount(r:Room){
    const old=fallback.get(r)
    let current:Live|undefined,building:ReturnType<typeof scope>|undefined,check:ReturnType<typeof inspectWall>|undefined
    let generation=0,attempts=0,stage='idle',reason:string|null=null
    let ready:Promise<void>=Promise.resolve()
    let verified:Input={}
    let handles=0
    function retainHandle(s:ReturnType<typeof scope>,release:()=>void){
      handles++
      s.retain(()=>{release();handles--})
    }
    const revision=rooms.status==='ready'?rooms.coverage().revision:''
    const announce=(event:Notice['event'],ids=(current?.kit.rows??frames).map(f=>f.id))=>{
      publish({event,parent,floor:r.level,generation,revision,ids,cause:reason})
    }
    function sync(){
      if(old)old.visible=!current
      current?.kit.batch?.sync(damage)
      if(current?.kit.floor){
        const removed=paperClosed?new Set([...damage,...current.kit.rows.filter(hidden).map(row=>row.id)]):damage
        current.kit.floor.sync(removed)
      }
      if(current)for(const child of current.kit.group.children)child.visible=!damage.has(child.name)
    }
    function invalidate(){
      generation=++sequence
      building?.dispose()
      building=undefined
    }
    function release(){
      if(stage==='released')return
      invalidate()
      const ids=current?.kit.rows.map(row=>row.id)
      current?.dispose()
      current=undefined
      stage='released'
      reason=null
      sync()
      announce('platesRemoved',ids)
    }
    function start(input:Input=verified){
      invalidate()
      // A closure invalidates guidance immediately, even if printing the
      // replacement fails. Only reopen when a compatible floor publishes.
      if(input.fixture?.closed){paperClosed=true;sync()}
      attempts=0
      reason=null
      const id=generation
      const job=building=scope()
      const active=()=>id===generation&&!job.signal.aborted
      function failed(error:unknown){
        if(!active())return
        reason=String(error)
        stage='failed'
        job.dispose()
        sync()
        announce('platesFailed')
      }
      async function run(){
        stage='loading'
        if(!revision||rooms.status!=='ready')throw Error(rooms.reason??'Registry unavailable')
        if(input.revision&&input.revision!==revision)throw Error('Stale revision '+input.revision)
        if(!qa&&!rooms.coverage().manifest.complete)throw Error('Incomplete room revision')
        if(!old)throw Error('Missing legacy range '+frames[0].opening)
        // The material owner already implements its own 8 + 2 + 8 s window.
        const materials=library.openMaterials(renderer)
        retainHandle(job,materials.release)
        const status=await materials.ready
        if(!active())return
        if(status.event!=='materialsReady')throw Error(status.reason??'Materials unavailable')
        check??=inspectWall(r)
        while(active()){
          attempts++
          const attempt=scope()
          job.retain(attempt.dispose)
          let timedOut=false
          const cancel=schedule(8000,()=>{timedOut=true;attempt.dispose()})
          attempt.retain(cancel)
          try{
            const h=await rooms.open(parent,attempt.signal)
            retainHandle(attempt,h.release)
            if(h.revision!==revision)throw Error('Room mismatch '+parent)
            const kit=await makeKit(env,r,check,h,input,materials,attempt.signal,attempt.retain,release=>retainHandle(attempt,release))
            peak=Math.max(peak,(current?.kit.bytes??0)+kit.bytes)
            if(qa&&hold){
              stage='held'
              await new Promise<void>((pass,reject)=>{
                pending.set(id,{id,pass,reject})
                attempt.signal.addEventListener('abort',()=>reject(new DOMException('Cancelled','AbortError')),{once:true})
              })
            }
            attempt.signal.throwIfAborted()
            await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
            attempt.signal.throwIfAborted()
            if(!active())return
            cancel()
            const previous=current
            current={kit,dispose:job.dispose,generation:id}
            building=undefined
            verified=input
            paperClosed=!!input.fixture?.closed
            r.group.add(kit.group)
            previous?.dispose()
            catalogue=kit.rows
            stage='ready'
            sync()
            announce('platesReady')
            return
          }catch(error){
            attempt.dispose()
            if(!active())return
            if(!timedOut)throw error
            pending.delete(id)
            if(attempts===2)throw Error('Timed out '+frames[0].opening)
            stage='retrying'
            await new Promise<void>(resolve=>{
              const cancel=schedule(2000,resolve)
              job.retain(()=>{cancel();resolve()})
            })
          }
        }
      }
      return ready=run().catch(failed)
    }
    function update(support:string,removed:boolean){
      const rows=current?.kit.rows.filter(f=>f.support===support&&damage.has(f.id)!==removed)??[]
      if(!rows.length)return
      for(const f of rows)if(removed)damage.add(f.id)
      else damage.delete(f.id)
      sync()
      announce(removed?'platesRemoved':'platesReady',rows.map(f=>f.id))
    }
    function stats(){
      const k=current?.kit
      const rows=k?.rows.filter(row=>!hidden(row))??[]
      const costs=rows.filter(row=>!('kind' in row)).map(row=>(k?.batch?.root??k?.group.getObjectByName(row.id))?.children[1]?.visible?row.medium:row.cost)
      return {stage,generation,published:current?.generation??null,attempts,reason,revision,
        rows,ids:rows.map(r=>r.id),old:old?.visible??true,split:!!old,handles,
        bytes:k?.bytes??0,geometry:k?.geometry??0,downloads:k?.downloads??0,peak,level:k?.level??null,
        calls:(k?.floor?.calls??0)+(k?.batch?costs.slice(0,1):costs).reduce((n,c)=>n+c.colourDraws,0),triangles:(k?.floor?.triangles??0)+costs.reduce((n,c)=>n+c.triangles,0),
        sets:r.group.children.filter(o=>o.name==='DC floor signs').length,history:history.slice()}
    }
    const lights=r.ready
    ready=lights.then(async()=>{if(stage==='idle')await start()})
    return {get ready(){return ready},get kit(){return current?.kit},start,release,update,stats,sync}
  }
  function attachFloor(room:Room,inventory=frames,signal=ctx.signal){
    if(!surveyed(room)||signal.aborted)return
    if(inventory!==frames)throw Error('Unreviewed opening inventory')
    const prior=live.get(room)
    if(prior){
      if(prior.stats().stage==='released')void prior.start()
      return prior
    }
    const run=mount(room)
    live.set(room,run)
    const remove=()=>{
      signal.removeEventListener('abort',remove)
      if(live.get(room)!==run)return
      live.delete(room)
      run.release()
    }
    signal.addEventListener('abort',remove,{once:true})
    room.cleanup.push(remove)
    return run
  }
  function restored(){for(const run of live.values())if(run.stats().stage!=='released')void run.start()}
  renderer.domElement.addEventListener('webglcontextrestored',restored)
  const rendered=(room:Room)=>{attachFloor(room)}
  ctx.rooms.rendered.add(rendered)
  for(const room of ctx.rooms.live.values())for(const layer of room.layers??[room])rendered(layer)
  ctx.onCleanup(()=>{
    enabled.delete(ctx.gfx);previewFloor.delete(ctx.gfx)
    renderer.domElement.removeEventListener('webglcontextrestored',restored)
    ctx.rooms.rendered.delete(rendered)
    for(const run of live.values())run.release()
    live.clear();pending.clear();listeners.clear()
  })
  function select(fn:(row:Row)=>boolean){
    return Object.freeze(catalogue.filter(fn).map(row=>Object.freeze({...row,active:!hidden(row),
      resident:[...live.values()].some(run=>run.kit?.rows.includes(row))&&!hidden(row)})))
  }
  const service=Object.freeze({
    attachFloor,forDoor:(id:string)=>select(row=>row.door===id||row.opening===id),
    forRoom:(id:string)=>select(row=>row.room===id),
    directory:(building:string,level:number)=>select(row=>row.parent===building&&row.level===level),
    directions:(link:string,side:string)=>select(row=>'kind' in row&&row.kind==='paper'&&!hidden(row)&&row.number===link&&row.side===side),
    parts:(id:string)=>select(row=>row.id===id)[0]?.parts??Object.freeze([]),
    subscribe(fn:(event:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
  })
  return {service,clock,damage,live,pending,history,
    hold(value:boolean){hold=value;manual=true},auto(){manual=hold=false}}
}
export type Plates=ReturnType<typeof createPlates>
