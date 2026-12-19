import * as T from 'three'
import type {Thing} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {loadLevel} from '../asset-pipeline/index.ts'
import * as kit from './index.ts'
type Game={freeze():void,render():void,shellQA?:unknown}
export default {
 id:'interior-shell-kit',requires:['asset-pipeline','material-library'],
 setup(ctx){
  const bridge=graphics.get(ctx.gfx),service={planShell:kit.planShell,openShell:kit.openShell}
  if(!bridge||!['localhost','127.0.0.1'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa'))return {service}
  const game=()=>(window as unknown as {walk?:Game}).walk
  const saved=ctx.camera.clone()
  let plan=kit.fixture(),shell:ReturnType<typeof kit.openShell>|undefined,fault='',resume:(()=>void)|undefined,late:Promise<void>|undefined
  const contacts=new Map<T.Group,number>()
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
   register(_id:string,group:T.Group,parts:unknown[]){contacts.set(group,parts.length);return ()=>{contacts.delete(group)}},
   manifest:(data:unknown)=>fault==='manifest'?{}:data,
   decode:async(...args:Parameters<typeof loadLevel>)=>{
    if(fault==='decode'&&args[2]===1)throw Error('decode level 1')
    return loadLevel(...args)
   }
  }
  const mount=async(p:Partial<kit.Plan>={})=>{
   const next={...plan,...p},bill=kit.planShell(next)
   if(shell)await shell.retry(bill)
   else{shell=kit.openShell(bill,providers,ctx.signal);await shell.ready}
   plan=next
  }
  function dispose(){
   for(const [o,v] of hidden)o.visible=v
   hidden.clear();resume?.();resume=undefined;shell?.release();shell=undefined;bridge!.camera=undefined
  }
  function reset(){dispose();plan=kit.fixture();game()?.freeze();saved.copy(ctx.camera);isolate()}
  function stats(){
   const read=shell?.read()
   return {generation:read?.generation??0,bindings:read?.ranges??0,groups:contacts.size,shapes:[...contacts.values()].reduce((a,b)=>a+b,0),
    nodes:ctx.scene.children.filter(o=>o.name.startsWith('shell/')).length,cost:shell?.cost()??null,degraded:read?.degraded??false}
  }
  function probe(){
   if(!shell)throw Error('unmounted')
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
  const qa={reset,mount,force:mount,probe,stats,dispose,
   pose(name:string){
    isolate()
    const c=bridge.camera=saved.clone()
    if(name==='W'){c.position.set(63,10.5,62);c.lookAt(57.8,6.5,55.7)}
    if(name==='detail'){c.position.set(57.65,6.22,56.5);c.lookAt(58.2,5.89,55.1)}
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
