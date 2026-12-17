// Run with Node from any directory in the synchronized checkout.
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import proj4 from 'proj4'
import {physicsGlass} from '../../../../src/rack-layout.ts'
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const props = read('../../../../public/assets/campus.json').props
const sites = read('../fix-model-campus-rack-1/survey/sites.json')
const inventory = read('../fix-model-campus-rack-1/survey/inventory.json')
assert.equal(inventory.spatialReference.wkid,4326)
assert.ok(!inventory.exceededTransferLimit)
const utm = proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const geo = ([x,z]) => [-80.542+x/80920,43.47-z/111110]
const grid = ([lon,lat]) => [(lon+80.542)*80920,(43.47-lat)*111110]
const project = p => utm.forward(geo(p))
const dist = ([x,y],[u,v]) => Math.hypot(x-u,y-v)
const fmt = n => n.toFixed(3)
const records = inventory.features.filter(f=>f.geometry).map(({attributes,geometry:{x,y}})=>
  ({id:attributes.OBJECTID,grid:grid([x,y]),utm:utm.forward([x,y])}))
console.log(records.length,'located of',inventory.features.length)
function nearest(p) {
  return records.map(r=>({...r,d:dist(r.grid,p)})).sort((a,b)=>a.d-b.d)[0]
}
// Version 1 of OSM nodes 7613131702 and 7613131703. Preserve identity independently of ordering.
const origins = [[-80.542153,43.4704229],[-80.5421224,43.4705306]]
const expected = [[537032.42,4813158.41],[537034.83,4813170.38]]
const mapped = origins.map(p=>grid(p).map(x=>+x.toFixed(2)))
const pins = mapped.map(p=>{
  const found = props.filter(q=>q[2]==='rack' && dist(q,p)<.005)
  assert.equal(found.length,1)
  assert.ok(sites.some(q=>dist([q.x,q.z],p)<.005 && q.inventory===null))
  return found[0].slice(0,2)
})
const sameSite = (p,i) => dist(project(p),expected[i])<.01
// OSM 815045352, nodes 7613131710, 7613131707 and 7613131711, north to south.
// The first segment also forms the western edge of pedestrian area 815045351.
const path = [[-80.5421992,43.4705577],[-80.5421458,43.4704741],[-80.5420804,43.4703606]]
  .map(p=>utm.forward(p))
