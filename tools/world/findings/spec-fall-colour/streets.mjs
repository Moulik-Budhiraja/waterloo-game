// Reuse the city group queries with the same street and park filters as the inventory.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

for(const [url,latin,common,where] of [
  ['https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0','LATIN_NAME','COM_NAME',"STATUS='Existing' AND TREE_TYPE='Street'"],
  ['https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0','LATIN_NAME','COM_NAME',"STATUS='Existing' AND TREE_TYPE='Street' AND UPPER(ADDRESS) LIKE '%FORSYTH DR%'"],
  ...["LOCATION='BOULEVARD'","PARK='VICTORIA PARK'","PARK='HOMER WATSON PARK (GRCA)'",
    "PARK='HOMER WATSON PARK (REGION)'","PARK='HOMER WATSON PARK NATURAL AREA'"].map(filter=>[
    'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0',
    'SPECIES_LATIN','SPECIES_NAME',"STATUS='ACTIVE' AND "+filter])
]){
  function query(params){
    const data=JSON.parse(execFileSync('curl',['-fsSL','--max-time','20','--retry','1',
      url+'/query?'+new URLSearchParams({where,returnGeometry:'false',f:'json',...params})]))
    assert(!data.error&&!data.exceededTransferLimit,JSON.stringify(data.error))
    return data
  }
  const {count}=query({returnCountOnly:'true'})
  const totals=new Map()
  if(count){
    const {features}=query({groupByFieldsForStatistics:latin+','+common,outStatistics:JSON.stringify([
      {statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}
    ])})
    for(const {attributes:a} of features){
      const key=(a[latin]??'unknown').trim().toLowerCase().split(/\s+/).slice(0,2).join(' ')
      totals.set(key,(totals.get(key)??0)+a.n)
    }
  }
  assert.equal([...totals.values()].reduce((a,b)=>a+b,0),count)
  console.log(where,count,[...totals].sort((a,b)=>b[1]-a[1]).slice(0,5))
}
