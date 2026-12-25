import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chair,room,box,pose} from '../tools/things/furniture-asset-contract/fixture.mjs'
import {caseState} from '../tools/things/furniture-asset-contract/cases.mjs'
import {define,fit,furniture} from '../src/things/furniture-asset-contract/index.ts'
import {solid,overlaps,outline} from '../src/things/furniture-asset-contract/geometry.ts'

test('case 2 placement and field failures',()=>{
  const t=caseState(2)
  assert.deepEqual(t[1].value.blocking,['wall'])
  assert.deepEqual(t[3].value.reasons,['unsupported'])
  assert.match(t[6].value[0].path,/sweep/)
})
test('invalid definitions never publish and disposal invalidates reads',()=>{
  const c=new AbortController(),api=furniture(c.signal)
  for(const change of [d=>d.cents=-1,d=>d.cents=2**53,d=>d.cents=.1,d=>d.roles[0].grams++,d=>d.grips=[],
    d=>d.levels[2][0].center[1]=.0011,d=>d.size[2]--,d=>d.points[0].required.push('missing'),d=>d.version=2]){
    const {asset,data}=chair();change(data)
    assert.equal(api.define(asset,data).ok,false)
  }
  assert.equal(api.catalogue().length,0)
  const {asset,data}=chair()
  data.cents=Number.MAX_SAFE_INTEGER;data.levels[1][0].center[1]=.001
  assert.equal(api.define(asset,data).ok,true)
  data.cents=5
  assert.equal(api.define(asset,data).ok,false)
  assert.equal(api.catalogue({verb:'sit',grip:2})[0].data.cents,Number.MAX_SAFE_INTEGER)
  c.abort();assert.throws(()=>api.catalogue(),{name:'AbortError'})
})
test('rounded corner and curved segment support, vertical separation and sloped hull',()=>{
  const block=solid(box('block',[0,0,0],[2,2,2]))
  for(const type of ['sphere','capsule']){
    const curved=x=>solid({...pose(x,0,1.4),type,radius:.5,a:[0,-1,0],b:[0,1,0]})
    assert.equal(overlaps(block,curved(1.3)),false)
    assert.equal(overlaps(block,curved(1.299)),true)
    assert.equal(outline(curved(1)).radius,.5)
  }
  const tetra=solid({...pose(),type:'hull',vertices:[[0,0,0],[1,0,0],[0,1,0],[0,0,1]]})
  assert.equal(overlaps(tetra,solid(box('high',[.7,.7,.7],[.1,.1,.1]))),false)
  assert.equal(overlaps(block,solid(box('desk',[0,1.1,0],[3,.2,3]))),false)
})
test('room connectivity, mounting cycles, transient and shared approach space',()=>{
  const {asset,data}=chair(),d=define(asset,data).definition,r=room()
  const query=()=>fit(d,pose(),r)
  r.obstacles=[{...box('walker',[0,1,0],[1,2,1]),kind:'transient'},{...box('shared',[0,1,1],[.2,1,.2]),kind:'approach'}]
  assert.ok(query().ok)
  r.connected=false;assert.ok(!query().ok);r.connected=true
  r.support.ancestors=['chair-a'];assert.ok(!query().ok);r.support.ancestors=[]
  r.route=()=>undefined;assert.ok(!query().ok)
  r.route=()=>true;r.support.gap=([x,,z])=>x>0&&z>0?.002:0
  assert.ok(!query().ok)
})
test('hinge endpoints alone cannot certify travel',()=>{
  const {asset,data}=chair()
  const p=data.points[0]
  p.motion={part:'seat',kind:'hinge',axis:[0,1,0],travel:Math.PI/2,sweep:'cover'}
  const cover={...pose(0,.425,0),id:'cover',part:'frame',size:[.5,.05,.5]}
  for(const sockets of [asset.sockets,...data.levels])sockets.push(cover)
  assert.equal(define(asset,data).ok,false)
  cover.size=[.71,.05,.71]
  assert.equal(define(asset,data).ok,true)
})

test('support, object and parent transforms carry every target without translating facing',()=>{
  const {asset,data}=chair(),r=room()
  r.support.pose={center:[2,1,3],rotation:[0,Math.SQRT1_2,0,Math.SQRT1_2]}
  r.support.gap=([,y])=>y-1
  r.parts={seat:pose(0,.1,.2)}
  const d=define(asset,data).definition,result=fit(d,pose(0,0,1),r)
  assert.ok(result.ok)
  const target=result.points[0].targets.pelvis
  const near=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-10)
  assert.ok(near(target.center,[3.2,1.55,3]))
  assert.ok(near(target.forward,[1,0,0]))
  assert.ok(!fit(d,{...pose(),scale:[-1,1,1]},r).ok)
})

test('use point storage, support and bounds validate together',()=>{
  const {asset,data}=chair()
  data.slots.push({id:'shelf',plane:'seat',bounds:'body',grams:300})
  data.points.push({...data.points[0],id:'open',verb:'use',targets:{hand:'a',stance:'approach',facing:'seat'},slot:'shelf',store:'drawer'})
  data.stores.push({id:'drawer',anchor:'drawer-anchor',point:'open',types:['parcel'],closure:'open',lock:null,
    inside:[200,100,100],opening:[200,100,100],rotations:[0],volume:2000000,grams:500,count:1})
  assert.ok(define(asset,data).ok)
  data.stores[0].volume++
  assert.ok(!define(asset,data).ok)
  data.stores[0].volume--
  data.slots[0].plane='unknown'
  assert.ok(!define(asset,data).ok)
})
