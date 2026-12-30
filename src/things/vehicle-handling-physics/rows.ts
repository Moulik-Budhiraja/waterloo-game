import type {Vec} from '../physics-and-ragdoll/shapes.ts'
import {family} from '../../road-contact.ts'
import type {Car} from '../../stalls.ts'

export type HandlingRow=Readonly<{
  downforce?:number,m:number,wb:number,front:number,h:number,track:number,R:number,μ:number,slide:number,
  sa:number,sr:number,rear:number,f:readonly [number,number],ζ:number,roll:number,
  bump:number,droop:number,brake:number,split:number,CdA:number,gov:number,
  drive:number,curve:'ice'|'na'|'diesel'|'motor',T:number,redline:number,idle:number,
  launch:number,conv:number,shift:number,eff:number,spin:number,final:number,
  gears:readonly number[],I:number,Ie:number,lock:number,rack:number
}>
// Angles in degrees. Zero denotes no governor or no combustion engine.
const catalogue=new Map<string,HandlingRow>()
export function register(name:string,r:HandlingRow){
  const refuse=(reason:string)=>({ok:false as const,reason})
  if(typeof name!=='string'||!name.trim()||!r)return refuse('missing row')
  for(const key of Object.keys(stock.sedan) as (keyof HandlingRow)[]){
    if(key==='downforce'||key==='curve'||key==='gears'||key==='f')continue
    const value=r[key]
    if(!Number.isFinite(value)||value<0||(!value&&!['gov','drive','redline','idle','launch','shift'].includes(key)))
      return refuse('invalid '+key)
  }
  if(r.downforce!==undefined&&(!Number.isFinite(r.downforce)||r.downforce<0))return refuse('invalid downforce')
  if(!['ice','na','diesel','motor'].includes(r.curve))return refuse('invalid curve')
  if(r.front<.2||r.front>.8)return refuse('front outside 0.2 to 0.8')
  if(r.drive>1||r.split>1||r.slide>1||r.eff>1)return refuse('invalid fraction')
  if(r.bump>.2||r.droop>.2||r.bump+r.droop>.36)return refuse('invalid travel')
  if(!Array.isArray(r.f)||r.f.length!==2||![...r.f].every(x=>Number.isFinite(x)&&x>0))return refuse('invalid frequency')
  if(!Array.isArray(r.gears)||!r.gears.length||![...r.gears].every((x,i)=>Number.isFinite(x)&&x>0&&(!i||x<r.gears[i-1])))
    return refuse('expected decreasing positive gears')
  if(r.curve!=='motor'&&!(r.redline>r.launch&&r.launch>=r.idle&&r.idle>0))return refuse('invalid rpm')
  if(catalogue.has(name))return refuse('duplicate row')
  const row=Object.freeze({...r,f:Object.freeze([r.f[0],r.f[1]] as const),gears:Object.freeze([...r.gears])})
  catalogue.set(name,row)
  return {ok:true as const,row}
}
const stock={
  exotic:{downforce:.8,m:1510,wb:2.72,front:0.41,h:0.45,track:1.52,R:0.34,μ:1.515,slide:0.9,sa:7,sr:0.1,rear:1.1,f:[2.2,2.4],
    ζ:0.45,roll:1.3,bump:0.08,droop:0.09,brake:1.4,split:0.62,CdA:0.7,gov:0,drive:0,curve:'na',T:470,redline:9000,
    idle:900,launch:5500,conv:1,shift:0.15,eff:0.92,spin:1.2,final:4.19,gears:[3.75,2.38,1.72,1.34,1.11,0.96,0.84],I:1.3,Ie:0.11,lock:35,rack:0.15},
  coupe:{m:1770,wb:2.72,front:0.54,h:0.5,track:1.52,R:0.34,μ:1.2,slide:0.86,sa:8,sr:0.11,rear:1.06,f:[1.75,1.85],
    ζ:0.35,roll:2.4,bump:0.1,droop:0.1,brake:1.18,split:0.66,CdA:0.78,gov:250,drive:0,curve:'ice',T:569,redline:7400,
    idle:750,launch:3200,conv:1,shift:0.3,eff:0.88,spin:2.2,final:3.55,gears:[3.66,2.43,1.69,1.32,1,0.65],I:1.3,Ie:0.16,lock:35,rack:0.15},
  sedan:{m:1305,wb:2.72,front:0.6,h:0.54,track:1.49,R:0.34,μ:1.1,slide:0.86,sa:8,sr:0.11,rear:1.05,f:[1.45,1.5],
    ζ:0.33,roll:3.8,bump:0.1,droop:0.1,brake:1.08,split:0.68,CdA:0.65,gov:0,drive:1,curve:'ice',T:174,redline:6800,
    idle:750,launch:2600,conv:1.8,shift:0.5,eff:0.9,spin:2,final:4.6,gears:[2.67,1.53,1.02,0.72,0.53],I:1.3,Ie:0.16,lock:35,rack:0.15},
  oldsedan:{m:1650,wb:2.72,front:0.62,h:0.57,track:1.49,R:0.34,μ:0.96,slide:0.86,sa:8,sr:0.11,rear:1.05,f:[1.15,1.2],
    ζ:0.22,roll:6,bump:0.11,droop:0.11,brake:0.9,split:0.7,CdA:0.75,gov:0,drive:1,curve:'ice',T:270,redline:5800,
    idle:700,launch:2200,conv:1.8,shift:0.56,eff:0.8,spin:2,final:3.1,gears:[2.92,1.57,1,0.7],I:1.3,Ie:0.16,lock:35,rack:0.15},
  hatch06:{m:1165,wb:2.72,front:0.61,h:0.56,track:1.44,R:0.34,μ:1,slide:0.86,sa:8,sr:0.11,rear:1.05,f:[1.35,1.4],
    ζ:0.26,roll:5,bump:0.1,droop:0.1,brake:0.95,split:0.7,CdA:0.8,gov:0,drive:1,curve:'ice',T:128,redline:6200,
    idle:800,launch:2600,conv:1.8,shift:0.53,eff:0.78,spin:2,final:4.5,gears:[2.875,1.568,1,0.697],I:1.3,Ie:0.16,lock:35,rack:0.15},
  ev:{m:2090,wb:2.72,front:0.48,h:0.53,track:1.61,R:0.34,μ:1.12,slide:0.86,sa:8,sr:0.11,rear:1.05,f:[1.6,1.65],
    ζ:0.35,roll:3,bump:0.1,droop:0.1,brake:1.1,split:0.62,CdA:0.62,gov:217,drive:0.42,curve:'motor',T:660,redline:0,
    idle:0,launch:0,conv:1,shift:0,eff:0.93,spin:1.2,final:9,gears:[1],I:1.3,Ie:0.05,lock:35,rack:0.15},
  suv:{m:1755,wb:2.72,front:0.58,h:0.65,track:1.61,R:0.34,μ:1,slide:0.86,sa:8,sr:0.11,rear:1.05,f:[1.4,1.45],
    ζ:0.32,roll:4.8,bump:0.1,droop:0.11,brake:0.98,split:0.68,CdA:0.86,gov:0,drive:0.75,curve:'ice',T:243,redline:6600,
    idle:700,launch:2400,conv:1.8,shift:0.45,eff:0.89,spin:2,final:3.33,gears:[5.25,3.03,1.95,1.46,1.22,1,0.81,0.67],I:1.3,Ie:0.16,lock:35,rack:0.15},
  minivan:{m:2125,wb:3.078,front:0.57,h:0.68,track:1.656,R:0.35,μ:0.95,slide:0.86,sa:8,sr:0.11,rear:1.05,f:[1.25,1.35],
    ζ:0.28,roll:5.2,bump:0.1,droop:0.11,brake:0.93,split:0.68,CdA:0.95,gov:180,drive:1,curve:'ice',T:353,redline:6400,
    idle:700,launch:2200,conv:1.7,shift:0.6,eff:0.84,spin:2,final:3.16,gears:[4.13,2.84,2.28,1.45,1,0.69],I:1.3,Ie:0.16,lock:35,rack:0.15},
  pickup:{m:2475,wb:3.683,front:0.57,h:0.76,track:1.72,R:0.4,μ:0.92,slide:0.86,sa:8,sr:0.11,rear:1.12,f:[1.3,1.6],
    ζ:0.14,roll:6.2,bump:0.13,droop:0.14,brake:0.95,split:0.66,CdA:1.25,gov:172,drive:0.35,curve:'ice',T:542,redline:6500,
    idle:650,launch:2300,conv:1.6,shift:0.45,eff:0.85,spin:1.8,final:3.31,gears:[4.7,2.99,2.15,1.77,1.52,1.28,1,0.85,0.69,0.64],I:2.6,Ie:0.16,lock:35,rack:0.15},
  boxtruck:{m:4300,wb:4,front:0.42,h:0.95,track:1.75,R:0.385,μ:0.78,slide:0.86,sa:8,sr:0.11,rear:1.08,f:[1.25,1.45],
    ζ:0.24,roll:6.5,bump:0.12,droop:0.12,brake:0.74,split:0.55,CdA:3.6,gov:137,drive:0,curve:'ice',T:600,redline:4800,
    idle:650,launch:1900,conv:1.6,shift:0.69,eff:0.83,spin:2,final:4.1,gears:[4.17,2.34,1.52,1.14,0.86,0.69],I:5,Ie:0.16,lock:40,rack:0.22},
  bus:{m:13000,wb:6.2,front:0.34,h:1.1,track:2.1,R:0.48,μ:0.74,slide:0.86,sa:8,sr:0.11,rear:1.1,f:[1.15,1.2],
    ζ:0.2,roll:7,bump:0.12,droop:0.12,brake:0.68,split:0.45,CdA:5.2,gov:100,drive:0,curve:'diesel',T:1220,redline:2200,
    idle:650,launch:1300,conv:1.8,shift:0.9,eff:0.82,spin:2,final:5.13,gears:[3.49,1.86,1.41,1,0.75,0.65],I:22,Ie:1.6,lock:40,rack:0.3},
} satisfies Record<string,HandlingRow>
for(const [name,row] of Object.entries(stock)){
  const result=register(name,row)
  if(!result.ok)throw Error(name+' '+result.reason)
}
export const rows=Object.freeze(Object.fromEntries(catalogue)) as Readonly<Record<keyof typeof stock,HandlingRow>>
export const lookup=(name:string)=>catalogue.get(name)
const assigned=new WeakMap<Car,string>()
export function rowFor(car:Car,force?:string){
  const {electric,worn,rare}=family(car)
  const name=force??assigned.get(car)??(electric?'ev':rare?'exotic':car.body===1?'suv':car.body===3?'coupe':
    worn?(car.body===2?'hatch06':'oldsedan'):'sedan')
  assigned.set(car,name)
  return name
}

export type Load={id:string,kg:number,at:Vec}
export function properties(r:HandlingRow,loads:Load[]=[]){
  const A=r.wb*(1-r.front),B=r.wb*r.front,z=A-r.wb/2
  const centre:Vec=[0,r.h,z],pitch=r.m*A*B
  const inertia:Vec=[pitch,pitch*1.05,r.m*(.39*r.track)**2]
  let mass=r.m
  for(const {kg,at} of loads){
    if(!Number.isFinite(kg)||kg<0||at.length!==3||!at.every(Number.isFinite))throw Error('invalid load')
    const add=Math.min(kg,1.4*r.m-mass),factor=mass*add/(mass+add)
    const d=at.map((x,i)=>x-centre[i])
    mass+=add
    for(let i=0;i<3;i++){
      inertia[i]+=factor*(d[(i+1)%3]**2+d[(i+2)%3]**2)
      centre[i]+=d[i]*add/mass
    }
  }
  return {mass,centre,inertia}
}
