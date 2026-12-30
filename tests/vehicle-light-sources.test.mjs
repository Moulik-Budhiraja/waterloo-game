import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Vector3} from 'three'
import {registry} from '../src/things/night-light-rendering/index.ts'
import {source} from '../src/things/night-light-rendering/photometry.ts'
import {Sockets,movingSource} from '../src/things/night-light-rendering/vehicles.ts'
import {filterLights,project} from '../src/things/vehicle-framework/projection.ts'

const car=()=>({matrix:new Matrix4(),id:17,body:0,x:0,y:0,z:0,rx:0,rz:-1,half:2.2,brake:0})
const reference=row=>source('motion',row,1)
function check(row){
  const actual=movingSource(row),expected=reference(row)
  assert.deepEqual(actual,expected)
  assert.deepEqual(Object.keys(actual),Object.keys(expected))
  for(const value of [actual,actual.position,actual.samples,actual.tint,actual.evidence,actual.axis])
    if(value)assert.ok(Object.isFrozen(value))
  assert.equal(actual.samples[0],actual.position)
  if(actual.linearRGB)assert.equal(actual.linearRGB,actual.tint)
  return actual
}
test('vehicle lights keep socket order, power and poses across weather, turns and grades',()=>{
  const sockets=new Sockets(),d=car()
  for(const [i,y] of [.73,.88,.76,.71].entries())for(const signal of [-1,0,1]){
    sockets.rows.length=0
    d.body=i;d.brake=i/3
    d.matrix.makeRotationY(i*1.2)
    sockets.road(d,signal,i/3,1-i/3)
    sockets.train(5,9,.8,-.6,3.633,12,(i-2)*.1,4,i/3,1-i/3)
    const rows=sockets.rows.map(check)
    assert.deepEqual(rows.map(s=>s.id),[...[-1,1].flatMap(k=>{
      const id='road/17/'+k
      return [id+'/head',id+'/tail',...(signal===k?[id+'/blink/0',id+'/blink/1']:[])]
    }),'rail/4/-1','rail/4/1'])
    assert.equal(rows[0].position.y,y)
    assert.equal(rows[0].rangeM,21)
    assert.equal(rows.at(-1).rangeM,26)
    assert.deepEqual(rows[1].tint,[1,.02,.005])
    if(signal)assert.deepEqual(rows.find(r=>r.face==='indicator').tint,[1,.243,.0053])
  }
  for(const id of [8,undefined,19]){
    sockets.rows.length=0
    d.id=id
    sockets.road(d,0,0,0)
    assert.equal(check(sockets.rows[0]).id,'road/'+(id??'player')+'/-1/head')
  }
})
test('damage edits precede conversion and changes still publish independent frozen records',()=>{
  const d=car(),sockets=new Sockets(),host=registry(),events=[]
  host.service.subscribe('observer',e=>events.push(e))
  sockets.road(d,1,0,0)
  project(d.matrix,{read:()=>({lamps:[false,true],free:[]}),
    part:key=>({cp:key!=='lamp-low-left',blocking:true})},d.half)
  filterLights(sockets,0,d.matrix)
  const [head]=sockets.rows.filter(r=>r.face==='head')
  assert.equal(head.id,'road/17/1/head')
  assert.equal(head.dimmer,1)
  assert.equal(sockets.rows.length,5)
  const first=sockets.rows.map(check)
  host.motion(first)
  host.motion(sockets.rows.map(check))
  assert.deepEqual(events[1].changed,events[0].added)
  const snapshot=host.service.current()
  const before=first.map(s=>structuredClone(s))
  head.position.x+=4;head.axis.set(-0,1,2);head.dimmer=.3
  host.motion(sockets.rows.map(check))
  assert.deepEqual(first,before)
  const prior=snapshot.sources.find(s=>s.id===head.id)
  assert.equal(prior.effectiveCandela,800)
  assert.equal(host.face(head.id).effectiveCandela,240)
  head.axis.x=0
  assert.ok(Object.is(check(head).axis.x,0))
  host.stop()
})
test('remote vehicles keep terrain fallback and custom sockets use their own photometry',()=>{
  const d=car()
  d.x=23;d.y=10
  for(const [ground,y] of [[{surfaces:{height:()=>8}},8],[{at:()=>4},4],
    ...['height','cover'].map(type=>[{at(){throw Error('Missing '+type+' query 23')}},10])]){
    const sockets=new Sockets(ground)
    sockets.road(d,0,.3,.4)
    assert.equal(check(sockets.rows[0]).position.y,y+.73)
  }
  assert.throws(()=>new Sockets({at(){throw Error('Terrain error')}}).road(d,0,0,0),/Terrain error/)
  const sockets=new Sockets()
  sockets.road(d,0,0,0,[{id:'manual',position:new Vector3(),axis:new Vector3(1,0,0),
    enabled:false,candela:60,rangeM:9,inner:4,outer:8}])
  assert.equal(check(sockets.rows[0]).effectiveCandela,0)
  assert.equal(sockets.rows[0].inferred,false)
})
test('modified sockets preserve extra fields and reject invalid poses and powers',()=>{
  const sockets=new Sockets()
  sockets.road(car(),1,.3,0)
  const [head,tail]=sockets.rows
  for(const row of [head,tail])check(Object.create(row))
  for(const patch of [{dimmer:undefined},{enabled:false},{gate:'automatic',halo:false},
    {rangeM:18,kelvin:2800},{visibility:'cabin',circuit:'door'},{projection:()=>.3},
    {evidence:{pose:'measured'}},{extra:'owner annotation'}])check({...head,...patch})
  check({...tail,linearRGB:[1,0,.3]})
  const tiny=2**-149
  for(const invalid of [null,{},Object.assign(()=>{},head),
    ...[{id:' ',key:' ',socket:' '},{dimmer:1.01},{dimmer:NaN},{dimmer:Number.MIN_VALUE},
      {axis:undefined},{axis:null},{axis:{x:0,y:0,z:0}},{axis:{x:tiny,y:4,z:0}},
      {position:null},{position:{x:1e50,y:1,z:1}},{position:{x:1,y:-Infinity,z:1}},
      {position:{x:0,y:0,z:Number.MIN_VALUE}},{inner:19},{kelvin:NaN},{rangeM:0},
      {projection:true},{up:{x:0,y:0,z:1}},{evidence:{}},{candela:-1}
    ].map(patch=>({...head,...patch})),
    {...tail,dimmer:tiny},{...tail,linearRGB:[.8,.5,.7]},{...tail,outer:20}]){
    assert.throws(()=>reference(invalid),RangeError)
    assert.throws(()=>movingSource(invalid),RangeError)
  }
})
