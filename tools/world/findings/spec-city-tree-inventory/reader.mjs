// Two independent, single-feature controls for the existing placement reader.
// All four coordinates are copied from layer zero on 2026-12-19, in the native CRS.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {example,add,save} from '../../../things/placement-data/examples.mjs'
import {readFamily,run} from '../../../things/placement-data/cli.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
const owner='probe-trees',family='controls'
const cases=[
 ['Waterloo',4326,[-80.53946151604875,43.465522921439955],[205.41,497.45],
  'ASSET_ID',10305528,'2026-09-16','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0'],
 ['Kitchener',26917,[538772.6255999997,4811480.9142],[1718.89,1641.04],
  'GLOBALID_1','5619fce7-8680-4139-a95d-42de239bb211','2026-12-09','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0']
]
const temp=mkdtempSync(resolve('../tree-controls-'))
try{
 const root=join(temp,'root')
 const data=example(owner,family)
 for(const [city,wkid,[x,y],[u,v],idField,id,date,url] of cases){
  const source=city.toLowerCase()
  const feature={geometry:{x,y},attributes:{[idField]:id}}
  const metadata={publisher:'City of '+city,kind:'municipal',url,locator:idField+'='+id,
   date,meaning:'edit',credit:'City of '+city,retrieved:'2026-12-19'}
  data.city=city
  add(data,source,metadata,'arcgis',[{spatialReference:{wkid},features:[feature]}],1,
   {id:source,variant:'control',city},{idField})
  data.family.coverage.at(-1).geometry.coordinates=[[[u-1,v-1],[u+1,v-1],[u+1,v+1],[u-1,v+1],[u-1,v-1]]]
 }
 save(root,owner,family,data)
 const build=()=>run('build',owner,family,{root})
 const initial=build()
 assert.deepEqual(build(),initial)
 assert.deepEqual(run('check',owner,family,{root}),initial)
 const reader=readFamily(owner,family,{root})
 assert.equal(reader.rows().length,2)
 for(const [city,,,[x,z],,id] of cases){
  const row=reader.byAlias(city.toLowerCase(),id)
  assert.deepEqual(row.anchor,[x,z])
  assert.deepEqual(reader.query([x,z,x+1,z+1]),[row])
  assert.deepEqual(reader.query([x-1,z-1,x,z]),[])
 }
 assert.throws(()=>project(cases[1][2],'EPSG:4326'),/geographic range/)
 data.kitchener[0].exceededTransferLimit=true
 save(root,owner,family,data)
 assert.throws(build,/page termination/)
 assert.equal(readFamily(owner,family,{root}).revision,initial.revision)
 console.log('Two projected controls, half-open bounds, wrong CRS and truncated page OK',initial.revision)
}finally{rmSync(temp,{recursive:true,force:true})}
