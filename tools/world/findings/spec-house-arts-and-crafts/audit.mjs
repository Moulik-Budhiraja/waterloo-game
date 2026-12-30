import {readFileSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,inRing,insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

// Waterloo Public_Operations/5, CIVIC_ADDR equality, active primary points,
// outSR 4326, tools/elevation.mjs point(), 2026-12-25. Register pp 6–20.
// The use field describes the property. It does not determine style or entry.
const controls=[
  ["10 UNION ST E", 2143.37, 1214.87, "Residence with a commercial unit", 14843],
  ["11 SPRING ST W", 1432.67, 105.65, "Student housing (off campus)", 15806],
  ["111 ALBERT ST", 1176.19, 48.7, "Duplex", 15972],
  ["113 KING ST N", 1477.92, 64.89, "Retail use converted from house", 15497],
  ["116 ALBERT ST", 1197.13, 4.58, "Single-family detached not on water)", 15974],
  ["117 ALBERT ST", 1157.75, 22.71, "Single-family detached not on water)", 13092],
  ["118 ALBERT ST", 1186.38, -1.18, "Single-family detached not on water)", 15976],
  ["127 ALBERT ST", 1115.32, -32.22, "Duplex", 15939],
  ["130 ALBERT ST", 1129.36, -78.32, "Student housing (off campus)", 15942],
  ["137 ALBERT ST", 1083.53, -73.42, "Duplex", 16252],
  ["142 ALBERT ST", 1109.8, -109.2, "Single-family detached not on water)", 15848],
  ["15 SPRING ST W", 1419.65, 107.58, "Single-family detached not on water)", 16036],
  ["208 KING ST S", 1975.88, 1145.27, "Office use converted from house", 14692],
  ["27 YOUNG ST W", 1363.25, 210.94, "Duplex", 25944],
  ["47 ALBERT ST", 1360.16, 423.09, "Single-family detached not on water)", 28874],
  ["56 DORSET ST", 1448.95, 232.8, "Single-family detached not on water)", 26820],
  ["6 SPRING ST W", 1450.88, 66.74, "Single-family detached not on water)", 15501],
  ["70 DORSET ST", 1433.46, 142.67, "Single-family detached not on water)", 15816],
  ["72 DORSET ST", 1431.54, 127.65, "Single-family detached not on water)", 15818],
  ["83 FOUNTAIN ST", 1281.27, 77.91, "Duplex", 16804],
  ["85 ALBERT ST", 1254.17, 167.82, "Single-family detached not on water)", 16343],
  ["86 ALBERT ST", 1283.3, 141.12, "Single-family detached not on water)", 16814],
  ["87 REGINA ST N", 1559.4, -12.68, "Student housing (off campus)", 16043],
  ["91 JOHN ST E", 2314.97, 786.94, "Single-family detached not on water)", 14889]
]
const count=(values,f)=>Object.fromEntries(Object.entries(Object.groupBy(values,f)).map(([k,v])=>[k,v.length]))
const rows=[...readBuildings('.',true).rows()]
const legacy=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
console.log('Inventory',data.date,data.blocks.length,rows.length,count(rows,r=>r.city),
  rows.filter(r=>/arts.*crafts|craftsman|bungalow/i.test(r.attributes.style)).length,
  load().filter(i=>i.deps.includes('house-arts-and-crafts')).map(i=>i.id))
const fixed=n=>Number(n.toFixed(3))
const matched=[]
const excluded=['127 ALBERT ST','137 ALBERT ST','142 ALBERT ST']
for(const [address,x,z,use] of controls){
  const hits=plan.layouts.filter(({b})=>inRing(x,z,b.p)&&!b.holes?.some(p=>inRing(x,z,p)))
  if(hits.length!==1){console.log(address,'matches',hits.length);continue}
  const [l]=hits,b=l.b,c=b.city,a=legacy.get(b.id)
  const entries=l.edges.flatMap(e=>homeEntries(b,e).map(d=>{
    const [u,v]=local(e.x,e.z,e.yaw,d.x,0),grade=phys.height(u,v)
    return {width:d.w,garage:d.garage,offset:fixed(d.x),span:fixed(e.length),yaw:fixed(e.yaw),
      centre:[fixed(u),fixed(v)],grade:fixed(grade),blocked:phys.blocked(u,grade+.2,v)}
  }))
  const r={address,use,id:b.id,number:c?.number,inside:c?.front&&insideWorld(...c.front),style:c?.style,
    classification:a?.style,cladding:a?.basis.cladding.confidence,wall:c?.wall?.toString(16),
    roof:c?.roof?.toString(16),form:c?.form?(c.form.hip?'hip':'gable'):'other',
    levels:b.levels,base:b.base,h:b.h,entries,doors:l.doors.length}
  console.log(JSON.stringify(r))
  if(!excluded.includes(address))matched.push(r)
}
console.log('Matched',matched.length,new Set(matched.map(r=>r.id)).size,
  count(matched,r=>r.inside),count(matched,r=>r.levels),count(matched,r=>r.form),
  count(matched,r=>r.classification),count(matched,r=>r.cladding),
  'fronts',matched.flatMap(r=>r.entries).length,'doors',matched.reduce((n,r)=>n+r.doors,0))
for(const [address,x,z] of controls.filter(([a])=>!excluded.includes(a)&&!matched.some(m=>m.address===a))){
 const nearest=plan.layouts.filter(l=>l.b.city?.front).map(l=>{
  const c=l.b.city
  return [fixed(Math.hypot(x-c.front[0],z-c.front[1])),l.b.id,c.number,c.style]
 }).sort((a,b)=>a[0]-b[0])
 console.log('Nearby fronts',address,nearest.slice(0,3).flat().join(' '))
}
const heritage=[0,1,2].flatMap(i=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+i+'.json')))
console.log('Heritage',heritage.length,heritage.filter(h=>/bungalow|arts.*crafts|craftsman/i.test(h.raw.STYLE))
 .map(({raw:h})=>[h.HERITAGE_ADDRESS,h.STYLE,h.YEAR_BUILT]))
