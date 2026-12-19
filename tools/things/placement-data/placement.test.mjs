import test from 'node:test'
import fs from 'node:fs'
import {resolve,join} from 'node:path'
import {cases} from './cases.mjs'
for(const trial of cases)test(trial.name,async t=>{
  const dir=fs.mkdtempSync(resolve('../placement-test-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  await trial(join(dir,'root'))
})
