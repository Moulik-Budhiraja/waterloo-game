// Run at source with Node 24 and a fresh external directory for municipal responses.
import {readFileSync,writeFileSync,mkdirSync,realpathSync,existsSync} from 'node:fs'
import {join,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'
import {filled} from '../../../../src/things/placement-data/spatial.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const dir=process.argv[2]
mkdirSync(dir,{recursive:true})
assert(!(realpathSync(dir)+sep).startsWith(realpathSync('.')+sep))
const read=file=>parse(readFileSync(file,'utf8'))
function get(file,url){
 const path=join(dir,file+'.json')
 if(!existsSync(path)){
  const raw=execFileSync('curl',['-fsSL','--retry','2','--max-time','30',url])
  const data=JSON.parse(raw)
  assert(!data.error&&!data.properties?.exceededTransferLimit&&!data.exceededTransferLimit)
  writeFileSync(path,raw)
 }
 return read(path)
}
const groups=['Beechwood','Lakeshore','Laurelwood','Forest Heights','Doon South','Stanley Park','Country Hills']
const regions=groups.map(name=>({name,rows:[],sites:new Map()}))
for(const [code,url] of [
 ['w','https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/NeighbourhoodAssociations/FeatureServer/0'],
 ['k','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Planning_Communities/FeatureServer/0']
]){
 const meta=get(code+'meta',url+'?f=json')
 const {features}=get(code+'areas',url+'/query?where=1%3D1&outFields=*&returnGeometry=true&outSR=4326&f=geojson')
 console.log(code,new Date(meta.editingInfo.dataLastEditDate).toISOString(),features.length)
 for(const {properties:p,geometry:g} of features){
  const index=code==='w'?groups.slice(0,3).findIndex(s=>p.NAME.includes(s)):groups.findIndex(s=>p.PLANNING_COMMUNITY===s.toUpperCase())
  if(index<0)continue
  const polygons=(g.type==='Polygon'?[g.coordinates]:g.coordinates).map(poly=>poly.map(r=>r.map(q=>project(q,'EPSG:4326'))))
  regions[index].rows.push({id:p.PLANNINGCOMMUNITYID??p.NAME,polygons})
 }
}
const match=p=>regions.filter(region=>region.rows.some(r=>r.polygons.some(poly=>filled(poly,p))))
if(!process.argv.includes('--points-only')){
 const {ground,phys}=await import('../../../../tests/world.mjs')
 const {lawnAt}=await import('../../../../src/grass.ts')
 const {yards}=await import('../../../../src/yard-life.ts')
 const base='public/assets/things/building-classification/placements/footprints/'
 const manifest=read(base+'manifest.json'),seen=new Set()
 for(const cell of manifest.cells)for(const row of read(base+cell.file).rows){
  if(seen.has(row.id)||!['detached','semi','row'].includes(row.attributes.type))continue
  seen.add(row.id)
  const area=match(row.anchor)[0]
  if(area)area.sites.set(row.id,row.anchor)
 }
 console.log('revision, leads',manifest.revision,seen.size)
 for(const {name,rows,sites} of regions){
  const first=[...sites.keys()].sort()[0]
  console.log(name,rows.map(r=>r.id),sites.size,first??'none',sites.get(first)??[])
 }
 console.log('readers',load().filter(v=>v.deps.includes('job-landscaping')).map(v=>v.id))
 for(const {x,z,home,wash} of yards)console.log(home,wash?'wash':'mower',match([x,z].map(n=>Math.round(n*100))).map(r=>r.name))
 for(const [x,z] of [[-201,577.5],[-198,573]]){
  console.log('probe',x,z,ground.surface(x,z),phys.height(x,z),lawnAt(phys,x,z),phys.wet(x,z),match([x*100,z*100]).map(r=>r.name))
 }
 for(const side of [1,2,3,4]){
  let count=0,min=Infinity,max=-Infinity
  for(let i=0;i<side*20;i++)for(let j=0;j<side*20;j++){
   const x=-198-side/2+(i+.5)/20,z=573-side/2+(j+.5)/20,h=phys.height(x,z)
   if(lawnAt(phys,x,z)&&!phys.wet(x,z)&&!phys.blocked(x,h+.04,z,.29,1.72))count++
   min=Math.min(min,h)
   max=Math.max(max,h)
  }
  console.log('square',side,count,'of',side*side*400,min,max)
 }
}
// Independent control windows, only point identifiers and coordinates. These are not jobs.
const windows=[
 [-80.547962,43.463443],[-80.552667,43.488079],[-80.586018,43.474539],
 [-80.537331,43.420441],[-80.430547,43.377378],[-80.444556,43.441974],[-80.470513,43.412624]
]
for(const [index,centre] of windows.entries()){
 const city=index<3?'w':'k',name=regions[index].name
 const service=(city==='w'?'https://services.arcgis.com/ZpeBVw5o1kjit7LT':'https://services1.arcgis.com/qAo1OsXi67t7XgmS')+'/arcgis/rest/services/Addresses/FeatureServer/0'
 const key=city==='w'?'ADDRESS_ID':'PROPERTY_UNIT_ID'
 const query=new URLSearchParams({where:city==='w'?'1=1':"STATUS='ACTIVE'",geometry:centre.join(','),geometryType:'esriGeometryPoint',inSR:4326,
  distance:350,units:'esriSRUnit_Meter',outFields:key,returnGeometry:true,outSR:4326,f:'geojson'})
 const {features}=get('points-'+index,service+'/query?'+query)
 const hits=new Map()
 for(const row of features){
  const p=project(row.geometry.coordinates,'EPSG:4326')
  if(row.properties[key]!=null&&match(p)[0]?.name===name)hits.set(row.properties[key],p)
 }
 assert(hits.size>0,name)
 const id=[...hits.keys()].sort((a,b)=>a-b)[0]
 console.log(name,'raw, matched, control id, cm',features.length,hits.size,id,hits.get(id))
}
