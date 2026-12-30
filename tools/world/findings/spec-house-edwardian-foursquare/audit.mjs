// Run with Node 24 from the source root. Optional first argument is the
// Building_Outlines query response linked in the spec, in EPSG:4326.
import {readFileSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,inRing,insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

// Waterloo Public_Operations/5, CIVIC_ADDR equality, active primary points,
// outSR 4326, tools/elevation.mjs point(), 2026-12-25. Register pp 6–21.
// The use field describes the property. It does not determine style or entry.
const controls=[
  ["50 ALBERT ST", 1420.96, 341.03, "Office use converted from house", "Active", "Primary"],
  ["66 ALBERT ST", 1359.23, 250.53, "Student housing (off campus)", "Active", "Primary"],
  ["75 ALBERT ST", 1295.49, 235.58, "Single-family detached not on water)", "Active", "Primary"],
  ["81 ALBERT ST", 1261.32, 186.89, "Single-family detached not on water)", "Active", "Primary"],
  ["84 ALBERT ST", 1294.56, 152.69, "Residential property with three self-contained units", "Active", "Primary"],
  ["88 ALBERT ST", 1276.03, 130.72, "Single-family detached not on water)", "Active", "Primary"],
  ["89 ALBERT ST", 1240.0, 149.23, "Single-family detached not on water)", "Active", "Primary"],
  ["105 ALBERT ST", 1196.66, 81.62, "Single-family detached not on water)", "Active", "Primary"],
  ["106 ALBERT ST", 1221.92, 48.16, "Student housing (off campus)", "Active", "Primary"],
  ["108 ALBERT ST", 1214.57, 36.24, "Single-family detached not on water)", "Active", "Primary"],
  ["120 ALBERT ST", 1161.39, -42.96, "Student housing (off campus)", "Active", "Primary"],
  ["127 ALBERT ST", 1115.32, -32.22, "Duplex", "Active", "Primary"],
  ["128 ALBERT ST", 1140.68, -67.52, "Duplex", "Active", "Primary"],
  ["129 ALBERT ST", 1106.38, -44.28, "Single-family detached not on water)", "Active", "Primary"],
  ["133 ALBERT ST", 1095.45, -58.35, "Student housing (off campus)", "Active", "Primary"],
  ["137 ALBERT ST", 1083.53, -73.42, "Duplex", "Active", "Primary"],
  ["139 ALBERT ST", 1071.61, -88.49, "Single-family detached not on water)", "Active", "Primary"],
  ["11 CENTRAL ST", 1435.03, 42.96, "Single-family detached not on water)", "Active", "Primary"],
  ["39 CENTRAL ST", 1246.25, 11.94, "Single-family detached not on water)", "Active", "Primary"],
  ["41 CENTRAL ST", 1232.03, 10.36, "Single-family detached not on water)", "Active", "Primary"],
  ["43 CENTRAL ST", 1215.68, 4.77, "Student housing (off campus)", "Active", "Primary"],
  ["54 DORSET ST", 1448.88, 244.8, "Student housing (off campus)", "Active", "Primary"],
  ["58 DORSET ST", 1444.79, 222.85, "Single-family detached not on water)", "Active", "Primary"],
  ["60 DORSET ST", 1444.14, 212.51, "Single-family detached not on water)", "Active", "Primary"],
  ["73 DORSET ST", 1387.77, 122.73, "Single-family detached not on water)", "Active", "Primary"],
  ["80 DORSET ST", 1420.15, 77.57, "Student housing (off campus)", "Active", "Primary"],
  ["74 FOUNTAIN ST", 1330.49, 148.18, "Single-family detached not on water)", "Active", "Primary"],
  ["91 FOUNTAIN ST", 1275.65, 42.42, "Single-family detached not on water)", "Active", "Primary"],
  ["10 SPRING ST W", 1439.21, 68.0, "Duplex", "Active", "Primary"],
  ["26 SPRING ST W", 1357.34, 87.21, "Rooming or boarding house", "Active", "Primary"],
  ["34 SPRING ST W", 1286.63, 104.81, "Duplex", "Active", "Primary"],
  ["47 SPRING ST W", 1214.63, 153.78, "Single-family detached not on water)", "Active", "Primary"],
  ["6 YOUNG ST W", 1456.01, 160.54, "Single-family detached not on water)", "Active", "Primary"],
  ["27 YOUNG ST W", 1363.25, 210.94, "Duplex", "Active", "Primary"],
  ["29 YOUNG ST W", 1345.33, 215.08, "Student housing (off campus)", "Active", "Primary"],
  ["43 YOUNG ST W", 1279.52, 249.32, "Single-family detached not on water)", "Active", "Primary"],
  ["44 YOUNG ST W", 1255.25, 214.33, "Duplex", "Active", "Primary"],
  ["47 YOUNG ST W", 1254.6, 269.01, "Single-family detached not on water)", "Active", "Primary"],
  ["57 YOUNG ST W", 1216.92, 296.12, "Single-family detached not on water)", "Active", "Primary"],
  ["41 ALLEN ST E", 2001.63, 926.71, "Single-family detached not on water)", "Active", "Primary"],
  ["136 ALLEN ST E", 2267.0, 505.68, "Duplex", "Active", "Primary"],
  ["41 ERB ST E", 1806.37, 520.61, "Office use converted from house", "Active", "Primary"],
  ["15 JOHN ST E", 2043.99, 1128.65, "Semi-detached with both units under one ownership", "Active", "Primary"],
  ["23 JOHN ST E", 2081.02, 1080.9, "Single-family detached not on water)", "Active", "Primary"],
  ["235 MARY ST", 2110.15, 1180.31, "Single-family detached not on water)", "Active", "Primary"],
  ["31 PRINCESS ST E", 1699.32, 337.69, "Single-family detached not on water)", "Active", "Primary"],
  ["36 UNION ST E", 2205.73, 1094.49, "Duplex", "Active", "Primary"],
  ["92 WILLOW ST", 2237.56, 896.41, "Single-family detached not on water)", "Active", "Primary"],
  ["97 WILLOW ST", 2235.76, 948.0, "Single-family detached not on water)", "Active", "Primary"],
  ["26 YOUNG ST E", 1645.73, 128.56, "Office use converted from house", "Active", "Primary"],
]
const count=(values,f)=>Object.fromEntries(Object.entries(Object.groupBy(values,f)).map(([k,v])=>[k,v.length]))
const rows=[...readBuildings('.',true).rows()]
const legacy=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
console.log('Inventory',data.date,data.blocks.length,rows.length,count(rows,r=>r.city),
  rows.filter(r=>/edwardian|four.?square/i.test(r.attributes.style)).length,
  load().filter(i=>i.deps.includes('house-edwardian-foursquare')).map(i=>i.id))
const fixed=n=>Number(n.toFixed(3))
const matched=[]
const excluded=['120 ALBERT ST','139 ALBERT ST','27 YOUNG ST W','15 JOHN ST E']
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
console.log('Candidates',controls.length-excluded.length,'unique matches',matched.length,
  'IDs',new Set(matched.map(r=>r.id)).size,count(matched,r=>r.style),count(matched,r=>r.form),
  count(matched,r=>r.levels),count(matched,r=>r.inside),count(matched,r=>r.cladding),
  'entries',matched.flatMap(r=>r.entries).length,'doors',matched.reduce((n,r)=>n+r.doors,0))
// Read the lower or upper front pictured on the plan pages cited in Coverage.
// Count an axial front or cross gable as a gable feature, independently of
// the rear roof. Keep obscured slopes in a third group until rechecked.
const gables=['81 ALBERT ST','88 ALBERT ST','89 ALBERT ST','108 ALBERT ST','127 ALBERT ST','128 ALBERT ST','133 ALBERT ST','137 ALBERT ST','54 DORSET ST','58 DORSET ST','73 DORSET ST','74 FOUNTAIN ST','26 SPRING ST W','47 SPRING ST W','57 YOUNG ST W']
const hips=['50 ALBERT ST','84 ALBERT ST','105 ALBERT ST','39 CENTRAL ST','41 CENTRAL ST','60 DORSET ST','43 YOUNG ST W','44 YOUNG ST W']
console.log('Photo interpretation',count(matched,r=>gables.includes(r.address)?'gable':hips.includes(r.address)?'hip':'review'))
for(const [x,z] of [[1097.02,-82.93],[1088.05,-78.5],[1089.844,-79.386]]){
  const y=phys.height(x,z)
  console.log('Probe',x,z,fixed(y),phys.blocked(x,y+.2,z),phys.wet(x,z))
}
const heritage=[0,1,2].flatMap(i=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+i+'.json')))
console.log('Kitchener heritage',heritage.length,heritage.filter(r=>/edwardian|four.?square/i.test(r.raw.STYLE)).length)
if(process.argv[2]){
  const all=JSON.parse(readFileSync(process.argv[2])).features.map(f=>f.attributes)
  const homes=all.filter(r=>r.STATUS==='ACTIVE'&&r.SUBCATEGORY==='SINGLE/SEMI/DUPLEX')
  const period=homes.filter(r=>r.YEAR_BUILT>=1890&&r.YEAR_BUILT<=1930&&r.STORIES===2)
  console.log('Kitchener outlines',all.length,homes.length,period.length,
    period.filter(r=>r.YEAR_BUILT>=1910&&r.YEAR_BUILT<=1929).length)
  for(const r of homes.filter(r=>/^(87|89|91|93) CHAPEL ST$/.test(r.LOCATION)))
    console.log(r.LOCATION,r.BUILDINGID,r.YEAR_BUILT,r.STORIES)
}
const target=plan.layouts.find(l=>l.b.id===220798630)
if(target){
  const e=target.edges[2]
  console.log('Front coordinates',target.b.p.map(([x,z])=>local(0,0,-e.yaw,x-e.x,z-e.z).map(fixed)))
  for(const [edge,offset] of [[2,-2.15],[4,0]]){
    const e=target.edges[edge]
    for(const distance of [0,1,2,2.4384,3,5,8,10,12]){
      const [x,z]=local(e.x,e.z,e.yaw,offset,distance),y=phys.height(x,z)
      console.log('Front',edge,fixed(e.length),distance,[x,z,y].map(fixed),phys.blocked(x,y+.2,z))
    }
  }
  data.streets.forEach((s,i)=>{
    if(['driveway','approach'].includes(s.type)&&s.p.some(([x,z])=>Math.hypot(x-e.x,z-e.z)<12))
      console.log('Approach',i,s)
  })
}
// Compare the garage approach with today's walker collision and footway.
// These discrete point probes cannot certify a vehicle sweep.
if(target){
  const e=target.edges[4],walk=data.streets[3672]
  if(walk.type!=='foot'||walk.p.length<2)throw Error('Recheck sidewalk')
  const [[x,z],[a,b]]=walk.p
  for(const u of [-1.5,-1.2,-.95,0,.95,1.2,1.5]){
    const at=v=>local(e.x,e.z,e.yaw,u,v)
    const distance=v=>{
      const [p,q]=at(v)
      return ((p-x)*(b-z)-(q-z)*(a-x))/Math.hypot(a-x,b-z)
    }
    const d=distance(0),rate=distance(1)-d,v=(walk.w/2-d)/rate
    const [px,pz]=at(v)
    const t=((px-x)*(a-x)+(pz-z)*(b-z))/((a-x)**2+(b-z)**2)
    if(!(t>=0&&t<=1&&v>0))throw Error('Recheck sidewalk segment')
    const blocked=[]
    for(let i=5;i<=80;i++){
      const [p,q]=at(i/10)
      if(phys.blocked(p,phys.height(p,q)+.2,q))blocked.push(i/10)
    }
    console.log('Garage strip',u,'near walk',fixed(v),at(v).map(fixed),'blocked',blocked)
  }
}
