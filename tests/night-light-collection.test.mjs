import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {Batch} from '../src/mesh.ts'
import {batchAttribute,readBatchAttribute} from '../src/mesh-attributes.ts'
import {links} from '../src/things/game-clock/live.ts'
import {anchors,animated,socketsByOwner} from '../src/things/night-light-rendering/anchors.ts'
import {collect} from '../src/things/night-light-rendering/live.ts'
import {source} from '../src/things/night-light-rendering/photometry.ts'
import {mountedSockets,signalHead,sockets} from '../src/things/night-light-rendering/surfaces.ts'
import {lens,movingSource} from '../src/things/night-light-rendering/vehicles.ts'

function setup(){
  const scene=new T.Scene(),physics={},city={motors:{beams:{mesh:new T.Mesh()}}}
  const transit={group:new T.Group(),trains:[{group:new T.Group()},{group:new T.Group()}]}
  transit.group.add(...transit.trains.map(t=>t.group))
  scene.add(transit.group)
  links.set(city,{transit})
  const air={fittings:[],twilight:{value:1},wetness:{value:0}}
  const gfx={air,time:{value:0},junctionLens:{value:new Float32Array([-1])}}
  const context={city,physics,scene,gfx,rooms:{live:new Map()},people:{selected:[]},player:{x:0,y:0,z:0}}
  const fixed=[],frames=[]
  const host={
    service:{register:()=>({replace:(_,lamps)=>fixed.push(lamps)})},
    motion:lamps=>frames.push(lamps),face:()=>{}
  }
  const view={values:{nightArea:{value:new T.Vector4()}},optics:{reset(){}},obstacles(){}}
  const live=collect(context,host,view)
  live.attach()
  return {scene,transit,physics,gfx,live,fixed,frames,road:city.motors.beams.shared,
    read(){live.refresh();return frames.at(-1)}}
}
function glass(){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0],3))
  geometry.setAttribute('color',new T.Float32BufferAttribute([1,0,0],3))
  geometry.setAttribute('surface',new T.Float32BufferAttribute([145],1))
  return geometry
}
function cycle(name){
  const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({emissive:0xff0000}))
  socketsByOwner.set(mesh,name)
  return mesh
}
const ids=rows=>rows.map(row=>row.id)

test('separate back and front passes emit exactly the same window lights as double-sided glass',()=>{
  const windows=paired=>{
    const {scene,read,fixed,live}=setup(),b=new Batch()
    b.glazing=true
    for(let x=-20;x<=20;x+=4)b.face(x,3,5,3,2,0xffffff)
    const mesh=b.mesh(new T.MeshPhongMaterial({side:T.DoubleSide,transparent:true}))
    if(paired){
      const g=mesh.geometry,front=mesh.material,back=front.clone()
      front.side=T.FrontSide;back.side=T.BackSide
      mesh.material=[back,front]
      for(let i=0;i<2;i++)g.addGroup(0,g.index.count,i)
    }
    scene.add(mesh);read()
    const lamps=fixed.at(-1)
    live.detach()
    mesh.geometry.dispose()
    for(const m of [mesh.material].flat())m.dispose()
    return lamps
  }
  const expected=windows(false)
  assert.ok(expected.length)
  assert.deepEqual(windows(true),expected)
})

test('a mounted light survey keeps packed storefronts packed across GPU upload and observes edits',()=>{
  const g=glass(),mesh=new T.Mesh(g),read=mountedSockets()
  const survey=()=>read(mesh,{building:4,level:0,room:false,glazing:false},0,0)
  anchors.set(g,[0,1])
  const colour=batchAttribute(Array(2048).fill([1,.2,.1]).flat(),3,'color')
  const normal=batchAttribute(Array(2048).fill([0,0,1]).flat(),3,'normal')
  const uv=batchAttribute(new Float32Array(2048*2),2)
  g.setAttribute('color',colour).setAttribute('normal',normal).setAttribute('uv',uv)
  const packed=[colour,normal,uv].map(a=>[a,readBatchAttribute(a)])
  const initial=survey()
  for(const [a,v] of packed){
    assert.ok(v)
    assert.equal(readBatchAttribute(a),v)
    assert.equal(a.array.length,2048*a.itemSize)
    a.onUploadCallback()
  }
  assert.equal(survey(),initial)
  for(const [a,v] of packed)assert.equal(readBatchAttribute(a),v)
  colour.setXYZ(0,.05,.05,1)
  colour.needsUpdate=true
  const edited=survey()
  assert.equal(edited.records[0].linearRGB[2],1)
  assert.notEqual(initial.records[0].linearRGB[2],1)
  assert.equal(survey(),edited)
})

