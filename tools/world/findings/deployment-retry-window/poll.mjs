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
  // The release watches more files as the game grows. It must never drop these.
  assert.deepEqual(args.slice(0,5),['diff','--name-only',readFileSync('served-revision','utf8').trim(),head,'--'])
  for(const file of ['src','public','tools/build.mjs','tools/server.mjs','tools/conditions.mjs','index.html',
   'REFERENCES.md','package.json','package-lock.json'])assert.ok(args.includes(file,5),file)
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
