import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {repository} from '../tools/world/repository.mjs'
import {concurrency} from '../tools/world/worker-test.mjs'

test('a claim stops before extraction when installed packages do not match its lockfile',async t=>{
 const root=mkdtempSync(join(tmpdir(),'world-preflight-')),cwd=join(root,'repo')
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 execFileSync('git',['init','-q',cwd])
 const packages={
  '':{version:'1.0.0'},
  'node_modules/same':{version:'1.0.0'},
  'node_modules/old':{version:'2.0.0'},
  'node_modules/same/node_modules/old':{version:'1.5.0'},
  'node_modules/@scope/absent':{version:'3.0.0',dev:true},
  'node_modules/optional':{version:'1.0.0',optional:true},
  'node_modules/maybe':{version:'1.0.0',devOptional:true},
  'node_modules/native':{version:'1.0.0',os:['aix'],cpu:['ppc64']},
  'node_modules/peer':{version:'1.0.0',peer:true},
  'node_modules/local':{resolved:'local',link:true}
 }
 writeFileSync(join(cwd,'package.json'),'{}')
 writeFileSync(join(cwd,'package-lock.json'),JSON.stringify({lockfileVersion:3,packages}))
 const repo=repository(cwd)
 repo.git(['add','-A'])
 repo.git(['-c','user.name=Fixture','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qm','fixture'])
 const head=repo.text('rev-parse','HEAD')
 // Setup reads the output folder right after the check.
 const passed=Error('Check passed')
 const claim=()=>repo.refresh(async()=>({mirror:head,head,tail:[]}),{get output(){throw passed}},()=>{})
 const modules=join(cwd,'node_modules'),record=join(modules,'.package-lock.json')
 const install=changes=>writeFileSync(record,JSON.stringify({packages:{
  'node_modules/same':{version:'1.0.0'},
  'node_modules/old':{version:'2.0.0'},
  'node_modules/same/node_modules/old':{version:'1.5.0'},
  'node_modules/@scope/absent':{version:'3.0.0'},
  'node_modules/extra':{version:'9.0.0'},
  ...changes
 }}))
 // Without npm's record of the install there is nothing to compare.
 await assert.rejects(claim(),passed)
 mkdirSync(modules)
 await assert.rejects(claim(),passed)
 writeFileSync(record,'{')
 await assert.rejects(claim(),passed)
 install({})
 await assert.rejects(claim(),passed)
 install({'node_modules/old':{version:'1.0.0'},'node_modules/@scope/absent':undefined})
 await assert.rejects(claim(),error=>{
  assert.match(error.message,/npm ci/)
  assert.deepEqual(error.message.split('\n').slice(1),
   ['old (needs 2.0.0, has 1.0.0)','@scope/absent (needs 3.0.0, not installed)'])
  return true
 })
})

test('worker tests use at most three processes and never more than Node would',()=>{
 assert.deepEqual([1,2,3,4,8,64].map(cores=>concurrency(cores)),[1,1,2,3,3,3])
})
