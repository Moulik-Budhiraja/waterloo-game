import assert from 'node:assert/strict'
import {existsSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {withStagedViews} from '../../../build.mjs'
import {run} from '../../../things/capture-harness/run.mjs'
import {cases} from '../../../things/performance-budget/cases.mjs'
import {destination} from '../../../things/performance-budget/probe.mjs'
import {inventory,owners} from '../../../things/performance-budget/certify.mjs'
const root=resolve(process.argv[2]),out=destination(process.argv[3])
const ids=owners(inventory(root))
assert.ok(ids.includes('world-streaming'))
const take=join(out,'without-streaming')
let failure
try{
 await withStagedViews(root,()=>run(cases[0],take,{rejectGround:true}))
}catch(error){failure=error.message}
assert.match(failure,/tick 0 .*world-streaming\/start\.json/)
assert.equal(existsSync(join(take,'manifest.json')),false)
console.log({ids,failure})
writeFileSync(join(out,'dependency.json'),JSON.stringify({ids,failure},null,2))
