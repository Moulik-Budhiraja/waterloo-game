// Node 24 from the repository root. Use the optional City layer 3 JSON for comparison.
// © OpenStreetMap contributors, ODbL. See the spec for the dates and attribution.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pad,demand} from '../../../../src/things/locomotion-gaits/drive.ts'
import {segment} from '../../../../src/things/player-controller/drive.ts'
import {load} from '../../wishlist.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {CENTER,edgeRadius,insideWorld,local,winding} from '../../../../src/geo.ts'

const item='temple-shalom-westminster-united'
const root='public/assets/things/landmark-register/'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const {revision,cells}=read(root+'placements/sites/manifest.json')
const records=read(root+revision+'.json').records.filter(p=>p.mentions.some(m=>m.item===item))
const parts=records.flatMap(p=>p.parts)
const hosts=[...new Set(parts.map(p=>p.id))]
assert.deepEqual(records.map(p=>[p.id,p.sources[0]]).sort(),[
  ['site-node-283267226','node/283267226'],[item,'node/283267227']
])
assert.deepEqual(hosts,['landmark-register/sites/way-341004499'])
const cellsHere=cells.filter(t=>t.x===-7&&t.z===8)
assert.equal(cellsHere.length,1)
const rows=read(root+'placements/sites/'+cellsHere[0].file).rows.filter(r=>r.id===hosts[0])
assert.equal(rows.length,1)
const metres=p=>p.map(n=>n/100)
const ring=rows[0].geometry.coordinates[0].map(metres)
const campus=read('public/assets/campus.json')
const round=n=>+n.toFixed(2)
const origin=[-1696.77,2215.90],yaw=.438
const c=Math.cos(yaw),s=Math.sin(yaw)
const uv=([x,z])=>[round((x-origin[0])*c-(z-origin[1])*s),round((x-origin[0])*s+(z-origin[1])*c)]
const world=(u,v)=>local(...origin,yaw,u,v).map(round)
const area=p=>round(Math.abs(winding(p)))
const utm=q=>metres(project(q,'EPSG:26917'))
console.log({revision,places:records.map(p=>[p.id,p.sources[0]]),hosts,cell:cellsHere[0].file,
  entrances:parts.flatMap(p=>p.entrances.filter(e=>!e.inferred)).length,
  consumers:load().filter(i=>i.deps.includes(item)).map(i=>i.id),
  blocks:campus.blocks.filter(b=>b.id===341004499).length,tiles:campus.tiles.filter(t=>t==='-7_8').length,
  vertices:ring.length-1,area:area(ring)})
console.log('OSM local',JSON.stringify(ring.slice(0,-1).map(uv)))
for(const pair of [[30,49],[30,51.8],[23,51.8],[8.5,59],[11,37],[26,5],[27,66]]){
  const [x,z]=world(...pair)
  console.log('pose',pair,[x,z],insideWorld(x,z),round(Math.hypot(x-CENTER[0],z-CENTER[1])),edgeRadius(x,z))
}
// Approximate clicked pixels on the north-up 1300 by 1300 City export, top left origin.
for(const [x,y] of [[818,696],[930,658],[568,570],[716,496],[658,752],[642,875],[827,788],[600,198],[963,869],[815,666]]){
  console.log('aerial',[x,y],uv(utm([535320+x/10,4810920-y/10])))
}
// Compare the published fallback against the same City response used for the trace.
const spec=readFileSync('design/specs/'+item+'.md','utf8')
const controls=[...spec.split('```text')[1].split('```')[0].matchAll(/\((-?[\d.]+),(-?[\d.]+)\)/g)]
  .map(m=>[Number(m[1]),Number(m[2])])
assert.equal(controls.length,28)
if(process.argv[2]){
  const data=read(process.argv[2])
  assert.equal(data.spatialReference.wkid,26917)
  const f=data.features.find(r=>r.attributes.OBJECTID===27405)
  assert.equal(f.geometry.rings.length,1)
  const p=f.geometry.rings[0]
  console.log('City',new Date(f.attributes.UPDATE_DATE).toISOString(),p.length-1,area(p),area(p.map(utm)))
  const projected=p.slice(0,-1).map(q=>uv(utm(q)))
  assert.deepEqual(controls,projected)
  console.log(JSON.stringify(projected))
}
// Intersect the v = 51.8 line with the published east wall, then check both inputs.
const [a,b]=controls.slice(7,9)
const sill=a[0]+(b[0]-a[0])*(51.8-a[1])/(b[1]-a[1])
const [right,forward]=pad(0,-.325)
for(const input of [{source:'keyboard',right:0,forward:1},{source:'touch',right,forward}]){
  const {speed,full}=demand(input)
  const start=segment({x:0,z:0},{x:speed,z:0},full,full,1.25)
  const held=start.move.x+speed*(1.25-start.duration)
  assert.ok(held>23-sill&&speed*.3<23-sill)
  console.log(input.source,'sill',sill,'speed',speed,'held',held,'cancel bound',speed*.3)
}
