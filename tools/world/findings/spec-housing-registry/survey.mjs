// From the source root run node tools/world/findings/spec-housing-registry/survey.mjs
// Read aggregate evidence. A later city snapshot can legitimately differ.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {load} from '../../wishlist.mjs'

const url='https://gis.waterloo.ca/maps/rest/services/Public/Public_Amanda/MapServer/3/query'
const get=query=>JSON.parse(execFileSync('curl',['-fsSL','--max-time','30',url+'?where=1%3D1&'+query+'&f=json'],{encoding:'utf8'}))
const {count}=get('returnCountOnly=true')
assert.ok(Number.isSafeInteger(count)&&count>0)
const records=new Map(),oids=new Set(),classes=new Map()
for(let offset=0;offset<count;offset+=1000){
  const page=get('outFields=ESRI_OID%2CLICNO%2CSUBTYPE%2CSTATUSDESC%2CLICENCEDESC&returnGeometry=false&orderByFields=ESRI_OID&resultOffset='+offset+'&resultRecordCount=1000')
  assert.equal(page.features.length,Math.min(1000,count-offset))
  for(const {attributes:r} of page.features){
    assert.equal(r.STATUSDESC,'Issued')
    assert.ok(r.LICNO&&!records.has(r.LICNO))
    records.set(r.LICNO,r.SUBTYPE)
    oids.add(r.ESRI_OID)
    const key=r.SUBTYPE.split(' - ')[0]
    classes.set(key,(classes.get(key)??0)+1)
  }
}
assert.equal(records.size,count)
console.log({licences:records.size,distinctOids:oids.size,classes:Object.fromEntries(classes)})
for(const city of ['13','16']){
  const endpoint='https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A000535300'+city+'.1..1?format=csv'
  const csv=execFileSync('curl',['-fsSL','--max-time','30',endpoint],{encoding:'utf8',maxBuffer:4000000})
  const rows=new Map(csv.trim().split(/\r?\n/).slice(1).map(line=>line.split(',')).map(a=>[+a[5],+a[7]]))
  const ids=[4,5,42,43,44,45,46,47,48,49,57,1400,1401,1402,1405,1469,1473,1481]
  assert.ok(ids.every(id=>Number.isFinite(rows.get(id))))
  console.log(city,ids.map(id=>rows.get(id)))
}
console.log('Direct consumers',load().filter(i=>i.deps.includes('housing-registry')).length)
