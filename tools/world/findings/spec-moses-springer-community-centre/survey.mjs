// Run from source on Node 24. Pass local GeoJSON exports to repeat an archived survey.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {point} from '../../../elevation.mjs'
import {insideWorld} from '../../../../src/geo.ts'

const id='moses-springer-community-centre'
const root='public/assets/things/landmark-register/'
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const {revision,cells}=json(root+'placements/sites/manifest.json')
const records=json(root+revision+'.json').records.filter(p=>p.mentions.some(m=>m.item===id))
const cell=cells.find(c=>c.x===9&&c.z===-2)
const rows=json(root+'placements/sites/'+cell.file).rows
const pool=rows.find(r=>r.id==='landmark-register/sites/way-39945836').geometry.coordinates[0]
const campus=json('public/assets/campus.json')
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b)
console.log({
  revision,places:records.map(p=>p.id),consumers:load().filter(i=>i.deps.includes(id)).map(i=>i.id),
  blocks:campus.blocks.filter(b=>[790831831,39945836,29256].includes(b.id)).length,
  tiles:campus.tiles.filter(t=>['8_-3','8_-2','9_-3','9_-2'].includes(t)),
  playable:[[2458,-416],[2420,-420],[2365,-569]].map(([x,z])=>insideWorld(x,z)),
  poolVertices:pool.length-1,northMetres:distance(pool[2],pool[3])/100,eastMetres:distance(pool[3],pool[4])/100
})
const base='https://gis.waterloo.ca/maps/rest/services/Public/Public_'
const args=process.argv.slice(2)
if(args.length!==0&&args.length!==4)throw Error('Supply building, parks, sports and trails GeoJSON together')
const query='geometry=-80.516,43.472,-80.508,43.4765&geometryType=esriGeometryEnvelope&inSR=4326&outFields=*&outSR=4326&f=geojson'
async function read(i,url){
  let data
  if(args.length)data=json(args[i])
  else{
    const r=await fetch(base+url,{signal:AbortSignal.timeout(20000)})
    if(!r.ok)throw Error(url+' HTTP '+r.status)
    data=await r.json()
  }
  if(!Array.isArray(data.features)||data.exceededTransferLimit||data.properties?.exceededTransferLimit)
    throw Error('Incomplete '+url)
  return data.features
}
const [buildings,parks,sports,trails]=await Promise.all([
  read(0,'Base/MapServer/3/query?objectIds=29256&outFields=OBJECTID&outSR=4326&f=geojson'),
  ...[24,22,31].map((layer,i)=>read(i+1,'Operations/MapServer/'+layer+'/query?'+query))
])
const footprint=buildings.find(b=>b.properties.OBJECTID===29256)?.geometry
if(footprint?.type!=='Polygon'||footprint.coordinates.length!==1)throw Error('Recheck City outline')
const ring=footprint.coordinates[0].map(([lon,lat])=>{
  const [x,z]=point(lon,lat)
  return [+(x+.30).toFixed(2),+(z+.945).toFixed(2)]
})
if(distance(ring[0],ring.at(-1))!==0)throw Error('Open outline')
const cross=ring.slice(1).reduce((sum,[x,z],i)=>sum+ring[i][0]*z-ring[i][1]*x,0)
const ids=rows=>rows.map(r=>r.properties.OBJECTID).sort((a,b)=>a-b)
console.log({
  vertices:ring.length-1,areaM2:Math.abs(cross)/2,eastMetres:distance(ring[0],ring[1]),
  northMetres:distance(ring[1],ring[2]),westRun:ring.slice(13,15),
  parks:ids(parks),sports:ids(sports),trails:ids(trails),
  surfaces:Object.fromEntries(Object.entries(Object.groupBy(trails,t=>t.properties.COMPOSITION)).map(([key,a])=>[key,a.length]))
})
for(const {properties:p} of parks)console.log(p.PARK_NAME,p.HECTARES,'ha',p.PLAYGROUNDS,'playgrounds',
  p.BENCHES,'benches',p.BRIDGES,'bridges',p.MULTI_USE_FIELDS,'fields',p.BALL_DIAMONDS,'diamonds')
