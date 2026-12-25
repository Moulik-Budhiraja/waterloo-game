import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {prices} from '../../../src/things/economy/prices.ts'
import {descriptor,bundled} from '../../../src/things/vehicle-catalogue/index.ts'
import {byId,names} from '../../../src/things/vehicle-framework/parking.ts'
import {roadRow} from '../../../src/things/vehicle-framework/models.ts'

const signal=new AbortController()
const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
const {service:s}=await descriptor(bundled).setup({signal:signal.signal,onCleanup(){},
  get:id=>id==='save-state'?store:prices(()=>{},[])})
const rows=s.rows().map(row=>{
  const b=s.binding(row)
  if(b?.definition){
    assert.deepEqual(b.definition,roadRow(names.indexOf(row.host)))
    assert.equal(b.definition.places.length,2)
  }
  return {id:row.id,host:row.host,scope:b?.requirements??'not installed',model:b?.definition?.model}
})
const road=rows.filter(r=>r.model)
const places=new Set(),parking=[]
for(const [id,p] of byId){
  const def=road.find(r=>r.model===p.model)
  assert(def)
  for(const place of roadRow(p.body).places){
    const key=JSON.stringify([id,place.key])
    assert(!places.has(key));places.add(key)
  }
  parking.push({id,model:p.model,alias:p.alias,requires:p.alias?'local lease, free seat, operable, access and clearance':'no access alias'})
}
const groups=Object.groupBy(road,r=>r.model)
console.log(Object.fromEntries(Object.entries(groups).map(([m,g])=>[m,g.map(r=>r.id)])))
console.log('Catalogue',rows.length,'places',places.size,'without alias',parking.filter(p=>!p.alias).length)
console.log(Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.scope)).map(([k,v])=>[k,v.length])))
writeFileSync(resolve(process.argv[2],'audit.json'),JSON.stringify({rows,parking}))
signal.abort()
