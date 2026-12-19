import test from 'node:test'
import fs from 'node:fs'
import {cases} from './cases.mjs'
for(const check of cases)test(check.name,()=>{
  const root=fs.mkdtempSync('../identity-')
  try{check(root)}finally{fs.rmSync(root,{recursive:true,force:true})}
})

import assert from 'node:assert/strict'
import {driver} from './driver.mjs'
import {reconcile,overlap} from './reconcile.mjs'
import {square} from './survey.mjs'

test('one-to-one matches require compatible evidence and no competing outline',()=>{
  const a={key:'a',owner:'one',generation:1,geometry:square(0,0)}
  const b={...a,key:'b',geometry:square(1,0)}
  for(const changes of [{owner:'other'},{generation:2},{part:'annex'}]){
    assert(reconcile([a,{...b,...changes}]).every(row=>row.review))
  }
  assert(reconcile([a,b,{...a,key:'c'}]).every(row=>row.review))
  assert.deepEqual(overlap(a.geometry,square(0,0,5)),[.25,1])
  assert.deepEqual(overlap(a.geometry,square(10,0)),[0,0])
  assert.equal(reconcile([a,{...b,geometry:square(10,0)}]).length,2)
})
test('case driver settles held jobs and reports rejection',async()=>{
  const d=driver()
  d.setCase('fault')
  const job=d.hold('page')
  const drain=d.drain()
  d.reject('page',Error('missing'))
  await assert.rejects(job,/missing/)
  await assert.rejects(drain,/missing/)
  assert.equal(d.trace().at(-1)[1],'reject')
  d.reset()
  assert.deepEqual(d.trace(),[])
})

import {spawnSync} from 'node:child_process'
import {directory,inventory,readBuildings,snapshot,survey} from './survey.mjs'
import {join} from 'node:path'

test('a writer crash leaves the previous revision readable and restart clears the stale lock',()=>{
  const root=fs.mkdtempSync('../restart-')
  try{
    const originals=inventory(snapshot(),true)
    const {revision}=survey('build',root,originals)
    const script=`
      import {inventory,snapshot,survey} from '${new URL('./survey.mjs',import.meta.url)}'
      const changed=inventory(snapshot(),true)
      changed.family.sources.waterloo.locator='new selection'
      survey('build',process.argv[1],changed,()=>process.exit(42))
    `
    const child=spawnSync(process.execPath,['--input-type=module','-e',script,root])
    assert.equal(child.status,42,String(child.stderr))
    assert.equal(readBuildings(root).revision,revision)
    const lock=join(directory(root),'.writer')
    assert(fs.existsSync(lock))
    assert.equal(survey('build',root,originals).revision,revision)
    assert(!fs.existsSync(lock))
    assert.equal(survey('check',root,originals).revision,revision)
  }finally{fs.rmSync(root,{recursive:true,force:true})}
})