test('a fixed socket reuses only the same survey, wall, transform, attributes and anchors',()=>{
  const g=glass(),mesh=new T.Mesh(g),read=mountedSockets()
  const wall={building:4,level:0,room:false,glazing:false}
  const survey=(description=wall,x=0)=>read(mesh,description,x,0)
  assert.deepEqual(survey().records,[])
  const span=[0,1]
  anchors.set(g,span)
  const a=survey(),prepared=a.records[0]
  assert.equal(a,survey())
  const direct=source('surfaces',sockets(mesh,wall,()=>true).records[0],1)
  const published=source('surfaces',prepared,1)
  assert.deepEqual(published,direct)
  assert.notEqual(published,source('surfaces',prepared,1))
  assert.ok(Object.isFrozen(published)&&Object.isFrozen(prepared)&&Object.isFrozen(prepared.position))
  assert.throws(()=>source('surfaces',{...prepared,rangeM:NaN},1))
  assert.equal(source('owner',prepared,1).owner,'owner')
  assert.notEqual(survey({...wall,glazing:true}),a)
  assert.notDeepEqual(ids(survey({...wall,building:8}).records),ids(a.records))
  mesh.position.x=5
  mesh.updateMatrixWorld()
  assert.equal(survey().records[0].position.x,5)
  g.attributes.position.setX(0,3)
  g.attributes.position.needsUpdate=true
  assert.equal(survey().records[0].position.x,8)
  const other=glass()
  mesh.geometry=other
  assert.deepEqual(survey().records,[])
  mesh.geometry=g
  g.setAttribute('surface',new T.Float32BufferAttribute([8],1))
  g.setAttribute('position',new T.Float32BufferAttribute([1,0,0,1.5,0,0],3))
  assert.equal(survey().records[0].position.x,6)
  assert.deepEqual(survey(wall,192).records,[])
  assert.equal(survey({...wall,room:true,level:2},192).records[0].level,2)
  span.length=0
  assert.deepEqual(survey({...wall,room:true,level:2},192).records,[])
})

test('attached lamps follow registration, shared geometry, hidden parents and reparenting on each refresh',()=>{
  const {scene,transit,live,fixed,gfx,read}=setup(),coach=new T.Group(),glass1=glass()
  const a=new T.Mesh(glass1),b=new T.Mesh(glass1)
  b.position.x=4
  coach.add(a,b)
  scene.add(coach)
  read()
  assert.deepEqual(fixed.at(-1),[])
  anchors.set(glass1,[0,1])
  read()
  assert.equal(fixed.at(-1).length,2)
  animated.set(coach,'coach')
  assert.deepEqual(ids(read()),['coach/0/0','coach/1/0'])
  assert.deepEqual(fixed.at(-1),[])
  coach.visible=false
  assert.deepEqual(read(),[])
  coach.visible=true
  coach.children.reverse()
  assert.deepEqual(read().map(s=>s.position.x),[4,0])
  a.geometry=glass()
  assert.deepEqual(ids(read()),['coach/0/0'])
  anchors.set(a.geometry,[0,1])
  transit.trains[1].group.add(b)
  assert.deepEqual(ids(read()),['train/1/0/0','coach/0/0'])
  gfx.air.twilight.value=0
  assert.deepEqual(read().map(s=>s.effectiveCandela),[0,0])
  anchors.delete(glass1)
  assert.deepEqual(ids(read()),['coach/0/0'])
  animated.delete(coach)
  assert.deepEqual(read(),[])
  assert.equal(fixed.at(-1).length,1)
  live.detach()
})

