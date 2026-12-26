import type {Furniture,Vec,Shape,Room,Definition} from '../furniture-asset-contract/index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
export const colours=[['#AC7654','#496675'],['#754637','#71515A'],['#C5B6A0','#56736A'],['#E0C39C','#659377'],['#E7E6DF','#35434E'],['#BA9570','#566F88']]
export const stock={
 bench:[1600,740,750,32000,42000],back:[2200,1200,60,26000,29000],return:[1500,1200,60,18000,21000],
 executive:[1900,740,900,68000,98000],lift:[1600,1080,750,44000,74000],chair:[680,1030,680,14000,32000]
}
export type Kind=keyof typeof stock
export type Plan={kind?:'bench'|'cubicle'|'executive'|'lift',finish?:number,bays?:number,opposed?:boolean,park?:boolean,mobility?:boolean,display?:number,slack?:number,gap?:number,reference?:boolean}
export type Block=[number,number,number,number,number,number]
export const identity:[number,number,number,number]=[0,0,0,1]
const metres=(a:number[])=>a.map(v=>v/1000) as Vec
export function box(id:string,[x,y,z,w,h,d]:Block){
 return {id,type:'box' as const,center:metres([x,y,z]),size:metres([w,h,d]),rotation:identity}
}
export const wheels=Array.from({length:5},(_,i)=>{
 const a=i*2*Math.PI/5,x=315*Math.sin(a),z=-315*Math.cos(a)
 return {pivot:[x,65,z],axis:[0,1,0],axle:[Math.cos(a),0,Math.sin(a)],fork:[x,20,z],contacts:[-7.5,7.5].map(t=>[x+t*Math.cos(a),0,z+t*Math.sin(a)])}
})
export function shares(weights:number[],grams:number){
 const sum=weights.reduce((a,b)=>a+b,0),raw=weights.map(x=>grams*x/sum),result=raw.map(Math.floor)
 const order=raw.map((n,i)=>({i,f:n-result[i]})).sort((a,b)=>b.f-a.f||a.i-b.i)
 for(const {i} of order.slice(0,grams-result.reduce((a,b)=>a+b,0)))result[i]++
 return result
}
export function layout(p:Plan){
 const rows:{kind:Kind,x:number,z:number,yaw:number}[]=[]
 const add=(kind:Kind,x:number,z:number,yaw=0)=>rows.push({kind,x,z,yaw})
 const n=p.bays??1,cube=p.kind==='cubicle',pitch=cube?2260:1600
 if(p.opposed&&p.kind&&p.kind!=='bench'||n>1&&(p.kind==='executive'||p.kind==='lift')||!Number.isInteger(n)||n<1||n>3||p.mobility&&p.kind!=='lift')throw Error('invalid allocation')
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*pitch
  add(p.kind==='executive'||p.kind==='lift'?p.kind:'bench',x,0)
  if(!p.mobility)add('chair',x+(p.park?2500:0),p.park?0:-340)
  if(p.opposed){
   add('bench',x,1580,Math.PI)
   add('chair',x,1920,Math.PI)
  }
  if(cube){
   add('back',x,800)
   add('return',x-1130,20,Math.PI/2)
   if(i===n-1)add('return',x+1130,20,Math.PI/2)
  }
 }
 return rows
}
// Keep the occupied lane distinct from the temporary side transfer.
export function clearances(p:Plan,blocks:Block[]){
 const volumes:Block[]=p.mobility?[
  [0,1000,-1950,1600,2000,900],[0,1000,-750,1500,2000,1500],
  [1200,1000,-750,900,2000,1500],[0,380,250,900,760,500]
 ]:[[0,1000,-1290,1600,2000,900]]
 return !blocks.some(b=>volumes.some(v=>[0,1,2].every(i=>2*Math.abs(b[i]-v[i])<b[i+3]+v[i+3])))
}
export type Manifest=Record<string,Pick<Definition['asset'],'levels'|'files'>>
export function define(api:Furniture,index:Manifest,kind:Kind,finish:number){
 const old=finish<3,model=(old?'classic':'modern')+kind
 const [w,h,d,grams,cents]=stock[kind],panel=kind==='back'||kind==='return',chair=kind==='chair',lift=kind==='lift'
 const height=panel&&old?1600:h
 const sockets:Definition['asset']['sockets']=[],shapes:Shape[]=[],moving:Shape[]=[]
 function socket(id:string,center:number[],size=[5,5,5],part='frame'){
  sockets.push({id,center:metres(center),size:metres(size),part,rotation:identity});return id
 }
 const bearings:string[]=[],points=[],slots=[]
 function foot(x:number,z:number){bearings.push(socket('foot-'+bearings.length,[x,0,z]))}
 if(chair){
  shapes.push(box('pad',[0,430,0,480,62,440]),box('lumbar',[0,782,-260,440,496,80]),box('column',[0,232,0,60,320,60]))
  wheels.forEach(({pivot:[x,,z],contacts},i)=>{
   contacts.forEach(([u,,v])=>foot(u,v))
   shapes.push(box('wheel-'+i,[x,40,z,40,80,40]))
  })
  const entry=[socket('west',[-690,1000,-10],[700,2000,700]),socket('east',[690,1000,-10],[700,2000,700])]
  const pelvis=socket('seat',[0,461,0])
  points.push({id:'seat',part:'frame',socket:pelvis,verb:'sit',handler:'sit',profiles:['adult'],entry,exit:entry,
   body:socket('body',[0,800,0],[490,1600,400]),required:['frame'],spaces:['seat'],
   targets:{pelvis,facing:pelvis,left:socket('left',[-100,0,480]),right:socket('right',[100,0,480])}})
 }else if(panel){
  shapes.push(box('screen',[0,height/2,0,w,height,60]))
  for(const s of [-1,1])foot(s*(w/2-95),0)
 }else{
  const deck=lift?moving:shapes
  deck.push(box('top',[0,725,d/2,w,30,d]))
  if(kind==='executive')shapes.push(box('modesty',[0,422,815,1780,576,30]))
  else deck.push(box('tray',[0,665,690,1300,90,120]))
  for(const s of [-1,1]){
   const side=s<0?'left':'right'
   if(lift){
    shapes.push(box(side,[700*s,304,375,80,558,80]),box(side+'-base',[700*s,12.5,375,80,25,650]))
    moving.push(box(side+'-inner',[700*s,450,375,66,520,66]))
    for(const z of [50,700])foot(s*700,z)
   }else if(kind==='bench')for(const z of [80,670]){
    foot(s*730,z);shapes.push(box(side+'-'+z,[s*730,355,z,60,710,60]))
   }else{
    shapes.push(box(side,[s*920,355,450,60,710,900]))
    for(const z of [0,900])foot(s*920,z)
   }
  }
  const parent=lift?'drive':'frame'
  for(const [id,z] of [['display',475],['keyboard',175]] as const){
   slots.push({id,plane:socket(id,[0,740,z],[600,1,250],parent),bounds:socket(id+'-bounds',[0,990,z],[600,500,250],parent),grams:10000})
  }
  if(lift){
   const hand=socket('rocker',[550,725,0],[40,20,2],'drive'),stance=socket('stance',[550,1000,-350],[700,2000,700])
   points.push({id:'operate',part:'drive',socket:hand,verb:'use',handler:'operate',profiles:['adult'],entry:[stance],exit:[stance],
    required:['frame','drive'],spaces:['drive'],body:stance,targets:{hand,stance,facing:hand},
    motion:{part:'drive',kind:'slide',axis:[0,1,0],travel:.34,sweep:socket('sweep',[0,635,375],[1600,890,750])}})
  }
 }
 const buckets=lift?[shapes,moving]:[shapes]
 const masses=shares(buckets.map(list=>list.reduce((v,s)=>v+(s.type==='box'?s.size.reduce((a,b)=>a*b,1):0),0)),grams)
 const materials=['graphite','steel','cloth','wood']
 const parts=buckets.map((shapes,i)=>{
  const id=i?'drive':'frame'
  return {id,parent:i?'frame':null,slots:materials,pivot:[0,0,0],mass:chair?grams/1000:0,anchor:chair?'free':'bolted',status:'solid',intact:id,replacement:null,shapes}
 })
 const [wood,cloth]=colours[finish]
 const asset={...index[model],version:1,item:'office-furniture',model,reference:'campus-bench',origin:'floor',budget:'prop',seed:421,
  sources:[{date:'2026-12-25',url:'https://uwaterloo.ca/safety-office/occupational-health-safety/ergonomics',dimensions:metres([w,height,d])}],inputs:[],
  variants:[{id:'stock',outputs:[0,1,2].map(i=>'stock-l'+i+'.glb'),tint:{wood,cloth}}],slots:materials.map(id=>({id})),sockets,parts,joints:[],clips:[]}
 const operators=[-1,1].map((s,i)=>socket('grip-'+i,[s*(chair?210:w/2),chair?410:300,chair||panel?0:d/2]))
 const result=api.define(asset,{version:1,variant:'stock',revision:finish+1,family:'office-furniture',kind:chair?'chair':panel?'decorative':'functional',
  reason:panel?'fixed privacy barrier without a direct action':undefined,mount:chair?'free':'fixed',supports:['floor'],bearings,installation:[],
  size:[w,height,d],hands:2,dryGrams:grams,cents,valuationRevision:1,roles:parts.map(({id},i)=>({id,component:id,grams:masses[i],profile:chair||panel?'upholstery':lift&&!i?'metal':'wood',children:[],breakable:true,removable:chair})),
  points,stores:[],grips:[{id:'carry',operators:[operators]}],slots,levels:[0,1,2].map(()=>structuredClone(sockets))})
 if(!result.ok)throw Error(model+JSON.stringify(result.errors))
 return result.definition
}
export function room(blocks:Block[],gap=0,connected=true):Room{
 return {instance:'office',support:{id:'floor',pose:{center:[0,0,0],rotation:identity},ancestors:[],gap:p=>gap<0?undefined:p[1]+gap/1000},
  connected,route:()=>connected,required:[],obstacles:blocks.map((b,i)=>({...box('obstacle-'+i,b),kind:'solid'}))}
}
export const riding=freeze({wheels,polygon:wheels.map(w=>w.contacts[0]),seat:[0,461,0],mass:14000,loadedCentre:[0,659,32],inertia:[.94,.62,.95]})
