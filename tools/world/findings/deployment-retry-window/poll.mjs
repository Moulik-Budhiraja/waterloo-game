// Test child. Only the fixture's stub npm is on PATH during release.
import {repository} from '../../repository.mjs'
import {release as current} from '../../mirror.mjs'
import {release as proposed} from './proposal.mjs'
import fs,{appendFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'

import {syncBuiltinESMExports} from 'node:module'

const [mode,head,seconds,duration,fault]=process.argv.slice(2)
const home=process.cwd()
assert.ok(['current','proposed'].includes(mode))
if(fault){
 const rename=fs.renameSync
 fs.renameSync=(from,to)=>{
  if(fault==='interrupt'&&to===join(home,'release-failure.json'))process.exit(77)
  if(to===join(home,fault))throw Error('simulated rename failure')
  rename(from,to)
 }
 syncBuiltinESMExports()
}
const repo=repository(join(home,'repo'))
const path=process.env.PATH
let now=Number(seconds)*1000
Date.now=()=>now
const call=async op=>{
 assert.equal(op,'revision')
 return {mirror:head}
}
const local=fn=>(...args)=>{
 process.env.PATH=path
 try{return fn(...args)}
 finally{process.env.PATH=home}
}
process.env.PATH=home
const fixture={
 text:local((...args)=>{
  assert.deepEqual(args,['diff','--name-only',readFileSync('served-revision','utf8').trim(),head,'--',
   'src','public','tools/build.mjs','tools/things/performance-budget','tools/things/capture-harness',
   'tools/things/movement-test-courses','tools/things/player-controller','design/specs/performance-budget.md','tools/server.mjs','tools/conditions.mjs','index.html',
   'REFERENCES.md','package.json','package-lock.json'])
  return repo.text(...args)
 }),
 materialize:local((id,cwd)=>{
  assert.equal(id,head)
  appendFileSync('attempts',seconds+'\n')
  repo.materialize(id,cwd)
  assert.equal(readFileSync(join(cwd,'src/game'),'utf8'),readFileSync('candidate','utf8'))
  now+=Number(duration)*1000
 })
}
await (mode==='current'?current:proposed)(call,fixture,home)
