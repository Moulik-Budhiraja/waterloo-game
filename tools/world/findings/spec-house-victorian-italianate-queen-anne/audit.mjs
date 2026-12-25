// Run with Node 24 from source. Local evidence, never a building spawner.
import {readFileSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {insideWorld,inRing,local,distSq,segments} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {registered} from '../../../city-profiles.mjs'
import laser from '../../../city-laser.json' with {type:'json'}

// City of Waterloo Public_Operations/MapServer/5, CIVIC_ADDR, outSR 4326,
// 2026-12-25. Converted with tools/elevation.mjs point. Includes negative controls.
const labels=[
  ["101 ALBERT ST", 1204.58, 98.49],
  ["102 ALBERT ST", 1232.42, 70.15],
  ["109 ALBERT ST", 1186.2, 60.75],
  ["115 KING ST N", 1477, 51.87],
  ["119 ALBERT ST", 1154.26, 9.49],
  ["137 ALBERT ST", 1083.53, -73.42],
  ["14 YOUNG ST W", 1438.22, 167.59],
  ["150 ALBERT ST", 1070.01, -158.54],
  ["157 ALBERT ST", 1017.51, -151.67],
  ["165 ALBERT ST", 989.22, -181.78],
  ["17 JOHN ST E", 2066.83, 1094.89],
  ["18 ALLEN ST E", 1898.99, 983.85],
  ["18 UNION ST E", 2174.15, 1162.61],
  ["189 MARY ST", 1910.51, 1033.83],
  ["190 MARY ST", 1943.77, 991],
  ["2 TWEED ST", 2037.72, 408.02],
  ["20 JOHN ST E", 2033.01, 1060.53],
  ["20 UNION ST E", 2175.76, 1158.33],
  ["202 MARY ST", 1988.62, 1032.32],
  ["203 MARY ST", 1958.3, 1072.12],
  ["205 MARY ST", 1974.24, 1083.22],
  ["209 MARY ST", 1988.18, 1094.31],
  ["217 KING ST S", 2006.31, 1245.49],
  ["218 HERBERT ST", 2155.28, 979],
  ["22 DUPONT ST E", 1674.67, 404.9],
  ["220 HERBERT ST", 2162.01, 984.69],
  ["227 MARY ST", 2076.9, 1155.84],
  ["24 ALLEN ST E", 1912.99, 969.31],
  ["251 MARY ST", 2212.37, 1224.88],
  ["26 JOHN ST E", 2049.51, 1038.63],
  ["28 YOUNG ST E", 1663.6, 126.95],
  ["29 YOUNG ST E", 1673.67, 155.21],
  ["33 YOUNG ST E", 1693.05, 151.69],
  ["34 YOUNG ST E", 1687.84, 121.73],
  ["35 CENTRAL ST", 1271.75, 16.93],
  ["36 WILLOW ST", 2040.76, 647.68],
  ["37 ERB ST E", 1785.67, 525.94],
  ["37 YOUNG ST E", 1712.3, 146.5],
  ["38 ALLEN ST E", 1941.2, 914.95],
  ["38 PRINCESS ST E", 1734.93, 299.16],
  ["39 GEORGE ST", 1908.71, 860.09],
  ["39 YOUNG ST E", 1722.35, 144.88],
  ["43 YOUNG ST W", 1279.52, 249.32],
  ["45 YOUNG ST W", 1266.01, 259.87],
  ["47 ALLEN ST E", 2014.19, 911.74],
  ["49 GEORGE ST", 1947.5, 811.17],
  ["51 GEORGE ST", 1957.29, 795.22],
  ["51 YOUNG ST W", 1243.05, 278.94],
  ["54 ALBERT ST", 1405.48, 311.59],
  ["54 WILLOW ST", 2095.57, 716.16],
  ["55 DORSET ST", 1410.64, 226.86],
  ["56 REGINA ST N", 1626.87, 163.74],
  ["56 WILLOW ST", 2102.08, 722.54],
  ["57 DORSET ST", 1408.79, 218.66],
  ["58 PEPPLER ST", 1812.75, 149.39],
  ["58 WILLOW ST", 2101.21, 723.29],
  ["59 GEORGE ST", 1979.45, 764.79],
  ["61 DORSET ST", 1397.03, 206.42],
  ["62 DORSET ST", 1451.4, 196.41],
  ["65 GEORGE ST", 2009.54, 753],
  ["72 ERB ST E", 1968.9, 446.57],
  ["78 GEORGE ST", 2000.61, 670.18],
  ["79 ALBERT ST", 1272.58, 202.29],
  ["79 MOORE AVE S", 2306.87, 537.25],
  ["84 DORSET ST", 1412.61, 55.5],
  ["86 FOUNTAIN ST", 1317.03, 72.06],
  ["88 FOUNTAIN ST", 1314.34, 51],
]
const count=(values,key)=>Object.fromEntries(Object.entries(Object.groupBy(values,key)).map(([k,v])=>[k,v.length]))
const rows=[...readBuildings('.',true).rows()]
const byBlock=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
const controls=new Set(['101 ALBERT ST','109 ALBERT ST','137 ALBERT ST','43 YOUNG ST W'])
// Plan photo pages 61, 65, 71, 77, 85–87, 95, 100, 102–103, 115–116, 128, 133–134.
// Style and partial roofs are the spec's readings, independent of the game's counts.
const schedule=new Map([
  ['54 ALBERT ST','Q',true],['79 ALBERT ST','Q',true],['102 ALBERT ST','addition'],
  ['119 ALBERT ST','I'],['150 ALBERT ST','I'],['157 ALBERT ST','I'],['165 ALBERT ST','Q',true],
  ['35 CENTRAL ST','I'],['55 DORSET ST','I'],['57 DORSET ST','I'],['61 DORSET ST','Q',true],
  ['62 DORSET ST','Q',true],['86 FOUNTAIN ST','Q'],['88 FOUNTAIN ST','Q'],['14 YOUNG ST W','Q'],
  ['45 YOUNG ST W','Q',true],['51 YOUNG ST W','Q',true]
].map(([name,style,partial])=>[name,{style,partial:!!partial}]))
const chosen=new Map()
console.log(data.date,data.blocks.length,rows.length,count(rows,r=>r.city),count(rows,r=>r.attributes.era),
  load().filter(i=>i.deps.includes('house-victorian-italianate-queen-anne')).map(i=>i.id))
let hits=0
for(const [name,x,z] of labels){
  const matches=plan.layouts.filter(({b})=>inRing(x,z,b.p)&&!b.holes?.some(r=>inRing(x,z,r)))
  if(matches.length!==1){
    const nearest=Math.sqrt(Math.min(...plan.layouts.map(({b})=>
      Math.min(...Array.from(segments(b.p,true),([a,b])=>distSq(x,z,a,b))))))
    console.log(name,'matches',matches.length,'nearest exterior edge',nearest.toFixed(2))
    continue
  }
  hits++
  const [l]=matches,b=l.b,c=b.city,a=byBlock.get(b.id)
  if(controls.has(name)){console.log('control',name,b.id);continue}
  if(chosen.has(b.id)){console.log('alias',name,b.id);continue}
  if(!schedule.has(name)){console.log('new match requiring review',name,b.id);continue}
  const {style,partial}=schedule.get(name)
  const roof=laser[b.id]
  if(roof)console.log('2018 roof',name,registered(b.p,roof,roof.move),roof.y,'plane',!!roof.p,'split',!!roof.s)
  const fronts=l.edges.flatMap(e=>homeEntries(b,e).map(d=>{
    const [u,v]=local(e.x,e.z,e.yaw,d.x,0),y=phys.height(u,v)
    return [d.garage?'garage':'entry',e.length,e.yaw,d.w,u,v,y,phys.blocked(u,y+.2,v)]
  }))
  const row={name,id:b.id,style,partial,inside:c?.front&&insideWorld(...c.front),levels:b.levels,area:a?.area,classified:a?.style,
    cladding:a?.basis.cladding.confidence,wall:c?.wall?.toString(16),hip:c?.form?.hip,base:b.base,h:b.h,portals:l.doors.length,fronts}
  chosen.set(b.id,row)
  console.log(JSON.stringify(row))
}
const w=[...chosen.values()]
console.log('Waterloo',labels.length,hits,w.length,count(w,r=>r.style),count(w,r=>r.inside),count(w,r=>r.levels),
  count(w.flatMap(r=>r.fronts),d=>d[0]),'portals',w.reduce((n,r)=>n+r.portals,0))
console.log('schedule',count(w,r=>r.style==='addition'?'mixed':r.partial?'partial':'two'),
  'blocked',count(w.flatMap(r=>r.fronts),d=>d[7]),'cladding',count(w,r=>r.cladding))
const read=name=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+name+'.json'))
const {links,retrieved}=read('manifest')
const all=[0,1,2].flatMap(read)
const exact=all.filter(r=>['ITALIANATE','VICTORIAN','QUEEN ANNE'].includes(r.raw.STYLE))
const dated=exact.filter(r=>r.raw.YEAR_BUILT>=1870&&r.raw.YEAR_BUILT<=1910)
const brick=dated.filter(r=>/BRICK/.test(r.raw.EXTERIOR_DESCRIPTION))
const joined=brick.filter(r=>r.buildings.length===1&&links[r.buildings[0]].STORIES===2&&
  ['SINGLE/SEMI/DUPLEX','MULTIPLE'].includes(links[r.buildings[0]].SUBCATEGORY))
