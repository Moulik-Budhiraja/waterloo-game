import {resolve,sep} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {withViewBuild,withStagedViews} from '../../build.mjs'
import {run} from './browser.mjs'
import {replay} from './replay.mjs'
import {coverage} from './coverage.mjs'

const out=resolve(process.argv[2]),cases=process.argv.slice(3)
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
await withViewBuild(out,root=>withStagedViews(root,async()=>{
  let failure
  if(cases.includes('R'))try{await replay(out,11)}catch(e){failure=e;console.error('R failed',e)}
  await run(out,11,ctx=>coverage(ctx,cases),cases.includes('touch'))
  if(failure)throw failure
  console.log('PASS',cases)
}))
