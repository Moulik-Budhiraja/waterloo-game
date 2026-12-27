import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Vector3} from 'three'
import {iron,travel,testUnit,reading,chirp} from './index.ts'
import {cable} from './fit.ts'

test('only accessible childless tray stock, with stable kind and ID ordering',()=>{
  const row=(id,kind,extra)=>({id,owner:'p',def:{kind},place:{parent:'s',slot:'input'},...extra})
  const rows=[row('z','wire-bundle'),row('e','battery-pack'),row('a','plug-cord'),
    row('d','wire-bundle',{sealedBy:'other'}),row('c','wire-bundle',{owner:'q'}),row('b','wire-bundle'),
    row('f','wire-bundle',{grants:[{actor:'p',uses:['test'],end:5}],owner:'q'})]
  const inv={contents:key=>key==='s'?rows:key==='b'?[1]:[]}
  assert.equal(testUnit(inv,'s','p',4).id,'f')
  assert.equal(testUnit(inv,'s','p',5).id,'z')
  assert.equal(testUnit(inv,'s','r',0),undefined)
})
test('condition and charge do not follow quality',()=>{
  assert.equal(reading('wire-bundle'),'0.4 Ω')
  assert.equal(reading('plug-cord','unseated'),'OL')
  assert.equal(reading('battery-pack','broken'),'OL')
  assert.equal(reading('battery-pack','materials 1: intact, clean, charge 0'),'0.0 V')
  assert.equal(reading('battery-pack','materials 1: intact, clean, charge 1'),'6.0 V')
  assert.equal(reading('battery-pack','rough 1/45'),undefined)
})
test('stroke, grip and cable through all strokes',()=>{
  assert.deepEqual([0,.15,.3].map(travel),[0,1,0])
  for(let i=0;i<64;i++){
    const point=iron(.6*i+.5,38.4)
    assert.ok(Math.abs(point.x+.018-.012*(i%4))<1e-9&&Math.abs(point.y-.926)<1e-9)
    assert.ok(Math.abs(iron(.6*i+.35,38.4).y-1.046)<1e-9)
  }
  for(let i=0;i<=240;i++){
    const {x,y,z,tilt}=iron(i/100,2.4)
    const end=new Vector3(x,y+.217*Math.cos(tilt),z+.217*Math.sin(tilt))
    const bones=cable(end)
    let prior=new Vector3(-.31,1.073,-.081)
    for(const m of bones){
      assert.ok(prior.distanceTo(new Vector3().setFromMatrixPosition(m))<1e-8)
      prior=new Vector3(0,.025,0).applyMatrix4(m)
    }
    assert.ok(prior.distanceTo(end)<1e-7)
  }
})
test('chirp has 88 positive cycles and an enveloped release',()=>{
  const a=new Float32Array(4800)
  chirp({sampleRate:48000,createBuffer:(channels,n)=>{assert.equal(n,a.length);return {getChannelData:()=>a}},
    createBufferSource:()=>({connect(){},start(){},stop(){}})},null,0)
  assert.equal(a.filter((n,i)=>n>0&&a[i-1]<=0).length,88)
  assert.ok(Math.abs(a.at(-1))<.001)
})
test('digest and full-detail budget including every cable segment',()=>{
  const root='public/assets/things/electronics-bench/'
  const meta=JSON.parse(readFileSync(root+'manifest.json'))
  const glb=readFileSync(root+'instruments.glb')
  assert.equal(createHash('sha256').update(glb).digest('hex'),meta.sha256)
  assert.equal(meta.fittedTriangles,Object.values(meta.parts).reduce((x,y)=>x+y)+47*meta.parts.cord)
  assert.ok(meta.fittedTriangles+3044<=8000)
})
