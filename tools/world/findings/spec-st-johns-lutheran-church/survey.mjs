// From the source root, Node 24. Optional inputs are the two City JSON responses in order.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {CENTER,edgeRadius,insideWorld} from '../../../../src/geo.ts'

const id='st-johns-lutheran-church',root='public/assets/things/landmark-register/'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const {revision,cells}=read(root+'placements/sites/manifest.json')
const sites=read(root+revision+'.json').records.filter(p=>p.mentions.some(m=>m.item===id))
if(sites.length!==1||sites[0].parts.length!==1)throw Error('Reconcile the host crosswalk')
const part=sites[0].parts[0]
const matches=cells.filter(c=>c.z===2&&(c.x===7||c.x===8)).flatMap(c=>
  read(root+'placements/sites/'+c.file).rows.filter(r=>r.id===part.id).map(row=>({cell:[c.x,c.z],row})))
if(matches.length!==2||JSON.stringify(matches[0].row.geometry)!==JSON.stringify(matches[1].row.geometry))
  throw Error('Check the two placement cells and their shared geometry')
const campus=read('public/assets/campus.json')
const poses=[[2040.32,572.48],[1990,581],[2077,517]]
const metres=([x,z])=>[x/100,z/100]
const area=p=>Math.abs(p.slice(1).reduce((s,[x,z],i)=>s+p[i][0]*z-p[i][1]*x,0))/2
const round=n=>+n.toFixed(2)
const ring=matches[0].row.geometry.coordinates[0].map(metres)
console.log({revision,places:sites.map(p=>p.id),parts:sites.flatMap(p=>p.parts.map(q=>q.id)),
  cells:matches.map(m=>m.cell),
  vertices:ring.length-1,area:round(area(ring)),inferred:part.entrances.filter(e=>e.inferred).map(e=>e.point),
  blocks:campus.blocks.filter(b=>b.id===part.way).length,tiles:campus.tiles.filter(t=>['7_2','8_2'].includes(t)),
  consumers:load().filter(i=>i.deps.includes(id)).map(i=>i.id),
  poses:poses.map(([x,z])=>[insideWorld(x,z),round(Math.hypot(x-CENTER[0],z-CENTER[1])),round(edgeRadius(x,z))])})
const base='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/'
const queries=['3/query?objectIds=27839&outFields=OBJECTID,UPDATE_DATE&outSR=26917&f=json',
  '12/query?where=STREET_NAME%3D%27WILLIAM%20ST%20E%27&outFields=OBJECTID,STREET_NAME,FROM_STREET,TO_STREET,UPDATE_DATE,SHAPE.LEN&outSR=26917&f=json']
const files=process.argv.slice(2)
if(files.length!==0&&files.length!==2)throw Error('Pass both City responses or neither')
async function features(i){
  const data=files.length?read(files[i]):await (await fetch(base+queries[i],{signal:AbortSignal.timeout(20000)})).json()
  if(!data.features?.length||data.exceededTransferLimit)throw Error('Incomplete survey '+i)
  return data.features
}
const building=(await features(0)).find(f=>f.attributes.OBJECTID===27839)
const raw=building.geometry.rings[0]
if(raw.length!==37||building.geometry.rings.length!==1)throw Error('Check City vertex order')
const p=raw.map(q=>metres(project(q,'EPSG:26917')))
const a=Math.atan2(p[3][1]-p[2][1],p[2][0]-p[3][0]),c=Math.cos(a),s=Math.sin(a)
const local=p.map(([x,z])=>[round((x-p[8][0])*c-(z-p[8][1])*s),round((x-p[8][0])*s+(z-p[8][1])*c)])
const at=(u,v)=>[round(p[8][0]+u*c+v*s),round(p[8][1]-u*s+v*c)]
console.log({edited:new Date(building.attributes.UPDATE_DATE),utmArea:round(area(raw)),gameArea:round(area(p)),
  angle:a,origin:p[8],middle:at(33.41,19.21),approach:at(27.41,19.21)})
console.table(p.slice(0,-1).map(([x,z],i)=>({x,z,u:local[i][0],v:local[i][1]})))
const roads=await features(1)
const chain=[705,248,3176,114,1440].map(id=>roads.find(f=>f.attributes.OBJECTID===id))
const length=chain.reduce((s,f)=>s+f.attributes['SHAPE.LEN'],0)
console.log({segments:chain.map(f=>[f.attributes.FROM_STREET,f.attributes.TO_STREET,round(f.attributes['SHAPE.LEN'])]),length:round(length)})
