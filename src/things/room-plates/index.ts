import {sheets,pins,sheetFor,keyFor,signId} from './campus.ts'
import {registerCost,scope as timed,bind} from '../performance-budget/index.ts'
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
  const closures=new Set<string>()
  const hidden=(row:Row)=>damage.has(row.id)||('kind' in row&&row.kind==='paper'&&closures.has(row.link??row.number))
  const history:Notice[]=[]
  const pending=new Map<number,Pending>()
  const clock=new TestClock()
  const catalogue=new Map<string,Row[]>()
  let sequence=0,hold=false,manual=false,peak=0
  const pendingKits=new Set<Kit>()
  function allocated(){
    const all=new Set(pendingKits)
    for(const layer of live.values())if(layer.kit)all.add(layer.kit)
    let bytes=all.size?349525:0
    const pages=new Set()
    for(const k of all){
      bytes+=k.bytes-349525
      if(k.floor?.pageKey){
        if(pages.has(k.floor.pageKey))bytes-=k.floor.pages
        pages.add(k.floor.pageKey)
      }
    }
    return bytes
  }
  const schedule:Schedule=(ms,run)=>(manual?clock.schedule:realTime)(ms,run)
  const publish=(message:Notice)=>{
    if(qa){history.push(message);if(history.length>40)history.shift()}
    for(const callback of listeners)callback(structuredClone(message))
  }
  function mount(r:Room){
    const old=fallback.get(r),sheet=sheetFor(r),owner=sheet?.parent??parent
    const planned=sheet?sheet.faces.map(f=>signId(sheet,f)):frames.map(f=>f.id)
    let current:Live|undefined,building:ReturnType<typeof scope>|undefined,check:ReturnType<typeof inspectWall>|undefined
    let generation=0,attempts=0,stage='idle',reason:string|null=null
    let ready:Promise<void>=Promise.resolve()
    let verified:Input={},epoch=0
    let handles=0
    function retainHandle(s:ReturnType<typeof scope>,release:()=>void){
      handles++
      s.retain(()=>{release();handles--})
    }
    const revision=rooms.status==='ready'?rooms.coverage().revision:''
    const announce=(event:Notice['event'],ids=current?.kit.rows.map(f=>f.id)??planned)=>{
      publish({event,parent:owner,floor:r.level,generation,revision,ids,cause:reason})
    }
    function sync(){
      if(old)old.visible=!current
      current?.kit.batch?.sync(damage)
      if(current?.kit.floor){
        const removed=closures.size?new Set([...damage,...current.kit.rows.filter(hidden).map(row=>row.id)]):damage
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
      const change=qa?input.fixture?.change:undefined
      if(change&&change.epoch<epoch)return ready
      if(change)epoch=change.epoch
      invalidate()
      // A closure invalidates guidance immediately, even if printing the
      // replacement fails. Only reopen when a compatible floor publishes.
      if(input.fixture?.closed){closures.add('DC');sync()}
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
        if(!old)throw Error('Missing legacy range '+planned[0])
        // The material owner already implements its own 8 + 2 + 8 s window.
        const materials=library.openMaterials(renderer)
        retainHandle(job,materials.release)
        const status=await materials.ready
        if(!active())return
        if(status.event!=='materialsReady')throw Error(status.reason??'Materials unavailable')
        if(!sheet)check??=inspectWall(r)
        while(active()){
          attempts++
          const attempt=scope()
          job.retain(attempt.dispose)
          let timedOut=false
          const cancel=schedule(8000,()=>{timedOut=true;attempt.dispose()})
          attempt.retain(cancel)
          try{
            const h=await rooms.open(owner,attempt.signal)
            retainHandle(attempt,h.release)
            if(h.revision!==revision)throw Error('Room mismatch '+owner)
            const kit=await makeKit(env,r,check,h,input,materials,attempt.signal,attempt.retain,release=>retainHandle(attempt,release))
            attempt.signal.throwIfAborted()
            pendingKits.add(kit)
            attempt.retain(()=>pendingKits.delete(kit))
            peak=Math.max(peak,allocated())
            if(qa&&hold){
              stage='held'
              await new Promise<void>((pass,reject)=>{
                pending.set(id,{id,pass,reject})
                attempt.signal.addEventListener('abort',()=>{
                  pending.delete(id)
                  reject(new DOMException('Cancelled','AbortError'))
                },{once:true})
              })
            }
            attempt.signal.throwIfAborted()
            await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
            attempt.signal.throwIfAborted()
            if(!active())return
            cancel()
            const previous=current
            pendingKits.delete(kit)
            current={kit,dispose:job.dispose,generation:id}
            building=undefined
            verified=input
            if(!sheet&&!input.fixture?.closed)closures.delete('DC')
            r.group.add(kit.group)
            previous?.dispose()
            catalogue.set(keyFor(r),kit.rows)
            if(!sheet){
              // A private detached second parent never gains a scene node,
              // saved state or an admission fact from the first parent's door.
              if(change){
                const source=kit.rows.find(row=>row.room==='private-first')
                if(source)catalogue.set('private-second',[Object.freeze({...source,id:'peer/2045',
                  door:'peer/door',opening:'peer/door',room:'private-second',parent:'peer',number:'2045'})])
              }else catalogue.delete('private-second')
            }
            bind('room-plates',kit.rows,'catalogue')
            stage='ready'
            sync()
            announce('platesReady')
            return
          }catch(error){
            attempt.dispose()
            if(!active())return
            if(!timedOut)throw error
            pending.delete(id)
            if(attempts===2)throw Error('Timed out '+planned[0])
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
        allocation:allocated(),bytes:k?.bytes??0,geometry:k?.geometry??0,downloads:k?.downloads??0,peak,level:k?.level??null,
        calls:(k?.floor?.calls??0)+(k?.batch?costs.slice(0,1):costs).reduce((n,c)=>n+c.colourDraws,0),triangles:(k?.floor?.triangles??0)+costs.reduce((n,c)=>n+c.triangles,0),
        sets:r.group.children.filter(o=>o===k?.group).length,history:history.slice()}
    }
    const lights=r.ready
    ready=lights.then(async()=>{if(stage==='idle')await start()})
    function lost(){
      if(stage==='released')return
      release()
      stage='lost'
    }
    function restore(){if(stage==='lost')void start()}
    return {lost,restore,get ready(){return ready},get kit(){return current?.kit},start,release,update,stats,sync}
  }
  function attachFloor(room:Room,inventory=frames,signal=ctx.signal){
    if(!surveyed(room)&&!sheetFor(room)||signal.aborted)return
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
  // Invalidate the old context before Three tries to re-upload stale pages.
  // The material pool's restore listener runs first on the new context.
  function lost(){for(const run of live.values())run.lost()}
  function restored(){for(const run of live.values())run.restore()}
  renderer.domElement.addEventListener('webglcontextlost',lost)
  const owner='room-plates'
  ctx.onCleanup(registerCost(owner,{
    cases:['dc-1350','dc-lift','budget-quad','budget-shops'],peak:152,
    resources:['catalogue','geometry','instances','ink','pages'],batches:['plate','panel','strip','paper','shoe','rail'],
    active:()=>[...live.values()].flatMap(run=>run.kit?.rows.filter(row=>!hidden(row)).map(row=>row.id)??[]),
    control(){
      const visible=new Map()
      for(const run of live.values())if(run.kit){
        const group=run.kit.group
        visible.set(group,group.visible);group.visible=false
      }
      return ()=>{for(const [group,value] of visible)group.visible=value}
    },
    replay(){} // Passive signs emit no simulation outputs.
  }))
  renderer.domElement.addEventListener('webglcontextrestored',restored)
  const rendered=(room:Room)=>{timed(owner,'attach',()=>attachFloor(room))}
  ctx.rooms.rendered.add(rendered)
  for(const room of ctx.rooms.live.values())for(const layer of room.layers??[room])rendered(layer)
  ctx.onCleanup(()=>{
    enabled.delete(ctx.gfx);previewFloor.delete(ctx.gfx);sheets.delete(ctx.gfx);pins.delete(ctx.gfx)
    renderer.domElement.removeEventListener('webglcontextlost',lost)
    renderer.domElement.removeEventListener('webglcontextrestored',restored)
    ctx.rooms.rendered.delete(rendered)
    for(const run of live.values())run.release()
    live.clear();pending.clear();listeners.clear();catalogue.clear()
  })
  function select(fn:(row:Row)=>boolean){
    return Object.freeze([...catalogue.values()].flat().filter(fn).map(row=>Object.freeze({...row,active:!hidden(row),
      resident:[...live.values()].some(run=>run.kit?.rows.includes(row))&&!hidden(row)})))
  }
  const service=Object.freeze({
    attachFloor,forDoor:(id:string)=>select(row=>row.door===id||row.opening===id),
    forRoom:(id:string,building?:string)=>select(row=>row.room===id&&(!building||building===row.parent)),
    // Finder and visitor queries can precede the very first scene load.
    // A published floor, including an empty or retired one, always wins.
    async lookup(building:string,id:string,signal=ctx.signal){
      if(rooms.status!=='ready'||signal.aborted)return
      const h=await rooms.open(building,signal)
      try{
        signal.throwIfAborted()
        const hit=h.get(id)
        if(hit.status!=='found'||hit.record.retired||hit.record.parent!==building||
          !hit.record.number||h.revision!==rooms.coverage().revision)return
        const {number,levels}=hit.record
        const cold=(pins.get(ctx.gfx)??[]).filter(pin=>{
          if(pin.parent!==building||pin.number!==number||catalogue.has(pin.floor)||
             damage.has(pin.id)||!levels.includes(pin.level))return false
          const found=h.find(number,pin.level)
          return found.status==='found'&&found.record.id===id
        }).map(pin=>Object.freeze({...pin,position:Object.freeze([...pin.position]),
          reader:Object.freeze([...pin.reader]),active:true,resident:false,room:id}))
        const warm=select(row=>row.parent===building&&row.room===id&&!hidden(row)).map(row=>
          Object.freeze({id:row.id,parent:building,level:row.level,header:row.header,number:row.number,
            opening:row.opening,side:row.side,position:row.mount.position,yaw:row.mount.yaw,reader:row.mount.reader,
            active:row.active,resident:row.resident,room:id}))
        const entrances=[...warm,...cold].sort((a,b)=>a.id.localeCompare(b.id))
        if(!entrances.length)return
        const first=entrances[0]
        return Object.freeze({parent:building,id,code:first.header,number:first.number,level:first.level,
          entrances:Object.freeze(entrances)})
      }finally{h.release()}
    },
    destination:(building:string,id:string)=>{
      const entrances=select(row=>row.parent===building&&row.room===id&&!hidden(row))
      if(!entrances.length)return
      const {header,number,level}=entrances[0]
      return Object.freeze({parent:building,id,code:header,number,level,entrances})
    },
    directory:(building:string,level:number)=>select(row=>row.parent===building&&row.level===level),
    directions:(link:string,side:string)=>select(row=>'kind' in row&&row.kind==='paper'&&!hidden(row)&&(row.link??row.number)===link&&row.side===side),
    setLinkOpen(link:string,open:boolean){
      if(open)closures.delete(link)
      else closures.add(link)
      for(const run of live.values())if(run.kit?.rows.some(row=>'link' in row&&row.link===link))run.sync()
    },
    parts:(id:string)=>select(row=>row.id===id)[0]?.parts??Object.freeze([]),
    subscribe(fn:(event:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
  })
  return {service,clock,damage,live,pending,history,
    hold(value:boolean){hold=value;manual=true},auto(){manual=hold=false}}
}
export type Plates=ReturnType<typeof createPlates>
