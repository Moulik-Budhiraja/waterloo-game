import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createService} from '../src/things/placement-data/service.ts'
import {buildings} from '../src/things/building-classification/index.ts'
import {hash,json} from '../tools/things/placement-data/records.mjs'

const layer='example/paths'
const left=[-2,0,0,2],right=[0,0,2,2],both=[-2,0,2,2]
function crossing(t,change,east=0){
  const family={owner:'example',family:'paths',version:1}
  const source={publisher:'Survey',kind:'survey',url:'https://example.org',locator:'path',credit:'Town',
    date:'2026',meaning:'observation',retrieved:'2026-05-01'}
  const fields={geometry:{type:'LineString',coordinates:[[-100,100],[100,100]]},anchor:[0,100],
    city:'Waterloo',variant:'path',attributes:{lanes:[1,2]},support:{kind:'ground',offset:0}}
  const proof={source:'first',confidence:'observed'},alias={source:'first',part:'',feature:'west'}
  const row={...fields,id:layer+'/path',positionSource:'first',status:'active',confidence:'observed',yaw:null,
    evidence:[{...alias,...proof,original:fields.geometry,fields,properties:{attributes:fields.attributes}},
      {...alias,...proof,source:'second',fields:{},original:'survey',properties:{}}],
    aliases:[alias],fieldEvidence:{city:proof,variant:proof,support:proof,attributes:proof}}
  const files=new Map()
  const cells=[-1,east].map(x=>{
    const cell=JSON.parse(json({...family,x,z:0,rows:[row],sources:{first:source,second:source}}))
    if(x===east)change?.(cell)
    const bytes=JSON.stringify(cell),digest=hash(bytes),file=x+'_0_'+digest+'.json'
    files.set(file,bytes)
    return {x,z:0,file,digest}
  })
  const header={...family,cells,coverage:[],counts:{total:1}}
  files.set('manifest.json',json({...header,revision:hash(json(header))}))
  t.mock.method(globalThis,'fetch',async url=>new Response(files.get(url.split('/').pop())))
  const {signal}=new AbortController(),s=createService({signal})
  s.register(family.owner,family.family)
  t.after(s.dispose)
  return {read:(rect,active=signal)=>s.query(layer,rect,active),s}
}

test('neighbouring cells share exact survey evidence until the last reader leaves',async t=>{
  const {read,s}=crossing(t),ctrl=new AbortController()
  const [a,b,c]=await Promise.all([read(left),read(right,ctrl.signal),read(both)])
  const item=a.get('path')
  assert.deepEqual(item.geometry.coordinates,[[-1,1],[1,1]])
  assert.deepEqual(item.evidence[0].fields.geometry.coordinates,[[-100,100],[100,100]])
  assert.equal(item.attributes,item.evidence[0].fields.attributes)
  assert.equal(item.attributes,item.evidence[0].properties.attributes)
  assert.throws(()=>{item.attributes.lanes[0]=7})
  assert.equal(item,b.get('path'))
  assert.deepEqual(c.rows,[item])
  ctrl.abort();a.release()
  assert.throws(()=>b.rows,{name:'AbortError'})
  assert.equal(c.rows[0],item)
  c.release()
  assert.deepEqual(s.inspect()[0].cells,[])
  const again=await read(left)
  assert.notEqual(again.get('path'),item)
  assert.deepEqual(again.get('path'),item)
  again.release()
})

test('an identical placement still has to intersect the new cell',async t=>{
  const {read}=crossing(t,undefined,1)
  const active=await read(left)
  await assert.rejects(read([256,0,258,2]),/Invalid cell row/)
  assert.equal(active.rows.length,1)
  active.release()
})

for(const [field,change] of [
  ['secondary source',c=>{c.sources.second.credit='City'}],
  ['observed attributes',c=>{c.rows[0].evidence[0].fields.attributes.lanes[1]=8}],
  ['wire order',c=>{const r=c.rows[0],v=r.aliases;delete r.aliases;r.aliases=v}]
])test('cross-cell comparison still checks '+field,async t=>{
  const {read}=crossing(t,change)
  const [a,b]=await Promise.all([read(left),read(right)])
  assert.notEqual(a.rows[0],b.rows[0])
  await assert.rejects(read(both),/inconsistent example\/paths\/path/)
  assert.equal(a.rows.length,1)
  assert.equal(b.rows.length,1)
  a.release();b.release()
})

test('a shared building survives rollback and republication at a page boundary',async t=>{
  const root='public/assets/things/building-classification/placements/footprints/'
  const {version}=JSON.parse(readFileSync(root+'pages/0_0.json')).payload
  const keys=['-1_0','0_0'],pages=new Map(),{signal}=new AbortController()
  const stream={version,current:()=>({keys}),sample:key=>pages.get(key).snapshot()}
  const {provider,service,refs}=buildings(stream,signal)
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
  for(const key of keys){
    const batch=await provider.stage({key,version},signal,{onCleanup(){}})
    pages.set(key,batch)
    batch.publish()
  }
  const [a,b]=pages.values()
  const item=a.snapshot().find(row=>b.snapshot().includes(row))
  assert(item)
  assert.equal(refs(item.id),2)
  b.rollback();a.dispose()
  assert.equal(service.get(item.id),undefined)
  b.publish()
  assert.equal(service.get(item.id),item)
  assert.equal(refs(item.id),1)
  b.dispose()
  assert.equal(refs(item.id),0)
})
