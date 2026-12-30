// Optional read-only municipal spot audit. Run from source on Node 24.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {project} from '../../../things/placement-data/geometry.mjs'

const waterloo='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0'
const kitchener='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0'
function read(url,params){
  const data=JSON.parse(execFileSync('curl',['-fsSL','--max-time','20',url+'?'+new URLSearchParams({...params,f:'json'})]))
  assert(!data.error,JSON.stringify(data.error))
  return data
}
for(const [url,field,places,status] of [[waterloo,'TREE_TYPE',['Street'],'Existing'],[kitchener,'LOCATION',['BOULEVARD','CENTRE MEDIAN'],'ACTIVE']]){
  const edit=()=>read(url,{}).editingInfo.dataLastEditDate
  const start=edit()
  console.log(new Date(start).toISOString())
  for(const place of places){
    const count=filter=>read(url+'/query',{where:field+"='"+place+"'"+filter,returnCountOnly:true}).count
    const total=count(''),standing=count(" AND STATUS='"+status+"'")
    assert(Number.isSafeInteger(standing)&&standing>0&&standing<=total)
    console.log(place,{total,standing,other:total-standing})
  }
  if(url===kitchener)for(const location of places){
    const data=read(url+'/query',{where:`LOCATION='${location}' AND STATUS='ACTIVE' AND STREET='UNION BLVD'`,
      outFields:'OBJECTID,TREEID,GLOBALID_1',returnGeometry:true})
    assert(!data.exceededTransferLimit&&data.spatialReference.wkid===26917)
    const rows=data.features.sort((a,b)=>a.geometry.x-b.geometry.x)
    console.log('Union Blvd',location,rows.length)
    if(location==='BOULEVARD'){
      const group=rows.filter(({geometry:{x,y}})=>x>=538165&&x<538245&&y>=4810985&&y<4811065)
      console.log('residential crop',group.length)
      for(const {attributes:a,geometry:{x,y}} of group){
        console.log(a.TREEID,a.GLOBALID_1,Math.round((x-538165)*10),Math.round((4811065-y)*10))
      }
      continue
    }
    for(const [i,{attributes:a,geometry:{x,y}}] of rows.slice(0,4).entries()){
      const prev=rows[i-1]?.geometry
      console.log(a.TREEID,a.GLOBALID_1,x,y,project([x,y],'EPSG:26917'),prev&&Math.hypot(x-prev.x,y-prev.y))
    }
  }
  assert.equal(edit(),start)
}
