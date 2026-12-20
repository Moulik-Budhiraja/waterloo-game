import {ticket,type road} from './adapters.ts'
import type {Controller} from './index.ts'
import type {Settings} from './fixed.ts'
import type {Approach} from './turns.ts'
import {type Group} from './plan.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Navigation} from '../navigation/index.ts'

export function controls(ctx:Context,c:Controller,nav:Navigation,adapter:ReturnType<typeof road>){
 const {heads,site,walks}=c.plan
 const events:unknown[]=[]
 let origin=c.phase.instant,frozen=false,elapsed=0
 const stop=c.on('*',e=>events.push(e))
 function reset(group:Group=0,settings:Settings={}){
  adapter.reset();events.length=0
  c.reset(origin,group,false,settings)
  nav.elapsed=elapsed=0
 }
 const inspect=()=>({view:c.controllerAt(),walks:walks.map(id=>c.aspect(id,'walk')),
  lens:heads.map(h=>[h.id,ctx.gfx.junctionLens.value[h.slot]]),occupied:c.occupancy()})
 return {
  get ready(){return c.ready},get frozen(){return frozen},service:c,
  reset,pin(instant:number){origin=instant;reset()},
  freezeActors(v=true){frozen=v;ctx.controls.clear()},
  setPlan(group:Group,settings:Settings={}){reset(group,settings)},
  injectDetector(id:string,name:string,body:Approach|null,bike=false){
   return c.detect({...ticket(c,id,name,'fixture'),role:bike?'ride':'drive'},id,body)
  },
  train:c.requestRail.bind(c),handoff:c.handoff.bind(c),
  fail:c.fault.bind(c),stage:c.stagePlans.bind(c),
  reload(data=c.save()){c.restore(data,true);return c.controllerAt()},
  skip(ms:number){c.step(ms/1000);elapsed+=ms;nav.elapsed=elapsed/1000},
  place:(id:string,name:string)=>ticket(c,id,name,'fixture'),
  request:(id:string,name:string)=>c.call(id,ticket(c,id,name,'fixture')),
  occupancy:(id:string,name:string,present:boolean)=>c.observe(ticket(c,id,name,'fixture'),id,present),
  advanceTo(ms:number){
   if(!Number.isSafeInteger(ms)||ms<elapsed)throw Error('Invalid fixture time')
   while(elapsed<ms){
    const next=Math.min(ms,(Math.floor(elapsed*60/1000+1e-8)+1)*1000/60)
    c.step((next-elapsed)/1000);elapsed=next
   }
   nav.elapsed=ms/1000
   if(c.phase.instant!==origin+ms)throw Error('Clock drift')
  },
  inspect,views:()=>({site,eye:ctx.camera.position.toArray(),fov:ctx.camera.fov}),
  trace:()=>structuredClone(events),stats:()=>c.stats(),stop
 }
}
