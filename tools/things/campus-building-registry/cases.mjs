import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {census,id} from './census.mjs'
import {current,publish} from './release.mjs'
import {frozen} from './survey.mjs'

function gardens(data){
 for(const [city,x] of [['Waterloo',10],['Kitchener',3500]]){
  const key='garden-'+city.toLowerCase()
  const record={id:id(key),city,kind:'outdoor',name:'Garden',code:null,reason:'uncoded fixture',
   floorCount:0,levels:[],boundary:'open perimeter',status:'open',anchor:[x,1]}
  data.directory.push(record)
  data.places.push({id:key,properties:{key,fixture:true,attributes:record,city,variant:'outdoor'},anchor:record.anchor,
   geometry:{type:'Polygon',coordinates:[[[x-1,0],[x+1,0],[x+1,2],[x-1,2],[x-1,0]]]}})
 }
}
export function driver(out){
 const root=fs.mkdtempSync(join(out,'registry-')),trace=[]
 let data,gate
 return {trace,root,
  setCase(n){data=census();if(n===3)gardens(data);return data},
  hold(){gate=Promise.withResolvers();gate.promise.catch(()=>{})},
  release(){gate.resolve()},
  fail(){gate.reject(Error('interrupted'))},
  async importFixture(input=data){
   const held=gate
   try{
    const result=await publish(root,input,async()=>{trace.push('staged');if(held)await held.promise})
    trace.push(result.revision)
    return result
   }finally{gate=undefined}
  },
  dispose(){fs.rmSync(root,{recursive:true,force:true})}}
}

export async function exercise(n,d,data){
 const api=await d.importFixture()
 const find=(s,scope)=>{
  const hit=api.resolve(s,scope)
  assert.equal(hit.status,'found',s)
  return hit.record
 }
 if(n===1){
  const {rows,parking}=api.data.audit
  assert.deepEqual([rows.length,parking.length],[223,94])
  assert.deepEqual([new Set(rows.map(r=>r[3]).filter(Boolean)).size,new Set(parking.map(r=>r[2]).filter(x=>x!==null)).size],[217,33])
  const groups=api.data.directory.filter(r=>r.kind==='group')
  assert.deepEqual(Object.fromEntries(groups.map(g=>[g.code,api.members(g.id).length])),frozen.children)
  assert.equal(find('REV').oid,279)
  assert.equal(api.bySource(53).parent,find('REV').id)
  assert.equal(find('Ron Eydt Village Central Complex').parent,find('REV').id)
  const village=api.members(find('V1').id)
  assert.deepEqual(['East','North','South','West','Central Complex'].map(s=>village.filter(r=>r.name.includes(s)).length),[6,6,8,6,1])
  const hall=find('BMH',{kind:'building'}),exp=find('EXP')
  assert.deepEqual([hall.oid,exp.oid,hall.number,exp.number],[95,261,'032','032'])
  assert.notEqual(hall.id,exp.id)
  for(const s of [' e7 ','Engineering   7','Pearl Sullivan Engineering Building'])assert.equal(find(s).id,find('PSE').id)
  assert.equal(find('HLTH').id,exp.id)
  assert.equal(find("St. Paul’s University College").id,find('United College').id)
  assert.equal(api.display(find('E7'),'0013').text,'PSE 0013')
  for(const a of [data.directory,data.places,data.entrances,data.audit.rows,data.audit.parking])a.reverse()
  assert.equal((await d.importFixture()).revision,api.revision)
 }else if(n===2){
  const lib=find('LIB'),dc=find('DC'),pse=find('PSE')
  assert.equal(api.byFootprint('campus',43250626).id,lib.id)
  assert.deepEqual(lib.anchor,[-34.74,17.29])
  assert(api.inArea([-34.75,17.28,-34.73,17.30]).some(r=>r.id===lib.id))
  assert.deepEqual([lib.municipal.OBJECTID,lib.floorCount,api.levels(lib.id).length,lib.entryLevel,api.entrances(lib.id,2).length],[34807,10,12,2,2])
  assert.deepEqual([dc.levels.length,find('MC').levels.length,pse.municipal.OBJECTID,pse.floorCount,pse.levels.length,pse.levels.at(-1).playable],[5,8,31064,7,8,null])
  const entries=api.entrances(dc.id)
  assert.equal(entries.length,6)
  assert.equal(api.data.audit.blocks.find(b=>b.ref==='CIM').entries.length,1)
  assert.deepEqual([...new Set(entries.map(e=>e.attributes.approach))].sort(),['C2','GSC','MC','Ring Road'])
  assert(entries.every(e=>e.attributes.portal===null))
 }else if(n===3){
  const hits=api.resolve('Garden')
  assert.equal(hits.status,'ambiguous')
  assert.deepEqual(hits.candidates.map(r=>r.city),['Kitchener','Waterloo'])
  for(const site of ['Waterloo','Kitchener']){
   const g=find('garden',{site})
   assert.equal(g.city,site)
   assert.deepEqual([g.code,g.floorCount,g.boundary,api.entrances(g.id).length,api.display(g,'A').text],[null,0,'open perimeter',0,'Garden A'])
  }
  assert.throws(()=>api.resolve('   '),/empty/)
  assert.equal(api.resolve('NO-SUCH-CODE').status,'missing')
  const copy=structuredClone(data)
  copy.directory.find(r=>r.code==='MC').code='E7'
  const changed=await d.importFixture(copy)
  assert.equal(changed.resolve('E7').record.id,find('MC').id)
  assert.equal(changed.resolve('E7',{savedId:find('PSE').id}).record.id,find('PSE').id)
  await d.importFixture()
  for(const [message,edit] of [
   [/duplicate code/,c=>c.directory.find(r=>r.code==='MC').code='LIB'],
   [/missing source page/,c=>c.audit.rows.pop()],
   [/invalid parent/,c=>c.directory[0].parent=c.directory[0].id],
   [/hole outside shell/,c=>c.places[0].geometry.coordinates.push([[900,900],[901,900],[900,901],[900,900]])],
   [/orphan entrance/,c=>c.entrances[0].properties.attributes.parent='gone'],
   [/invalid level/,c=>c.entrances[0].properties.attributes.level='85'],
   [/interrupted/,c=>{c.directory[0].short='unpublished';d.hold()}]
  ]){
   const bad=structuredClone(data)
   edit(bad)
   const pending=d.importFixture(bad)
   if(message.test('interrupted'))d.fail()
   await assert.rejects(pending,message)
   assert.equal(current(d.root).revision,api.revision)
   assert(!fs.existsSync(join(d.root,'.registry-writer'))&&!fs.existsSync(join(d.root,'.registry-stage')))
   assert.equal((await d.importFixture()).revision,api.revision)
  }
 }
 return api.revision
}
