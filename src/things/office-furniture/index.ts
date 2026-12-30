import type {Furniture,Vec,Shape,Room,Definition} from '../furniture-asset-contract/index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
export const colours=[['#AC7654','#496675'],['#754637','#71515A'],['#C5B6A0','#56736A'],['#E0C39C','#659377'],['#E7E6DF','#35434E'],['#BA9570','#566F88']]
export const stock={
 table:[4200,740,1100,92000,146000],board:[1800,1000,105,15000,22000],file:[480,740,550,30000,28000],reception:[3200,1880,850,86000,124000],
 bench:[1600,740,750,32000,42000],back:[2200,1200,60,26000,29000],return:[1500,1200,60,18000,21000],
 executive:[1900,740,900,68000,98000],lift:[1600,1080,750,44000,74000],chair:[680,1030,680,14000,32000]
}
export type Kind=keyof typeof stock
export type Plan={west?:boolean,kind?:'bench'|'cubicle'|'executive'|'lift'|'table'|'file'|'reception',visitor?:'high'|'low',screen?:'bank'|'clinic',locked?:boolean,width?:number,depth?:number,wall?:'solid'|'glass',wallGap?:number,finish?:number,bays?:number,opposed?:boolean,park?:boolean,mobility?:boolean,display?:number,slack?:number,gap?:number,reference?:boolean}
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
// The visitor ray must reach the actual seat through the counter solids.
export function screened(def:Definition,from:Vec,to:Vec){
 return def.asset.parts.some(part=>part.shapes.some(shape=>{
  if(shape.type!=='box')return false
  let near=0,far=1
  for(let i=0;i<3;i++){
   const a=shape.center[i]-shape.size[i]/2-from[i],b=a+shape.size[i],d=to[i]-from[i]
   if(!d){if(a>0||b<0)return false;continue}
   near=Math.max(near,Math.min(a/d,b/d));far=Math.min(far,Math.max(a/d,b/d))
  }
  return near<=far
 }))
}
export const settings=[-1400,0,1400].map((x,i)=>({id:'pair-'+i,x,board:[x,740,0,500,500],clock:[x+380,740,0,160,100]}))
export function transferGap(pitch:number){
 const half=stock.chair[0]/2,gap=pitch-2*half
 const stance=[690-350,690+350]
 return {gap,fits:stance[0]>=half&&stance[1]<=pitch-half}
}
export function layout(p:Plan){
 const rows:{kind:Kind,x:number,z:number,yaw:number}[]=[]
 const add=(kind:Kind,x:number,z:number,yaw=0)=>rows.push({kind,x,z,yaw})
 if(p.west){for(const z of [801,3259])add("chair",14008,z,-Math.PI/2);return rows}
 const n=p.bays??1,cube=p.kind==='cubicle',pitch=cube?2260:1600
 if(p.opposed&&p.kind&&p.kind!=='bench'||n>1&&(p.kind==='executive'||p.kind==='lift')||!Number.isInteger(n)||n<1||n>3||p.mobility&&p.kind!=='lift')throw Error('invalid allocation')
 if(p.kind==='table'){
  if(!((p.width??4200)>=4200&&(p.depth??4580)>=1100+2*(500+340+900)))throw Error('meeting lanes')
  if(p.wall==='glass'||!((p.wallGap??0)>=0&&(p.wallGap??0)<=1))throw Error('board support')
  const half=(p.width??4200)/2
  for(const {x} of settings){
   if(![-690,690].some(dx=>Math.abs(x+dx)+350<=half&&settings.every(other=>Math.abs(other.x-x-dx)>=690)))throw Error('no side transfer')
  }
  add('table',0,0)
  for(const {x} of settings)for(const s of [-1,1])add('chair',x,s*890,s<0?0:Math.PI)
  add('board',0,3600-(p.wallGap??0))
  return rows
 }
 if(p.kind==='file'){add('file',0,0);return rows}
 if(p.kind==='reception'){add('reception',0,0);for(const x of [-800,800])add('chair',x,-340);return rows}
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
 const bearings:string[]=[],points:Definition["data"]["points"]=[],slots:Definition["data"]["slots"]=[],stores:Definition['data']['stores']=[],extra:Shape[]=[]
 function patch(id:string,x:number,z:number,w:number,d:number,grams:number,y=740){
  slots.push({id,plane:socket(id,[x,y,z],[w,1,d]),bounds:socket(id+'-bounds',[x,y+250,z],[w,500,d]),grams})
 }
 function foot(x:number,z:number){bearings.push(socket('foot-'+bearings.length,[x,0,z]))}
 if(chair){
  shapes.push(box('pad',[0,430,0,480,62,440]),box('lumbar',[0,782,-260,440,496,80]),box('column',[0,232,0,60,320,60]))
  wheels.forEach(({pivot:[x,,z],contacts},i)=>{
   contacts.forEach(([u,,v])=>foot(u,v))
   const wheel=i===0?moving:shapes
   wheel.push(box('wheel-'+i,[x,40,z,40,80,40]))
  })
  const entry=[socket('west',[-690,1000,-10],[700,2000,700]),socket('east',[690,1000,-10],[700,2000,700])]
  const pelvis=socket('seat',[0,461,0])
  points.push({id:'seat',part:'frame',socket:pelvis,verb:'sit',handler:'sit',profiles:['adult'],entry,exit:entry,
   body:socket('body',[0,800,0],[490,1600,400]),required:['frame','caster'],spaces:['seat'],
   targets:{pelvis,facing:pelvis,left:socket('left',[-100,0,480]),right:socket('right',[100,0,480])}})
 }else if(kind==='table'){
  shapes.push(box('top',[0,725,0,4200,30,1100]))
  for(const x of [-700,700]){
   shapes.push(box(x<0?'west':'east',[x,355,0,180,710,460]))
   for(const z of [-230,230])foot(x,z)
  }
  for(const {id,x} of settings){
   for(const s of [-1,1])patch(id+(s<0?'-north':'-south'),x,s*290,600,400,10000)
   const hand=socket(id,[x,740,0],[500,1,500]),stance=socket(id+'-stance',[x,1000,-890],[490,2000,400])
   socket(id+'-clock',[x+380,740,0],[160,1,100])
   points.push({id,part:'frame',socket:hand,verb:'use',handler:'meeting',profiles:['adult'],entry:[stance],exit:[stance],body:stance,required:['frame'],spaces:[id+'-north',id+'-south',id+'-strip'],targets:{hand,stance,facing:hand}})
  }
 }else if(kind==='board'){
  shapes.push(box('face',[0,1400,-17.5,1800,1000,35]),box('tray',[0,916,-70,1200,32,70]))
  for(const x of [-840,840])for(const y of [960,1840])bearings.push(socket('bolt-'+bearings.length,[x,y,0]))
  patch('markers',0,-70,1200,50,1000,912)
  const hand=socket('writing',[0,1400,-35],[1740,940,1]),stance=socket('standing',[0,1000,-555],[1800,2000,900])
  points.push({id:'write',part:'frame',socket:hand,verb:'use',handler:'write',profiles:['adult'],entry:[stance],exit:[stance],body:stance,required:['frame'],spaces:['writing'],targets:{hand,stance,facing:hand}})
 }else if(kind==='file'){
  for(const x of [-230,230]){
   shapes.push(box(x<0?'left':'right',[x,360,275,20,720,550]))
   for(const z of [0,550])foot(x,z)
  }
  shapes.push(box('cap',[0,730,275,480,20,550]),box('back',[0,360,540,440,720,20]))
  for(const id of ['upper','lower']){
   const y=id==='upper'?620:300,part=id==='upper'?moving:extra
   part.push(box(id+'-face',[0,y-94,10,436,312,20]),box(id+'-bin',[0,y-100,225,420,260,410]))
   const hand=socket(id+'-pull',[0,y,0],[176,44,2],id),stance=socket(id+'-stance',[0,1000,-650],[700,2000,700])
   points.push({id,part:id,socket:hand,verb:'use',handler:'slide',store:id,profiles:['adult'],entry:[stance],exit:[stance],body:stance,required:['frame',id],spaces:['interlock'],targets:{hand,stance,facing:hand},
    motion:{kind:'slide',axis:[0,0,-1],travel:.3,part:id,sweep:socket(id+'-sweep',[0,y-94,65],[436,312,730])}})
   stores.push({id,anchor:socket(id+'-inside',[0,y-95,220],[400,250,400],id),point:id,inside:[400,250,400],opening:[400,250,300],grams:12000,count:20,volume:40000000,rotations:[0,5],types:['parcel','file','stationery'],closure:'moving',lock:null})
  }
 }else if(kind==='reception'){
  shapes.push(box('deck',[-550,725,350,2100,30,700]),box('shallow',[1050,725,175,1100,30,350]),box('high',[-550,1065,700,2100,30,300]),box('low',[1050,785,600,1100,30,500]),box('front',[-550,532,788,1980,1036,52]))
  for(const [i,x] of [-1570,0,530,1570].entries()){
   shapes.push(box('support-'+i,[x,x>0?385:355,425,60,x>0?770:710,850]))
   for(const z of [0,850])foot(x,z)
  }
  moving.push(box('glass',[-550,1530,700,1900,700,12]))
  patch('keyboard',-800,175,600,250,10000);patch('display',-800,475,600,250,10000);patch('writing',900,175,600,300,5000)
  for(const [id,x,y] of [['visitor',-550,1080],['accessible',1050,800]] as const){
   const hand=socket(id,[x,y,850]),stance=socket(id+'-stance',[x,1000,x>0?1600:1200],x>0?[900,2000,1500]:[700,2000,700])
   points.push({id,part:'frame',socket:hand,verb:'use',handler:'receive',profiles:['adult'],entry:[stance],exit:[stance],body:stance,required:['frame'],spaces:[id],targets:{hand,stance,facing:hand}})
  }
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
 const buckets=kind==='file'?[shapes,moving,extra]:chair||lift||kind==='reception'?[shapes,moving]:[shapes]
 const masses=shares(buckets.map(list=>list.reduce((v,s)=>v+(s.type==='box'?s.size.reduce((a,b)=>a*b,1):0),0)),grams)
 const materials=['graphite','steel','cloth','wood',...(kind==='reception'?['glass']:[])]
 const parts=buckets.map((shapes,i)=>{
  const id=!i?'frame':chair?'caster':kind==='file'?i===1?'upper':'lower':lift?'drive':'pane'
  return {id,parent:i?'frame':null,slots:materials,pivot:[0,0,0],mass:chair?masses[i]/1000:0,anchor:chair?'free':'bolted',status:'solid',intact:id,replacement:null,shapes}
 })
 const [wood,cloth]=colours[finish]
 const asset={...index[model],version:1,item:'office-furniture',model,reference:'campus-bench',origin:'floor',budget:'prop',seed:421,
  sources:[{date:'2026-12-25',url:'https://uwaterloo.ca/safety-office/occupational-health-safety/ergonomics',dimensions:metres([w,height,d])}],inputs:[],
  variants:[{id:'stock',outputs:[0,1,2].map(i=>'stock-l'+i+'.glb'),tint:{wood,cloth}}],slots:materials.map(id=>({id})),sockets,parts,joints:[],clips:[]}
 const operators=[-1,1].map((s,i)=>socket('grip-'+i,[s*(chair?210:w/2),chair?410:300,chair||panel?0:d/2]))
 const result=api.define(asset,{version:1,variant:'stock',revision:finish+1,family:'office-furniture',kind:chair?'chair':panel?'decorative':'functional',
  reason:panel?'fixed privacy barrier without a direct action':undefined,mount:chair?'free':'fixed',supports:[kind==='board'?'wall':'floor'],bearings,installation:[],
  size:[w,height,d],hands:2,dryGrams:grams,cents,valuationRevision:1,roles:parts.map(({id},i)=>({id,component:id,grams:masses[i],profile:id==='caster'?'plastic':id==='pane'?'laminated':kind==='file'||kind==='board'?'metal':chair||panel?'upholstery':lift&&!i?'metal':'wood',children:[],breakable:true,removable:chair})),
  points,stores,grips:[{id:'carry',operators:[operators]}],slots,levels:[0,1,2].map(()=>structuredClone(sockets))})
 if(!result.ok)throw Error(model+JSON.stringify(result.errors))
 return result.definition
}
export function room(blocks:Block[],gap=0,connected=true,board=false):Room{
 return {instance:'office',support:{id:board?'wall':'floor',pose:{center:[0,0,0],rotation:identity},ancestors:[],gap:p=>gap<0?undefined:(board?3.6-p[2]:p[1])+gap/1000},
  connected,route:()=>connected,required:[],obstacles:blocks.map((b,i)=>({...box('obstacle-'+i,b),kind:'solid'}))}
}
export const riding=freeze({wheels,polygon:wheels.map(w=>w.contacts[0]),seat:[0,461,0],mass:14000,loadedCentre:[0,659,32],inertia:[.94,.62,.95]})
