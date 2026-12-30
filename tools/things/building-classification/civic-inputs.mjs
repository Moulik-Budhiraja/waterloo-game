// Freeze public fields only. Do not request owner or applicant information.
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {hash} from '../placement-data/records.mjs'
const root=process.argv[2]
const get=url=>execFileSync('curl',['--retry','3','--compressed','--max-time','90','-fsSL',url],{maxBuffer:8000000})
for(const [name,fields] of Object.entries({
 Addresses:'PROPERTY_UNIT_ID,STREET,CIVIC_NO,UPDATE_DATE,STATUS,PARCELID',
 Building_Permits:'PARCELID,PERMITNO,PERMIT_STATUS,ISSUE_DATE,FINAL_DATE,WORK_TYPE,SUB_WORK_TYPE,EXTRACTION_DATE,OCCUPANCY_PERMITTED_DT,UNITS_CREATED,UNITS_LOST'
})){
 const base='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'+name+'/FeatureServer/0'
 const query=p=>base+'/query?'+new URLSearchParams({where:'1=1',f:'json',...p})
 const version=()=>JSON.parse(get(base+'?f=json')).editingInfo.lastEditDate
 const ids=()=>JSON.parse(get(query({returnIdsOnly:true}))).objectIds.sort((a,b)=>a-b)
 const start=new Date().toISOString(),edit=version(),keys=ids(),pages=[]
 assert(edit&&keys.length&&new Set(keys).size===keys.length)
 for(let offset=0;offset<keys.length;){
  const url=query({outFields:'OBJECTID,'+fields,orderByFields:'OBJECTID ASC',resultOffset:offset,
    resultRecordCount:2000,returnGeometry:name==='Addresses',outSR:26917})
  const file=name+'-'+offset+'.json',path=join(root,file)
  const bytes=get(url),page=JSON.parse(bytes)
  assert(page.features?.length,JSON.stringify(page.error))
  if(name==='Addresses')assert.equal(page.spatialReference.wkid,26917)
  for(const f of page.features)assert.equal(f.attributes.OBJECTID,keys[offset++])
  assert.equal(!!page.exceededTransferLimit,offset<keys.length)
  fs.writeFileSync(path,bytes)
  pages.push({file,url,digest:hash(bytes),count:page.features.length})
  if(!(offset%20000))console.log(name,offset)
 }
 assert.deepEqual(ids(),keys)
 assert.equal(version(),edit)
 fs.writeFileSync(join(root,name+'.json'),JSON.stringify({start,end:new Date().toISOString(),edit,count:keys.length,pages}))
 console.log(name,keys.length,edit)
}
