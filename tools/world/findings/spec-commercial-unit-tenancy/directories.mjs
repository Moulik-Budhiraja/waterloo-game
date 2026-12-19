// Run from source. Keep the dated counts next to their queries, with no customer records.
const root='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
const urls=['https://gis.waterloo.ca/maps/rest/services/Public/Public_Amanda/MapServer/1',
  root+'Business_Directory/FeatureServer/0',root+'Business_Licenses_Non_Temporary/FeatureServer/0']
async function get(url){
  const result=await fetch(url,{signal:AbortSignal.timeout(20000)})
  if(!result.ok)throw Error(result.status+' '+url)
  const body=await result.json()
  if(body.error)throw Error(JSON.stringify(body.error))
  return body
}
const rows=await Promise.all(urls.map(async layer=>{
  const meta=await get(layer+'?f=json')
  const query=layer+'/query?where=1%3D1&returnCountOnly=true&f=json'
  const {count}=await get(query)
  if(!Number.isSafeInteger(count)||count<0)throw Error('Missing count for '+query)
  return {layer,query,count,fields:meta.fields.map(f=>f.name),limit:meta.maxRecordCount,
    lastEdit:meta.editingInfo?.lastEditDate?new Date(meta.editingInfo.lastEditDate).toISOString():null}
}))
const query=rows[1].layer+'/query?where=1%3D1&returnGeometry=false&outFields=ID,UNIT,TOTAL_EMPLOYEES&f=json'
const result=await get(query)
const entries=result.features.map(f=>f.attributes)
if(result.exceededTransferLimit||entries.length!==rows[1].count)throw Error('Recheck pagination')
const profile={query,ids:new Set(entries.map(e=>e.ID)).size,
  suites:entries.filter(e=>String(e.UNIT??'').trim()).length,
  positive:entries.filter(e=>e.TOTAL_EMPLOYEES>0).length,
  zero:entries.filter(e=>e.TOTAL_EMPLOYEES===0).length,
  missing:entries.filter(e=>e.TOTAL_EMPLOYEES==null).length}
const bia='https://uptownwaterloobia.com/business/'
const response=await fetch(bia,{signal:AbortSignal.timeout(20000)})
if(!response.ok)throw Error('Missing Uptown directory')
const html=await response.text()
const links=new Set([...html.matchAll(/href="https:\/\/uptownwaterloobia\.com\/business\/([^/"?#]+)\/"/g)].map(m=>m[1]))
if(!links.size)throw Error('Recheck Uptown page structure')
console.log(JSON.stringify({retrieved:new Date().toISOString(),rows,profile,bia,detailSlugs:links.size},null,2))
