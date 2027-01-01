// From source with Node 24. The second table counts proposals before geometry checks.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {backRow,SLAP,BABA,MOM,WOK,HOU} from '../../../../src/shops-plan.ts'
import {where,data} from '../../../../tests/world.mjs'
import {surveyedFront} from '../../../../src/shops-front.ts'
import {Batch} from '../../../../src/mesh.ts'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=file=>parse(readFileSync('public/assets/things/'+file))
const root='building-classification/placements/footprints/'
const {revision,cells,coverage}=read(root+'manifest.json')
const rows=cells.flatMap(c=>read(root+c.file).rows)
const ids=new Map()
for(const r of rows){
 if(ids.has(r.id))assert.deepEqual(r,ids.get(r.id))
 ids.set(r.id,r)
}
const all=Array.from(ids.values()),hosts=all.filter(r=>r.attributes.condition==='standing'&&r.attributes.businessUnits>0)
const hist=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).sort().map(([k,v])=>[k,v.length]))
const caps=new Map()
for(const t of backRow){
 const l=where(t.id),m=new Batch(),glass=new Batch(),box=m.box.bind(m)
 let n=0
 m.box=(...a)=>{
  if(a[3]===1.209&&a[4]===.916&&a[5]===1.807)n++
  return box(...a)
 }
 for(const d of l.doors)surveyedFront(m,glass,l,l.edges[d.edge],{sign(){}},t)
 caps.set(t.id,n)
}
const sum=a=>a.reduce((s,n)=>s+n,0)
console.log({revision,coverage:coverage.map(c=>[c.city,c.state]),records:rows.length,unique:ids.size,
 cities:hist(all,r=>r.city),types:hist(hosts,r=>r.attributes.type),businessCities:hist(hosts,r=>r.city),
 units:sum(hosts.map(r=>r.attributes.businessUnits)),roofs:hist(hosts,r=>r.attributes.roof),
 typeConfidence:hist(hosts,r=>r.attributes.basis.type.confidence),
 shops:data.shops.length,matched:data.shops.filter(s=>hosts.some(r=>r.attributes.legacy===s.id)).length,
 cabinets:[...caps.values()],plaza:sum([...caps.values()]),
 pads:read('street-furniture-survey/placements/pad-mounted-transformers/manifest.json').counts.total,
 dependents:load().filter(i=>i.deps.includes('commercial-building-services')).map(i=>i.id)})
const draw=key=>{
 let n=2166136261
 for(const b of Buffer.from(key))n=Math.imul(n^b,16777619)>>>0
 return n%100
}
const proposals=hosts.map(({attributes:a,id})=>{
 const heavy=a.type==='industrial'&&a.area>=1000||a.type==='retail'&&a.area>=2000
 const rtu=caps.get(a.legacy)??(a.roof==='flat'?Math.min(12,Math.ceil(a.area/500)):0)
 const cook=[SLAP,BABA,MOM,WOK,HOU,225058918].includes(a.legacy)
 return {rtu,heavy,wide:heavy?rtu:0,docks:heavy?Math.min(4,Math.ceil(a.area/4000)):0,
  cook,breakPoint:draw(id+'/break')<35,pad:heavy||a.area>=3000}
})
console.log('Unfitted estimates',Object.fromEntries(Object.keys(proposals[0]).map(k=>[k,sum(proposals.map(p=>+p[k]))])))
const picks=[[226,550],[279,520],[332,490],[386,460],[439,431],[492,402],[544,373],[600,343],[653,313],[707,284],[755,286],[812,226],[867,196]]
const gaps=picks.slice(1).map(([x,y],i)=>Math.hypot(x-picks[i][0],y-picks[i][1])*.1)
console.log('Aerial picks, adjacent median metres',gaps.sort((a,b)=>a-b).slice(5,7).reduce((a,b)=>(a+b)/2))
// Approximate parapet endpoints picked in the linked spring raster. The fascia hides the front wall.
const west=[176,510],east=[876,130]
const dx=east[0]-west[0],dy=east[1]-west[1],span=Math.hypot(dx,dy)
const pitch=6.114
const centres=picks.map(([x,y])=>{
 const u=((x-west[0])*dx+(y-west[1])*dy)*13*pitch/(span*span)
 const v=((y-west[1])*dx-(x-west[0])*dy)*13*pitch/(span*span)
 return [u,v].map(n=>+n.toFixed(2))
})
console.log('Rear span, game span and cabinet offsets in metres',span*.1,pitch*13,centres)
