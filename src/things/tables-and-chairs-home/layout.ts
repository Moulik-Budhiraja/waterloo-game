import {backs,design} from './catalogue.ts'
import type {Room,Vec} from '../furniture-asset-contract/index.ts'
export type Point=[number,number]
export type Request={selection?:{era:string,table:string,chairs:string[]},kind?:string,knee?:number,height?:number,closed?:boolean,withdrawal?:number,through?:number,age?:number,
 underside?:number,gap?:number,era?:string,single?:string,wear?:'clean'|'used'|'worn',depth?:number,length?:number}
export type Piece={id:string,name:string,x:number,z:number,dir:number,era:string}
type Rect={x:number,z:number,w:number,d:number}
const inside=([x,z]:Point,b:Rect)=>Math.abs(x-b.x)<b.w/2-1e-7&&Math.abs(z-b.z)<b.d/2-1e-7
// Open rectangle intersection. Grazing a reserved boundary is allowed.
export function crosses(a:Point,b:Point,r:Rect){
 let lo=0,hi=1
 for(const i of [0,1]){
  const c=i?r.z:r.x,h=(i?r.d:r.w)/2-1e-7,v=b[i]-a[i]
  if(!v){if(Math.abs(a[i]-c)>=h)return false;continue}
  const t=(c-a[i])/v,k=h/Math.abs(v)
  lo=Math.max(lo,t-k);hi=Math.min(hi,t+k)
 }
 return hi>lo
}
export function route(to:Point,blocks:Rect[],start:Point=[4000,7500]){
 const obstacles=blocks.map(b=>({...b,w:b.w+700,d:b.d+700}))
 const nodes=[start,to,...obstacles.flatMap(b=>[-1,1].flatMap(i=>[-1,1].map(j=>[b.x+i*b.w/2,b.z+j*b.d/2] as Point)))
  .filter(p=>p.every(n=>n>=350&&n<=7650)&&!obstacles.some(b=>inside(p,b))).sort((a,b)=>a[0]-b[0]||a[1]-b[1])]
 const dist=nodes.map(()=>Infinity),prev:number[]=[],done=new Set<number>()
 dist[0]=0
 while(true){
  let i=-1
  for(const j of nodes.keys())if(!done.has(j)&&dist[j]<(i<0?Infinity:dist[i]))i=j
  if(i<0)return []
  if(i===1){
   const path:Point[]=[]
   for(let j=1;j!==undefined;j=prev[j])path.unshift(nodes[j])
   return path
  }
  done.add(i)
  const a=nodes[i]
  nodes.forEach((b,j)=>{
   const cost=dist[i]+Math.hypot(a[0]-b[0],a[1]-b[1])
   if(cost<dist[j]&&!obstacles.some(r=>crosses(a,b,r))){dist[j]=cost;prev[j]=i}
  })
 }
}
export function layout(r:Request={}){
 const {kind='default',knee=350,height=900,withdrawal=750,through=900,underside=770,gap=450}=r
 const bar=kind==='counter',formal=kind==='formal',study=kind==='study',access=kind==='access',wide=kind==='wide'
 const era=r.selection?.era??r.era??(formal?'early':'recent'),pieces:Piece[]=[],fixtures:Rect[]=[],missing:string[]=[]
 function add(name:string,x:number,z:number,dir=1){design(name,era);pieces.push({id:'piece-'+pieces.length,name,x,z,dir,era})}
 if(r.single){
  add(r.single,4000,4000)
  if(r.single==='stool')fixtures.push({x:4000,z:4425,w:1300,d:400})
 }else if(kind==='lounge'){
  fixtures.push({x:4000,z:2825,w:1800,d:900})
  if(gap>=450)add('wood-coffee',4000,3275+gap+275)
  else missing.push('coffee-clearance')
  for(const x of [2725,5275])add('laminate-end',x,2825)
  add('wood-console',215,5000,0)
 }else{
  const n=kind==='pair'?1:bar?Math.floor(((r.length??1300)-100)/600):kind==='six'||wide?3:2
  const depth=bar?r.depth??400:study||access?1060:800
  if(bar)fixtures.push({x:4000,z:4000,w:r.length??1300,d:depth})
  else add(r.selection?.table??(kind==='pair'?'wood-800':access?'wood-access':wide?'wood-wide':study?'wood-study-1200':formal||n===3?'wood-1800':'wood-1200'),4000,4000)
  if(formal)fixtures.push({x:4000,z:210,w:1200,d:420})
  else fixtures.push({x:4000,z:300,w:6000,d:600})
  if(bar&&(r.closed||knee<350||depth<400||height<870||height>910))missing.push('ledge')
  else if(access&&underside<760)missing.push('knee-clearance')
  else if(withdrawal<750||through<900)missing.push('aisle')
  else for(const dir of bar?[-1]:[-1,1])for(let i=0;i<n;i++){
   if(i===0&&dir===-1&&access)continue
   if(i===0&&dir===-1&&r.age!==undefined&&r.age<3){missing.push('high-chair');continue}
   const x=access?(i?4450:3700):4000+(i-(n-1)/2)*(wide?1300:600)
   add(bar?'stool':r.selection?.chairs[pieces.length-1]??(study?backs[pieces.length-1]:'ladder'),x,4000-dir*(depth/2+(bar?225:280)),dir)
  }
 }
 if(r.selection){
  const top=design(r.selection.table,era)
  if(r.single||!['default','study','formal','six','pair'].includes(kind)||top.size[0]!==(kind==='pair'?800:['formal','six'].includes(kind)?1800:1200)||
   top.size[2]!== (study?1060:800)||top.size[1]!==750||r.selection.chairs.length!==pieces.length-1||
   r.selection.chairs.some(name=>!backs.includes(name)))throw Error('Selection does not fit this arrangement')
 }
 const blocks=pieces.map(p=>{const [w,,d]=design(p.name).size;return {x:p.x,z:p.z,w:p.dir?w:d,d:p.dir?d:w}}).concat(fixtures)
 const seats=pieces.filter(p=>!design(p.name).load).map(p=>{
  const [w,,d]=design(p.name).size
  const paths=[-1,1].map(side=>{
   const goal:Point=[p.x+side*(w/2+350),p.z+p.dir*(d/2-350)]
   return {side:side*p.dir<0?'west':'east',path:route(goal,blocks)}
  }).filter(t=>t.path.length)
  return {...p,paths}
 })
 return {pieces,fixtures,seats,missing,blocks,usable:seats.filter(s=>s.paths.length).length,
  laptops:study?[3700,4300].map(x=>({x,z:4000,w:320,d:220})):[],bay:access?{width:900,underside,depth:500}:undefined}
}
export type Group=ReturnType<typeof layout>
export function room(g:Group,p:Group['seats'][number],floor:number,blocked=false):Room{
 const obstacles:Room['obstacles']=[]
 for(const [i,b] of g.blocks.entries()){
  const piece=g.pieces[i]
  if(piece?.id===p.id)continue
  const top=piece&&design(piece.name).load||!piece&&b.d===400
  const h=top?(piece?design(piece.name).size[1]:900):1600
  obstacles.push({id:'block-'+i,type:'box',kind:'solid',rotation:[0,0,0,1],center:[b.x/1000,floor+(top?h-15:h/2)/1000,b.z/1000],
   size:[b.w/1000,top?.03:h/1000,b.d/1000]})
 }
 return {instance:p.id,support:{id:'floor',pose:{center:[0,0,0] as Vec,rotation:[0,0,0,1]},ancestors:[],gap:a=>a[1]-floor},
  obstacles,connected:!blocked,required:['sit'],route:(_,key)=>!blocked&&p.paths.some(t=>t.side===key)}
}
