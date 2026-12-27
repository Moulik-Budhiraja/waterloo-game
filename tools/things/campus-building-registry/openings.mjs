// A directory pin never creates a door. Measure the actual Layout opening,
// remembering unpaired wall observations without granting travel or access.
import {existsSync,readFileSync} from 'node:fs'
import {Plan} from '../../../src/layout.ts'
import {Ground} from '../../../src/height.ts'
import {distSq} from '../../../src/geo.ts'
import {entranceLevel} from '../../../src/levels.ts'
import {approaches} from './approaches.mjs'
import {owner} from './census.mjs'
const asset=file=>readFileSync(new URL('../../../public/assets/'+file,import.meta.url))
const cm=x=>Math.round(x*100)/100
const coords=(x,z)=>[cm(x),cm(z)]
const token=id=>String(id).replace(/^-/,'neg-')
const reference=key=>owner+'/entrances/'+key
// V8's trigonometry differs by a last bit across platforms. Keep the survey's
// existing encoding only for numerically identical headings. Otherwise a one-ulp
// difference changes the content address of the entire campus directory.
const survey=new URL('./placements/entrances/campus.json',import.meta.url)
const headings=new Map((existsSync(survey)?JSON.parse(readFileSync(survey)):[]).map(r=>[r.id,r.properties.yaw]))
function heading(key,yaw){
 const stored=headings.get(key)
 const angle=Math.atan2(Math.sin(yaw),Math.cos(yaw))
 return Number.isFinite(stored)&&Math.abs(stored-angle)<=2*Number.EPSILON*Math.max(1,Math.abs(angle))?stored:angle
}
function planSurvey(){
 const land=asset('ground.bin'),data=JSON.parse(asset('campus.json'))
 data.assembly=JSON.parse(asset('assembly.json'))
 return new Plan(data,new Ground(land.buffer.slice(land.byteOffset,land.byteOffset+land.length)))
}
let plan
export function openings({directory,entrances,audit}){
 plan??=planSurvey()
 const byBlock=new Map()
 for(const r of directory)if(r.block&&r.kind==='building'){
  const list=byBlock.get(r.block)??[]
  byBlock.set(r.block,[...list,r])
  for(const p of r.parts??[])byBlock.set(p.block,[r])
 }
 const old=new Map(entrances.map(e=>[e.properties.key,e]))
 entrances.length=0
 const rows=new Map()
 function append(r,key,part,kind,at,level,details){
  const attributes={parent:r.id,part,level:String(level),portal:null,stepFree:null,automation:null,approach:null,
   restriction:'unknown',...details}
  const support=Number.isInteger(level)?{kind:'parent',parent:r.id,level,offset:0}:{kind:'ground',offset:0}
  if(details.inside){
   attributes.landingSupport={inside:support,outside:kind==='bridge'?support:{kind:'ground',offset:0}}
  }
  const row={id:key,geometry:{type:'Point',coordinates:at},properties:{key,attributes,city:r.city,variant:kind,
   source:details.osm?'osm':'campus',support,yaw:details.facing??null,confidence:details.portal?'interpreted':'inferred'}}
  entrances.push(row)
  const list=rows.get(r.id)??[]
  list.push({id:reference(key),level:attributes.level})
  rows.set(r.id,list)
 }
 for(const l of plan.layouts){
  const {b}=l,owners=byBlock.get(b.id)
  if(!owners)continue
  if(owners.length>1){
   for(const [i,p] of (b.entries??[]).entries()){
    const distance=r=>Math.hypot(r.anchor[0]-p[0],r.anchor[1]-p[1])
    const r=[...owners].sort((a,b)=>distance(a)-distance(b))[0]
    append(r,'entry-'+token(b.id)+'-'+i,'main','candidate',p,entranceLevel(l),{
     evidence:'Shared complex footprint. Wing by closest label anchor, unconfirmed. No portal binding.'})
   }
   continue
  }
  const [r]=owners,part=r.parts?.find(p=>p.block===b.id)?.key??'main'
  const level=entranceLevel(l)
  if(!r.levels.some(f=>f.key===String(level))&&(b.entries?.length||l.doors.length)){
   r.levels.push({key:String(level),label:'Entrance datum',part,use:'survey',playable:null,url:null,belowGrade:null})
   r.levelIds=r.levels.map(f=>f.key)
  }
  const paired=new Set()
  const candidates=b.entries??[]
  const openings=[...l.doors,...l.outlets??[]]
  for(const [i,d] of openings.entries()){
   const floor=d.level??level
   if(!r.levels.some(f=>f.playable===floor)||r.status!=='open')continue
   const edge=l.edges[d.edge]
   const gap=edge?Math.sqrt(distSq(d.x,d.z,edge.a,edge.b)):Infinity
   const onWall=!!edge&&gap<=.02&&d.w>0&&d.t>=d.w/2-.02&&d.t+d.w/2<=edge.length+.02
   const matches=candidates.map(([x,z],j)=>({j,distance:Math.hypot(x-d.x,z-d.z)}))
    .filter(v=>!paired.has(v.j)&&v.distance<=1).sort((a,b)=>a.distance-b.distance)
   const m=matches[0]
   if(m)paired.add(m.j)
   const prefix='entry-'+token(b.id)+'-'
   const key=prefix+(m?m.j:'door-'+d.edge+'-'+i)
   const prior=old.get(key)?.properties.attributes
   const offset=t=>coords(d.x+Math.sin(d.yaw)*t,d.z+Math.cos(d.yaw)*t)
   const facing=heading(key,d.yaw)
   const verified=onWall&&(edge.door===d||l.outlets?.includes(d))
   const fit={threshold:offset(0),outside:offset(.65),inside:offset(-.65),facing:facing===Math.PI?-Math.PI:facing,
    width:cm(d.w),wallGap:Number.isFinite(gap)?cm(gap):null,layout:b.id,edge:d.edge,
    portal:verified?b.id+'/edge/'+d.edge+'/level/'+floor:null,sourcePoint:m?candidates[m.j]:null,
    pinDistance:m?cm(m.distance):null,approach:prior?.approach??null,
    evidence:'Game wall segment and Layout opening. Side samples at 0.65 m are estimates, access and real threshold unverified.'}
   append(r,key,part,verified?'exterior':'candidate',fit.threshold,floor,fit)
  }
  candidates.forEach((p,i)=>{
   if(paired.has(i))return
   const key='entry-'+token(b.id)+'-'+i
   append(r,key,part,'candidate',p,level,{approach:old.get(key)?.properties.attributes.approach??null,
    evidence:'Campus survey only. No matching opening at this level.'})
  })
 }
 for(const path of plan.paths){
  const endpoints=path.ends.map(d=>byBlock.get(d.owner.b.id)?.[0])
  if(endpoints.some((r,i)=>!r?.levels.some(f=>f.playable===path.ends[i].level)))continue
  const keys=path.ends.map(d=>'link-'+token(d.owner.b.id)+'-'+d.edge+'-'+d.level)
  path.ends.forEach((d,i)=>{
   const r=endpoints[i],b=d.owner.b,part=r.parts?.find(p=>p.block===b.id)?.key??'main'
   const wall=d.owner.edges[d.edge],gap=Math.sqrt(distSq(d.x,d.z,wall.a,wall.b))
   const fit=gap<=.02&&(wall.link===d||wall.upperLink===d)
   const offset=t=>coords(d.x+Math.sin(d.yaw)*t,d.z+Math.cos(d.yaw)*t)
   append(r,keys[i],part,'bridge',offset(0),d.level,{approach:path.line.name,
    connects:reference(keys[1-i]),threshold:offset(0),outside:offset(.65),inside:offset(-.65),
    width:cm(d.w),wallGap:cm(gap),layout:b.id,edge:d.edge,
    facing:((d.yaw+Math.PI*3)%(2*Math.PI))-Math.PI,
    portal:fit?b.id+'/link/'+d.edge+'/'+d.level:null,
    evidence:'Plan passage endpoints. Recessed or offset portals remain unbound. Traversal belongs to passage owner.'})
  })
 }
 audit.sharedNodes=[]
 approaches({directory,entrances,audit},append)
 for(const r of directory)if(r.status!=='excluded'&&['building','outdoor'].includes(r.kind)){
  r.entranceIds=(rows.get(r.id)??[]).sort((a,b)=>a.id<b.id?-1:1)
  r.entranceSurvey=r.entranceIds.length?'partial':r.kind==='outdoor'?'boundary only':'unknown'
 }
 audit.openings={layout:'src/layout.ts',passages:'src/links.ts',toleranceMetres:.02,matchMetres:1,
  excluded:'Internal library doors, permissions and accessibility. No field inference from game geometry.'}
}
