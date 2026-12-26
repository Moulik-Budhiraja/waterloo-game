// Node 24 from source. Supply two external JSON responses (Overpass, City)
// or --live. No arguments check the existing game catalogue without a network.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {point} from '../../../elevation.mjs'
import {insideWorld, inRing, winding, segments, distSq} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const item='sportsworld-crossing'
const registry=read('tools/things/landmark-register/city.json').rows.filter(r=>r.items.includes(item))
console.log('dependants',load().filter(r=>r.deps.includes(item)).map(r=>r.id))
console.log('register rows',registry.length,'by host',Object.entries(Object.groupBy(registry,r=>r.host)).map(([k,v])=>[k,v.length]))
console.log('insideWorld',registry.filter(r=>insideWorld(...point(...r.first))).length)
const root='public/assets/things/landmark-register/'
const {revision}=read(root+'placements/sites/manifest.json')
const catalogue=read(root+revision+'.json')
const entries=catalogue.records.filter(r=>r.mentions.some(m=>m.item===item))
const ids=rows=>rows.map(r=>r.id).sort().join(',')
if(catalogue.revision!==revision||ids(entries)!==ids(registry))throw Error('Register crosswalk changed')
console.log('published matches',entries.length)
for(const id of ['site-node-527372018','site-way-220042620','site-node-12718396665']){
 const r=entries.find(e=>e.id===id)
 console.log(id,r.address.number,r.hours.notice,r.parts.flatMap(p=>p.entrances.map(e=>[e.node,e.kind,e.inferred??false])))
}
const [osmFile,cityFile]=process.argv.slice(2)
if(!osmFile)process.exit(0)

const query='[out:json][timeout:30];(way(43.406,-80.399,43.413,-80.389);node(43.406,-80.399,43.413,-80.389)[~"."~"."];);out meta geom;'
const layer='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0/query?f=json&outSR=4326&inSR=4326&geometryType=esriGeometryEnvelope&geometry=-80.399,43.406,-80.389,43.413&spatialRel=esriSpatialRelIntersects&outFields=BUILDINGID,STORIES,YEAR_BUILT,Shape__Area,STATUS'
const live=osmFile==='--live'
const get=(...args)=>JSON.parse(execFileSync('curl',['-fsSG','--max-time','60',...args],{maxBuffer:8_000_000}))
const osm=live?get('https://overpass.openstreetmap.fr/api/interpreter','--data-urlencode','data='+query):read(osmFile)
const city=live?get(layer):read(cityFile)
if(osm.remark||city.error||city.exceededTransferLimit)throw Error('Incomplete response')
console.log('OpenStreetMap contributors (ODbL)',osm.osm3s.timestamp_osm_base,osm.elements.length,'Kitchener outlines',city.features.length)
const ways=new Map(osm.elements.filter(e=>e.type==='way').map(e=>[e.id,e]))
const xy=p=>point(p.lon,p.lat)
const ring=id=>ways.get(id).geometry.map(xy)
const site=ring(824686369)
console.log('site m2',Math.abs(winding(site)).toFixed(2))
for(const tag of ['building','parking']){
 const rows=[...ways.values()].filter(w=>(tag==='building'?w.tags?.building:w.tags?.amenity==='parking')&&ring(w.id).some(p=>inRing(...p,site)))
 console.log(tag,rows.length,rows.map(w=>w.id))
}
// Manually reconciled pairs. A way's bounding box centre can miss a bent host.
const pairs=[[42279984,2085974],[429471062,2085967],[195519166,2047470],[195519167,2056744],
 [738701612,2085975],[42279980,2085969],[42279985,2056739],[220042620,2059181],[77825121,2048290]]
const outline=id=>city.features.find(f=>f.attributes.BUILDINGID===id)
const polygon=id=>outline(id).geometry.rings[0].map(p=>point(...p))
let total=0
for(const [way,id] of pairs){
 const a=outline(id).attributes,p=polygon(id)
 const spans=[...segments(p)].map(([u,v])=>Math.hypot(u[0]-v[0],u[1]-v[1])).sort((a,b)=>b-a)
 const box=[0,1].flatMap(i=>[Math.min(...p.map(q=>q[i])),Math.max(...p.map(q=>q[i]))])
 total+=a.Shape__Area
 console.log(way,id,a.STATUS,a.Shape__Area.toFixed(3),a.STORIES,box,spans.slice(0,2).map(d=>d.toFixed(2)))
}
console.log('total m2',total.toFixed(3))
const warehouse=polygon(2048290)
for(const id of [12718396665,12056564164,12056564165,12056564393]){
 const p=xy(osm.elements.find(e=>e.type==='node'&&e.id===id))
 const gap=Math.sqrt(Math.min(...[...segments(warehouse)].map(([a,b])=>distSq(...p,a,b))))
 console.log(id,p,'in city ring',inRing(...p,warehouse),'on OSM way',ways.get(77825121).nodes.includes(id),'gap m',gap.toFixed(3))
}
// Follow the mapped footway geometry, including only the connected subarcs.
const route=[2742,2739,2738,2711,2710,2734,2736,2746,2748,2749,2750,2751]
const nodes=[10650822929,10650822910,10650822909,10650822830,10650822828,10650822895,10650822894,
 10650822939,10650822937,10650822941,10650822943,10650822944,10650823054]
let metres=0,crossings=0
for(const [i,suffix] of route.entries()){
 const id=1144230000+suffix,w=ways.get(id),p=ring(id)
 const [a,b]=nodes.slice(i,i+2).map(n=>w.nodes.indexOf(n)).sort((a,b)=>a-b)
 if(a<0||b<=a)throw Error('Disconnected at '+id)
 for(let j=a;j<b;j++)metres+=Math.hypot(p[j][0]-p[j+1][0],p[j][1]-p[j+1][1])
 if(w.tags.footway==='crossing')crossings++
}
console.log('station to bend',route.length,'ways',crossings,'crossings',metres.toFixed(2),'m')

// Chosen test fits for the city's two NHL surfaces. These are not surveyed centres.
const arena=polygon(2059181),c=Math.cos(.482),s=Math.sin(.482)
for(const u of [19,58]){
 let samples=0
 for(const alongLength of [true,false]){
  for(const sign of [-1,1])for(let j=0;j<=100;j++){
   const t=2*j/100-1
   const x=u+12.954*(alongLength?sign:t),z=34+30.48*(alongLength?t:sign)
   if(!inRing(11760.32+c*x-s*z,6467.08+s*x+c*z,arena))throw Error('Pad outside arena')
   samples++
  }
 }
 console.log('pad',u,'perimeter samples inside',samples)
}
for(const p of [[11850,6732],[11791,6901],[11766,6582],[12100,7010],[12032.33,6684.99]]){
 const hits=[...ways.values()].filter(w=>w.nodes[0]===w.nodes.at(-1)&&inRing(...p,ring(w.id)))
 console.log('camera control',p,'ways',hits.map(w=>w.id),'hosts',pairs.filter(([,id])=>inRing(...p,polygon(id))).length)
}