function offset([x,y],[a,b],[c,d]) {
  const dx=c-a,dy=d-b
  const t=((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)
  assert.ok(t>0 && t<1)
  return (dx*(y-b)-dy*(x-a))/Math.hypot(dx,dy)
}
export const centres = pins.map(project)
for(const [i,p] of pins.entries()) {
  assert.ok(sameSite(p,i))
  assert.ok(!sameSite(pins[1-i],i))
  const r=nearest(p), q=centres[i]
  assert.equal(r.id,65)
  assert.ok(r.d>40)
  console.log(i?'North':'South',p,q.map(fmt),'swap error',fmt(dist(centres[1-i],expected[i])),
    'offset (+east)',fmt(offset(q,path[1-i],path[2-i])),'nearest',r.id,
    'grid',fmt(r.d),'UTM',fmt(dist(q,r.utm)))
}
console.log('Pin separation',fmt(dist(...centres)))
// Check both independently placed window bays against the inventory. Each must
// choose its own record. The 3 m screen allows for imprecise inventory positions.
const accepts = (p,id) => {const r=nearest(p); return r.id===id && r.d<3}
for(const [i,id] of [65,70].entries()) {
  const bay=physicsGlass[i]
  assert.ok(accepts(bay,id))
  assert.ok(!accepts(bay,i?65:70))
  assert.ok(pins.every(p=>!accepts(p,id)))
  console.log('Physics',id,'grid',fmt(nearest(bay).d),'UTM',fmt(dist(project(bay),nearest(bay).utm)))
}
export const physics = nearest(physicsGlass[0]).utm

// Pixel edge coordinates from identical north-up 1500 x 1050 exports.
// Spring 2026 first, 2022 second. Use ground features to avoid roof lean.
export const controls = [
  ['A', [590,353],[587,351]], // NE corner of bench pad
  ['B', [260,725],[261,721]], // northern tip of SW grass triangle
  ['C', [1152,758],[1153,756]], // NW corner of east grass island
  ['D', [745,797],[747,795]] // centre of circular inset south of wing, held out
]
const delta = controls.map(([,a,b])=>a.map((x,i)=>x-b[i]))
const shift = [0,1].map(i=>delta.slice(0,3).reduce((s,p)=>s+p[i]/3,0))
const residuals = delta.map(p=>dist(p,shift)/15)
console.log('2022 to 2026 fit (E,N m)',fmt(shift[0]/15),fmt(-shift[1]/15))
console.log('Raw distances (m)',delta.map(p=>fmt(Math.hypot(...p)/15)))
console.log('A B C residuals and D prediction error (m)',residuals.map(fmt))
assert.ok(residuals.every(e=>e<.5))
export const pixels = ([e,n])=>[(e-537000)*15,(4813200-n)*15]
export const aerial = layer => 'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537000,4813130,537100,4813200&bboxSR=26917&imageSR=26917&size=1500,1050&format=png&layers=show:'+layer+'&f=image'

// Clockwise pad boundary. A negative cross product puts a point inside each edge.
const pad = [path[0],utm.forward([-80.542077,43.4705988]),utm.forward([-80.5420236,43.4705152]),path[1]]
function inPad([x,y]) {
  return pad.every(([a,b],i)=>{
    const [c,d]=pad[(i+1)%4]
    return (c-a)*(y-b)-(d-b)*(x-a)<0
  })
}
assert.deepEqual(centres.map(inPad),[false,true])
assert.ok(offset(centres[0],path[1],path[2])<0)
assert.ok(offset(centres[1],path[0],path[1])>0)
console.log('Pad NE corner, OSM to 2026 (m)',fmt(dist(pixels(pad[1]),controls[0][1])/15))

// Optional refresh: stop for a new survey, position or photo association.
if(process.argv.includes('--live')){
  const get = async url=>{
    const response=await fetch(url,{headers:{'User-Agent':'WaterlooWalk/1.0 (Science Quad bicycle parking research)'},signal:AbortSignal.timeout(30000)})
    assert.ok(response.ok,response.status+' '+url)
    return response.json()
  }
  const osm=await get('https://api.openstreetmap.org/api/0.6/map.json?bbox=-80.54235,43.47028,-80.54168,43.47073')
  const item=(type,id)=>osm.elements.find(a=>a.type===type && a.id===id)
  for(const [i,p] of origins.entries()){
    const n=item('node',7613131702+i)
    assert.equal(n.version,1)
    assert.deepEqual([n.lon,n.lat],p)
    assert.deepEqual(['amenity','bicycle_parking','capacity','colour','covered'].map(k=>n.tags[k]),
      ['bicycle_parking','stands','8','grey','no'])
  }
  for(const [id,points] of [[815045351,pad],[815045352,path]]){
    const way=item('way',id)
    assert.equal(way.tags.surface,'paving_stones')
    const ids=way.tags.area==='yes'?way.nodes.slice(0,-1):way.nodes.slice(-3)
    assert.deepEqual(ids.map(id=>{const n=item('node',id);return utm.forward([n.lon,n.lat])}),points)
  }
  for(const id of [7613131704,7613131705,7613131706]){
    const {tags}=item('node',id)
    assert.equal(tags.amenity,'bench')
    assert.equal(tags.check_date,'2026-11-18')
  }
  const base='https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0'
  const live=await get(base+'/query?where=1%3D1&outFields=OBJECTID&outSR=4326&f=json')
  assert.ok(!live.exceededTransferLimit)
  assert.equal(live.features.length,inventory.features.length)
  for(const row of inventory.features){
    const match=live.features.find(f=>f.attributes.OBJECTID===row.attributes.OBJECTID)
    assert.ok(match)
    assert.deepEqual(match.geometry,row.geometry)
  }
  for(const [id,photo,date] of [[65,529,'20261118'],[70,544,'20261119']]){
    const {attachmentInfos}=await get(base+'/'+id+'/attachments?f=json')
    assert.ok(attachmentInfos.some(a=>a.id===photo && a.name.includes(date)))
  }
  console.log('Live map, inventory geometry and attachment dates match')
}
