// From source, print the local controls. Add --live to repeat public queries.
import {readFileSync} from 'node:fs'
import {execFileSync} from "node:child_process"
import {load} from '../../wishlist.mjs'
import {point} from '../../../elevation.mjs'
const read=file=>JSON.parse(readFileSync(file))
const {date,blocks}=read('public/assets/campus.json')
const lib=blocks.find(x=>x.ref==='LIB')
const count=f=>blocks.filter(f).length
console.log('consumers',load().filter(x=>x.deps.includes('building-classification')).map(x=>x.id))
console.log('snapshot, blocks, ids, city, yes, roof, cladding, wings',date,blocks.length,new Set(blocks.map(x=>x.id)).size,
 count(b=>b.city),count(b=>b.kind==='yes'),count(b=>b.roof),count(b=>b.cladding),count(b=>b.city?.wing))
console.log('library',lib.id,lib.kind,lib.levels,lib.roof,lib.cladding)
if(process.argv.includes('--live')){
 const layers=[
  ['https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3',['STATUS','BUILDING_TYPE','YEAR_BUILT_MPAC'], 'OBJECTID=34807','OBJECTID,GLOBALID,BLDG_NAME,BUILDING_USE,FIRE_STOREYS,UPDATE_DATE'],
  ['https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0',['STATUS','SUBCATEGORY','STORIES','UNITS','YEAR_BUILT'],'BUILDINGID=2166381','OBJECTID,BUILDINGID,STATUS,CATEGORY,SUBCATEGORY,STORIES,UNITS,YEAR_BUILT,SOURCE_DATE,UPDATE_DATE']
 ]
 async function get(url){
  const data=execFileSync("curl",["-fsSL","--max-time","40",url],{encoding:"utf8"})
  return {json:()=>JSON.parse(data),text:()=>data}
 }
 for(const [layer,cols,where,outFields] of layers){
  async function query(options){
   const r=await (await get(layer+'/query?'+new URLSearchParams({where:'1=1',returnGeometry:false,f:'json',...options}))).json()
   if(r.error||r.exceededTransferLimit)throw Error(JSON.stringify(r.error||'incomplete'))
   return r
  }
  const {count}=await query({returnCountOnly:true})
  console.log(layer,count)
  for(const col of cols){
   const stats=[{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}]
   const a=(await query({groupByFieldsForStatistics:col,outStatistics:JSON.stringify(stats)})).features.map(({attributes:t})=>[t[col],t.n??t.N])
   if(a.reduce((s,x)=>s+x[1],0)!==count)throw Error('Changed layer')
   console.log(col,JSON.stringify(a.filter(([v])=>a.length<30||!v||v===2222)))
  }
  for(const f of (await query({where,outFields,returnGeometry:true,outSR:4326})).features){
   const p=f.geometry.rings.flat().map(x=>point(...x))
   console.log(f.attributes,[0,1].map(i=>[Math.min(...p.map(a=>a[i])),Math.max(...p.map(a=>a[i]))]))
  }
 }
 const way=(await (await get('https://api.openstreetmap.org/api/0.6/way/43250626.json')).json()).elements[0]
 console.log(way.timestamp,way.version,way.tags['building:levels'],way.tags['roof:shape'],way.tags['building:material'])
 for(const id of ['3530013','3530016']){
  const url='https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A0005'+id+'.1..1?format=csv'
  const rows=(await (await get(url)).text()).trim().split(/\r?\n/).slice(1).map(x=>x.split(','))
  const values=rows.filter(x=>+x[5]>=41&&+x[5]<=49||+x[5]>=1426&&+x[5]<=1434).sort((a,b)=>a[5]-b[5])
  console.log(id,values.map(x=>+x[7]).join(' '),[...new Set(values.map(x=>x[12]))])
 }
}