test('changing a lamp on an existing leaf and removing a whole branch take effect immediately',()=>{
  const {scene,live,read,frames}=setup(),group=new T.Group(),a=cycle('a'),b=cycle('b')
  scene.add(group)
  group.add(a)
  assert.deepEqual(read(),[])
  animated.set(a,'cycle')
  const old=read()
  assert.deepEqual(ids(old),['cycle/a'])
  a.material.emissive.setRGB(.25,1,.5)
  a.position.x=-7
  const fresh=read()
  assert.notEqual(old[0],fresh[0])
  assert.deepEqual(old[0].tint,[1,0,0])
  assert.equal(old[0].position.x,0)
  assert.deepEqual(fresh[0].tint,[.25,1,.5])
  assert.equal(fresh[0].position.x,-7)
  animated.set(b,'cycle')
  group.remove(a).add(b)
  assert.deepEqual(ids(read()),['cycle/b'])
  animated.set(a,'spill')
  b.add(a)
  const retained=read()
  assert.equal(a.visible,false)
  live.isolate(true)
  scene.remove(group)
  assert.deepEqual(read(),[])
  live.isolate(false)
  assert.equal(frames.at(-1),retained)
  assert.deepEqual(read(),[])
  assert.equal(a.visible,true)
  scene.add(group)
  read()
  assert.equal(a.visible,false)
  live.detach()
  assert.equal(a.visible,true)
  animated.delete(b)
  live.attach()
  assert.deepEqual(read(),[])
  live.detach()
})

test('signal phases share their immutable pair, while moving keys publish fresh records and keep last-writer order',()=>{
  const {physics,live,road,gfx,read}=setup()
  signalHead(physics,2,1,3,0,0)
  const row=(id,x)=>lens(id,{x,y:0,z:0},'tail',[1,.5,.25],1)
  road.rows.push(row('a',1),row('b',2),row('c',3))
  const first=read(),again=read()
  assert.deepEqual(first.slice(0,3).map(s=>s.enabled),[true,false,false])
  for(let i=0;i<3;i++)assert.equal(first[i],again[i])
  for(let i=3;i<6;i++)assert.notEqual(first[i],again[i])
  gfx.time.value=28
  road.rows[2]=row('a',4)
  let rows=read()
  assert.deepEqual(rows.slice(0,3).map(s=>s.enabled),[false,true,false])
  assert.deepEqual(ids(rows.slice(3)),['a','b'])
  assert.deepEqual(rows.slice(3).map(s=>s.position.x),[4,2])
  gfx.junctionLens.value[0]=2
  road.rows.reverse()
  rows=read()
  assert.deepEqual(rows.slice(0,3).map(s=>s.enabled),[false,false,true])
  assert.deepEqual(rows.slice(3).map(s=>s.position.x),[1,2])
  gfx.junctionLens.value[0]=0
  road.rows[2]=row('c',5)
  const restored=read()
  for(let i=0;i<3;i++)assert.equal(first[i],restored[i])
  assert.deepEqual(restored.slice(3).map(s=>s.position.x),[4,2,5])
  assert.deepEqual(first.slice(3).map(s=>s.position.x),[1,2,3])
  live.detach()
})

test('spray nozzles and crossing lamps track geometry edits, controls and visibility without a version bump',()=>{
  const {scene,read,live}=setup(),g=new T.BufferGeometry(),tower=new T.Group()
  const uniforms={clock:{value:.5},burst:{value:0},enabled:{value:.5}}
  g.setAttribute('nozzle',new T.Float32BufferAttribute([0,0,1],1))
  g.setAttribute('effect',new T.Float32BufferAttribute([0,1,0,0,0,3],2))
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,2,3,-4,5,6],3))
  const spray=new T.Points(g,new T.ShaderMaterial({uniforms}))
  const crossing=new T.Mesh(g,new T.MeshBasicMaterial())
  anchors.set(g,[0,3])
  socketsByOwner.set(tower,'west')
  animated.set(crossing,'crossing')
  animated.set(spray,'spray')
  tower.add(crossing)
  scene.add(spray,tower)
  const prior=read()
  assert.deepEqual(ids(prior),['spray/0','spray/1','crossing/west/0/0'])
  assert.equal(prior[0].dimmer,.5*.53)
  assert.equal(prior[2].position.x,-1)
  assert.equal(prior[2].effectiveCandela,12)
  g.attributes.nozzle.setX(1,2)
  g.attributes.position.setX(0,3)
  uniforms.clock.value=7
  uniforms.burst.value=1
  crossing.visible=false
  const next=read()
  assert.deepEqual(ids(next),['spray/0','spray/2','spray/1','crossing/west/0/0'])
  assert.notDeepEqual(prior[0].tint,next[0].tint)
  assert.equal(next[0].dimmer,.5*(.53+.418))
  assert.equal(prior[0].position.x,0)
  assert.equal(next[0].position.x,3)
  assert.equal(next[3].position.x,0)
  assert.equal(next[3].effectiveCandela,0)
  for(const s of next){
    assert.ok(Object.isFrozen(s)&&Object.isFrozen(s.samples)&&Object.isFrozen(s.tint)&&Object.isFrozen(s.evidence))
    assert.equal(s.position,s.samples[0])
    assert.equal(s.tint,s.linearRGB)
  }
  live.detach()
})

