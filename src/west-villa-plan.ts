import {distSq,local,type Pt,type Ring} from './geo.ts'
import {vPoint,villageYaw} from './west-luther-plan.ts'

type Style='tall'|'cross'|'low'
export type Bay={x:number,w:number,depth:number,peak:number,rear:number,rearPeak:number}
export type Villa={id:number,style:Style,x:number,z:number,yaw:number,left:number,right:number,
  base:number,ridge:number,depth:number,drive:number,porch:number,bays:Bay[],point:(x:number,z:number)=>Pt}

function row(id:number,style:Style,u:number,v:number,angle:number,left:number,right:number,base:number,ridge:number,peaks:Pt[]):Villa{
  const [x,z]=vPoint(u,v),yaw=villageYaw+angle,large=style==='tall'
  const point=(u:number,v:number)=>local(x,z,yaw,u,v)
  const depth=large?(id===156065012&&base> -1?7.789:7.216):4.761
  const drive=large?13.544:style==='cross'?11.622:10.916,porch=large?5.638:8.696
  const bays=peaks.map(([x,peak],i)=>{
    const end=i===0||i===peaks.length-1
    const wide=id===156065014&&i===0
    const w=wide?5.472:large&&peak-base>5.393?4.425:4.073
    const rear=x+(large&&peaks.length>1&&end?(i===0?.336:-.336):0)
    const rearPeak=large?base+5.484:peak+.031
    return {x,w,peak,rear,rearPeak,depth:drive+(wide?.212:0)}
  })
  return {id,style,x,z,yaw,left,right,base,ridge,depth,drive,porch,bays,point}
}

// Each pair of garages has its own transverse ridge. 5012 drops to a
// lower slab and 5036 takes two steps around the curve of Arbor Lane.
// The origins are feet of the main ridge in village coordinates.
export const villas:Villa[]=[
  row(156064988,'tall',-199.628,151.652,-1.4243,-16.64,16.64,-0.734,6.971,[[-8.416,4.872],[8.324,4.866]]),
  row(156064989,'tall',-206.521,104.943,-1.425318,-24.77,24.83,-0.714,6.985,[[-16.35,4.882],[0.021,4.612],[16.416,4.878]]),
  row(156064992,'tall',-214.312,52.144,-1.422178,-24.41,25.03,-0.734,6.979,[[-16.099,4.883],[0.31,4.616],[16.682,4.878]]),
  row(156064994,'low',-81.686,87.832,1.807324,-24.83,23.44,-1.694,4.349,[[-11.572,3.827],[10.498,3.813]]),
  row(156064997,'low',-122.623,95.313,-1.527607,-23.88,24.46,-1.704,4.404,[[-10.865,3.861],[11.274,3.844]]),
  row(156065001,'cross',-147.964,96.353,1.614627,-24.42,23.74,-1.174,4.809,[[-11.307,4.272],[10.79,4.238]]),
  row(156065003,'cross',-165.141,-23.784,-3.098736,-24.62,23.9,-1.074,4.959,[[-11.383,4.385],[10.725,4.41]]),
  row(156065009,'low',-110.028,-29.215,-2.923971,-24.7,23.61,-1.664,4.423,[[-11.631,3.872],[10.471,3.852]]),
  row(156065012,'tall',-114.438,150.836,-3.1435,-8.149,8.213,-1.49,6.417,[[-0.028,4.76]]),
  row(156065012,'tall',-145.918,150.834,-3.1415,-23.548,23.896,-0.724,7.175,[[-15.287,4.596],[-0.439,4.609],[14.753,4.844]]),
  row(156065014,'tall',-161.441,193.151,-0.00004,-39.99,41.56,-0.824,6.816,[[-32.583,5.404],[-15.209,4.483],[0.773,4.482],[16.763,4.468],[33.147,4.699]]),
  row(156065024,'cross',-150.682,34.352,1.613633,-35.31,34.92,-1.184,4.799,[[-22.313,4.26],[-0.202,4.248],[21.898,4.224]]),
  row(156065032,'low',-125.341,33.168,-1.52778,-34.86,35.41,-1.714,4.423,[[-21.814,3.877],[0.299,3.866],[22.394,3.857]]),
  row(156065036,'low',-90.72,50.364,1.807651,-11.999,12.122,-1.724,4.366,[[0.966,3.81]]),
  row(156065036,'low',-94.376,27.467,1.804651,-11.639,11.459,-1.724,4.339,[[-0.096,3.783]]),
  row(156065036,'low',-95.905,3.62,1.613651,-12.836,12.513,-1.724,4.309,[[-0.844,3.782]]),
]
export const villaRows=new Map<number,Villa[]>()
for(const row of villas){
  let group=villaRows.get(row.id)
  if(!group) villaRows.set(row.id,group=[])
  group.push(row)
}

