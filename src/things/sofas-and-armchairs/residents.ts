import {createActions,fittedSeat,keyOf,type Placement,type Query} from '../smart-object-actions/index.ts'
import type {Definition,fit} from '../furniture-asset-contract/index.ts'
import type {controller} from './motion.ts'

// The household supplies the route and schedule. SmartActions holds the whole
// resource set while the furniture binding owns physical contact and release.
export function residents(id:string,def:Definition,layout:ReturnType<typeof fit>,level:number,
 motion:ReturnType<typeof controller>,access:(actor:string)=>boolean,usable:(target:string)=>boolean){
 const owner='sofas-and-armchairs',actions=createActions(access)
 const tokens=new Map<string,string>(),serials=new Map<string,number>()
 const queue=new Map<string,{target:string,at:number,serial:number,end?:number,route:()=>number|undefined}>()
 let serial=0
 actions.define(owner,['sit','lie'].map(verb=>({
  id:owner+'/'+verb,stay:[1,86400000],permit:q=>access(q.actor)&&(verb==='sit'||q.hands===2),
  entry:{ms:verb==='sit'?450:1590,markers:{contact:250}},loop:{ms:1000,markers:{}},
  exit:{ms:verb==='sit'?350:1490,markers:{}}
 })))
 const sites=new Map<string,Placement>()
 for(const p of def.data.points){
  if(p.verb==='use')continue
  const match={id:id+'/'+p.id,point:p.id,part:p.part,level,revision:1,handler:p.handler,profile:'adult',verbs:[owner+'/'+p.verb]}
  const point=layout.points.find(a=>a.id===p.id)
  if(!point?.usable)continue
  let site=fittedSeat(def,layout,match)
  if(p.verb==='lie'){
   const [x,y,z]=point.targets.pelvis.center,[u,v,w]=layout.sockets.find(a=>a.id===p.entry[0])!.center
   const stance={x:u,y:v-1,z:w,yaw:0}
   site={...match,tags:['adult'],slots:[{id:p.id,frame:{x,y,z,yaw:Math.PI/2},clearance:.26,resources:[],approaches:{front:stance},exits:[stance]}]}
  }
  if(!site)continue
  site.slots[0].resources=p.spaces.map(space=>JSON.stringify([id,space]))
  actions.place(owner,[site])
  actions.bind(keyOf(owner,site),1,{ready:()=>true,clear:()=>usable(p.id)})
  sites.set(p.id,site)
 }
 function decide(actor:string,target:string,end?:number,route=()=>0 as number|undefined){
  const site=sites.get(target),time=motion.snapshot().time
  if(!site||actor==='player'||tokens.has(actor)||!access(actor)||end!==undefined&&end<=time)return false
  const query:Query={actor,origin:Object.values(site.slots[0].approaches)[0],level,radius:2,destination:keyOf(owner,site),
   access:true,hands:2,stay:Math.max(1,(end??time+60000)-time),route}
  const choice=actions.offers(query)[0]
  if(!choice)return false
  const serial=(serials.get(actor)??0)+1
  serials.set(actor,serial)
  const token=actions.request({query,choice,producer:owner,serial,tick:time})
  actions.dispatch(time,time)
  if(actions.status(token)?.phase!=='reserved'||!motion.begin(actor,target,choice.distance,end)){
   actions.cancel(token);return false
  }
  tokens.set(actor,token);return true
 }
 function update(){
  const {actors,time}=motion.snapshot()
  for(const [actor,token] of tokens)if(!actors.some(a=>a.actor===actor)){actions.cancel(token);tokens.delete(actor)}
  for(const [actor,q] of [...queue].sort(([a,x],[b,y])=>x.at-y.at||a.localeCompare(b)||x.serial-y.serial)){
   if(!access(actor)||q.route()===undefined||q.end!==undefined&&q.end<=time||decide(actor,q.target,q.end,q.route))queue.delete(actor)
  }
 }
 return {decide,update,wait(actor:string,target:string,route:()=>number|undefined,end?:number){
  if(actor==='player'||!sites.has(target)||queue.has(actor)||tokens.has(actor)||!access(actor)||route()===undefined)return false
  queue.set(actor,{target,end,route,at:motion.snapshot().time,serial:++serial});return true
 },withdraw(actor:string){queue.delete(actor);motion.interrupt(actor)},dispose:actions.stop}
}
