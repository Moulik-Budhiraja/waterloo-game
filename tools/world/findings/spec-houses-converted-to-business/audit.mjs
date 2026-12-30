// Node 24 from source. --live reads only public building and civic data.
// Snapshot credit: City of Waterloo and City of Kitchener, retrieved 2026-12-25.
import {readFileSync} from 'node:fs'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {local,insideWorld,inRing,distSq} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {homeEntries,homes} from '../../../../src/city-homes.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import snapshot from './points.json' with {type:'json'}

const live=process.argv.includes('--live')
const read=file=>JSON.parse(readFileSync(file))
const group=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const two=x=>+x.toFixed(2)
const hit=([x,z])=>plan.layouts.filter(({b})=>inRing(x,z,b.p)&&!b.holes?.some(h=>inRing(x,z,h)))
async function query(layer,where,outFields,returnGeometry=true){
  const res=await fetch(layer+'/query?'+new URLSearchParams({where,outFields,returnGeometry,outSR:4326,f:'json'}),{signal:AbortSignal.timeout(30000)})
  const r=await res.json()
  if(!res.ok||!r.features?.length||r.exceededTransferLimit)throw Error('Check layer and pagination '+layer)
  return r.features
}
const rows=[...readBuildings('.',true).rows()]
console.log('Map',data.date,data.blocks.length,rows.length,group(rows,r=>r.city),data.shops.length,
  load().filter(x=>x.deps.includes('houses-converted-to-business')).map(x=>x.id))
const points=live?(await query('https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/5',
  "STATUS='Active' AND TYPE='Primary' AND (PROPERTYCO IN (405,406) OR CIVIC_ADDR IN ('54 ALBERT ST','58 ALBERT ST'))",
  'CIVIC_ADDR,PROPERTYCO,UPDATE_DATE,OBJECTID')).map(({attributes:a,geometry:g})=>
  [a.OBJECTID,a.CIVIC_ADDR,a.PROPERTYCO,...point(g.x,g.y),new Date(a.UPDATE_DATE).toISOString().slice(0,10)]):snapshot
