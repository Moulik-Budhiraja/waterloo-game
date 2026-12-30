// Run from the source root. All external inputs are pinned observations, no network.
// © OpenStreetMap contributors, ODbL. See the spec for links and effective dates.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {point} from '../../../elevation.mjs'
import {edgeRadius,CENTER,winding} from '../../../../src/geo.ts'
const json=f=>JSON.parse(readFileSync(f,'utf8'))
const item='st-louis-catholic-church',root='public/assets/things/landmark-register/'
const {revision}=json(root+'placements/sites/manifest.json')
const records=json(root+revision+'.json').records.filter(r=>r.mentions.some(m=>m.item===item))
const city=json('tools/things/landmark-register/city.json')
const rings=city.rows.filter(r=>r.items.includes(item)).map(r=>[r.host,r.v,r.geometry.coordinates[0].map(p=>point(...p))])
// OSM map API, 26 December 2026. The church ring supplies both shared vertices.
const church=rings.find(([k])=>k==='way/160887444')[2]
const gym=[church[0],...[
 [-80.5158702,43.4621889],[-80.5155685,43.4620118],[-80.5156109,43.4619738],[-80.515774,43.4618274]
].map(p=>point(...p)),church[1],church[0]]
rings.push(['way/160887450',7,gym],['way/553571156',4,[1,5,4,2,1].map(i=>gym[i])])
const [x0,z0]=church[6].map((n,i)=>(n+church[7][i])/2)
const angle=Math.atan2(church[6][1]-church[7][1],church[7][0]-church[6][0])
const a=Math.sin(angle),b=Math.cos(angle)
const round=n=>+n.toFixed(2)
const local=([x,z])=>[round((x-x0)*b-(z-z0)*a),round((x-x0)*a+(z-z0)*b)]
const campus=json('public/assets/campus.json')
console.log({revision,registered:records.length,parts:records.flatMap(r=>r.parts.map(p=>[p.way,p.block,p.entrances.filter(e=>!e.inferred).length])),
 consumers:load().filter(i=>i.deps.includes(item)).map(i=>i.id),
 blocks:campus.blocks.length,nearby:campus.blocks.filter(q=>q.p.some(([x,z])=>Math.hypot(x-2090,z-860)<150)).length})
console.log({x0,z0,a,b,yaw:Math.atan2(-a,-b)})
for(const [id,v,ring] of rings){
 console.log(id,v,round(Math.abs(winding(ring))),JSON.stringify(ring.slice(0,-1).map(local)))
}
const dist=([x,z])=>Math.hypot(x-CENTER[0],z-CENTER[1])
const origin=[2073,853]
console.log('test radius, edge and excess',dist(origin),edgeRadius(...origin),dist(origin)-edgeRadius(...origin))
console.log('seam',Math.hypot(...church[0].map((v,i)=>v-church[1][i])))
// The municipal source is optional. Supply the GeoJSON export linked in the spec.
if(process.argv[2]){
 const features=json(process.argv[2]).features
 for(const id of [20528,22395,20594]){
  const f=features.find(f=>f.id===id)
  console.log(id,new Date(f.properties.UPDATE_DATE).toISOString(),JSON.stringify(f.geometry.coordinates[0].slice(0,-1).map(p=>local(point(...p)))))
 }
}
