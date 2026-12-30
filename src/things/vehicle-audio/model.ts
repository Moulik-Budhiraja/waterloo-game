import {random} from '../../geo.ts'
import {roll,type Tyre} from '../ground-material-behaviour/rolling.ts'
import type {Point} from '../audio-system/index.ts'
import type {Roll} from '../../sound.ts'

export const bank={
  four:[4,.045,.08,1,.60,.35,.25],v6:[6,.05,.18,1,.38,.56,.16],
  v8:[8,.06,.68,1,.47,.24,.15],diesel:[6,.075,.40,1,.85,.70,.55]
}
export type Drive={
  profile?:keyof typeof bank,cylinders?:4|6|8,rpm:number,load:number,turbo?:boolean,shifting?:boolean,
  electric?:boolean,regen?:number,warning?:boolean,gear:'drive'|'reverse'|'neutral'|'park',speed:number,
  closing?:number,ready:boolean
}
export type Sample=Drive & import('./events.ts').Equipment & {
  id:string,generation:number,time:number,serial:number,point:Point,yaw:number,halfLength:number,
  braking?:boolean,duty?:number,sockets?:Record<string,Point>,model?:{id:string,revision:number,release?:number},
  openings?:readonly number[],glass?:readonly string[],inferred?:boolean,
  occupied?:boolean,wheels:readonly Tyre[],contact?:Point,bumper?:Point,velocity?:Point
}
const unit=(x:number)=>Math.max(0,Math.min(1,x))
export function inferred(speed:number,load:number,diesel=false){
  const v=Math.abs(speed),ratio=speed<0||v<10?1:v<20?.6:.4
  const rpm=Math.min(6000,750+250*v*ratio+600*unit(load))
  return diesel?Math.max(650,rpm*.5):rpm
}
export function contact(wheels:readonly Tyre[],speed:number,base=roll(wheels,speed)){
  const slush=wheels.reduce((sum,w)=>sum+(w.down&&w.feel?w.feel.slush*(1-w.feel.ice):0),0)
  return {...base,hiss:base.hiss+.6*slush/(wheels.length||1)*unit(Math.abs(speed)/14)}
}
export type Cabin={motor?:number,tread?:number,warning?:number}
export function multiplier(x?:number){return x!==undefined&&Number.isFinite(x)?unit(x):1}
export function targets(d:Drive,road:Roll,cabin?:Cabin){
  const motor=multiplier(cabin?.motor)
  const {profile,ready,gear}=d,v=Math.abs(d.speed),p=unit(v/14),q=unit(v/40)
  const ratio=343/(343-Math.max(-70,Math.min(70,d.closing??0)))
  const l=d.shifting?0:unit(d.load),[n,idle,...row]=bank[profile??'four']
  const firing=ready&&profile?Math.min(9600,Math.abs(d.rpm))*(profile==='diesel'?d.cylinders??n:n)/120:0
  const engine=firing?motor*idle*(1+3*l):0,sum=row.reduce((s,x)=>s+x)
  const harmonics=row.map((x,i)=>engine*x*(i<3?1:.25+.75*l)/sum)
  const turbo=firing&&d.turbo?.035*l*l*motor:0
  const ev=ready&&d.electric,whine=ev?motor*q*(.04+.08*unit(Math.abs(d.regen??d.load))):0
  const hum=ev&&!firing&&d.warning&&(gear==='drive'||gear==='reverse')?.08*multiplier(cabin?.warning)*unit((8-v)/3):0
  const b=(.042+.156*p)*multiplier(cabin?.tread),tread=b*Math.max(road.gain,road.hiss,road.grit.rate?1:0)
  return {firing:firing*ratio,harmonics,engine,turbo,turboHz:(700+1800*l)*ratio,
    whine,whineHz:(300+2100*q)*ratio,hum,humHz:(220+10*Math.min(8,v))*ratio,
    motor:Math.max(engine,turbo,whine,tread),skid:b*(road.skid?.gain??0),b,rate:(.617+.847*p)*ratio,road}
}
export type Targets=ReturnType<typeof targets>
export function programme(id:string,zero=false){
  let hash=2166136261
  for(const byte of new TextEncoder().encode(id))hash=Math.imul(hash^byte,16777619)
  const rng=random(hash),phase=zero?0:rng()
  return {hash,shaft:phase,whine:phase,turbo:phase,hum:phase,noise:zero?0:rng()*3.513,elapsed:0}
}
export type Phase=ReturnType<typeof programme>
export function advance(p:Phase,q:Targets,dt:number){
  p.elapsed+=dt
  p.shaft=(p.shaft+q.firing*dt)%2
  p.whine=(p.whine+q.whineHz*dt)%1
  p.turbo=(p.turbo+q.turboHz*dt)%1
  p.hum=(p.hum+q.humHz*dt)%2
  p.noise=(p.noise+q.rate*dt)%3.513
}
