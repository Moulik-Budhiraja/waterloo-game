import {stableSeed} from '../character-animation/layers.ts'

export type Point=readonly [number,number]
export type Venue='office'|'bar'|'restaurant'
export type Zone={kind:'campus'|'patio'|'medical'|'school'|'sports'|'playground'|'recreation'|'hospital'|'government'|'restricted',
  polygon:readonly Point[],buffer?:number}
export type Ground={doors:readonly Point[],zones:readonly Zone[],permitted:boolean,source:string,
  diningKnown:boolean,clearance:number,designated?:boolean,hardscape:boolean,blocked?:boolean}
export const minute=60000
export const draw=(channel:string,id:string)=>(stableSeed('smoking-and-vaping/'+channel,id)>>>0)%1000
export function habit(value:number,historical=false){
  const [paper,pod,both]=historical?[161,171,192]:[94,129,145]
  return value<paper?'paper':value<pod?'pod':value<both?'both':'neither'
}
export function product(value:number,choice:number){
  const type=habit(value)
  return type==='both'?choice<500?'paper':'pod':type
}
export function opportunities(start:number,end:number,patron=false){
  const slots:number[]=[]
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end-start>2*24*60*minute)return slots
  for(let t=start+(patron?30:120)*minute;t+10*minute<=end;t+=180*minute){
    slots.push(t)
    if(patron)break
  }
  return slots
}
export type Pause={actor:string,site:string,service:string,exit:string,opportunity:string,day:string,
  start:number,end:number,now:number,age?:number,alive:boolean,released:boolean,open:boolean,
  confirmed:boolean,attendance:number,habit:number,previous?:number,starts:number,out:number,back:number}
export function refusal(p:Pause){
  if(!p.actor||!p.alive||p.age===undefined||!Number.isInteger(p.age)||p.age<19)return 'age'
  if(!p.confirmed)return 'unconfirmed use'
  if(!p.released)return 'on duty'
  if(!p.open)return 'closed entrance'
  if(habit(p.habit)==='neither')return 'habit'
  if(p.attendance>=400)return 'attendance'
  if(p.starts>=3)return 'daily limit'
  if(p.previous!==undefined&&p.now-p.previous<90*minute)return 'cooldown'
  if(![p.start,p.end,p.now].every(Number.isSafeInteger)||p.now<p.start||p.now>=p.end-2*minute||
    ![p.out,p.back].every(x=>Number.isFinite(x)&&x>=0)||p.back>120||
    p.now+(p.out+p.back+60)*1000>p.end||p.now+(p.out+60)*1000>p.end-2*minute)return 'deadline'
}
export const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function boundary([x,z]:Point,polygon:readonly Point[]){
  let d=Infinity,inside=false
  for(let i=0;i<polygon.length;i++){
    const [a,b]=polygon[i],[c,e]=polygon[(i+1)%polygon.length]
    if((b>z)!==(e>z)&&x<a+(c-a)*(z-b)/(e-b))inside=!inside
    const u=c-a,v=e-b
    const f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
    d=Math.min(d,Math.hypot(x-a-f*u,z-b-f*v))
  }
  return inside?0:d
}
export function exclusion(point:Point,g:Ground){
  for(const z of g.zones){
    const radius=['school','recreation','playground','sports'].includes(z.kind)?20:['medical','patio'].includes(z.kind)?9:0
    const d=boundary(point,z.polygon)
    if(!Number.isFinite(d)||!(d>Math.max(radius,z.buffer??0)+.30+1e-8))return z.kind
  }
  if(!g.permitted||!g.source||!g.diningKnown)return 'restricted'
  if(!g.doors.length||g.doors.some(d=>!(distance(d,point)>=6.3-1e-8)))return 'entrance'
  if(g.blocked||!g.hardscape||!(g.clearance>=1.8))return 'missing support'
}
export type Spot={point:Point,designated:boolean,wind:number,length:number}
export function candidates(exit:Point,inspect:(p:Point)=>Spot|undefined){
  const options:Spot[]=[]
  for(let x=Math.ceil(2*exit[0]-60);x<=2*exit[0]+60;x++){
    for(let z=Math.ceil(2*exit[1]-60);z<=2*exit[1]+60;z++){
      const p:Point=[x/2,z/2],d=distance(p,exit)
      if(d<6.3||d>30)continue
      const v=inspect(p)
      if(v)options.push(v)
    }
  }
  return options.sort((a,b)=>Number(b.designated)-Number(a.designated)||a.wind-b.wind||a.length-b.length||
    a.point[0]-b.point[0]||a.point[1]-b.point[1])
}
export function capacity(rows:readonly {actor:string,exit:string,point:Point,radius:number,slots:number}[],
  actor:string,exit:string,point:Point,radius:number,slots:number,loose:number){
  if(rows.some(r=>r.actor===actor))return 'busy'
  if(rows.length>=8||rows.filter(r=>r.exit===exit).length>=2||
    loose+slots+rows.reduce((s,r)=>s+r.slots,0)>32)return 'capacity'
  if(rows.some(r=>distance(point,r.point)<Math.max(.7,radius+r.radius+.1)-1e-8))return 'occupied'
}
export type Status='restricted'|'unconfirmed use'|'missing support'|'missing people'|'missing route'|'eligible'
export function auditStatus(allowed:boolean,confirmed:boolean,support:boolean,people:boolean,route:boolean){
  const failed:Status[]=[]
  if(!allowed)failed.push('restricted')
  if(!confirmed)failed.push('unconfirmed use')
  if(!support)failed.push('missing support')
  if(!people)failed.push('missing people')
  if(!route)failed.push('missing route')
  return {status:failed[0]??'eligible',failed}
}
