import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {fitting} from '../../../src/things/grt-bus-fleet/access.ts'
import {carrier,destination,drive,variants,longest,boardwalk} from '../../../src/things/grt-bus-fleet/index.ts'
import {busRows,route13} from '../../../src/terminal-plan.ts'
import {local} from '../../../src/geo.ts'
import {readAsset} from '../../../src/things/asset-pipeline/index.ts'
for(const model of variants)test(model+' decoded coach',async()=>{
  const dir='public/assets/things/grt-bus-fleet/'+model+'/'
  const a=readAsset(JSON.parse(readFileSync(dir+'manifest.json')))
  const bytes=readFileSync(dir+model+'-l0.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const g=scene.getObjectByName('part__doors__doors__l0').geometry
  const pos=g.attributes.position
  const ids=Array.from({length:pos.count},(_,i)=>fitting(pos.getX(i),pos.getY(i),pos.getZ(i)))
  assert.equal(new Set(ids).size,9)
  for(let i=0;i<g.index.count;i+=3){
    const corners=[0,1,2].map(j=>ids[g.index.getX(i+j)])
    assert.equal(new Set(corners).size,1,'triangle spans moving parts '+corners)
  }
  const dims=new Box3().setFromObject(scene,true).getSize(new Vector3())
  const xd=model.startsWith('xd'),old=model==='orion'
  function near(v,expected){assert.ok(v.distanceTo(new Vector3(...expected))<.001,[model,v.toArray(),expected].join(' '))}
  near(dims,[3.24,model==='hev'?3.33:model==='lfse'?3.3:3.2,xd?12.64:12.33])
  const socket=id=>scene.getObjectByName('socket__'+id).position
  const front=xd?3.7:old?3.46:3.462,rear=xd?-3.50725:old?-3.64:-2.7356
  const tires=scene.getObjectByName('part__wheels__wheels__l0').geometry.attributes.position
  for(const [i,x] of [1.07,-1.07,1.12,.8,-.8,-1.12].entries()){
    const u=i<2?front:rear
    near(socket('wheel-'+i),[x,.5,u])
    const bounds=new Box3()
    for(let j=0;j<tires.count;j++){
      const p=new Vector3().fromBufferAttribute(tires,j)
      if(Math.abs(p.x-x)<.154&&Math.abs(p.z-u)<.51)bounds.expandByPoint(p)
    }
    near(bounds.getSize(new Vector3()),[.305,1,1])
    near(bounds.getCenter(new Vector3()),[x,.5,u])
  }
  for(let i=0;i<4;i++)near(socket('leaf-'+i),[-(xd?1.3:1.295)+.035,1.406,(i<2?5.278:-1.551)+(i%2?.287:-.287)])
  let n=0
  for(const r of busRows(route13))for(let j=0;j<r.n;j++){
    const [u,v]=local(r.u,r.v,r.a,(j-(r.n-1)/2)*(r.fold?.489:.428),.021)
    near(socket('seat-'+n++),[-v,r.y+.537,u])
  }
  near(socket('reader'),[-.089,1.21,5.062])
  assert.equal(n,31)
  assert.equal(carrier(a).places.length,41)
  assert.throws(()=>carrier(a,true),/parts/)
})
test('sign wrap, interlining, withdrawal and repeat',()=>{
  const s=destination()
  for(const n of [32,33,36]){
    const a={...boardwalk,revision:n,head:longest.slice(0,n)}
    assert(s.set(a,n))
    assert.equal(s.read(n+2.5).side,n===32?a.head:a.head.slice(32))
    assert(!s.set(a,n+3))
  }
  assert(s.set({...boardwalk,route:'302',revision:40},40))
  assert.equal(s.read(40).side,'ION Bus')
  assert(s.set({...boardwalk,route:'302',revision:41},42))
  assert.equal(s.read(42.5).front,boardwalk.head)
  assert(s.set({...boardwalk,route:'301R',revision:42},43))
  assert.equal(s.read(43).rear,'301R')
  assert(s.set({...boardwalk,run:'',revision:43},44))
  assert(!s.read(44).boarding)
  assert.equal(s.read(44).rear,'')
})
test('hybrid transition, essential fuel and nonfinite debit',()=>{
  const d=drive('hev')
  assert.equal(d.read(4.99).hz,240)
  assert.equal(d.read(5).hz,130)
  assert.equal(d.meter(NaN),null)
  assert.equal(d.meter(-473000),-473000)
  assert.equal(d.read(0).hz,0)
  d.meter(1)
  assert.equal(d.read(0).hz,0)
  assert(d.restart())
})