for(const set of [all,exact,dated,brick,joined])console.log('Kitchener',retrieved,set.length,set===all?'all':count(set,r=>r.raw.STYLE))
console.log('unique shortlisted buildings',new Set(joined.flatMap(r=>r.buildings)).size,count(joined,r=>r.raw.HERITAGE_DISTRICT))
for(const r of dated.filter(r=>[247,316,486,577,578,877,1783,1839,1868,1878,1893,1894,1931,1932,1944,1945].includes(r.id)))
  console.log(r.id,r.aliases[0],r.point,r.raw.YEAR_BUILT,r.raw.PRESENT_USE,r.buildings.map(i=>[i,links[i].STORIES,links[i].SUBCATEGORY]))

// Optional wider query. The district export clips its address and outline search.
if(process.argv.includes('--live')){
  const names=['90 CHURCH ST','16 MAYNARD AVE','43 SCHNEIDER AVE','108 QUEEN ST N','560 QUEEN ST S']
  const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0/query?'
  const query=new URLSearchParams({where:"LOCATION IN ('"+names.join("','")+"')",
    outFields:'LOCATION,BUILDINGID,SUBCATEGORY,STORIES,YEAR_BUILT,STATUS,UPDATE_DATE',outSR:'4326',f:'json'})
  const response=await fetch(url+query)
  const body=await response.json()
  if(!response.ok||body.error||body.exceededTransferLimit)throw Error('Incomplete municipal query')
  for(const {attributes:a,geometry:g} of body.features){
    const pts=g.rings.flat().map(([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110])
    const box=[Math.min,Math.max].flatMap(op=>[0,1].map(i=>op(...pts.map(p=>p[i])).toFixed(2)))
    console.log(a.LOCATION,a.STATUS,a.BUILDINGID,a.STORIES,a.YEAR_BUILT,box)
  }
}
