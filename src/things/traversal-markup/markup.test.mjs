import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {extract,slots,ring,readProfile} from './index.ts'
import {verify} from '../../../tools/things/traversal-markup/cases.mjs'
import {build} from '../../../tools/things/traversal-markup/marks.mjs'
const sample=JSON.parse(readFileSync('tools/things/traversal-markup/example.json'))
const root=mkdtempSync((process.env.TMPDIR||'..')+'/markup-')
test.after(()=>rmSync(root,{recursive:true}))
const data=build(root)
for(let n=1;n<=4;n++)test('acceptance '+n,()=>verify(n,data,root))
test('partial socket keeps the opposite pitch, no source edits',()=>{
  const old=structuredClone(sample)
  const seats=extract(sample,sample.source).filter(m=>m.kind==='seat')
  assert.equal(seats.length,2)
  assert.equal(seats.filter(m=>m.key==='east').length,1)
  assert.deepEqual(sample,old)
  assert.deepEqual([0,.599,.6,1.2,2.413].map(w=>slots(w).length),[0,0,1,2,4])
})
test('ring order and invalid authoring',()=>{
  const a=[0,0,0],b=[1,0,0],c=[1,0,1],d=[0,0,1]
  assert.deepEqual(ring([a,b,c,d,a]),ring([c,b,a,d,c]))
  assert.throws(()=>ring([a,c,b,d,a]))
  assert.throws(()=>ring([a,b,c,d]))
  for(const delta of [{version:2},{part:''},{floor:Infinity},{source:'stale'},
    {sockets:sample.sockets.concat(sample.sockets)},{triangles:[[a,a,b]]}])
    assert.throws(()=>readProfile({...sample,...delta},sample.source))
})
test('duplicated triangle cannot substitute for missing material',()=>{
  const [face]=sample.triangles
  assert.throws(()=>extract({...sample,triangles:[face,face]},sample.source),/nonmanifold/)
})
test('a cancelled writer preserves the last complete manifest and clears its lock',async()=>{
  const {stage}=await import('../../../tools/things/traversal-markup/marks.mjs')
  const {readdirSync}=await import('node:fs')
  const dir=root+'/interrupted',controller=new AbortController()
  stage(dir,{court:data.court})
  const before=readdirSync(dir).sort().map(f=>[f,readFileSync(dir+'/'+f,'utf8')])
  const replacement={...data.court,get profiles(){
    // Abort after the exclusive staging directory exists, before the switch.
    assert(readdirSync(dir).some(f=>f.startsWith('.stage-')))
    controller.abort()
    return []
  }}
  assert.throws(()=>stage(dir,{court:replacement},controller.signal),/abort/i)
  assert.deepEqual(readdirSync(dir).sort().map(f=>[f,readFileSync(dir+'/'+f,'utf8')]),before)
})
test('unsupported overrides and low overhead cannot grant a stand',()=>{
  const p={...sample,triangles:[[[0,1,0],[1,1,0],[1,1,-1]],[[0,1,0],[1,1,-1],[0,1,-1]]],sockets:[],ceiling:2.739}
  assert.equal(extract(p,p.source).find(m=>m.kind==='ledge').stand,null)
  const change={op:'add',key:'extra',reason:'fixture',revision:p.source,point:[.5,1,-.2]}
  assert.throws(()=>extract({...p,hazard:true},p.source,[[change]]),/unsupported/)
})
