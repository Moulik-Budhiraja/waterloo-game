import {replay} from './replay.mjs'
import {resolve,sep} from 'node:path'
import {mkdirSync} from 'node:fs'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {withViewBuild,withStagedViews} from '../../build.mjs'
import {check,verifyExports} from './fit.mjs'
import {run} from './browser.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'}}})
const n=Number(values.case),out=resolve(values.out)
assert([1,2,3,4,5,6,7].includes(n)&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
await withViewBuild(out,root=>withStagedViews(root,async()=>{
  await replay(out,n)
  await import('../../world/findings/spec-desks-and-office-chairs-home/fit.mjs')
  check()
  await verifyExports()
  if(n!==2)await run(out,n)
  console.log('PASS',n)
}))
