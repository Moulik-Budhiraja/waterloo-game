// Node 24 from source. This narrow public query reads no addresses or personal fields.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {insideWorld,inRing,distSq,segments} from '../../../../src/geo.ts'
import {identities} from '../../../../src/things/seasonal-phenology/identify.ts'
import {resolveRecords} from '../../../../src/things/seasonal-phenology/profiles.ts'
import {declarations} from '../../../../src/things/seasonal-phenology/catalogue.ts'

const identify=identities(resolveRecords('',declarations(),new Map()))
const groups=readFileSync(new URL('../spec-seasonal-phenology/groups.ndjson',import.meta.url),'utf8').trim().split('\n').map(row=>JSON.parse(row))
const service='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
function query(layer,where,outFields,wkid){
 const url=layer+'/FeatureServer/0'
 function read(suffix){
  const result=JSON.parse(execFileSync('curl',['-fsSL','--max-time','30','--retry','2',url+suffix]))
  assert(!result.error&&!result.exceededTransferLimit,JSON.stringify(result.error??'truncated'))
  return result
 }
 const stamp=()=>read('?f=json').editingInfo.dataLastEditDate
 const date=stamp()
 const {count}=read('/query?'+new URLSearchParams({where,returnCountOnly:'true',f:'json'}))
 const {features,spatialReference}=read('/query?'+new URLSearchParams({where,outFields,returnGeometry:'true',f:'json'}))
 assert.equal(spatialReference.wkid,wkid)
 assert.equal(features.length,count)
 assert.equal(stamp(),date)
 console.log(layer.split('/').at(-1),new Date(date).toISOString(),count)
 return features
}
const point=(p,wkid)=>project(p,'EPSG:'+wkid).map(v=>v/100)
for(const [city,layer,status,latin,common,id,d,wkid] of [
 ['Waterloo','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory','Existing','LATIN_NAME','COM_NAME','ASSET_ID','DBH_CM',4326],
 ['Kitchener',service+'Tree_Inventory','ACTIVE','SPECIES_LATIN','SPECIES_NAME','GLOBALID_1','MAP_DBH_CM',26917]
]){
 const genera=['Rhamnus','Frangula','Ailanthus'].map(g=>latin+" LIKE '"+g+" %'")
 const features=query(layer,"STATUS='"+status+"' AND ("+genera.join(' OR ')+")",[id,latin,common,d].join(','),wkid)
 const rows=features.map(({attributes:a,geometry:g})=>{
  const identity=identify({city,latin:a[latin],common:a[common]})
  assert(a[id]&&!identity.conflict&&!identity.reason)
  return {key:identity.key,id:a[id],p:point([g.x,g.y],wkid),d:a[d]}
 })
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 for(const [key,list] of Object.entries(Object.groupBy(rows,r=>r.key)).sort()){
  const sizes=list.map(r=>r.d).filter(d=>d>0)
  console.log(key,'rows, distinct points, inside, positive, min, max',list.length,new Set(list.map(r=>r.p.join())).size,
   list.filter(r=>insideWorld(...r.p)).length,sizes.length,Math.min(...sizes),Math.max(...sizes))
 }
 const maples=groups.filter(([name,s])=>name===city&&/^Acer platanoides(?: |$)/i.test(s))
 console.log(city,'archived maple candidates',maples.reduce((n,r)=>n+r[3],0))
}
const west=query(service+'Park_Natural_Area_Ecological_Land_Classification',
 "PARKNAME='Westheights Park' AND STATUS='ACTIVE'",'PARKNATURALAREAELCID,ELC_CODE,AREA_HA',26917)
const {geometry,attributes}=west.find(f=>f.attributes.PARKNATURALAREAELCID===31932)
const rings=geometry.rings.map(r=>r.map(p=>point(p,26917)))
const x=460,z=5395
assert.equal(rings.reduce((v,r)=>v^inRing(x,z,r),0),1)
const distance=Math.sqrt(Math.min(...rings.flatMap(r=>[...segments(r,true)].map(([a,b])=>distSq(x,z,a,b)))))
console.log(attributes,'at',x,z,'inside world',insideWorld(x,z),'edge metres',distance)
