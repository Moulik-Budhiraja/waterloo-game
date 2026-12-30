import {Box3,Vector3} from 'three'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {physical,portion,type Recipe,type XYZ} from './catalogue.ts'

type Range={channel:number,first:number,count:number}
type Piece={part:string,mass:number,anchor:'free'|'breakaway',parent:string|null,centre:XYZ,
 size:XYZ,pivot:XYZ,rotation:[number,number,number,number],ranges:Range[]}

// Index spans are local to a finish pass. The support is the convex polygon
// of the actual lowest vertices, independent of the packed envelope.
export function footprint(vertices:[number,number][]){
 const ordered=vertices.sort(([a,b],[x,z])=>a-x||b-z)
 const chain=(list:typeof ordered)=>{
  const result:typeof ordered=[]
  for(const p of list){
   while(result.length>=2){
    const [a,b]=result.at(-2)!,[x,z]=result.at(-1)!
    if((x-a)*(p[1]-b)>(z-b)*(p[0]-a)+1e-13)break
    result.pop()
   }
   result.push(p)
  }
  return result.slice(0,-1)
 }
 return [...chain(ordered),...chain(ordered.slice().reverse())].map(([x,z]):XYZ=>[x,0,z])
}
export function assembly(r:Recipe,left:number){
 const state=physical(r,left)
 const patches=new Map<string,{box:Box3,ranges:Range[]}>()
 const bottom:[number,number][]=[]
 const piece=(zone:number,channel:number)=>{
  if(zone<0)return 'shell'
  if(r.drink&&(zone>0||[8,9].includes(channel)))return 'liquid'
  if(zone>0)return 'cut-'+zone
  if(channel===12||channel===10||channel===5&&['coffee','straw','carton','bottle'].includes(r.form))return 'closure'
  return 'shell'
 }
 function add(channel:number,index:number,zone:number,v:Vector3){
  const key=piece(zone,channel)
  let owner=patches.get(key)
  if(!owner){owner={box:new Box3(),ranges:[]};patches.set(key,owner)}
  owner.box.expandByPoint(v)
  if(Math.abs(v.y)<.000001)bottom.push([v.x,v.z])
  const range=owner.ranges.at(-1)
  if(range?.channel===channel&&range.first+range.count===index)range.count++
  else owner.ranges.push({channel,first:index,count:1})
 }
 function finish(){
  const support=footprint(bottom)
  if(support.length<3)throw Error('Unsupported base')
  // Undocumented closure weights are an inferred subdivision of the tare.
  const cap=patches.has('closure')?1:0
  const mass=(part:string)=>{
   if(part==='shell')return r.tare-cap
   if(part==='closure')return cap
   if(part==='liquid')return state.remaining
   const i=r.count-Number(part.slice(4))
   return portion(r.net,r.count,i+1).remaining-portion(r.net,r.count,i).remaining
  }
  const parts:Piece[]=Array.from(patches,([part,{box,ranges}])=>({
   part,mass:mass(part)/1000,anchor:part==='shell'?'free':'breakaway',parent:part==='shell'?null:'shell',
   centre:box.getCenter(new Vector3()).toArray(),size:box.getSize(new Vector3()).toArray(),
   pivot:[0,0,0],rotation:[0,0,0,1],ranges
  }))
  if(parts.some(p=>p.size.some(mm=>!(mm>0))||p.ranges.some(q=>q.count%3))||
     Math.round(parts.reduce((n,p)=>n+p.mass*1000,0))!==state.gross)throw Error('Incomplete serving')
  const next=patches.get('cut-'+(state.cut+1))?.box
  const bite=next?.getCenter(new Vector3()).setY(next.max.y).toArray()
  const shapes=parts.map(({part,size,centre:center,rotation})=>({type:'box' as const,part,size,center,rotation}))
  return freeze({parts,shapes,support,bite})
 }
 return {add,finish}
}
