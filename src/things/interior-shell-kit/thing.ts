import * as T from 'three'
import {sessions} from '../world-streaming/ground.ts'
import {storeys,entranceLevel} from '../../levels.ts'
import type {Thing} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {loadLevel} from '../asset-pipeline/index.ts'
import * as kit from './index.ts'
import {stress} from './stress.ts'
import {inspection} from './inspection.ts'
import {fixturePhysics} from './qa.ts'
type Game={freeze():void,render():void,shellQA?:unknown}
export default {
 id:'interior-shell-kit',requires:['asset-pipeline','material-library'],
 setup(ctx){
  // A streamed plan contains resident pages only. The flight survey retains
  // each original row, including blocks omitted from the low-detail map.
  async function survey(){
   const session=sessions.get(ctx.plan)
   return session?session.aerial(-2048,-2048,2048,2048):ctx.plan.data
  }
  const bridge=graphics.get(ctx.gfx),service=kit.shellService(survey,ctx.signal,p=>{
   const l=ctx.plan.layouts.find(l=>String(l.b.id)===p.building)
   if(!l||!(l.b.shop||l.b.visit||ctx.rooms.live.has(l)))return false
   return p.level==='ground'||p.level===String(entranceLevel(l))||storeys(l).some(n=>String(n)===p.level)
  })
  if(!bridge||!['localhost','127.0.0.1'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa'))return {service}
  const game=()=>(window as unknown as {walk?:Game}).walk
  const saved=ctx.camera.clone()
  function fixture(){
   const p=kit.fixture()
   p.openings[0].leaf='panelled'
   return p
  }
  let plan=fixture(),shell:ReturnType<typeof kit.openShell>|undefined,fault='',resume:(()=>void)|undefined,late:Promise<void>|undefined
  const lab=fixturePhysics(()=>shell!,()=>plan)
  const hidden=new Map<T.Object3D,boolean>()
  function isolate(){
   for(const {person:{group}} of ctx.people.pool){
    if(Math.abs(group.position.x-57.8)>2.15||Math.abs(group.position.z-56.4)>2.1)continue
    if(!hidden.has(group))hidden.set(group,group.visible)
    group.visible=false
   }
  }
  const providers={
   parent:ctx.scene,renderer:bridge.renderer,camera:ctx.camera,
   compareLevels:true,register:lab.register,foley:lab.foley,released:lab.released,
   manifest:(data:unknown)=>fault==='manifest'?{}:data,
   decode:async(...args:Parameters<typeof loadLevel>)=>{
    if(fault==='decode'&&args[2]===1)throw Error('decode level 1')
    return loadLevel(...args)
   }
  }
  const mount=async(p:Partial<kit.Plan>={},changed?:kit.Changes)=>{
   const next={...plan,...p},bill=kit.planShell(next)
   if(shell)await shell.retry(bill)
   else{
    // Look up the decoder at call time so the late-delivery gate also
    // intercepts refreshes on an already mounted shell.
    shell=service.openShell(bill,{...providers,changed,decode:(...args)=>providers.decode(...args)},ctx.signal)
    shell.subscribe(lab.listen)
    await shell.ready
   }
   plan=next
  }
  const inspect=inspection(ctx.scene,bridge.renderer,()=>bridge.camera??ctx.camera,()=>shell!)
  let ownersAfter:number|null=null
  function dispose(){
   inspect.windowBay(false)
   for(const [o,v] of hidden)o.visible=v
   hidden.clear();resume?.();resume=undefined
   if(shell){shell.release();ownersAfter=shell.materialStats().owners;shell=undefined}
   bridge!.camera=undefined
  }
  function reset(){dispose();lab.reset();plan=fixture();game()?.freeze();saved.copy(ctx.camera);isolate()}
  function stats(){
   const read=shell?.read()
   return {ownersAfter,generation:read?.generation??0,bindings:read?.ranges??0,...lab.stats(),
    nodes:ctx.scene.children.filter(o=>o.name.startsWith('shell/')).length,cost:shell?.cost()??null,degraded:read?.degraded??false}
  }
  function probe(){
   if(!shell)throw Error('unmounted')
   if(plan.openings[0]?.leaf||plan.openings[0]?.type==='fold')return {...stats(),...lab.probe()}
   const b=kit.planShell(plan),s=shell.read(),[x,y,z]=plan.origin
   const ray=(a:number,h:number,d:number,u:number,v:number,w:number)=>shell!.ray(new T.Vector3(x+a,y+h,z+d),new T.Vector3(u,v,w))
   const mid=plan.openings[0].x
   const hit=ray(-.5,1,1,0,-1,0),front=ray(-.5,1,1,0,0,-1),back=ray(-.5,1,-1,0,0,1)
   const width=[-1,1].map(dir=>ray(mid,1,-.05,dir,0,0)!.distance*1000).reduce((a,b)=>a+b)
   const ids=(prefix:string)=>new Set(s.layers.filter(p=>p.id.startsWith(prefix)).map(p=>p.id)).size
   const base=s.layers.filter(p=>p.id.startsWith('1/base')).flatMap(p=>p.hull.flat())
   const ceiling=s.layers.find(p=>p.id.startsWith('ceiling/'))?.finish
   const floor=hit&&shell.surfaceAt(hit)
   const extent=(id:string,axis:'x'|'y'|'z')=>{
    const values=s.layers.filter(p=>p.id.startsWith(id)).flatMap(p=>p.hull.flat().map(v=>v[axis]))
    return Math.max(...values)-Math.min(...values)
   }
   const w=extent('support','x'),d=extent('support','z')
   const modules={hardwood:d/76.2,vinyl:d/203.2,linoleum:Math.ceil(w/2000)-1,ceramic:w*d/304.8**2,concrete:1,carpet:1}
   const casing='1/casing/'+(b.openings[0].a+16)+'/0@'
   const measured=[extent('1/base/','y'),extent('1/base/','z'),extent(casing,'x'),extent(casing,'z'),extent('1/crown/','y')]
   const underside=ray(.2,1,.8,0,1,0)?.point.y
   const bothEnds=[...new Set(s.layers.filter(p=>p.id.startsWith('1/base/')).map(p=>p.id.split('@')[0]))].map(id=>{
    const xs=s.layers.filter(p=>p.id.startsWith(id+'@')).flatMap(p=>p.hull.flat().map(v=>v.x))
    return [Math.min(...xs),Math.max(...xs)]
   })
   return {...stats(),modules:Math.round(modules[plan.floor]),measured,underside,bothEnds,width,height:1000*ray(mid,0,-.05,0,1,0)!.distance,depth:1000*(front!.point.z-back!.point.z),
    clear:!ray(mid,1,1,0,0,-1),panels:ids('panel/'),lightClear:!ray(-1.524,1,1.8288,0,1,0),top:hit?.point.y,
    floor:floor?.finish,base:Math.max(...base.map(v=>v.y)),profile:kit.profiles[plan.era],
    wall:front&&shell.surfaceAt(front),ceiling,normal:ceiling?shell.sample(ceiling):null,
    runs:b.runs,wear:plan.wear,seed:plan.seed}
  }
  const qa={...inspect,inventory:service.inventory,reset,
   stress:()=>stress(bridge.renderer,ctx.scene,shell!,inspect.level,()=>game()!.render()),mount,force:mount,probe,stats,dispose,
   async automatic(city:string,year:number,use:string,floor:number){
    dispose();lab.reset();isolate()
    const {era,cover,substrate,ceiling,crown,wear,floor:old,...stock}=fixture()
    const request={...stock,city,year,use,openings:kit.fixture().openings}
    const chosen=kit.selectShell(request,{floor})
    const registration=service.request([chosen],()=>providers)
    shell=registration.handles[0]
    shell.subscribe(lab.listen)
    await registration.ready
    plan=registration.bills[0].p
    return {selection:plan,hit:shell.read().layers.find(p=>p.id.startsWith('floor/')||p.id==='support'&&chosen.floor==='concrete')?.finish}
   },
   legacyGuard(){
    const room=ctx.rooms.active
    if(!room)throw Error('no active room')
    const b=kit.planShell({...fixture(),building:String(room.l.b.id),level:String(room.level)})
    try{
     const other=service.openShell(b,providers)
     void other.ready.catch(()=>{});other.release()
     return false
    }catch(e){return String(e).includes('legacy room')}
   },
   poseDoor:lab.poseDoor,contact:lab.contact,repair:lab.repair,
   change:(change:kit.Change)=>shell!.applyPart(change),
   async restore(changed:kit.Changes){dispose();lab.reset();await mount({},changed);return probe()},
   clearLog:lab.reset,
   pose(name:string){
    isolate();inspect.pose(name)
    const c=bridge.camera=saved.clone()
    if(['F1','F2','F3'].includes(name)){
     c.position.set(57.8,[24.311775,79.311775,202][Number(name[1])-1],58.1)
     c.rotation.set(-Math.PI/2,0,0,'YXZ')
    }
    if(name==='W'){c.position.set(63,10.5,62);c.lookAt(57.8,6.5,55.7)}
    if(name==='detail'){c.position.set(57.65,6.22,56.5);c.lookAt(58.2,5.89,55.1)}
    if(name==='door'){c.position.set(57.92,6.55,57.71);c.lookAt(58.57,6.45,55.1)}
    if(name==='swing'){c.position.set(59.38,6.65,57.96);c.lookAt(58.49,6.45,55.32)}
    if(name==='lever'){c.position.set(58.45,6.53,55.82);c.lookAt(58.86,6.39,55.1)}
    if(name==='core'){c.position.set(58.44,6.48,54.34);c.lookAt(58.6128,6.423,54.99)}
    if(name==='damage'){c.position.set(57.20,6.54,55.81);c.lookAt(56.9872,6.423,55.07)}
    if(name==='up'){c.position.set(57.8,6.35,57.27);c.lookAt(57.8,7.845,56.18)}
    if(name==='back'){c.position.set(57.8,6.52,52.3);c.lookAt(57.8,6.52,55.1)}
    c.updateMatrixWorld()
   },
   wear(){
    const data=shell!.sample(plan.floor,100) as Float32Array
    const marks=Array.from(data.filter((v,i)=>i%4===3)).flatMap((v,i)=>v>=.5?[i]:[])
    return {marks,count:marks.length,sample:shell!.sample(plan.floor)}
   },
   validate(p:Partial<kit.Plan>){return kit.planShell({...plan,...p}).owner},
   async settled(){if(shell?.pending||!shell?.read().generation)await shell?.ready;game()?.render()},
   async fail(name:string){
    if(name==='cancel'){
     const gate=deferred(),reached=deferred()
     const old=providers.decode
     providers.decode=async(...args)=>{
      const value=await old(...args)
      if(args[2]===0){reached.resolve();await gate.promise}
      return value
     }
     resume=gate.resolve
     late=shell!.retry().then(()=>{throw Error('stale activation')},e=>{if(e.name!=='AbortError')throw e})
     try{await Promise.race([late,reached.promise]);shell!.cancel()}finally{providers.decode=old}
     return
    }
    if(name==='late'){resume?.();await late;resume=undefined;return}
    fault=name
    try{await mount()}finally{fault=''}
   }
  }
  function attach(){
   const w=game()
   if(w)w.shellQA=qa
   else frame=requestAnimationFrame(attach)
  }
  let frame=requestAnimationFrame(attach)
  const remove=registerCapture('interior-shell-kit',{
   async prepare(input,seed){reset();await mount({...input as Partial<kit.Plan>,seed});return stats()},
   async ready(){await qa.settled()},target:()=>plan.origin,observe:stats,dispose
  })
  function close(){cancelAnimationFrame(frame);remove();dispose();const w=game();if(w?.shellQA===qa)delete w.shellQA}
  ctx.onCleanup(close)
  return {service,teardown:close}
 }
} satisfies Thing
function deferred(){
 let resolve!:()=>void
 const promise=new Promise<void>(done=>{resolve=done})
 return {promise,resolve}
}
