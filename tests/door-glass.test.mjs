import test from 'node:test'
import assert from 'node:assert/strict'
import {Air} from '../src/horizon.ts'
import {WorldFinishes} from '../src/things/material-library/world.ts'
import {DoubleSide,MeshLambertMaterial,ShaderLib} from 'three'
import {aperture} from '../src/aperture.ts'
import {Architecture} from '../src/buildings.ts'
import {Envelope,exterior,windows} from '../src/things/audio-system/panes.ts'
import {plan,venues,where} from './world.mjs'

const architecture=()=>new Architecture(plan,{walls:new MeshLambertMaterial({side:DoubleSide}),poster:{sign(){}}})
const area=p=>Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1])*(p.top-p.base)
// Does a pane cross the strip a 0.31 m body walks through an opening?
function crosses(p,d){
  if(p.top<d.y+.25||p.base>d.y+1.7)return false
  const s=Math.sin(d.yaw),c=Math.cos(d.yaw)
  const [a,b]=[p.a,p.b].map(([x,z])=>[(x-d.center[0])*c-(z-d.center[1])*s,(x-d.center[0])*s+(z-d.center[1])*c])
  let lo=0,hi=1
  for(const [k,half] of [[0,d.width/2-.31],[1,1.2]]){
    const run=b[k]-a[k]
    if(Math.abs(run)<1e-9){if(Math.abs(a[k])>half)return false;continue}
    const t=[-half,half].map(e=>(e-a[k])/run)
    lo=Math.max(lo,Math.min(...t));hi=Math.min(hi,Math.max(...t))
  }
  return lo<=hi
}

test('no window glass stands in any entrance, near or far',()=>{
  const arch=architecture()
  let doors=0,panes=0
  for(const l of venues)for(const near of [true,false]){
    const {group,panels}=arch.make(l,near),list=exterior.get(group)??[]
    panes+=list.length
    for(const [i,d] of panels.entries()){
      doors++
      assert.ok(!list.some(p=>crosses(p,d)),(l.b.ref||l.b.shop||l.b.id)+' door '+(i+1)+(near?'':' far'))
    }
  }
  assert.ok(doors>400&&panes>30000,doors+' doors, '+panes+' panes')
})

test('exterior walls release their columns after clipping, raw roof edits and shopfront assembly',t=>{
  const resize=ArrayBuffer.prototype.resize
  if(!resize)return t.skip('Resizable buffers unavailable')
  const arch=architecture(),columns=new Set()
  t.mock.method(ArrayBuffer.prototype,'resize',function(size){
    columns.add(this)
    return resize.call(this,size)
  })
  for(const name of ['E2','PAC','Lazeez Shawarma'])for(const near of [true,false]){
    columns.clear()
    const {group}=arch.make(where(name),near)
    assert.equal(columns.size,4)
    for(const column of columns)assert.equal(column.byteLength,0)
    const wall=group.children[0].geometry
    assert.ok(wall.index.count&&wall.attributes.position.count)
    assert.ok(wall.attributes.position.array.every(Number.isFinite))
    for(const mesh of group.children)mesh.geometry.dispose()
  }
})

test('a doorway split across a buffer boundary retains the original frame, bevels and pane ownership',t=>{
  const resize=ArrayBuffer.prototype.resize
  if(!resize)return t.skip('Resizable buffers unavailable')
  function wall(buffered,onCut){
    const m=new Envelope([],true,buffered)
    for(let i=0;i<511;i++)m.quad([0,0,i],[1,0,i],[1,1,i],[0,1,i],0x36485c)
    const start=m.indices.length
    m.frame(21.381,4.245,-39.106,.41,()=>{
      m.face(0,1.5,0,5.8,3,0xaaccfe,3,0,[-.03,.19,1.5,1.19],.67,1.04)
      onCut?.()
      aperture(m,start,{x:21.381,y:4.245,z:-39.106,w:1.43,yaw:.41},.12,2.405)
    })
    assert.ok(m.kinds.length>2048)
    return m
  }
  const original=wall(false),buffered=wall(true)
  assert.ok(ArrayBuffer.isView(buffered.coordinates('scan').positions))
  let cutting=false,growth=0
  t.mock.method(ArrayBuffer.prototype,'resize',function(size){
    if(cutting&&size&&++growth===3)throw new RangeError('Third column refused growth')
    return resize.call(this,size)
  })
  const fallback=wall(true,()=>{cutting=true})
  assert.equal(growth,3)
  for(const result of [buffered,fallback])for(const key of ['positions','normals','colors','uvs','indices','kinds','panes']){
    assert.deepEqual(result[key],original[key])
  }
})

