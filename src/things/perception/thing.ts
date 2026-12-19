import {interiors} from './rooms.ts'
import {cabins} from './cabins.ts'
import {population} from './population.ts'
import {cityLink,responseLink} from '../resident-model/live.ts'
import {collisionAid} from '../../recovery.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {Perception,interpolate,type Pose,type Event,type Sample,type Scene,type Layer,type Vec} from './index.ts'
import {Actions,stationActions,observer} from './actions.ts'
import {liveScene} from './scene.ts'

type Fixture=Omit<Scene,'hits'|'light'|'shadow'>&{isolated?:boolean,light?:number,layers?:(Layer&{axis:keyof Vec,at:number})[]}
function controls(ctx:Context,installed:Perception,ids:Map<string,string>,people:ReturnType<typeof population>){
 let service:Perception,events:unknown[]=[],samples:number[]=[],errors:string[]=[],rays:unknown[]=[]
 let fixture:Fixture={},failed=false
 function reset(){
  service?.stop();fixture={};failed=false;events=[];samples=[];errors=[];rays=[]
  service=new Perception(reason=>errors.push(reason),i=>samples.push(i))
  service.registerScene((e,t)=>{
   if(failed)throw Error('Failed scene')
   const {isolated,light,layers,...options}=fixture
   const base=isolated?undefined:liveScene(ctx,ctx.clock.current(),cabins)
   return {...base,...options,light:light===undefined?undefined:()=>light,hits(a,b){
    return [...base?.hits(a,b)??[],...layers?.filter(l=>(a[l.axis]-l.at)*(b[l.axis]-l.at)<0)??[]]
   }}
  })
 }
 reset()
 const qa={
  reset,restart:reset,stop:()=>service.stop(),
  population:()=>people(ctx.player.elapsed).rows,observe:(on:boolean)=>installed.setPopulation(on?people:undefined),
  installed,ids,cityLink,responseLink,collisionAid,
  memory:(r:Residents)=>service.attach(r),
  receipt:(city:Context['city'],r:Residents)=>new Actions(service,r,city),
  service:()=>service,
  pin(id:string,frames:(Pose&{time:number})[]){
   const list=structuredClone(frames).sort((a,b)=>a.time-b.time)
   service.track(id,t=>{
    let i=list.length-1;while(i>=0&&list[i].time>t)i--
    const a=list[i],b=list[i+1]
    return a&&b?interpolate(a,b,(t-a.time)/(b.time-a.time)):a
   })
   service.listen(id,undefined,n=>events.push({id,...n}))
  },
  scene:(data:Fixture)=>fixture=structuredClone(data),
  emit:(e:Event)=>service.emit(e),
  stream(e:Event){
   return service.begin(e)
  },
  probe(o:Pose|string,e:Sample,live=false){
   rays=[]
   return live?installed.probe(typeof o==='string'?ids.get(o)??o:o,e,undefined,rays):service.probe(o,e,undefined,rays)
  },
  advanceTo:(time:number)=>service.advanceTo(time),
  read:()=>structuredClone({events,samples,errors,active:service.active}),
  trace:()=>structuredClone(rays),fail:()=>failed=true,
  renderPair(render:()=>void){
   const camera=ctx.camera,old=camera.clone()
   try{
    render()
    camera.position.set(44,11.341439,-417);camera.lookAt(49,7.341439,-428);camera.updateMatrixWorld()
    render()
   }finally{camera.copy(old);camera.updateMatrixWorld()}
  }
 }
 return qa
}
export const qaWorlds=new WeakMap<object,ReturnType<typeof controls>>()
export default {
 id:'perception',requires:['resident-model'],
 setup(ctx){
  const residents=ctx.get<Residents>('resident-model'),service=new Perception()
  ctx.onCleanup(()=>service.stop())
  const ids=new Map<string,string>(),rooms=interiors(ctx)
  let local=ctx.clock.current()
  service.registerScene(e=>e.world==='waterloo'&&e.revision===0?liveScene(ctx,ctx.clock.current()??local,cabins,rooms.floors):undefined)
  service.attach(residents)
  if(ctx.rooms)rooms.refresh()
  const people=population(ctx,residents,rooms.floors)
  service.setPopulation(people)
  const station=ctx.people.station
  for(const r of station?.residents??[]){
   const id=residents.forBody(r)??residents.resolve('response',r.id)
   if(!id)throw Error('Missing station resident '+r.id)
   ids.set(r.id,id)
   service.track(id,()=>{
    if(r===station?.officer&&!station.onFoot)return
    return observer(residents,id,{world:'waterloo',x:r.x,y:ctx.physics.plan.floor(r.x,r.z),z:r.z,yaw:r.heading})
   })
  }
  ctx.city.perception=new Actions(service,residents,ctx.city)
  ctx.onCleanup(()=>{ctx.city.perception=undefined})
  if(station){
   station.perception=stationActions(service,ids,(x,z)=>ctx.physics.plan.floor(x,z))
   ctx.onCleanup(()=>{station.perception=undefined})
  }
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=controls(ctx,service,ids,people)
   qaWorlds.set(ctx.city,qa)
   ctx.onCleanup(()=>{qa.stop();qaWorlds.delete(ctx.city)})
  }
  return {service,update(frame){if(!ctx.signal.aborted){local=frame.local;rooms.refresh();service.advanceTo(frame.elapsed)}},teardown:()=>service.stop()}
 }
} satisfies Thing
