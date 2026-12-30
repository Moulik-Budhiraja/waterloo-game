import {rows} from '../weather-system/climate.ts'
import type {Pair,Phase} from '../weather-system/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {clamp,type Point,type RGB} from '../sky-and-atmosphere/optics.ts'

export type Pair2=readonly [number,number]
export const S=(x:number)=>{const u=clamp(x);return u*u*(3-2*u)}
export function weights(C:number,F:number,fog:number,month:number,fraction:number,H:number){
  const W=month<3||month===12?1:month===3?1-fraction:month===11?fraction:0
  const A=month>=6&&month<9?1:month===5?fraction:month===9?1-fraction:0
  const P=A*S((H-10)/3)*(1-S((H-17)/3))
  const D=Math.max(F,fog,W*S((C-.125)/.375),S((C-.68)/.32))
  const U=P*S((C-.04)/.21),M=S((C-.25)/.43)
  const a=rows[month-1].wind,b=rows[month%12].wind
  const turn=Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])
  const angle=Math.atan2(a[1],a[0])+fraction*turn
  return {W,A,P,D,U,M,axis:[Math.cos(angle),Math.sin(angle)] as const,
    deck:C*D,cumulus:C*(1-D)*U,rows:C*(1-D)*(1-U)*M,cirrus:C*(1-D)*(1-U)*(1-M)}
}
export function forecast({natural:n,effective:e}:Pick<Pair,'natural'|'effective'>,phase:Phase|undefined,clock:GameClock,start:number,end:number){
  const {origins:o,cloud:C,instant}=e
  const sky=o.sky==='provider',storm=sky&&o.storm==='provider'
  const flow=sky&&o.precipitation==='provider'&&o.rateMmH==='provider'
  const wet=e.rateMmH>0&&e.precipitation!=='none'
  const B=storm?(phase?.kind==='thunderstorm'?n.front:0):Number(e.storm)
  const E=flow?n.e:Number(wet)
  const R=flow?(phase?.family==='liquid'?E:0):Number(wet&&['rain','drizzle','freezingRain'].includes(e.precipitation))
  const F=Math.max(B,flow?n.front:Number(wet))
  const fog=sky?n.fog:Number(e.sky==='Fog')
  const t=clock.at(instant),days=new Date(Date.UTC(t.year,t.month,0)).getUTCDate()
  const fraction=(t.day-1+(instant-start)/(end-start))/days
  return {C,F,E,B,R,instant,phaseId:sky?n.phaseId:null,weights:weights(C,F,fog,t.month,fraction,t.minute/60)}
}
export type Field=ReturnType<typeof forecast>&{offset:Pair2,wind:Pair2,elapsed:number,seed:number,slab?:boolean,fixed?:number,emission?:RGB}
export function drift(offset:Pair2,a:Pair2,b:Pair2,dt:number):Pair2{
  // The trapezoid is exact for linear wind, including any subdivision at 60 Hz.
  return [offset[0]+(a[0]+b[0])*.5*dt,offset[1]+(a[1]+b[1])*.5*dt]
}
export const names=['cumulus','tower','stratus','cirrus','altocumulus','scud'] as const
export function bounds(f:Field){
  if(f.slab)return [[400,900,2]]
  const w=f.weights
  return [[170,350,5,w.deck*f.R],[400,900,2,w.deck],[900,900+9600*f.B,1,w.deck*f.B],
    [1100,2400,0,w.cumulus],[3200,3500,4,w.rows],[7000,7400,3,w.cirrus]].filter(v=>v[3]>0)
}

