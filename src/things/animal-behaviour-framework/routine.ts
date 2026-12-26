import {along,distance,heading,type Point,type Escape} from './escape.ts'
import type {Species} from './species.ts'
import type {Figure} from './gauge.ts'
import type {Provider} from './habitat.ts'

export type Group={id:string,home:Point,spacing:number,kind:string,members:readonly string[]}
export type Food=Point&{id:string,class:string,bites:number,bite?:(id:string)=>void}
export type Needs={home?:Point,group?:string,hunger?:number,tiredness?:number}
export type Member=Figure&{id:string,escape:Escape,options:Needs,life:Life}
const unit=(n:number)=>Math.min(1,Math.max(0,n))
export function activity(r:Species,sun:number,wet:boolean){
 const day=unit((sun+6)/6)
 const value=r.active==='twilight'?1-.6*unit((sun-10)/5)-.5*unit((-6-sun)/5):.1+.9*(r.active==='day'?day:1-day)
 return value*(wet&&!['duck','goose','frog'].includes(r.id)?.5:1)
}
export function centre(rows:Point[]){
 return {x:rows.reduce((v,p)=>v+p.x,0)/rows.length,z:rows.reduce((v,p)=>v+p.z,0)/rows.length}
}
export const nearest=(a:Member,rows:Member[])=>rows.filter(b=>b!==a).sort((b,c)=>distance(a,b)-distance(a,c)).slice(0,7)
export function steer(a:Member,goal:Point,rows:Member[],spacing:number){
 const near=nearest(a,rows)
 if(!near.length)return heading(a,goal)
 const h=heading(a,goal),c=heading(a,centre(near))
 let x=Math.cos(h)+.8*Math.cos(c),z=Math.sin(h)+.8*Math.sin(c)
 for(const b of near){
  x-=Math.sin(b.yaw)/near.length;z-=Math.cos(b.yaw)/near.length
  if(distance(a,b)<spacing){
   const t=heading(b,a)
   x+=1.5*Math.cos(t);z+=1.5*Math.sin(t)
  }
 }
 return Math.atan2(z,x)
}
export class Life{
 hunger:number
 tired:number
 home:Point
 act=''
 due=0
 next=0
 rest=0
 wake=0
 patch?:Point
 stepEnd=0
 goal?:Point
 yieldTo?:Point
 meal?:Food
 constructor(p:Point,o:Needs){
  this.home=o.home??{x:p.x,z:p.z};this.hunger=unit(o.hunger??0);this.tired=unit(o.tiredness??0)
 }
 advance(dt:number,a:Member){
  this.hunger=unit(this.hunger+dt*(a.r.mass<1?.25:.1)/3600)
  this.tired=unit(this.tired+dt*(['sleep','rest'].includes(a.state)?-.125:.06)/3600)
 }
 interrupt(){this.rest=this.next=this.due=0;this.act='';this.goal=undefined}
 awaken(a:Member,time:number){
  this.interrupt();this.wake=time+.6;a.state='awake';a.escape.env.event('wake')
 }
 look(a:Member,time:number){
  this.goal=undefined;a.state='headUp';this.due=time+(1+a.escape.env.random())*(a.escape.ignored?2:1)
 }
 tick(a:Member,t:number,dt:number,rows:Member[],spacing:number,light:number,grass:(p:Point)=>boolean,bite:(f:Food)=>void){
  const {env}=a.escape,mid=rows.length?centre(rows):a
  const walk=(goal:Point)=>{
   const d=distance(a,goal)
   if(d<.01)return false
   for(const angle of [0,.61,-.61,1.27,-1.27]){
    const h=heading(a,goal)+angle,p=along(a,h,Math.min(d,dt*a.r.walk))
    if(rows.some(b=>b!==a&&distance(b,p)<spacing*.75&&distance(b,p)<distance(a,b)))continue
    if(!env.clear(a,p,'walk',0))continue
    Object.assign(a,p,{yaw:-Math.PI/2-h,y:env.floor(p.x,p.z),state:'walk'})
    return true
   }
   return false
  }
  if(this.yieldTo){
   if(distance(a,this.yieldTo)<1.5&&walk(along(this.yieldTo,heading(this.yieldTo,a),1.51)))return
   this.yieldTo=undefined
  }
  if(t>=this.next){
   this.next=t+.5
   if(!this.meal&&this.hunger*light>.15&&a.r.food.includes('grass')){
    if(grass(a))this.patch={x:a.x,z:a.z}
    else if(!this.patch||!grass(this.patch)){
     this.patch=undefined
     search:for(let d=2;d<=40;d+=2)for(let i=0;i<12;i++){
      const p=along(a,i*Math.PI/6,d)
      if(grass(p)&&env.clear(a,p,'walk',0)){this.patch=p;break search}
     }
    }
   }
   const feed=this.meal||this.patch
   const scores:Record<string,number>={feed:feed?this.hunger*light:0,rest:this.tired*(1.2-light),groom:.15,drift:distance(a,mid)>4*spacing?.2:0}
   if(this.act&&scores[this.act])scores[this.act]+=.1
   const best=Object.keys(scores).sort((x,y)=>scores[y]-scores[x])[0]
   if(best!==this.act){this.interrupt();this.act=best}
  }
  if(this.act==='rest'){
   if(distance(a,this.home)>.1&&(!rows.length||distance(a,this.home)>spacing*Math.sqrt(rows.length))){
    if(walk(this.home))return
    a.state='calm';this.rest=0;return
   }
   this.rest+=dt
   const state=this.rest>=60-1e-7?'sleep':'rest'
   if(state!==a.state){a.state=state;env.event(state)}
  }else if(this.act==='drift'){
   walk(along(a,steer(a,mid,rows,spacing),spacing))
  }else if(this.act==='feed'){
   if(this.meal&&distance(a,this.meal)>.32){this.due=0;walk(this.meal);return}
   if(!this.meal&&(!a.r.food.includes('grass')||!grass(a))){
    if(this.patch&&walk(this.patch))return
    this.patch=undefined;this.interrupt();a.state='calm';return
   }
   if(t<this.due)return
   if(a.state==='feed'){this.look(a,t);return}
   if(a.state==='headUp'){
    this.hunger=unit(this.hunger-.02)
    if(this.meal){
     bite(this.meal)
     if(!this.meal){a.state='calm';return}
    }
    else{
     const dest=along(a,env.random()*Math.PI*2,1)
     this.stepEnd=t+1.5/a.r.walk
     this.goal=along(a,steer(a,dest,rows,spacing),.3+1.2*env.random())
    }
   }
   if(this.goal&&t<this.stepEnd&&grass(this.goal)&&walk(this.goal)){a.state='headDown';return}
   this.goal=undefined;a.state='feed'
   this.due=t+(4+6*env.random())*(1+.1*Math.min(6,Math.max(0,rows.length-1)))
   env.event('feed')
  }else a.state='groom'
 }
}
export class Meals{
 providers=new Set<Provider<Food>>()
 claims=new Map<string,{owner:Member,until:number,left:number}>()
 refresh(rows:Member[],time:number){
  const found=new Map<string,Food>()
  for(const a of rows){
   a.life.meal=undefined
   for(const p of this.providers)for(const f of p.near(a.x,a.z,40))if(f.bites>0)found.set(f.id,f)
  }
  for(const id of this.claims.keys())if(!found.has(id))this.claims.delete(id)
  for(const f of found.values()){
   const candidates=rows.filter(a=>a.life.hunger>.15&&!a.life.meal&&distance(a,f)<=40&&(f.class==='food'||a.r.food.includes(f.class)))
    .sort((a,b)=>distance(a,f)-distance(b,f))
   const old=this.claims.get(f.id)
   let owner=old&&old.until>time&&candidates.includes(old.owner)?old.owner:candidates[0]
   if(!owner||old?.left===0)continue
   for(const b of candidates)if(b.r.mass>=2*owner.r.mass)owner=b
   for(const b of candidates)if(b!==owner&&owner.r.mass>=2*b.r.mass&&distance(b,f)<1.5)b.life.yieldTo=f
   owner.life.meal=f
   this.claims.set(f.id,{owner,until:old?.owner===owner&&old.until>time?old.until:time+10,left:Math.min(old?.left??Infinity,f.bites)})
  }
 }
 bite(f:Food,a:Member){
  const claim=this.claims.get(f.id)
  if(claim?.owner===a&&claim.left>0){
   claim.left--;f.bite?.(a.id)
   if(!claim.left){a.life.meal=undefined;a.life.interrupt()}
  }
 }
}

