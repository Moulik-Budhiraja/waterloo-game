import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {release} from '../tools/world/mirror.mjs'

test('a build-stage change alone starts a release, but a check cache change does not',async t=>{
 const home=mkdtempSync(join(tmpdir(),'world-release-'))
 t.after(()=>rmSync(home,{recursive:true,force:true,maxRetries:5}))
 const marker=join(home,'served-revision')
 writeFileSync(marker,'before\n')
 const call=async()=>({mirror:'after'})
 const stop=new Error('stop before deployment')
 const repo=path=>({
  text:(...args)=>args.slice(args.indexOf('--')+1).includes(path)?path:'',
  materialize(){throw stop},
 })
 await assert.rejects(release(call,repo('tools/build-stages.mjs'),home),e=>e===stop)
 assert.equal(readFileSync(marker,'utf8'),'before\n')
 await release(call,repo('tools/build-cache.mjs'),home)
 assert.equal(readFileSync(marker,'utf8'),'after\n')
})
