import type {Environment} from '../environment-state/index.ts'
import {film} from '../temperature-and-comfort/film.ts'

export const size=.25,area=size*size,hour=3600000
export const unit=(x:number)=>Math.max(0,Math.min(1,x))
export const index=(x:number)=>Math.floor(x/size)
export const centre=(i:number)=>(i+.5)*size
export const key=(x:number,z:number,level='ground')=>level+'/'+index(x)+'/'+index(z)
export function capacity(rim:number[],drain=false){
  const depth=Math.min(...rim)
  return !drain&&rim.length===8&&depth>=.002-1e-12?Math.min(10,depth*1000):.25
}
export const rain=(s:Environment)=>['rain','drizzle','mixed'].includes(s.precipitation)?s.rateMmH:0
export type Site={x:number,y:number,z:number,part:string,level:string,A:number,area:number,capacity:number,cooling?:number}
export type Crack={x:number,z:number,yaw:number}
export type Cell=Site & {crack?:Crack,L:number,I:number,T:number,pool:string|null,source:string[],contactC:number|null,until:number|null}
type Film={L:number,I:number}
export type State={films?:Film[],sun?:number[],roofs?:Record<string,number>,instant:number,cells:Record<string,Cell>,reserve:number,received:number,drain:number,dried:number,
  exported:number,receipts:Record<string,{instant:number,ids:string[]}>}
export function empty(instant:number):State{
  return {instant,cells:{},reserve:0,received:0,drain:0,dried:0,exported:0,receipts:{}}
}
export function valid(s:unknown){
  const v=s as State
  const positive=(x:number)=>Number.isFinite(x)&&x>=0
  return !!v&&Number.isSafeInteger(v.instant)&&[v.reserve,v.received,v.drain,v.dried,v.exported].every(positive)&&
    (!v.films||Array.isArray(v.films)&&v.films.length===3&&v.films.every(c=>c&&positive(c.I)&&positive(c.L)&&c.L+c.I<=.25000001))&&
    (!v.sun||Array.isArray(v.sun)&&v.sun.length===3&&v.sun.every(Number.isFinite))&&
    (!v.roofs||typeof v.roofs==='object'&&Object.values(v.roofs).every(n=>positive(n)&&n<=10))&&
    v.reserve<=10&&!!v.cells&&!Array.isArray(v.cells)&&typeof v.cells==='object'&&Object.entries(v.cells).every(([k,c])=>
      !!c&&[c.x,c.y,c.z].every(Number.isFinite)&&typeof c.level==='string'&&typeof c.part==='string'&&key(c.x,c.z,c.level)===k&&
      (c.cooling===undefined||[0,1,2].includes(c.cooling))&&c.area>0&&c.area<=area&&positive(c.L)&&positive(c.I)&&c.capacity>0&&c.capacity<=1000&&c.I+c.L<=c.capacity+1e-10&&
      [c.T,c.A].every(n=>unit(n)===n)&&(c.pool===null||typeof c.pool==='string')&&
      (c.contactC===null||Number.isFinite(c.contactC)&&Math.abs(c.contactC)<=70)&&(c.until===null||Number.isSafeInteger(c.until))&&
      (c.crack===undefined||!!c.crack&&!!c.pool&&c.I>0&&[c.crack.x,c.crack.z,c.crack.yaw].every(Number.isFinite)&&
        key(c.crack.x,c.crack.z,c.level)===k)&&
      Array.isArray(c.source)&&c.source.every(id=>typeof id==='string'))&&
    !!v.receipts&&typeof v.receipts==='object'&&!Array.isArray(v.receipts)&&Object.values(v.receipts).every(r=>
      !!r&&Number.isSafeInteger(r.instant)&&Array.isArray(r.ids)&&r.ids.every(id=>typeof id==='string'))
}
export function cell(s:State,site:Site){
  const k=key(site.x,site.z,site.level)
  return s.cells[k]??={...site,L:0,I:0,T:0,until:null,pool:site.capacity>=2?k:null,source:[],contactC:null}
}
export function fields(c:Pick<Cell,"I"|"L"|"T">,G:number,wetness:number){
  const J=unit(c.I/.25)
  return {J,H:Math.max(G,J)*(1-c.T),wetness:Math.max(wetness,unit(c.L/.25))}
}
function fill(c:Cell,litres:number,solid:boolean,id:string){
  const added=Math.max(0,Math.min(c.capacity-c.L-c.I,litres/c.area))
  if(added&&!c.source.includes(id))c.source.push(id)
  if(solid)c.I+=added
  else c.L+=added
  return Math.max(0,litres-added*c.area)
}
export function deliver(s:State,path:Site[],litres:number,id:string,solid=false){
  if(!Number.isFinite(litres)||litres<0||!id)throw RangeError('Invalid water')
  s.received+=litres
  for(const site of path){
    if(!litres)break
    const c=cell(s,site)
    c.capacity=Math.max(c.capacity,site.capacity)
    litres=fill(c,litres,solid,id)
  }
  s.drain+=litres
}
export type Receipt={id:string,waterId?:string,producer?:string,instant:number,part:string,material:string,level:string,
  point:{x:number,y:number,z:number},phase:'liquid'|'solid',litres?:number,lengthMm?:number}
