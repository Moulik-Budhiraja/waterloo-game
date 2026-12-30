// Node 24 from source. These are dated heritage controls, not a citywide census.
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,inRing,insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

// City of Waterloo Public_Operations MapServer/5, 25 December 2026.
// Query CIVIC_ADDR equality, outSR 4326, then tools/elevation.mjs point(lon,lat).
// Each address point tests identity only. It does not locate the front door.
const controls=[
  ['222 MARY ST',2081.98,1107.01],
  ['29 CENTRAL ST',1311.63,21.71],
  ['39 DUPONT ST E',1769.76,431.73],
  ['61 DORSET ST',1397.03,206.42],
  ['62 DORSET ST',1451.40,196.41],
  ['63 DORSET ST',1393.37,176.07],
  ['65 DORSET ST',1390.17,162.75],
  ['69 DORSET ST',1389.80,149.06],
  ['720 SCHNARR ST',-5033.18,-1047.78],
  ['728 SCHNARR ST',-5113.72,-1002.43],
  ['741 ERBSVILLE RD',-5118.63,-1235.40],
  ['77 DORSET ST',1383.87,112.56],
  ['78 FOUNTAIN ST',1326.90,122.10],
  ['80 FOUNTAIN ST',1319.74,91.76],
  ['83 DORSET ST',1377.67,66.86],
  ['85 DORSET ST',1375.92,55.35],
]
const rows=[...readBuildings('.',true).rows()]
const legacy=new Map(rows.filter(r=>r.attributes.legacy!=null).map(r=>[r.attributes.legacy,r]))
const count=(values,f)=>Object.fromEntries(Object.entries(Object.groupBy(values,f)).map(([k,v])=>[k,v.length]))
const wishlist=load()
console.log(data.date,data.blocks.length,rows.length,count(rows,r=>r.city),count(rows,r=>r.attributes.era),
  count(rows,r=>r.attributes.year),wishlist.length,wishlist.filter(i=>i.deps.includes('house-waterloo-vernacular-cottage')).map(i=>i.id))
const totals=[]
for(const [name,x,z] of controls){
  const hits=plan.layouts.filter(({b})=>inRing(x,z,b.p)&&!b.holes?.some(p=>inRing(x,z,p)))
  if(hits.length!==1){console.log(name,'matches',hits.length);continue}
  const [l]=hits,b=l.b,c=b.city,a=legacy.get(b.id)?.attributes
  const fronts=l.edges.flatMap(e=>homeEntries(b,e).map(d=>{
    const [u,v]=local(e.x,e.z,e.yaw,d.x,0),grade=phys.height(u,v)
    return {length:e.length,offset:d.x,width:d.w,centre:[u,v],grade,blocked:phys.blocked(u,grade+.2,v)}
  }))
  const result={name,id:b.id,reachable:c?.front&&insideWorld(...c.front),style:a?.style,wall:c?.wall?.toString(16),cladding:a?.basis.cladding.confidence,
    levels:b.levels,hip:c?.form?.hip,base:b.base,peak:b.base+b.h,portals:l.doors.length,fronts}
  console.log(JSON.stringify(result))
  if(name!=='61 DORSET ST'&&name!=='62 DORSET ST')totals.push(result)
}
console.log("Inside boundary",totals.filter(t=>t.reachable).length)
console.log('Positive matches',totals.length,'levels',count(totals,t=>t.levels),'styles',count(totals,t=>t.style),
  'portals',totals.reduce((sum,t)=>sum+t.portals,0),'fronts',totals.flatMap(t=>t.fronts).length)
