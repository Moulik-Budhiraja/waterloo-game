// Run from source with Node 24. Read-only City of Kitchener survey, 26 December 2026.
// Pass the three saved GeoJSON answers in order to repeat without network access.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {point} from '../../../elevation.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const item='kitchener-community-centres'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const base='public/assets/things/landmark-register/'
const {revision}=read(base+'placements/sites/manifest.json')
const {records}=read(base+revision+'.json')
const direct=records.filter(p=>p.mentions.some(m=>m.item===item))
console.log(revision,direct.length,'direct',load().filter(i=>i.deps.includes(item)).length,'consumers')
for(const p of direct)console.log(p.id,p.name,p.parts.map(b=>b.feature).join(','))
// Municipal LANDMARKID to BUILDINGID, in directory order. Exclude rink sheds,
// the old lease at 1187 Fischer Hallman and the adjoining Holy Trinity school.
const pairs=[[925,2004558],[247,2007374],[246,2033722],[244,2038759],[245,2046092],
  [248,2050466],[3238,2011368],[249,2035460],[14672,2154451],[5255,2033076],
  [250,2025281],[240,2024390],[927,2016307],[251,2020403],[24073,2177641]]
const files=process.argv.slice(2)
assert(files.length===0||files.length===3)
async function query(layer,where,index){
  const q=new URLSearchParams({where,outFields:'*',outSR:'4326',f:'geojson'})
  const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'+layer+'/FeatureServer/0/query?'+q
  console.log(url)
  const data=files.length?read(files[index]):await (await fetch(url)).json()
  assert(Array.isArray(data.features)&&!data.exceededTransferLimit&&!data.properties?.exceededTransferLimit,layer)
  return data.features
}
const sites=await query('Community_Centres','1=1',0)
const buildings=await query('Building_Outlines','BUILDINGID IN ('+pairs.map(p=>p[1]).join(',')+')',1)
const pools=await query('Pools_and_Splash_Pads',"LANDMARK LIKE '%WILSON%'",2)
function one(rows,key,id){
  const found=rows.filter(r=>r.properties[key]===id)
  assert.equal(found.length,1,String(id))
  return found[0]
}
console.log('City points',sites.length,'active',sites.filter(r=>r.properties.STATUS==='ACTIVE').length,
  'outside selection',sites.filter(r=>!pairs.some(([id])=>id===r.properties.LANDMARKID)).map(r=>r.properties.LANDMARKID))
let playable=0
for(const [id,bid] of pairs){
  const [x,z]=point(...one(sites,'LANDMARKID',id).geometry.coordinates)
  playable+=Number(insideWorld(x,z))
  const {geometry,properties}=one(buildings,'BUILDINGID',bid)
  assert.equal(geometry.type,'Polygon')
  const vertices=geometry.coordinates[0].map(p=>point(...p))
  const spans=[0,1].map(i=>{
    const v=vertices.map(p=>p[i])
    return (Math.max(...v)-Math.min(...v)).toFixed(2)
  })
  console.log(id,bid,x,z,...spans,Math.round(properties.Shape__Area),properties.STORIES,properties.BUILDING)
}
console.log('Selected',pairs.length,'playable',playable,'Wilson',point(...one(pools,'LANDMARKID',5240).geometry.coordinates))