export function accept(s:State,r:Receipt,resolve:(r:Receipt)=>Site[]){
  const litres=r?.litres??(r?.lengthMm??NaN)*.01
  if(!r||![r.waterId??r.id,r.id,r.part,r.material,r.level,r.producer??'icicles'].every(x=>typeof x==='string'&&!!x)||
    !Number.isSafeInteger(r.instant)||!['liquid','solid'].includes(r.phase)||!r.point||
    ![r.point.x,r.point.y,r.point.z,litres].every(Number.isFinite)||litres<=0)return 'invalid'
  const id=r.waterId??r.id,owner='source/'+(r.producer??'icicles'),last=s.receipts[owner]
  if(Object.values(s.receipts).some(row=>row.ids.includes(id)))return 'duplicate'
  if(r.instant<s.instant||last&&r.instant<last.instant)return 'stale'
  if(r.instant>s.instant)return 'invalid'
  const path=resolve(r)
  if(!path.length||path[0].part!==r.part||path[0].level!==r.level)return 'missingSupport'
  deliver(s,path,litres,id,r.phase==='solid')
  s.receipts[owner]={instant:r.instant,ids:last?.instant===r.instant?[...last.ids,id]:[id]}
  return 'accepted'
}
export type Supply={paths?:Map<string,Site[]>,path:Site[],roofC?:number,roofA?:number,catchment?:number,contactC?:number}
export const temperature=(air:number,cooling=0)=>Math.max(-70,Math.min(70,air-cooling))
export function integrate(s:State,end:number,air:Environment,input:Supply,transfer=film){
  if(!Number.isSafeInteger(end)||end<s.instant)throw RangeError('Invalid interval')
  while(s.instant<end){
    let to=Math.min(end,s.instant-s.instant%hour+hour)
    for(const c of Object.values(s.cells))if(c.until!==null&&c.until>s.instant)to=Math.min(to,c.until)
    const hours=(to-s.instant)/hour
    // Ordinary thin film is shared by all unedited hard faces. This keeps
    // weather advancing for unloaded pages without allocating a city grid.
    if(air.sun?.[1]>0)s.sun=[...air.sun]
    if(rain(air))s.films??=Array.from({length:3},()=>({L:0,I:0}))
    s.films?.forEach((c,offset)=>{
      const liquidMm=Math.min(.25-c.I,c.L+rain(air)*hours)
      const next=transfer(air,{liquidMm:Math.max(0,liquidMm),iceMm:c.I,contactC:temperature(air.celsius,offset),hours})
      c.I=next.iceMm;c.L=next.liquidMm
    })
    if(s.films?.every(c=>!c.L&&!c.I))delete s.films
    for(const c of Object.values(s.cells)){
      if(!c.pool||c.pool===key(c.x,c.z,c.level)){
        const supply=rain(air)*hours*c.A*c.area
        s.received+=supply
        s.drain+=fill(c,supply,false,'rain')
      }
      const contactC=c.contactC??input.contactC??temperature(air.celsius,c.cooling)
      const next=transfer(air,{liquidMm:c.L,iceMm:c.I,contactC,hours})
      c.I=next.iceMm;c.L=next.liquidMm
      if(!c.I)delete c.crack
      s.dried+=next.driedMm*c.area
      if(c.until!==null&&to>=c.until){c.T=0;c.until=null}
    }
    // Melt arrives at the end of this interval. It cannot also have
    // spent the preceding hour freezing on the receiver.
    if(input.path.length){
      const A=input.roofA??1,areaM2=Math.min(1,input.catchment??1)
      if(['snow','icePellets'].includes(air.precipitation))s.reserve=Math.min(10,s.reserve+air.rateMmH*A*hours)
      const roof=transfer(air,{contactC:input.roofC??air.celsius,liquidMm:0,iceMm:s.reserve,hours})
      s.reserve=roof.iceMm
      deliver(s,input.path,(roof.thawedMm+rain(air)*hours*A)*areaM2,'physics-shoe')
    }
    for(const [id,path] of input.paths??[]){
      let reserve=s.roofs?.[id]??0
      if(['snow','icePellets'].includes(air.precipitation))reserve=Math.min(10,reserve+air.rateMmH*hours)
      if(!reserve&&!rain(air))continue
      const roof=transfer(air,{contactC:air.celsius,liquidMm:0,iceMm:reserve,hours})
      ;(s.roofs??={})[id]=roof.iceMm
      deliver(s,path,roof.thawedMm+rain(air)*hours,id)
    }
    s.instant=to
  }
  return s
}
export function balance(s:State){
  const retained=Object.values(s.cells).reduce((a,c)=>a+(c.I+c.L)*c.area,0)
  return {retained,received:s.received,discharged:s.drain,dried:s.dried,exported:s.exported,
    error:s.received-retained-s.drain-s.dried-s.exported}
}