const positive=points.filter(p=>[405,406].includes(p[2]))
const corridor=s=>s.match(/\b(ALBERT|ERB|KING|WEBER) ST\b/)?.[1]??'other'
console.log('Waterloo',positive.length,group(positive,p=>p[2]),group(positive,p=>corridor(p[1])),group(positive,p=>hit(p.slice(3,5)).length))
for(const [oid,address,code,x,z,date] of points){
  for(const l of hit([x,z])){
    const {b}=l,c=b.city
    const cuts=l.edges.flatMap((e,i)=>(homes.has(c.style)?homeEntries(b,e):[lobbyDoor(b,e)].filter(Boolean)).map(d=>{
      const [u,v]=local(e.x,e.z,e.yaw,d.x,0)
      return [i,two(e.length),two(u),two(v),d.w,phys.blocked(u,phys.height(u,v)+.2,v)]
    }))
    console.log(address,oid,code,date,x,z,b.id,c.style,b.levels,b.h,b.base,insideWorld(...c.front),l.doors.length,JSON.stringify(cuts))
  }
}
for(const [id,i] of [[228625828,5],[228625827,1],[227730718,3]]){
  const e=plan.layouts.find(l=>l.b.id===id).edges[i]
  for(const u of [-3,0,3]){
    const probes=[0,1,2,3,4,5,6,7,8,9,10].map(v=>{
      const [x,z]=local(e.x,e.z,e.yaw,u,v),y=phys.height(x,z)
      return two(y)+(phys.blocked(x,y+.2,z)?'B':'')+(insideWorld(x,z)?'':'X')
    })
    console.log(id,i,u,probes.join(' '))
  }
}
const rear=plan.layouts.find(l=>l.b.id===228625828).edges[5]
for(const [u,v] of [[-2.55,0],[2.55,.9],[1.65,.9],[-1.65,.9],[2.55,1.8],[2.55,2.4],[4.95,.9]]){
  const [x,z]=local(rear.x,rear.z,rear.yaw,u,v),y=phys.height(x,z)
  console.log('Rear proposal',u,v,x,z,y,insideWorld(x,z),phys.blocked(x,y+.2,z))
}
// Test the entire outer rectangle, including rails and landings. A 10 cm
// grid has a maximum sampling distance of sqrt(2)*0.05 m. A negative
// sample proves overlap. A positive lower bound certifies lane clearance.
for(const [half,centre] of [[4.05,3],[3.45,.9]]){
  for(const i of [2407,2408]){
    const {p,w}=data.streets[i]
    let margin=Infinity
    for(let a=0;a<=Math.round(20*half);a++)for(let b=0;b<=18;b++){
      const [x,z]=local(rear.x,rear.z,rear.yaw,a/10-half,centre-.9+b/10)
      for(let j=1;j<p.length;j++)margin=Math.min(margin,Math.sqrt(distSq(x,z,p[j-1],p[j]))-w/2)
    }
    console.log('Aisle check',half,centre,i,margin,'lower bound',margin-Math.SQRT2*.05)
  }
}
for(const i of [4420,6209,6210,6203,5936])console.log(i,data.streets[i])
const all=[0,1,2].flatMap(i=>read('public/assets/things/kitchener-heritage-districts/'+i+'.json'))
const commercial=all.filter(r=>['COMMERCIAL','COMMERCIAL-RES'].includes(r.raw.PRESENT_USE))
const fromHouse=commercial.filter(r=>r.raw.PREVIOUS_USE==='RESIDENTIAL')
console.log('Kitchener',all.length,group(commercial,r=>r.raw.PRESENT_USE),commercial.filter(r=>!r.raw.PREVIOUS_USE).length,
  fromHouse.length,group(fromHouse,r=>r.buildings.length),group(fromHouse,r=>hit(r.point.map(x=>x/100)).length))
for(const r of fromHouse)console.log(r.id,r.aliases[0],r.buildings,r.point,r.raw.PRESENT_USE)
if(live){
  const directory=(await query('https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Directory/FeatureServer/0',
    '1=1','ID,STREET_NAME,STREET_NUMBER,PRIMARY_NAICS_DESCRIPTION',false)).map(r=>r.attributes)
  const avenues=directory.filter(r=>/^(Victoria|Queen|Frederick|Duke) St\b/i.test(r.STREET_NAME))
  const trades=avenues.filter(r=>/lawyers|estate agents|beauty salons|dentist|therapist/i.test(r.PRIMARY_NAICS_DESCRIPTION))
  console.log('Directory',directory.length,avenues.length,group(avenues,r=>r.STREET_NAME.split(' ')[0]),
    trades.length,group(trades,r=>r.PRIMARY_NAICS_DESCRIPTION))
  for(const r of trades.filter(r=>[1058,1435,1905,784].includes(r.ID)))
    console.log(r.ID,r.STREET_NUMBER,r.STREET_NAME.trim(),r.PRIMARY_NAICS_DESCRIPTION)
  const list=await query('https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0',
    "BUILDINGID IN (2018847,2013775,2020062,2017141,2009973,2012326,2010927,2009958,2013147) OR LOCATION='97 FREDERICK ST'",
    'BUILDINGID,LOCATION,STATUS,SUBCATEGORY,STORIES,YEAR_BUILT')
  for(const {attributes:a,geometry:g} of list){
    const p=g.rings.flat().map(t=>point(...t))
    console.log(a.LOCATION,a.BUILDINGID,a.STATUS,a.SUBCATEGORY,a.STORIES,a.YEAR_BUILT,
      [Math.min,Math.max].flatMap(f=>[0,1].map(i=>f(...p.map(t=>t[i])))))
  }
}