export function alarmTimes(first:Member,rows:Member[],time:number){
 const times=new Map([[first,time]]),pending=new Set(rows)
 while(pending.size){
  const a=[...pending].sort((a,b)=>(times.get(a)??Infinity)-(times.get(b)??Infinity))[0]
  const start=times.get(a)
  if(start===undefined)break
  pending.delete(a)
  for(const b of nearest(a,rows))if(pending.has(b)&&distance(a,b)<=15){
   times.set(b,Math.min(times.get(b)??Infinity,time+.075,start+.025*a.escape.env.random()))
  }
 }
 return times
}
export class Flock{
 unattended=0
 trip?:{leader:Member,origin:Point,landing:Point,departure:Map<Member,number>,slots:Map<Member,Point>,back:number,returning:boolean}
 tick(rows:Member[],time:number,dt:number,safe:(p:Point)=>boolean,unsafe:(p:Point)=>boolean){
  if(rows.length>=4&&rows.every(a=>a.state==='feed'||a.state==='headDown')){
   this.unattended+=dt
   if(this.unattended>=1-1e-8){
    const mid=centre(rows),edge=rows.reduce((a,b)=>distance(a,mid)>distance(b,mid)?a:b)
    edge.life.look(edge,time);this.unattended=0
   }
  }else this.unattended=0
  if(!this.trip){
   const leader=rows.find(a=>a.escape.phase==='load'&&a.escape.site?.kind==='air')
   if(!leader)return
   const e=leader.escape,departure=alarmTimes(leader,rows,e.since),birds=[...departure.keys()]
   const origin=centre(birds),slots=new Map(birds.map(a=>[a,{x:a.x,z:a.z}]))
   let landing:Point|undefined
   search:for(const d of [24,32,40,48,56])for(const turn of [0,.61,-.61,1.27,-1.27,1.9,-1.9,Math.PI]){
    const p=along(origin,e.away+turn,d)
    if(e.threats.some(v=>distance(v,p)<=v.A))continue
    if(birds.every(a=>{
     const q={x:p.x+a.x-origin.x,z:p.z+a.z-origin.z}
     return safe(q)&&a.escape.env.clear(a,q,'air',0)
    })){landing=p;break search}
   }
   if(!landing)return
   this.trip={leader,origin,landing,departure,slots,back:time+60+120*e.env.random(),returning:false}
  }
  const trip=this.trip,{departure,leader,origin,landing,slots}=trip
  if(!trip.returning&&unsafe(origin))trip.back=time+60+120*leader.escape.env.random()
  for(const [a,due] of departure){
   if(!rows.includes(a)){departure.delete(a);continue}
   const e=a.escape
   if(time<due&&e.phase!=='load')continue
   if(a.state==='sleep'){a.life.awaken(a,time);departure.set(a,time+.6);continue}
   if(time+1e-8<a.life.wake)continue
   const start=slots.get(a)!
   const p=trip.returning?start:{x:landing.x+start.x-origin.x,z:landing.z+start.z-origin.z}
   e.site={...p,id:'flock',kind:'air'}
   e.target=leader.escape.target;e.due=Math.min(time,due)+.05
   if(e.phase!=='load')e.enter('load',e.due-.05)
   departure.delete(a)
  }
  if(departure.size)return
  const landed=[...slots.keys()].filter(a=>rows.includes(a))
  if(!landed.length){this.trip=undefined;return}
  if(landed.some(a=>['load','flee'].includes(a.escape.phase)))return
  if(trip.returning){this.trip=undefined;return}
  if(time<trip.back||!landed.every(a=>safe(slots.get(a)!)&&a.escape.env.clear(a,slots.get(a)!,'air',0)))return
  trip.returning=true
  for(const a of landed)departure.set(a,time)
 }
}
