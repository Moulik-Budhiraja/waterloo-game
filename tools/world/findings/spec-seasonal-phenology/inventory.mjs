// Record the species vocabulary only. Run from source, redirect stdout to a scratch file.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const sources=[
  ['Waterloo','https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0','Existing','LATIN_NAME','COM_NAME'],
  ['Kitchener','https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0','ACTIVE','SPECIES_LATIN','SPECIES_NAME']
]
function read(url){
  const response=JSON.parse(execFileSync('curl',['--retry','2','--max-time','30','-fsSL',url]))
  assert(!response.error&&!response.exceededTransferLimit,JSON.stringify(response.error??'Partial response'))
  return response
}
for(const [city,url,status,latin,common] of sources){
  const where="STATUS='"+status+"'"
  const query=params=>read(url+'/query?'+new URLSearchParams({where,returnGeometry:'false',f:'json',...params}))
  const edited=new Date(read(url+'?f=json').editingInfo.lastEditDate).toISOString()
  const {count}=query({returnCountOnly:'true'})
  const {features}=query({groupByFieldsForStatistics:[latin,common].join(','),outStatistics:JSON.stringify([
    {statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}
  ])})
  const rows=features.map(({attributes:a})=>[a[latin],a[common],a.n]).sort()
  assert.equal(rows.reduce((n,r)=>n+r[2],0),count)
  const blank=rows.filter(([l,c])=>!l&&!c).reduce((n,r)=>n+r[2],0)
  console.error({city,edited,count,pairs:rows.length,blank})
  for(const [l,c,n] of rows)console.log(JSON.stringify([city,l,c,n]))
}
