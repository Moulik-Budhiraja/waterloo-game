// Run with Node from source to reproduce the Kitchener directory control.
import assert from 'node:assert/strict'
const base='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Directory/FeatureServer/0/query?where=1%3D1&'
async function get(query){
  const response=await fetch(base+query+'&f=json',{signal:AbortSignal.timeout(20000)})
  assert.ok(response.ok)
  const data=await response.json()
  assert.ok(!data.error&&!data.exceededTransferLimit)
  return data
}
const {count}=await get('returnCountOnly=true')
const {features}=await get('returnGeometry=false&outFields=ID,UNIT,TOTAL_EMPLOYEES')
assert.equal(features.length,count)
assert.equal(new Set(features.map(f=>f.attributes.ID)).size,count)
const values=features.map(f=>f.attributes.TOTAL_EMPLOYEES)
assert.ok(values.every(n=>Number.isSafeInteger(n)&&n>=0))
const cuts=[1,5,10,20,50,100,200,500,Infinity]
const bins=cuts.map(()=>0)
for(const n of values)bins[cuts.findIndex(c=>n<c)]++
console.log({count,sum:values.reduce((a,b)=>a+b,0),max:Math.max(...values),bins})
