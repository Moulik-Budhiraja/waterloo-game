import type {Thing,Context} from '../feature-modules/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import type {Crowd,Guidance} from '../../crowd.ts'
import {Navigation,type Handle,type Request,type Gate} from './index.ts'
import {Bounds} from '../../physics.ts'
import {distance,mix,point,fits,type Edge,type Point} from './search.ts'

import type {Traffic} from '../../traffic.ts'
export const navigationTraffic=new WeakMap<Crowd,Traffic>()
export const navigationQA=new WeakMap<Crowd,ReturnType<typeof controls>>()
function controller(ctx:Context,nav:Navigation){
 type ReturnWalk={g:Guidance,request:Request,signal:AbortSignal,direct:boolean,handle?:Handle,retryAt?:number}
 type Walk={handle:Handle,pose:Guidance,stay:boolean,home?:ReturnWalk,searchAt?:number,searching?:boolean}
 const active=new Map<number,Walk>()
 function release(id:number){
  const walk=active.get(id)
  if(walk&&ctx.people.guidance.get(id)===walk.pose)ctx.people.guidance.delete(id)
  active.delete(id)
 }
 function guide(id:number,h:Handle,heading:number,stay=false,home?:ReturnWalk){
  if(!h.route||h.status!=='ready')throw Error('No accepted itinerary')
  const prior=active.get(id)?.handle
  if(prior&&prior!==h)nav.cancel(prior)
  const {x,z}=h.pose
  const g:Guidance=home?.g??{x,z,y:nav.height(h.route.sections[0],point(h.pose)),a:heading,phase:0,moving:0}
  h.resident=id
  active.set(id,{handle:h,pose:g,stay,home});ctx.people.guidance.set(id,g)
  return g
 }
 // A stationary resident's ordinary position belongs to the crowd again
 // once they have walked back to it. Keep the same pose until then.
 const returning=new Map<number,ReturnWalk>()
 function retryReturn(id:number,walk:ReturnWalk){
  walk.g.moving=0;walk.handle=undefined;walk.retryAt=nav.elapsed+5
  returning.set(id,walk)
 }
 function rejoin(id:number,g:Guidance,request:Request,direct:boolean,signal:AbortSignal){
  if(ctx.people.guidance.get(id)!==g)return
  active.delete(id)
  returning.set(id,{g,request,signal,direct:direct&&nav.clear(point(g),point(request.goal),request.profile)})
 }
 function finishReturn(id:number){
  const walk=returning.get(id)
  if(!walk)return
  returning.delete(id)
  if(walk.handle)nav.cancel(walk.handle)
  if(ctx.people.guidance.get(id)===walk.g)ctx.people.guidance.delete(id)
 }
 const resident=(id:number)=>ctx.people.selected.find(r=>r.id===id)
 function waitForTraffic(walk:Walk,edge:Edge,a:Point,b:Point,time:number){
  walk.searchAt??=time+5
  if(walk.searching||time<walk.searchAt)return
  walk.searching=true;walk.searchAt=time+5
  void nav.detour(walk.handle,edge,mix(a,b,.5)).finally(()=>{walk.searching=false})
 }
 function step(dt:number,time:number,tick:number){
  for(const [id,walk] of returning){
   const {g,request,signal}=walk
   if(signal.aborted||!resident(id)||ctx.people.guidance.get(id)!==g||ctx.people.encounters.active.has(id)||(ctx.people.flee.get(id)??0)>time){
    finishReturn(id);continue
   }
   if(ctx.people.hold===id){g.moving=0;continue}
   if(walk.handle||dt<=0||time<(walk.retryAt??0))continue
   const a=point(g),b=point(request.goal),d=distance(a,b)
   if(d<1e-6){finishReturn(id);continue}
   const stride=Math.min(d,1.33*dt),to=mix(a,b,stride/d)
   if(walk.direct&&nav.clear(a,to,request.profile)){
    const [x,z]=ctx.physics.move(g.x,g.z,g.y,to[0]-g.x,to[1]-g.z)
    if(Math.hypot(x-to[0],z-to[1])<1e-7){
     g.a=Math.atan2(g.x-x,g.z-z);g.x=x;g.z=z;g.y=ctx.physics.plan.floor(x,z)
     g.phase+=stride*2*Math.PI/1.62;g.moving=1
     continue
    }
   }
   // A crossing, one-way leg or new obstruction needs a fresh itinerary.
   g.moving=0
   const h=walk.handle=nav.plan({...request,start:{x:g.x,y:g.y,z:g.z,support:'ground'},departure:time},signal)
   void h.result.then(route=>{
    if(returning.get(id)!==walk)return
    if(signal.aborted||ctx.people.guidance.get(id)!==g){finishReturn(id);return}
    if(!route||h.status!=='ready'){
     retryReturn(id,walk)
     return
    }
    returning.delete(id)
    guide(id,h,g.a,false,walk)
   })
  }
  for(const [id,walk] of active){
   const {handle:h,pose:g,stay,home}=walk
   if(ctx.people.guidance.get(id)!==g){nav.cancel(h);active.delete(id);continue}
   // A waiting owner takes over the final pose only on successful arrival.
   if(stay&&h.status==='arrived'){active.delete(id);continue}
   g.moving=0
   if(home&&!h.phase&&!resident(id)||ctx.people.encounters.active.has(id)||(ctx.people.flee.get(id)??0)>time)nav.cancel(h)
   if(h.abort.signal.aborted){
    // A failed detour ends the itinerary, but the visible return still
    // owns the resident. Retry from this pose just like a failed first quote.
    if(home&&(h.status==='unreachable'||h.status==='failed')){
     active.delete(id);retryReturn(id,home)
    }else release(id)
    continue
   }
   if(home&&ctx.people.hold===id&&!h.phase)continue
   let remaining=dt,part=0
   while(remaining>1e-10){
    const {edge,lift,traffic}=nav.next(h,h.pose,time)
    if(lift){
     const phase=h.phase==='call'?'board':h.phase==='board'?'destination':h.phase==='destination'?'exit':'call'
     const q={time,tick,generation:h.generation,revision:h.revision}
     void nav.landing(h).then(ok=>{
      if(!ok||!nav.acknowledge(h,phase,q))return
      if(phase==='board')g.inLift=true
      if(phase==='exit'){g.inLift=false;g.x=h.pose.x;g.z=h.pose.z;g.y=h.pose.y!}
     })
     break
    }
    if(!edge){
     if(traffic)waitForTraffic(walk,traffic,traffic.a,traffic.b,time)
     else walk.searchAt=undefined
     break
    }
    const a=point(h.pose),d=distance(a,edge.b),speed=Math.min(h.request.profile.pace??1.33,edge.limit??Infinity)
    const length=Math.min(d,speed*remaining),b=length===d?edge.b:mix(a,edge.b,length/d)
    if(!nav.clearSection(edge,a,b,h.request.profile)){
     if(!nav.clearSection(edge,a,b,h.request.profile,false))nav.obstructed(h)
     else waitForTraffic(walk,edge,a,b,time)
     break
    }
    walk.searchAt=undefined
    const [x,z]=edge.room?b:ctx.physics.move(a[0],a[1],g.y,b[0]-a[0],b[1]-a[1])
    if(Math.hypot(x-b[0],z-b[1])>1e-7){nav.obstructed(h);break}
    if(!nav.advance(h,{x,z,support:edge.support,tick:tick+part++/10000,generation:h.generation,revision:h.revision,time}))break
    g.a=Math.atan2(a[0]-x,a[1]-z);g.x=x;g.z=z;g.y=nav.height(edge,b);g.moving=1;g.phase=h.metres*2*Math.PI/1.62
    remaining-=length/speed
    if(h.abort.signal.aborted){g.moving=0;break}
   }
  }
  // An active encounter still owns the body after it leaves the
  // crowd's selection radius. Use its position until the encounter ends.
  nav.reconcileWalks(id=>ctx.people.encounters.active.get(id)??resident(id))
 }
 return {guide,rejoin,step,release,stop(){for(const id of active.keys())release(id);for(const id of returning.keys())finishReturn(id)}}
}
function controls(ctx:Context,nav:Navigation,driver:ReturnType<typeof controller>){
 const events:unknown[]=[],progress:unknown[]=[]
 let h:Handle|undefined,g:Guidance|undefined,id:number,remove:(()=>void)|undefined,gate:ReturnType<Gate>,tick=0
 let held=false
 nav.on('*',e=>events.push({...e,at:tick/60}))
 const draw=()=>{
  const resident=ctx.people.selected.find(r=>r.id===id)
  const npc=resident?.actor?.person
  if(!resident||!npc||!g)throw Error('Missing resident')
  Object.assign(resident,g)
  npc.group.visible=true
  npc.pose({...g,heading:g.a,elapsed:tick/60,land:0,vy:0,grounded:true,running:0},(x,z)=>h?.pose.support==="ground"?ctx.plan.floor(x,z):g!.y,true,'walk',false)
 }
 return {
  get ready(){return nav.ready},service:nav,stats:()=>nav.stats(),fits(w:number){
   const walls=new Bounds()
   for(const side of [-1,1])walls.line([0,side*w/2],[2,side*w/2],0,0,2)
   return fits(w,{mode:'walk'})&&!walls.blocked(1,0,0,.3+1e-9,1.74)
  },
  setCase(actor:number,baseline?:{seed:number,people:{id:number,x:number,y:number,z:number,a:number,action:string}[]}){
   if(baseline){
    for(const r of ctx.people.selected){
     const saved=baseline.people.find(s=>s.id===r.id)
     if(!saved)throw Error('Resident baseline changed')
     const {x,y,z,a,action}=saved
     Object.assign(r,{x,y,z,a,action})
    }
   }
   if(h)nav.cancel(h)
   driver.stop();remove?.();remove=undefined;h=undefined;tick=0;held=false;id=actor
   events.length=progress.length=0;nav.elapsed=0
   ctx.controls.clear()
   for(const r of ctx.people.selected)if(r.actor)r.actor.person.group.visible=r.id===id
   for(const bag of ctx.city.satchels.pool)bag.visible=false
   ctx.people.flee.clear()
   const cells=ctx.physics.vehicles.grid.cells
   for(const [k,walls] of cells)cells.set(k,walls.filter(w=>!w.traffic))
  },
  async request(r:Request){
   const q=nav.plan(r);h=q
   const route=await q.result
   if(!route||q!==h)throw Error(JSON.stringify(events))
   const end=route.sections[0].b
   g=driver.guide(id,q,Math.atan2(r.start.x-end[0],r.start.z-end[1]))
   draw();return route
  },
  gate(name:string,value:ReturnType<Gate>){
   gate=value
   if(!remove)remove=nav.registerGate('test',name,()=>gate)
  },
  acknowledge(value:ReturnType<Gate>){gate=value},
  hold(){held=true},release(){held=false},reject(){if(h)nav.cancel(h)},
  async drain(){await h?.result},
  trace:()=>({events,progress,route:h?.route}),
  advance(until:number){
   if(!h||!g)throw Error('No trip')
   while(!held&&tick<until){
    nav.elapsed=tick/60
    driver.step(1/60,nav.elapsed,tick++)
    progress.push({turnAllowed:h.route?.sections[0].gate?nav.available(h.route.sections[0].gate):undefined,tick,support:h.pose.support,x:g.x,y:g.y,z:g.z,metres:h.metres,status:h.status,occupied:h.occupied})
   }
   draw()
   return {...g,support:h.pose.support,metres:h.metres,status:h.status,occupied:h.occupied,events,stats:nav.stats()}
  }
 }
}
export default {
 id:'navigation',requires:['world-streaming'],
 setup(ctx){
  const world=ctx.get<WorldStreaming>('world-streaming')
  const nav=new Navigation(world,ctx.physics,ctx.rooms,navigationTraffic.get(ctx.people)),driver=controller(ctx,nav)
  const service=Object.assign(nav,{guide:driver.guide,rejoin:driver.rejoin})
  if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))navigationQA.set(ctx.people,controls(ctx,nav,driver))
  const traffic=navigationTraffic.get(ctx.people)
  if(traffic)traffic.pedestrianLimit=d=>nav.holdingLimit(d)
  const stop=()=>{if(traffic)traffic.pedestrianLimit=undefined;driver.stop();nav.stop();navigationQA.delete(ctx.people)}
  ctx.signal.addEventListener('abort',stop,{once:true})
  ctx.onCleanup(()=>{ctx.signal.removeEventListener('abort',stop);stop()})
  Object.assign(service,{local:ctx.clock.current()})
  return {service,update(frame){
   Object.assign(service,{local:frame.local});nav.elapsed=frame.elapsed;nav.tick=frame.tick
   driver.step(frame.dt,frame.elapsed,frame.tick)
  }}
 }
} satisfies Thing
