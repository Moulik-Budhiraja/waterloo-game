// From the source root with Node 24. Pass a directory of saved query responses
// for an offline repeat. Without an argument, read the two municipal services.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import proj4 from 'proj4'
import {east,south} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {soccer} from '../../../../src/park-plan.ts'
import {inRing} from '../../../../src/geo.ts'
const w='https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/'
const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
async function rows(key){
  const waterloo=key.startsWith('w')
  const layer=waterloo?w+key.slice(1):k+key+'/FeatureServer/0'
  const file=key+(waterloo?'':'rows')+'.json'
  const d=process.argv[2]?JSON.parse(readFileSync(join(process.argv[2],file))):
    await (await fetch(layer+'/query?where=1%3D1&outFields=*&returnGeometry=false&f=json',{signal:AbortSignal.timeout(30000)})).json()
  if(!d.features||d.exceededTransferLimit)throw Error('Incomplete query '+layer)
  const a=d.features.map(f=>f.attributes)
  console.log(key,a.length)
  return a
}
const count=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,x=>x[key]??'unknown')).map(([k,a])=>[k,a.length]))
const fields=await rows('w22')
console.log('Waterloo',count(fields,'TYPE'),count(fields,'MOWING_TYPE'))
for(const name of ['Waterloo Park West','RIM Park'])
  console.log(name,fields.filter(i=>i.LOCATION_NAME===name&&i.TYPE==='Field').map(i=>i.FIELD_ID).sort())
const parks=await rows('w24')
console.log('Waterloo Park',parks.filter(i=>/^Waterloo Park /.test(i.PARK_NAME)).map(i=>[i.PARK_NAME,i.HECTARES]))
const pitches=await rows('Soccer_Fields')
console.log('soccer',count(pitches,'MATERIAL'),count(pitches,'STATUS'),new Set(pitches.map(i=>i.LANDMARKID)).size,'landmarks')
console.log('missing boundary',pitches.filter(i=>i.SPORTSFIELDBOUNDARYID==null).length)
for(const a of pitches.filter(i=>i.MATERIAL!=='GRASS'||/BUDD|SCHLEGEL/.test(i.LANDMARK)))
  console.log(a.LANDMARKID,a.LANDMARK,a.MATERIAL,a.SPORTSFIELDBOUNDARYID)
await rows('Baseball_Diamonds')
const kp=await rows('Parks')
console.log('Victoria',kp.filter(i=>i.PARK==='VICTORIA PARK').map(i=>[i.PARKID,i.Shape__Area]))
const elc=await rows('Park_Natural_Area_Ecological_Land_Classification')
const meadow=elc.filter(i=>/meadow/i.test(i.ELC_DESC)&&!/marsh/i.test(i.ELC_DESC))
console.log('meadow candidates',meadow.length,meadow.filter(i=>i.PARKNAME==='Biehn Park').map(i=>i.PARKNATURALAREAELCID))
const {areas}=JSON.parse(readFileSync('public/assets/campus.json'))
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const pixels=[[166,542],[1153,41],[1440,624],[462,1120],[803,577]]
const corners=pixels.map(([x,y])=>{
  const [lon,lat]=utm.inverse([536260+x/10,4813820-y/10])
  return [(lon+80.542)*east,(43.47-lat)*south]
})
console.log('Field 7 raw fits',corners)
console.log('sides in image metres',pixels.slice(0,4).map(([x,y],i)=>{
  const [u,v]=pixels[(i+1)%4]
  return Math.hypot(u-x,v-y)/10
}))
for(const [x,z] of [...corners, ...soccer.map(c=>[c.x,c.z]),[-705,-694],[-705,-654]]){
  console.log([x,z],areas.flatMap((a,i)=>inRing(x,z,a.p)?[[i,a.type,a.sport,a.surface,a.holes?.some(h=>inRing(x,z,h))?'hole':'inside']]:[]))
}
console.log('consumers',load().filter(i=>i.deps.includes('campus-and-park-turf')).map(i=>i.id))