test('a door cut keeps the triangle order of walls beyond its jamb, head and depth',()=>{
  const glass=new Envelope([],true,true)
  glass.face(-4,1.5,0,3,3,0)
  glass.face(0,4,0,3,1,0)
  glass.face(0,1.5,-.401,3,3,0)
  const fixed=glass.indices.slice()
  // Exactly on the depth boundary, the pane still intersects the opening.
  glass.face(0,1.5,-.4,3,3,0)
  aperture(glass,0,{x:0,z:0,y:0,yaw:0,w:2},.4,2.1)
  assert.deepEqual(glass.indices.slice(0,fixed.length),fixed)
  assert.ok(glass.indices.length>fixed.length+6)
  assert.deepEqual([...windows(glass.panes)].map(([of,parts])=>[of,parts.length]),[[0,1],[1,1],[2,1],[3,3]])
})
test('a doorway leaves the rest of its window, in pieces that keep the number it was drawn with',()=>{
  const panes=[],m=new Envelope(panes),glass=new Envelope(panes,true)
  // Three windows 3 m wide and one 5 m behind them. The door spans the first joint.
  const start=glass.indices.length
  for(const x of [-3,0,3])glass.face(x,1.5,0,3,3,0)
  glass.face(-1.5,1.5,-5,3,3,0)
  aperture(glass,start,{x:-1.5,z:0,y:0,yaw:0,w:2},.4,2.1)
  assert.deepEqual([...windows(panes)].map(([of,parts])=>[of,parts.length]),[[0,2],[1,2],[2,1],[3,1]])
  const whole=[...windows(panes).values()].map(parts=>parts.reduce((n,p)=>n+area(p),0))
  for(const [i,left] of [9-2.1,9-2.1,9,9].entries())assert.ok(Math.abs(whole[i]-left)<1e-9,'Window '+i+' keeps '+whole[i])
  // A window cut away entirely gives its number to nobody.
  const next=glass.indices.length
  glass.face(20,1,0,1,1,0)
  aperture(glass,next,{x:20,z:0,y:0,yaw:0,w:2},.4,2.1)
  m.face(30,1,0,1,1,0,2);glass.face(40,1,0,1,1,0)
  assert.deepEqual([...windows(panes).keys()],[0,1,2,3,5])
  // A later cut leaves the faces drawn before its own start alone.
  const count=panes.length,last=glass.indices.length
  aperture(glass,last,{x:3,z:0,y:0,yaw:0,w:1})
  assert.equal(panes.length,count)
})

test('shop and display glass share the pane program and keep separate weather and lettering',()=>{
  const finishes=new WorldFinishes(),air=new Air()
  const arch=new Architecture(plan,{finishes,air,walls:new MeshLambertMaterial(),poster:{sign(){}}})
  const display=arch.displayGlass,shop=arch.shopGlass.material
  const compile=m=>{
    const s={...ShaderLib.phong,uniforms:{}}
    m.onBeforeCompile(s,{})
    return s
  }
  for(const active of [true,false,true]){
    finishes.update(active?{pack:{arrays:[null,null]}}:undefined)
    const a=compile(display),b=compile(shop)
    assert.equal(display.customProgramCacheKey(),shop.customProgramCacheKey())
    for(const side of arch.glazing)assert.notEqual(display.customProgramCacheKey(),side.customProgramCacheKey())
    assert.equal(a.vertexShader,b.vertexShader)
    assert.equal(a.fragmentShader,b.fragmentShader)
    assert.notEqual(a.uniforms.inkMask,b.uniforms.inkMask)
    assert.equal(!!a.uniforms.storefrontFilm,active)
    if(!active)continue
    const dry=a.uniforms.storefrontFilm,live=b.uniforms.storefrontFilm
    air.wetness.value=.65
    arch.coatShopGlass('dry',1)
    display.onBeforeRender();shop.onBeforeRender()
    assert.deepEqual(live.value.toArray(),[1,.65,0,0])
    assert.deepEqual(dry.value.toArray(),[1,0,0,0])
    arch.coatShopGlass('frost',.3)
    display.onBeforeRender();shop.onBeforeRender()
    assert.deepEqual(live.value.toArray(),[.3,0,0,1])
    assert.deepEqual(dry.value.toArray(),[1,0,0,0])
  }
})