test('mobile colour changes and invalid records follow the full photometry checks',()=>{
  const rgb=[1,.25,.5],row=lens('socket',{x:-3,y:0,z:1},'signal',rgb,.8)
  row.id=row.key='train/3/1'
  const initial=movingSource(row)
  for(const patch of [{},{face:'cycle'},{extra:'annotation'},{socket:undefined},{halo:false},
    {dimmer:0},{gate:'automatic'},{linearRGB:[.5,.5,1]}]){
    const input={...row,...patch},expected=source('motion',input,1),actual=movingSource(input)
    assert.deepEqual(actual,expected)
    assert.deepEqual(Object.keys(actual),Object.keys(expected))
  }
  rgb[1]=.75
  assert.deepEqual(initial.tint,[1,.25,.5])
  for(const patch of [{face:''},{socket:' '},{linearRGB:[1,2,0]},{linearRGB:[1,-.1,0]},
    {linearRGB:[.8,.5,.7]},{linearRGB:[1,0]},{linearRGB:[1,NaN,.5]},{linearRGB:null},
    {linearRGB:undefined},{linearRGB:[1,.25,.0078125],dimmer:2**-149}]){
    const input={...row,...patch}
    assert.throws(()=>source('motion',input,1),RangeError)
    assert.throws(()=>movingSource(input),RangeError)
  }
})

test('an invalid lamp never replaces the last full frame and a repaired key resumes publication',t=>{
  const {road,read,live,frames}=setup()
  const warn=t.mock.method(console,'warn',()=>{})
  const a=lens('a',{x:0,y:0,z:0},'signal',[1,0,0],1)
  const b=lens('b',{x:1,y:0,z:0},'tail',[1,.25,0],1)
  road.rows.push(a,b)
  const initial=read()
  a.position.x=8
  b.linearRGB[0]=2
  assert.equal(read(),initial)
  assert.equal(read(),initial)
  assert.equal(frames.length,1)
  assert.equal(warn.mock.callCount(),1)
  b.linearRGB[0]=1
  const repaired=read()
  assert.equal(initial[0].position.x,0)
  assert.equal(repaired[0].position.x,8)
  assert.deepEqual(ids(repaired),['a','b'])
  b.dimmer=NaN
  assert.equal(read(),repaired)
  assert.equal(warn.mock.callCount(),2)
  live.detach()
})

test('surveying boxes, paired lenses and panes keeps distinct transformed centres and directions',()=>{
  const b=new Batch()
  b.box(0,1,2,.7,.4,.3,0xfff6cf,8)
  b.tube([2,1,5],[2,1,6],.1,.1,new T.Color(2,2,2),8,145)
  b.face(-4,2,5,3,2,0xffffff,169)
  b.post(3,2,1,.21,.12,0xffedbf,7,.12,8)
  const mesh=b.mesh(new T.MeshBasicMaterial())
  mesh.position.set(31,5,-12)
  mesh.rotation.y=.74
  mesh.updateMatrixWorld()
  const points=[],wall={building:7,level:2,room:true,glazing:false}
  const {records}=sockets(mesh,wall,p=>{points.push(p);return true})
  const ids=anchors.get(mesh.geometry),pos=mesh.geometry.getAttribute('position')
  const vertex=i=>new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld)
  const centres=[]
  for(let n=0;n<ids.length;n+=2){
    const [i,count]=ids.slice(n,n+2),centre=vertex(i)
    for(let j=1;j<count;j++)centre.add(vertex(i+j))
    centres.push(centre.multiplyScalar(1/count))
  }
  assert.deepEqual(records.map(r=>r.face),['bulb','head','sign','bulb'])
  assert.deepEqual(points,centres)
  assert.deepEqual(records.map(r=>r.position),centres)
  const axis=new T.Vector3()
  for(let j=ids[2];j<ids[2]+ids[3];j+=2)axis.add(vertex(j+1).sub(vertex(j)))
  assert.deepEqual(records[1].axis,axis.setY(0).normalize().setY(-Math.tan(5*Math.PI/180)).normalize())
  assert.equal(records[3].candela,10)
})
