import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {insideWorld} from '../../../src/geo.ts'
import {point} from '../../elevation.mjs'
import {compile,owner,installed,revision,crossings,stopKey,green,walk,red} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
import {offsetMs,changeTime} from '../../../src/things/junction-control-and-signal-timing/fixed.ts'
import inventory from './inventory.json' with {type:'json'}

// Reviewed ION paths on the Dec 17 service day. A shape distance verifies
// the join, it never selects a street, a direction, or an entry time.
const paths=[
 ['Caroline',[1],[44289,44293]],['King',[-1],[44291,52287,65489,44689]],
 ['King',[1,-1],[44294,44288,48290,50288,54687,49487,58687,49488,45887,48289,63488,41088,44290,49887]],
 ['Charles',[1],[41087,44287,41487,44687,44688,37887]],
 ['Duke',[-1],[44690,11488,48288,11888,39487,48287]],
 ['Charles',[1,-1],[51887,50287,47890,47889,47888]],
 ['King',[-1],[51087]],['Borden',[1],[36687]],['Ottawa',[-1],[45087,47887]],
 ['Mill',[1,-1],[47487]],['Northfield',[1,-1],[44295,51487]],['Erb',[1,-1],[43487]]
]
const rail=new Map()
for(const [street,directions,ids] of paths)for(const n of ids){
 const key='CTR'+n
 if(rail.has(key))throw Error('Duplicate rail authority '+key)
 rail.set(key,{street,directions})
}
// Queryable proposals have no installed lane, head, gate, or permission.
 // Unknown speed takes the longest study yellow. Only the detached reader
 // may supply a physical visit on the joined direction.
export function proposal(row){
 const yellow=changeTime(null)
 const {id:site,city,name,mode,object,path}=row
 const arms=name?.split(/\s*@\s*/).filter(Boolean)??[]
 const alias=(city==='W'?'Waterloo/':'Kitchener/')+(name??site)
 return {site,alias,revision,mode,green,walk,yellow,red,offset:offsetMs(green[0]+green[1]+2*(yellow+red),Number(site.slice(3))),
  arms,confidence:'inferred',installed:false,rail:path?1000+object:null,directions:path?.directions??[],
  heads:[],roads:[],walks:[],times:[],stops:[],stages:[],channels:[],pages:[]}
}
function unique(all,key){
 const ids=all.map(key)
 if(ids.length!==new Set(ids).size)throw Error('Duplicate signal identity')
}
export function coverage(campus,plans){
 const sites=new Map(plans.map(p=>[p.site,p]))
 const region=inventory.controllers.map(([id,object,city,name,mode,position,inside,south,north])=>{
  const plan=sites.get(id),path=rail.get(id)
  if(path&&(!name?.includes(path.street)||path.directions.some(d=>(d===1?south:north)>45)))throw Error('Review rail join '+id)
  if(insideWorld(...position)!==inside||plan&&plan.mode!==mode)throw Error('Review inventory '+id)
  const outcome=plan?'installed':!name?'unnamed':!inside?'outside':
   ['CTR44292','CTR77549'].includes(id)?'gated railway':'no installed movements'
  const row={id,object,city,name,mode,position,inside,outcome,...(path?{path,distances:[south,north]}:{})}
  return plan?{...row,offset:plan.offset}:{...row,proposal:proposal(row)}
 })
 const lights=inventory.lights.map(([id,object,kind,status,x,y])=>{
  const position=point(x,y)
  return {id,object,kind,position,outcome:status!=='ACTIVE'?'inactive':insideWorld(...position)?'unverified':'outside'}
 })
 const nodes=Object.entries(inventory.osm).flatMap(([city,rows])=>rows.map(([id,x,y])=>{
  const position=point(x,y)
  return {id,city,position,outcome:insideWorld(...position)?'candidate only':'outside'}
 }))
 const index=new Map()
 for(const p of plans)for(const id of [...p.walks,...p.roads,...p.heads.map(h=>h.id)]){
  if(index.has(id))throw Error('Multiple owners '+id)
  index.set(id,p.site)
 }
 const stages=campus.streets.flatMap((s,row)=>{
  if(!s.cross||!['foot','approach','steps','bike'].includes(s.type)||s.sky||s.access==='private'||s.foot==='no')return []
  const id='cross:'+row,site=index.get(id)
  return [{id,site,outcome:site?'controlled':crossings.has(row)?'independent':
   s.markings==='traffic_signals'?'missing association':'no verified control'}]
 })
 const bars=campus.drives.flatMap((l,row)=>l.stops.map(([station,g,o],i)=>{
  const id=stopKey(row,i),site=index.get(id)
  if(g>=0&&!site)throw Error('Unmatched stop '+id)
  const pair=g===-2?l.stops.findIndex(([s,h])=>h>=0&&Math.abs(s-station)<=.021):-1
  return {id,site,station,outcome:g===-1?'stop':g===-2?'rail:'+o:'controlled',alias:pair<0?undefined:stopKey(row,pair)}
 }))
 const poles=campus.streetPlan.signals.map((s,i)=>{
  const heads=Array.from({length:s.span>6.1?3:2},(_,j)=>'signals:'+i+':'+j)
  const site=index.get(heads[0])
  if(!site||!heads.every(k=>index.get(k)===site))throw Error('Unmatched face '+i)
  return {i,site,heads,inside:insideWorld(...s.p)}
 })
 for(const rows of [region,lights,nodes,bars,stages])unique(rows,r=>r.id)
 if(stages.some(s=>s.outcome==='missing association')||region.filter(r=>r.path).length!==rail.size)throw Error('Unresolved inventory')
 return {region,lights,nodes,stages,bars,poles}
}
export function packSignals(root,campus){
 const plans=installed.map(id=>compile(campus,id)),audit=coverage(campus,plans)
 const dir=join(root,'assets/things',owner)
 mkdirSync(dir,{recursive:true})
 writeFileSync(join(dir,'plans.json'),JSON.stringify({revision,extract:campus.date,plans,audit}))
 // All reviewed rows get a disposition. Never reinstate the nearest-head
 // guess on an independent channel or an unverified link.
 return new Map(audit.stages.map(({id})=>{
  const row=Number(id.slice(6))
  return [row,crossings.get(row)]
 }))
}
