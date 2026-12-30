import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Group} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {CityState} from '../src/city-state.ts'
import {advance,crew} from '../src/picnic.ts'
import {picnicView} from '../src/picnic-view.ts'

function load(name){
  const b=readFileSync('public/assets/'+name+'.glb')
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
}
const {scene:student}=await load('student')
const changed='picnic-view.notice.plans-changed-check-with-jules-again'
async function dialogue(t,start=1050){
  const state=new CityState({getItem:()=>null,setItem(){}}),weather={value:{storm:false}}
  const workers=crew.map(id=>({id,appearance:{palette:0}})),notices=[]
  let minute,choices
  const city={state,workers,scene:new Group(),p:{x:1151.414,y:0,z:344.771,grounded:true},cam:{yaw:0},
    life:{visible:()=>true},crowd:{phys:{height:()=>0},encounters:{}},drive:{},satchels:{},
    clock:()=>minute,workDay:()=>1,allows:()=>true,otherDuty:()=>false,
    show(title,text,options){choices=options},close(){choices=undefined},notify:q=>notices.push(q.key)}
  function tick(m){minute=m;return advance(state,workers,1,m,weather.value.storm)}
  const s=tick(start)
  const previous=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous})
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    assert.equal(url,'/assets/picnic.glb')
    return load('picnic')
  })
  const view=await picnicView(city,[student,student],weather,{trains:[]},{},{})
  function pick(name){
    const option=choices?.find(c=>c.field.key==='picnic-view.choice.'+name)
    assert.ok(option,name)
    option[1]()
  }
  view.act()
  return {city,s,weather,tick,pick,notices,view}
}

test('Jules accepts setup across ordinary minute changes at both dialogue stages',async t=>{
  const {s,tick,pick,notices}=await dialogue(t)
  const revision=s.revision
  tick(1051)
  assert.ok(s.revision>revision)
  pick('offer-to-set-up')
  tick(1064)
  pick('confirm')
  assert.equal(s.helper,'player')
  assert.deepEqual(notices,['picnic-view.status.setup'])
})

for(const confirm of [false,true]){
  test(`setup decline remains valid after reading the ${confirm?'confirmation':'offer'}`,async t=>{
    const {s,tick,pick,notices}=await dialogue(t)
    if(confirm)pick('offer-to-set-up')
    tick(1051);pick('decline')
    assert.equal(s.helper,'Dana')
    assert.deepEqual(notices,['picnic-view.status.dana'])
  })
  test(`Dana's 17:45 takeover invalidates the ${confirm?'confirmation':'offer'} even when Talk remains`,async t=>{
    const {s,tick,pick,notices,view}=await dialogue(t,1064)
    if(confirm)pick('offer-to-set-up')
    tick(1065)
    assert.equal(view.promptText().key,'interaction.picnic.talk')
    const before=structuredClone(s)
    pick(confirm?'confirm':'offer-to-set-up')
    assert.equal(s.helper,'Dana')
    assert.deepEqual(s,before)
    assert.deepEqual(notices,[changed])
  })
}

for(const end of [1141,1145])test(`Lower volume at ${end} respects the music window`,async t=>{
  const {s,tick,pick,notices}=await dialogue(t,1140)
  s.present.push('player')
  tick(end);pick('lower-volume')
  assert.equal(s.music,end===1145?0:1)
  assert.deepEqual(notices,[end===1145?changed:'picnic-view.status.volume'])
})

test('a new work conflict at confirmation gives Dana setup instead',async t=>{
  const {city,s,tick,pick,notices}=await dialogue(t)
  pick('offer-to-set-up')
  city.state.data.employment={day:1,phase:'booked'}
  tick(1051);pick('confirm')
  assert.equal(s.helper,'Dana')
  assert.deepEqual(notices,['picnic-view.status.conflict'])
})

for(const reason of ['away','busy','replacement','storm','helper'])test(`setup confirmation refuses ${reason}`,async t=>{
  const {city,s,weather,tick,pick,notices}=await dialogue(t)
  pick('offer-to-set-up')
  if(reason==='away')city.p.x+=5
  if(reason==='busy')city.life.motion={}
  if(reason==='replacement')city.state.data.picnic=structuredClone(s)
  if(reason==='storm')weather.value.storm=true
  if(reason==='helper')s.helper='Dana'
  tick(1051)
  const before=structuredClone(city.state.data.picnic)
  pick('confirm')
  assert.deepEqual(city.state.data.picnic,before)
  assert.notEqual(s.helper,'player')
  assert.deepEqual(notices,[changed])
})
