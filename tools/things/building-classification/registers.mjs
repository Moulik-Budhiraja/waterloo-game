// Freeze full native-grid responses outside the tree. Recheck the ordered IDs
// and edit stamps after paging. Never mix pages from different runs.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {hash} from '../placement-data/records.mjs'

const root=process.argv[2]
for(const [city,url] of Object.entries({
 waterloo:'https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3',
 kitchener:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
})){
 const request=params=>url+'/query?'+new URLSearchParams({where:'1=1',f:'json',...params})
 const get=url=>execFileSync('curl',['-fsSL','--compressed','--max-time','100','--retry','3',url],{maxBuffer:32*1024**2})
 const ids=()=>JSON.parse(get(request({returnIdsOnly:true}))).objectIds.sort((a,b)=>a-b)
 const keys=ids(),pages=[],start=new Date().toISOString()
 assert.equal(new Set(keys).size,keys.length)
 const query=(offset,full)=>request({outFields:full?'*':'OBJECTID,UPDATE_DATE',returnGeometry:full,outSR:26917,orderByFields:'OBJECTID ASC',resultOffset:offset,resultRecordCount:2000})
 const stamps=[]
 for(let offset=0;offset<keys.length;){
  const url=query(offset,true),bytes=get(url),page=JSON.parse(bytes)
  assert(page.features?.length,JSON.stringify(page.error))
  const file=city+'-'+offset+'.json'
  fs.writeFileSync(join(root,file),bytes)
  pages.push({url,file,digest:hash(bytes),offset,count:page.features.length})
  for(const {attributes:a} of page.features){
   assert.equal(a.OBJECTID,keys[offset++])
   stamps.push(a.UPDATE_DATE)
  }
  assert.equal(!!page.exceededTransferLimit,offset<keys.length)
  console.log(city,offset)
 }
 assert.deepEqual(ids(),keys)
 for(const {offset,count} of pages){
  const {features}=JSON.parse(get(query(offset,false)))
  assert.equal(features.length,count)
  features.forEach(({attributes:a},i)=>{
   assert.equal(a.OBJECTID,keys[offset+i])
   assert.equal(a.UPDATE_DATE,stamps[offset+i])
  })
 }
 fs.writeFileSync(join(root,city+'.json'),JSON.stringify({start,end:new Date().toISOString(),url,count:keys.length,pages}))
}
