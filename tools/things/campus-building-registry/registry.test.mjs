import {test} from 'node:test'
import assert from 'node:assert/strict'
import {driver,exercise} from './cases.mjs'
import {scan} from './survey.mjs'
import {tmpdir} from 'node:os'
for(const [i,name] of ['directory and scoped identities','levels and openings','ambiguous names and rollback'].entries()){
 test(name,async()=>{
  const d=driver(process.env.TMPDIR||tmpdir())
  try{await exercise(i+1,d,d.setCase(i+1))}finally{d.dispose()}
 })
}
test('an incomplete or changing directory cannot replace the saved survey',()=>{
 const feature={attributes:{GlobalID:'abc',ObjectId:1},geometry:{x:1,y:2}}
 const meta={editingInfo:{dataLastEditDate:3}}
 for(const pages of [[{features:[]}],[{features:[feature]}, {editingInfo:{dataLastEditDate:4}}],
  [{features:[feature],exceededTransferLimit:true},{features:[feature]}]]){
  const responses=[meta,{count:1},...pages]
  assert.throws(()=>scan('fixture',()=>responses.shift()))
 }
})

import fs from 'node:fs'
import {join} from 'node:path'
import {current,publish} from './release.mjs'
test('a busy, damaged or abandoned import cannot obscure the prior release',async()=>{
 const d=driver(tmpdir())
 try{
  const data=d.setCase(1)
  const original=await d.importFixture()
  const replacement=structuredClone(data)
  replacement.directory[0].short='Fixture'
  d.hold()
  const pending=d.importFixture(replacement)
  assert.equal(current(d.root).revision,original.revision)
  await assert.rejects(publish(d.root,data),/busy/)
  d.release()
  assert.notEqual((await pending).revision,original.revision)
  await d.importFixture()
  await assert.rejects(publish(d.root,replacement,stage=>{
   fs.writeFileSync(join(stage,'directory.json'),'{}')
  }))
  assert.equal(current(d.root).revision,original.revision)
  fs.mkdirSync(join(d.root,'.registry-stage'))
  fs.writeFileSync(join(d.root,'.registry-writer'),'2147483647')
  assert.equal((await d.importFixture()).revision,original.revision)
  assert(!fs.existsSync(join(d.root,'.registry-stage')))
 }finally{d.dispose()}
})
