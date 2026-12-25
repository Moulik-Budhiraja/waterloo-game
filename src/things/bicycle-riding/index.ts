export const rows={
 road:{v:35/3.6,a:2.4,mass:90}, cargo:{v:5,a:1.35,mass:150},
 hybrid:{v:7,a:1.9,mass:100}, rental:{v:5.55,a:1.6,mass:100}
}
export type Profile=keyof typeof rows
export type Levels={pedal:number,brake:number,steer:number}
const dt=1/120,loss=.012*9.81,bank=Math.atan(6/9.81)
const approach=(x:number,y:number,d:number)=>x+Math.max(-d,Math.min(d,y-x))
const pair=(forward:number,side:number)=>{
 const scale=3.924/Math.max(3.924,Math.hypot(forward,side))
 return [forward*scale,side*scale]
}
export class BicycleService {
 profile:Profile='rental'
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
 stop(){this.stopping=true;this.inhibit=true}
 advance(seconds:number,solve:()=>void){
  this.carry+=seconds*120
  while(this.carry>=1-1e-9){this.carry--;solve();this.onSolve?.()}
 }
 step(speed:number,input:Levels,limit:number,grade=0){
  this.ticks++
  const {v,a,mass}=rows[this.profile],q=speed/v
  if(q>=(this.gear===1?.37:.65)&&this.gear<3)this.gear++
  else if(q<(this.gear===3?.55:.30)&&this.gear>1)this.gear--
  const brake=this.stopping||(!speed&&(!input.pedal||this.inhibit))?1:input.brake
  if(!input.pedal)this.inhibit=false
  const pedal=brake||this.inhibit||q>1.2?0:input.pedal
  this.steer=approach(this.steer,input.steer,1/15)
  this.bar=this.steer*Math.min(.52,Math.atan2(6*1.14,speed*speed))
  const lateral=speed*speed*Math.tan(this.bar)/1.14
  const target=Math.atan(lateral/9.81)
  this.lean=approach(this.lean,target,bank/(Math.abs(target)<Math.abs(this.lean)?30:18))
  const factor=Math.max(.5,Math.min(1.25,mass/(this.mass??mass)))
  const drive=Math.min(pedal*(a*[1,.8,.6][this.gear-1]*factor+loss),speed>limit?0:(limit-speed)/dt+loss)
  const front=pair(-3*brake,lateral/2),rear=pair(drive-3*brake,lateral/2)
  const accel=front[0]+rear[0]-loss*Math.cos(grade)-9.81*Math.sin(grade)
  const time=accel<0?Math.min(dt,speed/-accel):dt
  const next=time<dt?0:Math.max(0,speed+accel*time)
  const travel=(speed+next)*time/2
  const yaw=speed?-(front[1]+rear[1])*time/speed:0
  const development=.6*v*[.34,.6,1][this.gear-1]
  this.rpm=pedal?Math.min(120,60*next/development):0
  return {speed:next,travel,yaw,turns:pedal?Math.min(2*dt,travel/development):0,powered:drive>0}
 }
 commit(speed:number,turns:number){
  this.phase+=turns*2*Math.PI
  if(!speed){this.stopping=false;this.rpm=0}
  this.foot=approach(this.foot,speed?0:1,1/18)
 }
}
