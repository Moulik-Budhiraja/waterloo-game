// Run from source. --live repeats the public municipal queries without storing address rows.
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {Ground} from '../../../../src/height.ts'
import {inRing,insideWorld,midpoint,winding} from '../../../../src/geo.ts'
import {regionKey} from '../../../city-region.mjs'
import {point} from '../../../elevation.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=f=>parse(readFileSync(f))
const d=read('public/assets/campus.json')
const dir='public/assets/things/building-classification/placements/footprints/'
const m=new Map()
for(const f of readdirSync(dir).filter(f=>/_([a-f0-9]{64})\.json$/.test(f))){
 for(const r of read(dir+f).rows)m.set(r.id,r)
}
const threeOrFour=n=>n===3||n===4
const legacy=d.blocks.filter(b=>b.city?.style==='apartments'&&threeOrFour(b.levels))
const classified=[...m.values()].filter(({attributes:a})=>a.type==='apartment'&&threeOrFour(a.storeys))
const count=(arr,key)=>Object.fromEntries(Object.entries(Object.groupBy(arr,key)).map(([k,v])=>[k,v.length]))
const b=d.blocks.find(b=>b.id===219963687)
const g=new Ground(readFileSync('public/assets/ground.bin').buffer)
const lot=d.areas.find(r=>r.lot===265137246)
const ref=m.get('building-classification/footprints/campus-'+b.id).attributes
const street=[711.675,-1008.925]
const checks=[...b.p,street,[705.39,-1005.845]]
console.log('Inside world and raw grade',checks.map(p=>[insideWorld(...p),g.at(...p)]))
console.log('Local control',ref.style,ref.storeys,ref.unitCount,lot,d.parking.filter(p=>p.lot===lot.lot).length)
console.log('Skyline candidates',legacy.filter(b=>b.h>=12).length)
console.log('Union',new Set([...legacy.map(b=>b.id),...classified.map(r=>r.attributes.legacy)]).size)
console.log('Direct users',readdirSync('design/wishlist').filter(p=>p.endsWith('.json')).flatMap(p=>read('design/wishlist/'+p)).filter(i=>i.deps.includes('low-rise-walkup-apartments')).map(i=>i.id))
const sites=d.blocks.filter(b=>b.city?.style==='court')
console.log({snapshot:d.date,regionKey,blocks:d.blocks.length,records:m.size,
 legacy:count(legacy,b=>b.levels),kind:count(legacy,b=>b.kind),
 classified:classified.map(r=>[r.id,r.attributes.cityStyle,r.attributes.basis.era.confidence]),
 courts:sites.map(b=>[b.id,b.levels]),streets:count(d.streets.filter(s=>/^(Albert Street|Lincoln Road|Weber Street)/.test(s.name)),s=>s.name),
 lot:d.parking.filter(p=>p.lot===219954676).map(p=>p.n),
 area:Math.abs(winding(b.p)),edges:b.p.map(([x,z],i)=>Math.hypot(x-b.p[(i+1)%4][0],z-b.p[(i+1)%4][1])),
})
if(process.argv.includes('--live')){
 const service='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
 function query(url,where,outFields,outSR=4326){
  const u=url+'/query?'+new URLSearchParams({where,returnGeometry:'true',f:'json',outFields,outSR,orderByFields:'OBJECTID'})
  const data=JSON.parse(execFileSync('curl',['-fsSL','--max-time','45',u],{maxBuffer:8e6}))
  if(data.exceededTransferLimit||!data.features)throw Error('Incomplete '+url)
  return data.features
 }
 const w=query('https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3','FIRE_STOREYS IN (3,4)','OBJECTID,STATUS,FIRE_STOREYS,YEAR_BUILT_MPAC,UPDATE_DATE')
 const pairs=[]
 for(const {attributes:a,geometry:g} of w){
  if(!g||a.STATUS!=='BUILT')continue
  const [x,z]=midpoint(g.rings[0].slice(0,-1).map(p=>point(...p)))
  for(const b of legacy)if(inRing(x+.30,z+.945,b.p))pairs.push([b.id,a.OBJECTID,b.levels,a.FIRE_STOREYS,a.YEAR_BUILT_MPAC])
 }
 console.log('Waterloo point screen',w.length,pairs.length,pairs.filter(r=>r[2]!==r[3]||r[0]===b.id||r[0]===191982865),pairs.filter(r=>r[4]!=null).length)
 const kit=service+'Building_Outlines/FeatureServer/0'
 const k=query(kit,'YEAR_BUILT BETWEEN 1960 AND 1979 AND STORIES IN (3,4)','BUILDINGID,SUBCATEGORY,YEAR_BUILT,STORIES,STATUS,UNITS,UPDATE_DATE',26917)
 console.log('Kitchener',k.length,count(k,r=>[r.attributes.STATUS,r.attributes.SUBCATEGORY,r.attributes.STORIES].join('/')))
 const a=query(service+'Addresses/FeatureServer/0',"(STREET='BIRKSHIRE CRT' AND CIVIC_NO=12 OR STREET='HUGO CRES' AND CIVIC_NO=15) AND STATUS='ACTIVE'",'STREET,CIVIC_NO',26917)
 for(const {geometry:g,attributes:b} of k){
  const matches=a.filter(({geometry:p})=>p&&inRing(p.x,p.y,g.rings[0])&&!g.rings.slice(1).some(h=>inRing(p.x,p.y,h)))
  if(!matches.length)continue
  const p=g.rings[0].slice(0,-1)
  console.log(matches[0].attributes,b,Math.abs(winding(p)),p.map(([x,z],i)=>Math.hypot(x-p[(i+1)%p.length][0],z-p[(i+1)%p.length][1])))
 }
}