const l=plan.layouts.find(l=>l.b.id===738404062),e=l.edges[0]
const at=(u,v)=>local(e.x,e.z,e.yaw,u,v)
const path=data.streets[6486],walk=data.streets[2872]
console.log('116',l.b,e.x,e.z,e.yaw,e.length,path,walk)
const [[x,z],[a,b]]=walk.p.slice(-2)
const distance=([p,q])=>((p-x)*(b-z)-(q-z)*(a-x))/Math.hypot(a-x,b-z)
for(const u of [-2.612,-1.85,-1.088]){
 const d=distance(at(u,0)),s=distance(at(u,1))-d,v=-d/s
 console.log('Walk',u,d,s,v,at(u,v),distance(path.p[1]))
 for(const off of [0,.4192,1.6192,v-1/s,v]){
  const [p,q]=at(u,off),y=phys.height(p,q)
  console.log('Access',u,off,...[p,q,y].map(fixed),phys.blocked(p,y+.2,q))
 }
}
const p=1177.65,q=15.09,y=phys.height(p,q)
console.log('Start',p,q,y,phys.blocked(p,y+.2,q),phys.wet(p,q))
if(process.argv[2]){
 const all=JSON.parse(readFileSync(process.argv[2])).features.map(f=>f.attributes)
 const homes=all.filter(r=>r.STATUS==='ACTIVE'&&r.SUBCATEGORY==='SINGLE/SEMI/DUPLEX')
 const period=homes.filter(r=>r.YEAR_BUILT>=1910&&r.YEAR_BUILT<=1939)
 console.log('Kitchener',all.length,homes.length,period.length,count(period,r=>r.LOCATION.split(' ')[1]+'/'+r.STORIES))
 for(const r of period.filter(r=>r.STORIES===1))
  console.log(r.LOCATION,r.BUILDINGID,r.YEAR_BUILT,r.YEAR_BUILT_DESC)
}
const p116=l.b.p
console.log('Area',fixed(Math.abs(p116.reduce((sum,[x,z],i)=>{
 const [a,b]=p116[(i+1)%p116.length]
 return sum+x*b-z*a
},0))/2))
const variants={
 'front':['111 ALBERT ST','117 ALBERT ST'],
 'dormered':['85 ALBERT ST','86 ALBERT ST','116 ALBERT ST','118 ALBERT ST','130 ALBERT ST',
  '15 SPRING ST W','27 YOUNG ST W','56 DORSET ST','70 DORSET ST','72 DORSET ST','83 FOUNTAIN ST'],
 'bespoke':['47 ALBERT ST']
}
console.log('Photo groups',count(matched,r=>Object.keys(variants).find(k=>variants[k].includes(r.address))))
console.log('Layout doors',matched.reduce((n,r)=>n+r.doors,0),'blocked centres',matched.flatMap(r=>r.entries).filter(d=>d.blocked).length)
for(const r of rows)if(r.city==='Kitchener'||r.attributes.legacy===738404062)
 console.log('Decision',r.id,r.attributes.style,r.attributes.basis.era.reason,r.attributes.basis.roof.reason)
