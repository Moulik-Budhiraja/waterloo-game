// Read-only census of the two public services. Cache only in a fresh sibling of source.
// Run from source with Node 24. Reuse the directory with --offline for an exact replay.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {project} from '../../../things/placement-data/geometry.mjs'

const dir=resolve(process.argv[2])
assert.equal(dirname(dir),dirname(process.cwd()))
assert.notEqual(dir,process.cwd())
const offline=process.argv.includes('--offline')
if(!offline)mkdirSync(dir)
const urls={
 w:'https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0',
 k:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0'
}
function sample(name,url){
 const path=join(dir,name+'.json')
 if(offline)return JSON.parse(readFileSync(path))
 const bytes=execFileSync('curl',['-fsSL','--retry','3','--max-time','90',url],{maxBuffer:4e6})
 const data=JSON.parse(bytes)
 assert(!data.error,JSON.stringify(data.error))
 writeFileSync(path,bytes,{flag:'wx'})
 return data
}
export function read(city){
 const url=urls[city],wkid=city==='w'?4326:26917
 const metadata=suffix=>sample(city+'-layer'+suffix,url+'?f=json').editingInfo.dataLastEditDate
 const count=suffix=>sample(city+'-count'+suffix,url+'/query?where=1%3D1&returnCountOnly=true&f=json').count
 const date=metadata(''),n=count(''),rows=[],hash=createHash('sha256')
 assert(Number.isSafeInteger(n)&&n>=0&&Number.isFinite(date))
 let last=-Infinity
 for(let offset=0;;){
  const page=sample(city+'-'+offset,url+'/query?where=1%3D1&outFields=*&returnGeometry=true&orderByFields=OBJECTID&resultOffset='+offset+'&resultRecordCount=1000&f=json')
  assert.equal(page.spatialReference.wkid,wkid)
  for(const {attributes:a,geometry:g} of page.features){
   assert(a.OBJECTID>last,'page order at '+offset)
   last=a.OBJECTID
   hash.update(JSON.stringify([a,g])+'\n')
   const p=g&&project([g.x,g.y],'EPSG:'+wkid)
   rows.push({...a,p,id:city==='w'?a.ASSET_ID:a.TREEID,d:city==='w'?a.DBH_CM:a.MAP_DBH_CM,
    latin:city==='w'?a.LATIN_NAME:a.SPECIES_LATIN,common:city==='w'?a.COM_NAME:a.SPECIES_NAME})
  }
  offset+=page.features.length
  if(!page.exceededTransferLimit)break
  assert(page.features.length&&offset<=n)
 }
 assert.equal(rows.length,n)
 const ids=sample(city+'-ids',url+'/query?where=1%3D1&returnIdsOnly=true&f=json').objectIds.sort((a,b)=>a-b)
 assert.equal(ids.length,n)
 assert(rows.every((r,i)=>r.OBJECTID===ids[i]),'ID set differs')
 assert.equal(count('-after'),n)
 assert.equal(metadata('-after'),date)
 console.log(city,new Date(date).toISOString(),n,hash.digest('hex'))
 return rows
}
