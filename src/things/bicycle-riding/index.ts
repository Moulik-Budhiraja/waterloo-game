import {Wheel,approach} from './contact.ts'
import type {Patch} from './contact.ts'
export const rows={
 road:{v:35/3.6,a:2.4,mass:90}, cargo:{v:5,a:1.35,mass:150},
 hybrid:{v:7,a:1.9,mass:100}, rental:{v:5.55,a:1.6,mass:100}
}
export type Profile=keyof typeof rows
export type Levels={pedal:number,brake:number,steer:number,throttle?:number}
const dt=1/120,loss=.012*9.81,bank=Math.atan(6/9.81)
export class BicycleService {
 profile:Profile='rental'
 fixed=false
 single=false
 highLift=false
 wheelbase=1.14
 radii=[.35,.35]
 get impulse(){return this.highLift?2.943:this.profile==='cargo'?1.962:2.4525}
 gear=1
 phase=0
 rpm=0
 steer=0
 bar=0
 lean=0
 foot=0
 ticks=0
 carry=0
 stopping=false
 inhibit=false
 bench=false
 mass?:number
 onSolve?:()=>void
 wheels=[new Wheel(),new Wheel()]
 patches?:Patch[]
 obstacle?:{distance:number,height:number}
 offset=0
 balance=0
 air=false
 height=0
 vertical=0
 pitch=0
 compress=0
 dip=0
 fallen=0
 fallTicks=0
 lifting=0
 locked=false
 touching=false
 metres=0
 chain=true
 events:{tick:number,name:string,value:number}[]=[]
 event(name:string,value=0){
  this.events.push({tick:this.ticks,name,value})
  if(this.events.length>128)this.events.shift()
 }
 hop(speed:number){
  if(this.compress||this.air||speed<1||this.stopping||this.wheels.some(w=>!w.down||w.skidding))return this.event('refused')
  this.compress=18;this.event('compress')
 }
 cancel(){
  if(this.compress)this.event('cancelled')
  this.compress=0
 }
 stop(){this.cancel();this.stopping=true;this.inhibit=true}
 motion(speed:number,distance:number,brake:number){
  this.metres+=distance
  for(const [i,w] of this.wheels.entries()){
   if(!this.air)w.spin=w.locked?0:distance/this.radii[i]*120
   else if(i&&brake)w.spin=0
   w.roll+=w.spin/120
  }
  if(this.air){
   this.height+=this.vertical*dt-4.905*dt*dt
   this.vertical-=9.81*dt
   this.dip=Math.max(0,this.vertical/(this.impulse))
  }else{
   this.dip=approach(this.dip,this.compress?1:0,1/18)
   if(this.compress&&--this.compress===0){
    if(speed<1||this.wheels.some(w=>w.skidding||!w.down)){this.event('cancelled');return}
    this.air=true;this.vertical=this.impulse
    for(const w of this.wheels)w.detach()
    this.event('takeoff',speed)
   }
  }
 }
 land(y:number){
  this.height=y;this.vertical=0;this.air=false
  this.event('land',y);this.event('grounded')
 }
 impact(speed:number){
  if(!this.touching)this.event('impact',speed)
  this.touching=true
  return speed>=4
 }
 fall(side:number){
  this.cancel()
  this.fallen=side<0?-1:1;this.fallTicks=0
  this.air=this.stopping=this.inhibit=false
  this.vertical=this.offset=this.dip=this.balance=this.lean=this.steer=this.bar=this.rpm=0
  for(const [i,w] of this.wheels.entries())if(w.detach())this.event('skid-end',i)
  this.event('crash',this.fallen)
 }
 advance(seconds:number,solve:()=>void){
  this.carry+=seconds*120
  while(this.carry>=1-1e-9){this.carry--;solve();this.onSolve?.()}
 }
 step(speed:number,input:Levels,limit:number,grade=0){
  this.ticks++
  const {v,a,mass}=rows[this.profile],q=speed/v
  this.steer=approach(this.steer,input.steer,1/15)
  this.bar=this.steer*Math.min(.52,Math.atan2(6*this.wheelbase,speed*speed))
  if(this.air)return {speed,travel:speed*dt,yaw:0,turns:0,powered:false}
  if(!this.single&&!this.wheels.some(w=>w.skidding)){
   if(q>=(this.gear===1?.37:.65)&&this.gear<3)this.gear++
   else if(q<(this.gear===3?.55:.30)&&this.gear>1)this.gear--
  }
  const brake=this.stopping||(!speed&&(!(input.pedal||input.throttle)||this.inhibit))?1:input.brake
  if(!input.pedal)this.inhibit=false
  const pedal=!this.chain||brake||this.inhibit||q>1.2?0:input.pedal
  const lateral=speed*speed*Math.tan(this.bar)/this.wheelbase
  const target=Math.atan(lateral/9.81)
  this.lean=approach(this.lean,target,bank/(Math.abs(target)<Math.abs(this.lean)?30:18))
  const factor=Math.max(.5,Math.min(1.25,mass/(this.mass??mass)))
  const effort=brake||this.inhibit?0:Math.max(pedal,input.throttle??0)
  const drive=Math.min(effort*(a*[1,.8,.6][this.gear-1]*factor+loss),speed>limit?0:(limit-speed)/dt+loss)
  const [front,rear]=this.wheels,up=Math.cos(grade)
  const f=front.force(front.brake?-3*brake:0,lateral/2,speed,!!brake&&front.brake,false,up)
  const r=rear.force(drive-(rear.brake?3*brake:0),lateral/2,speed,!!brake&&rear.brake,true,up)
  if(f.event)this.event(f.event,0)
  if(r.event)this.event(r.event,1)
  const missed=lateral-f.side-r.side
  this.balance=speed>=2&&Math.abs(missed)>=4?this.balance+1:0
  const slip=front.skidding||rear.skidding?-.35*missed/6:0
  this.offset=approach(this.offset,this.offset*slip<0?0:slip,.35/(Math.abs(slip)>Math.abs(this.offset)?15:30))
  const accel=f.long+r.long-(loss+9.81*(front.drag+rear.drag)/2)*up-9.81*Math.sin(grade)
  const time=accel<0?Math.min(dt,speed/-accel):dt
  const next=time<dt?0:Math.max(0,speed+accel*time)
  const travel=(speed+next)*time/2
  const yaw=speed?-(f.side+r.side)*time/speed:0
  const development=.6*v*(this.single?1:[.34,.6,1][this.gear-1])
  this.rpm=this.fixed?60*next/development:pedal?Math.min(120,60*next/development):0
  return {speed:next,travel,yaw,turns:this.fixed?travel/development:pedal?Math.min(2*dt,travel/development):0,powered:drive>0}
 }
 commit(speed:number,turns:number){
  this.phase+=turns*2*Math.PI
  if(!speed){this.stopping=false;this.rpm=0}
  this.foot=approach(this.foot,speed?0:1,1/18)
 }
}
