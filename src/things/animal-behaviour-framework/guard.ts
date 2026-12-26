import {along,distance,heading,type Point,type Escape} from './escape.ts'
import type {Presence} from './index.ts'

export type Nest=Point&{id:string,species:string,y:number,parents:readonly string[],young?:readonly string[],eggs:number,laidAt:number,hatchAt:number}
type Track={P:number,x:number,z:number,leaving:number,bonus:number,walkAt?:number,seen:number,gaze:number}
export function provoke(t:Track,p:Presence,d:number,w:number,radial:number,now:number,dt:number,display:boolean){
 const facing=t.gaze<=45
 const rate=d>w?-25:20*(1-d/w)+(radial<-.3?25:0)+(radial>2.2?40:
  radial>=.2&&facing?-30:p.speed<.2&&facing?-10:0)
 const ceiling=100-70*Math.max(0,d-4)/6
 t.P=Math.max(0,Math.min(Math.max(t.P,ceiling),t.P+rate*dt))
 if(display&&d<=w&&now>=t.bonus){
  // Let a runner accelerate through walking speed before classifying the turn.
  if(radial>=.2&&t.leaving<.2)t.walkAt=now+.125
  if(radial<.2)t.walkAt=undefined
  const add=radial>2.2&&t.leaving<=2.2?70:t.walkAt!==undefined&&now>=t.walkAt&&t.gaze>110?30:0
  if(add)t.walkAt=undefined
  if(add){t.P=Math.min(100,t.P+add);t.bonus=now+5}
 }
 t.x=p.x;t.z=p.z;t.leaving=radial
}
export class Guard{
 tracks=new Map<string,Track>()
 phase='idle'
 since=0
 started=0
 cooldown=0
 speed=0
 zero=0
 P=0
 target=''
 followUp=false
 struck=false
 bluff=false
 forced=''
 origin?:Point
 aim?:Point
 half=false
 facing=0
 pursuit=0
 panic=0
 observe(p:Presence,gaze:number,time:number){
  let t=this.tracks.get(p.id)
  if(!t)this.tracks.set(p.id,t={P:0,x:p.x,z:p.z,bonus:0,leaving:0,seen:time,gaze})
  t.gaze=gaze;t.seen=time
 }
 tick(e:Escape,local:Presence[],id:string|undefined,home:Point|undefined,limit:number,now:number,dt:number,
  draws:Map<string,number>,canCharge:(id:string)=>boolean,clear:(p:Point,r:number)=>boolean,hurt:(p:Presence)=>number){
  const {a,env}=e,r=a.r
  const move=(p:Point,speed:number,stop=0)=>{
   const step=Math.min(speed*dt,distance(a,p)-stop)
   if(step<=0)return false
   const q=along(a,heading(a,p),step)
   // Reserve space for the open wings and the lowered neck when a charge stops.
   const envelope=this.phase==='charge'&&r.refuge.includes('air')?.96:.5
   if(!env.clear(a,q,'walk',0)||!clear(q,r.length*envelope))return false
   a.x=q.x;a.z=q.z;a.y=env.floor(q.x,q.z);return true
  }
  const committed=['charge','strike','standoff'].includes(this.phase)
  const corner=e.phase==='cornered'&&r.stands.includes('cornered')
  if(corner)home=this.origin??={x:a.x,z:a.z}
  const key=this.forced||(committed?this.target:id??this.target)
  const p=local.find(v=>v.id===key)
  const d=p?distance(a,p):Infinity
  if(!home&&!committed&&!this.forced&&this.phase==='idle'){
   if(r.id!=='coyote'||!p||!['adult','player','resident','person'].includes(p.kind))return false
   const t=this.tracks.get(key)
   if(!t)return false
   this.facing=t.gaze<=45?this.facing+dt:0
   if(this.facing>=2){
    if(this.facing-dt<2){
     e.memory.change(p.kind,now,1.25)
     const v={...p,d,F:d+1,A:d+1,canFlee:true}
     e.phase='idle';e.observe([v],v,heading(p,a),now,0)
    }
    this.pursuit=0;return false
   }
   if(p.speed>2.2&&t.gaze>110&&!this.pursuit)this.pursuit=now+10
   if(now>=this.pursuit){
    if(p.speed<=2.2)this.pursuit=0
    if(a.state==='follow')a.state='calm'
    return false
   }
   e.phase='idle';a.state='follow';a.yaw=Math.atan2(a.x-p.x,a.z-p.z)
   move(p,r.sprint,15);return true
  }
  if(now<this.panic)return false
  if(this.forced&&p)this.observe(p,0,now)
  for(const [k,t] of this.tracks){
   const v=local.find(q=>q.id===k)
   if(!v||now-t.seen>.55){
    t.P=Math.max(0,t.P-25*dt)
    if(!t.P)this.tracks.delete(k)
    continue
   }
   const dist=distance(a,v)
   const yaw=(v as Presence&{yaw?:number}).yaw
   if(yaw!==undefined&&dist)t.gaze=Math.acos(Math.min(1,Math.max(-1,((v.x-a.x)*Math.sin(yaw)+(v.z-a.z)*Math.cos(yaw))/dist)))*180/Math.PI
   const radial=dt?(dist-distance(a,t))/dt:0
   provoke(t,v,dist,r.warning||3,radial,now,dt,this.phase==='display')
   if(draws.has('P'))t.P=draws.get('P')!
  }
  const t=this.tracks.get(key)
  this.target=key
  if(t&&(corner||this.forced))t.P=100
  this.P=t?.P??0
  const enter=(state:string,extra?:object)=>{
   this.phase=state;this.since=now;this.speed=0;a.state=state
   env.event(state,{cause:key,d,P:this.P,...extra})
  }
  const finish=()=>{
   if(t)t.P=40
   this.P=40;this.cooldown=now+3;this.half=false
   enter('display')
  }
  e.phase='idle';e.speed=0;a.sector=undefined
  if(this.phase==='standoff'){
   if(now-this.since>=2-1e-8)finish()
   return true
  }
  if(this.phase==='strike'){
   const age=now-this.since
   if(!this.struck&&age>=.3-1e-8&&age<=.45&&p&&d<=.9+1e-6&&Math.abs(a.y-p.y)<=.8&&
     distance(p,this.aim!)<=.35&&clear(p,.1)){
    this.struck=true
    env.event('hit',{cause:key,d,P:this.P,damage:hurt(p)})
   }
   if(age>=.9-1e-8){
    if(!this.followUp&&p&&d<=.9&&t&&t.leaving<-.3&&clear(p,.1)){
     this.followUp=true;this.struck=false;this.aim={x:p.x,z:p.z}
     enter('strike',{liveFrom:now+.3,liveTo:now+.45})
    }else enter('standoff')
   }
   return true
  }
  if(!committed&&p&&t&&now-t.seen<=.55&&now>=this.cooldown&&(this.P>=100||d<limit||this.forced)&&canCharge(key)){
   this.bluff=!this.forced&&(draws.get('bluff')??env.random())<.6
   this.followUp=false;this.forced='';this.started=now;this.origin=home??{x:a.x,z:a.z}
   enter('charge',{bluff:this.bluff})
  }
  if(p&&this.phase!=='return')a.yaw=Math.atan2(a.x-p.x,a.z-p.z)
  if(this.phase==='charge'){
   if(!p||now-this.started>=6||distance(a,this.origin!)>=15||d>(r.warning||3)){finish();return true}
   const snow=r.mass<10&&env.feel().snowDepthM>.1
   this.speed=Math.min(r.sprint*(snow?.6:1),this.speed+r.acceleration*dt)
   const stop=this.bluff?1.5:Math.max(.9,r.length*.28+.28+.35)
   if(d>stop+1e-6&&!move(p,this.speed,stop)){finish();return true}
   if(distance(a,p)<=stop+1e-6){
    if(this.bluff)enter('standoff',{distance:distance(a,p)})
    else{
     this.aim={x:p.x,z:p.z};this.struck=false
     enter('strike',{d:distance(a,p),liveFrom:now+.3,liveTo:now+.45})
    }
   }
   return true
  }
  if(this.P>=30&&this.phase!=='display'){this.half=false;enter('display')}
  if(this.phase==='display'){
   this.zero=this.P?0:this.zero+dt
   a.state='display'
   if(this.half!==(this.P>=60)){this.half=!this.half;env.event(this.half?'half':'neckLow',{P:this.P,d,cause:key})}
   if(this.zero>=3){this.zero=0;enter('return')}
  }else if(this.phase==='return'){
   if(home&&distance(a,home)>.03){
    a.yaw=Math.atan2(a.x-home.x,a.z-home.z);move(home,r.walk)
   }else{enter('calm');this.phase='idle';this.origin=undefined}
  }else a.state='calm'
  return true
 }
}
