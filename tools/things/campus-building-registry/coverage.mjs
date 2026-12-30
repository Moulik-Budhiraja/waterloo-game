import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {id,reader} from './census.mjs'
import {auditInventory} from './audit.mjs'
import {projection} from './projection.mjs'
import {layoutLabel,mounted,roomCaption,tileKey} from '../../../src/things/campus-building-registry/presentation.ts'

export function coverage(data){
 const {directory,places,entrances}=data
 const report=auditInventory(data)
 for(const key of ['gathering-space','block-726382521']){
  const reduced=places.filter(p=>p.properties.key!==key)
  assert.throws(()=>auditInventory({...data,places:reduced}),e=>e.message==='missing physical place '+id(key))
 }
 const service=reader(structuredClone(directory))
 const lookup=(text,scope)=>{
  const hit=service.resolve(text,scope)
  assert.equal(hit.status,'found',text)
  return hit.record
 }
 const p=lookup(' e7 '),health=lookup('HLTH')
 const maps=JSON.parse(readFileSync('public/assets/signs.json'))
 const {fixed,aliases}=projection(data)
 const originals=Object.keys(maps).filter(k=>!/\|art\|/.test(k)&&!Object.values(aliases).includes(k))
 const old=Object.keys(aliases)
 assert.deepEqual([old.filter(k=>/^E7[ |]/.test(k)).length,old.filter(k=>k.startsWith('HLTH|')).length,
  originals.filter(k=>/^EXP[ |]/.test(k)).length],[11,1,2])
 for(const k of old)assert.deepEqual(maps[k],maps[aliases[k]])
 for(const value of Object.values(fixed))assert.deepEqual(service.display(service.lookup(value.id).record),value)
 assert.equal(tileKey('E7',2040357,15185695,'plain',''),'PSE|2040357|15185695|plain|')
 assert.equal(tileKey('E7',0,1,'plain',''),'E7|0|1|plain|')
 assert.equal(tileKey('old',5328718,15000023,'plain','',p,'1327'),'PSE 1327|5328718|15000023|plain|')
 for(const token of ['1327','0013','1401C','L01','E7','VE1','M3']){
  const expected=service.display(p,token)
  // Existing sign, plate and map, then the timetable, access and quest
  // contracts. The latter three are ID/name fixtures at the shared API.
  const bindings=[mounted('PSE',token),layoutLabel('E7',token),layoutLabel('PSE',token),
   service.display(lookup('Engineering 7'),token),service.display(service.lookup(p.id).record,token),
   service.display(lookup('Pearl Sullivan Engineering Building'),token)]
  assert.deepEqual(bindings,Array(6).fill(expected))
  assert.equal(expected.text,'PSE '+token)
  assert.equal(roomCaption({ref:'PSE'},'E7 '+token),expected.text)
  assert.equal(roomCaption({ref:'MC'},'E7 '+token),'E7 '+token)
 }
 assert.equal(layoutLabel('HLTH','1689').text,'EXP 1689')
 assert.equal(health.block,382726586)
 assert.equal(lookup('Skén:nen Tsi Nón:we Tewaya’taróroks').name,'Skén:nen Tsi Nón:we Tewaya’taróroks')
 for(const key of ['STJ','CGR','UTD','REN'])assert.equal(lookup(key).site,'college')
 for(const [raw,code] of [['SWH','SH'],['LOU','LH'],['JRF','FR']])assert.equal(lookup(raw).code,code)
 assert.equal(lookup('SLC').responsibility.id,'wusa')
 assert.equal(lookup('V1').members.length,27)
 const rev=lookup('REV')
 assert.equal(rev.kind,'group')
 assert.equal(service.bySource(53).parent,rev.id)
 assert.equal(lookup('Playing Field 7').site,'north')
 for(const code of ['EC1','EC2','EC3','EC4','EC5'])assert.equal(lookup(code).site,'east')
 for(const code of ['PHR','IHB','IA'])assert.equal(lookup(code).city,'Kitchener')
 for(const r of directory)if(r.status==='construction')assert(!entrances.some(e=>e.properties.attributes.parent===r.id&&e.properties.attributes.portal))
 assert.equal(lookup('M4').plannedStoreys,5)
 assert.deepEqual(lookup('L01').levelIds,['0','1','2'])
 assert.equal(lookup('L01').floorCount,2)
 return report
}