// Random access to the same lattice uploaded as a single R8 volume. The
// channel planes are 17 slices apart. No simulation RNG or per-tile cache.
export function byte(seed:number,index:number){
  let h=Math.imul(index^seed,0x9e3779b1)
  h=Math.imul(h^(h>>>16),0x85ebca77)
  return (h^(h>>>13))&255
}
function noise(seed:number,x:number,y:number,z:number){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z)
  const a=x-i,b=y-j,c=z-k
  const at=(i:number,j:number,k:number)=>byte(seed,(i&127)+((j&127)<<7)+((k&127)<<14))
  const line=(y:number,z:number)=>at(i,y,z)*(1-a)+at(i+1,y,z)*a
  const plane=(z:number)=>line(j,z)*(1-b)+line(j+1,z)*b
  return (plane(k)*(1-c)+plane(k+1)*c)/255
}
// Approximate CDF of bilinear white noise (sigma 0.192).
const rank=(x:number)=>Math.min(.999999,S((x-.06)/.88))
export function column(f:Field,x:number,z:number){
  x-=f.offset[0];z-=f.offset[1]
  const {axis:[a,b],deck,cumulus,rows,cirrus}=f.weights,u=x*a+z*b,v=z*a-x*b
  const n=(x:number,z:number,j:number)=>noise(f.seed,x,z,17*j)
  const total=Math.max(f.C,1e-8),ice=cirrus/total,row=rows/total
  const scale=1-ice-row
  const wx=x+360*(n(x/380,z/380,2)-.5)+110*(n(x/125,z/125,4)-.5)
  const wz=z+360*(n(z/380,x/380,3)-.5)+110*(n(z/125,x/125,5)-.5)
  const r=rank(n(wx/850*scale+u*(ice/2900+row/185),wz/850*scale+v*(ice/115+row/150),0))
  const shaft=rank(n(x/2100,z/2100,1))
  const scud=rank(n(u/360,v/105,5))
  const layer=r<deck?2:r<deck+cumulus?0:r<deck+cumulus+rows?4:3
  return {r,shaft,scud,layer,x,z,u,v}
}
export function density(f:Field,p:Point){
  const h=p.y,d=[0,0,0,0,0,0]
  if(f.slab){
    if(h>=400&&h<=900)d[2]=f.fixed??1
    return {d,k:d[2]*.006}
  }
  if(!f.C||h<170||h>10500)return {d,k:0}
  const {r,shaft,scud,layer,x,z,u,v}=column(f,p.x,p.z)
  if(r>=f.C&&f.C<1)return {d,k:0}
  const edge=f.C===1?1:S((f.C-r)/Math.min(.08,f.C*.1))
  const j=h<400?5:h>900&&layer===2?1:layer
  const phase=f.elapsed/480%1,rate=32*(j===3||j===4?.0336:.0576)
  const N=(x:number,h:number,z:number,l:number)=>noise(f.seed,x/l,z/l,h/l+17*j)
  const detail=(q:number)=>{
    const X=x-f.wind[0]*rate*q,Z=z-f.wind[1]*rate*q
    return .5*N(X,h,Z,128)+.3*N(X,h,Z,32)+.2*N(X,h,Z,8)
  }
  const m=detail(phase)*(1-S(phase))+detail(phase-1)*S(phase)
  const feather=(lo:number,hi:number)=>S(20*Math.min(h-lo,hi-h)/Math.max(1,hi-lo))
  const shaftEdge=S((.2*f.B-shaft)/.04)
  if(layer===2){
    if(h<=350&&scud<.35*f.R)d[5]=feather(170+70*m,280+70*m)*S((.35*f.R-scud)/.05)*m
    if(h>=400&&h<=900){
      const top=780+120*N(x,0,z,380)
      d[2]=S((h-400-30*N(x,0,z,510))/25)*Math.max(shaftEdge,S((top-h)/25))*(.45+.55*(.5*m+.5*N(x,h,z,750)))
    }
    if(h>900&&f.B){
      const t=(h-900)/(9600*f.B),cap=S((t-.8)/.1)
      const spread=rank(noise(f.seed,(x-1300*f.weights.axis[0])/2100,(z-1300*f.weights.axis[1])/2100,17))
      const wall=S((f.weights.deck-r)/.06)
      const fold=N(x,h,z,440)*.65+m*.35
      const stem=shaftEdge*S((.2*f.B-shaft+.13*(fold-.4))/.06)
      d[1]=wall*Math.max(stem,cap*S((.42*f.B-spread)/.06))*S((1-t)*20)*(.45+.55*m)
    }
  }else if(layer===0){
    const core=clamp((f.C-r)/Math.max(.001,f.weights.cumulus))
    const lobe=.55*N(x,h,z,310)+.45*m
    const crown=1600+800*clamp(.65*core+.95*lobe-.32)
    const relief=core+.52*(lobe-.5)-.45*((h-1320)/1080)**2
    d[0]=feather(1100+60*N(x,0,z,460),crown)*(.38+.62*m)*S((relief+.02)/.18)
  }else if(layer===4){
    const roll=Math.cos(v*.028+N(x,0,z,570)*4)*Math.cos(u*.026+N(x,0,z,390)*4)
    d[4]=feather(3200,3370+110*roll+20*m)*(.5+.5*m)
  }else d[3]=feather(7000,7400)*(.25+.75*N(u/8,h,v,42))*(.5+.5*m)
  for(let i=0;i<6;i++)d[i]*=edge
  return {d,k:.006*(d[0]+d[2])+.008*f.B*d[1]+.0006*d[3]+.004*d[4]+.01*f.R*d[5]}
}