export const arborIsland:Ring=[[-103.36,117.04],[-102.88,119.1],[-101.76,119.93],[-100.51,120.25],[-95.6,119.16],
  [-94.91,118.56],[-94.19,117.21],[-102.02,86.9],[-102.74,86.54],[-103.81,86.76],[-104.52,88.37]]
export const inset=.389
export const wing=7.193
export const windowDepth=8.645
export function rearBay(t:Villa,b:Bay){
  const raised=t.id===156064994&&b.x<0||t.id===156065036&&t.yaw<2.2
  const deck=t.id===156065012&&(t.bays.length===1||b.x>13)||t.id===156065014&&Math.abs(b.x)>28
  const x=deck?b.x+(b.x>0?-.594:1.317):b.rear
  const depth=deck?8.878:t.style==='tall'?8.974:5.864
  const half=deck?4.127:t.style==='tall'?3.866:3.573
  return {raised,deck,x,depth,half}
}
export function outline(rows:Villa[]){
  const front:Ring=[],back:Ring=[]
  for(const [i,t] of rows.entries()){
    const {point,depth,left,right}=t
    if(i===0){
      front.push(point(left+inset,-depth))
      back.push(point(left+inset,depth))
    }else{
      const prev=rows[i-1]
      front.push(prev.point(prev.right-.816,-prev.depth),point(left+.816,-depth))
      back.push(prev.point(prev.right-.816,prev.depth),point(left+.816,depth))
    }
    for(const b of t.bays){
      const large=t.style==='tall',reach=large?depth:windowDepth
      const {raised,half:h,depth:k,x}=rearBay(t,b),d=raised?5.598:depth
      if(!large)front.push(point(b.x-wing,-depth),point(b.x-wing,-reach+1.047),point(b.x-wing+1.068,-reach))
      front.push(point(b.x-b.w,-reach),point(b.x-b.w,-b.depth),point(b.x+b.w,-b.depth),point(b.x+b.w,-reach))
      if(!large)front.push(point(b.x+wing-1.068,-reach),point(b.x+wing,-reach+1.047),point(b.x+wing,-depth))
      if(raised)back.push(point(b.x-7.014,depth),point(b.x-7.014,d))
      back.push(point(x-h,d),point(x-h,k),point(x+h,k),point(x+h,d))
      if(raised)back.push(point(b.x+7.014,d),point(b.x+7.014,depth))
    }
    if(i+1===rows.length){
      front.push(point(right-inset,-depth))
      back.push(point(right-inset,depth))
    }
  }
  return back.concat(front.reverse())
}

export const porchAt=(t:Villa,b:Bay)=>Math.max(t.porch,b.w+.778)
export function villaDoors(rows:Villa[]){
  const result:{p:Pt,garage:boolean,w:number,y:number,yaw:number}[]=[]
  for(const t of rows)for(const b of t.bays)for(const s of [-1,1]){
    const yaw=t.yaw+Math.PI,y=t.base
    result.push({p:t.point(b.x+s*porchAt(t,b),-t.depth),garage:false,w:1.029,y,yaw})
    result.push({p:t.point(b.x+s*b.w*.484,-b.depth),garage:true,w:b.w*.82,y,yaw})
  }
  return result
}

type Edge={a:Pt,b:Pt,yaw:number,x:number,z:number}
export function villaEntries(rows:Villa[],e:Edge){
  const result:{x:number,w:number,garage:boolean}[]=[]
  for(const {p:[x,z],w,garage} of villaDoors(rows)){
    if(distSq(x,z,e.a,e.b)>.026)continue
    result.push({x:local(0,0,-e.yaw,x-e.x,z-e.z)[0],w,garage})
  }
  return result.sort((a,b)=>a.x-b.x)
}
