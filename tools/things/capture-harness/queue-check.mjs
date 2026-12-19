import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {select} from './schema.mjs'
import {run,replay} from './run.mjs'

const c=select('design/specs/capture-harness.md','court')
const path=name=>join(resolve(process.argv[2]),name)
let late
await assert.rejects(run(c,path('failure'),{failAt:2,late:fn=>late=fn}),/Injected encoder/)
assert(late)
assert(!existsSync(path('failure')))
for(const [name,options] of [['recover',{onStart:late}],['hold',{hold:true}]]){
 const result=await replay(path('court/manifest.json'),path(name),options)
 const {stats}=JSON.parse(readFileSync(result.manifest))
 assert.equal(stats.samples,96)
 assert.equal(stats.encoded,90)
 if(options.hold){
  assert.equal(stats.peakFrames,2)
  assert.equal(stats.peakBytes,4147200)
 }
 assert(result.exact,readFileSync(result.comparison,'utf8'))
 console.log(name,'exact')
}
