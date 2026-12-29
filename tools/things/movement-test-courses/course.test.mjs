import test from 'node:test'
import assert from 'node:assert/strict'
import capture from '../../../src/things/capture-harness/thing.ts'
import course from '../../../src/things/movement-test-courses/thing.ts'
import {controllerTests} from '../../../src/things/player-controller/thing.ts'
import {adapter,catalog,schedule} from './cases.mjs'
import {compare,diagnose,readCourseFailure} from './compare.mjs'
import {auditPath} from './path.mjs'
import {normalized} from './evidence.mjs'

test('lighting keeps all captured state and accepts only complete legacy wall times',()=>{
  const lighting='ambient-light-and-occlusion'
  const sample=extra=>({observations:{[lighting]:{pending:false,generation:2,failure:'',...extra}}})
  const timers={started:0,cost:5,stages:{near:4,far:5}}
  assert.deepEqual(normalized(sample()),sample())
  assert.deepEqual(normalized(sample(timers)),sample())
  assert.deepEqual(normalized(sample({...timers,pending:true})),sample({pending:true}))
  for(const broken of [{started:0},{...timers,cost:null},{...timers,stages:[]},{...timers,stages:{near:NaN}}])
    assert.throws(()=>normalized(sample(broken)),/timing/)
})

test('the four versioned control streams cannot silently lose a direction or a condition',()=>{
  const [up,down,clear,rain]=catalog()
  assert.equal(up.ticks,270)
  assert.equal(up.pose[2],-down.pose[2])
  assert.deepEqual(clear.inputs,rain.inputs)
  assert.equal(clear.sky,'Clear')
  assert.equal(rain.sky,'Rain')
  assert.deepEqual(clear.inputs.slice(1,3),[[39,'clear'],[69,'down','KeyW']])
  assert.throws(()=>catalog({profile:'arts-controller-lab-v1',routes:[up,down,clear]}))
  assert.throws(()=>catalog({profile:'arts-controller-lab-v1',routes:[up,down,clear,clear]}))
})

test('fractional contact and recovery are bracketed, even on the first solve',()=>{
  const [c]=catalog(),events=[{kind:'contact',step:1,fraction:.95},
    {kind:'contact',step:5,fraction:.01},{kind:'motion',step:15,stone:4.3,speed:1}]
  assert.deepEqual(schedule(c,[{observations:{[adapter]:{events}}}]),[0,1,2,3,7,8,240,252,270])
})

function straight(ticks,distance,carry=0){
  return Array.from({length:2*ticks},(_,i)=>{
    const d=(distance+carry)/(ticks*2)
    return {step:i+1,request:[1,0],fromFeet:[d*i,0,0],feet:[d*(i+1),0,0],
      carry:[carry/(ticks*2),0,0],shape:{radius:.29},from:'walker',to:'walker'}
  })
}
test('every complete one-second window uses signed, support-relative travel',()=>{
  assert.equal(auditPath(straight(59,0)).first,null)
  assert.equal(auditPath(straight(60,.099)).first.step,120)
  assert.equal(auditPath(straight(60,.1)).first,null)
  assert.equal(auditPath(straight(60,0,1)).first.step,120)
  const motion=straight(61,0)
  motion[0].fromFeet[0]=-.2
  assert.equal(auditPath(motion).first.step,122)
  motion[70].request=[0,0]
  assert.equal(auditPath(motion).first,null)
  const reverse=straight(60,.1)
  reverse[100].feet[0]-=.001
  assert.equal(auditPath(reverse).first.step,120)
})

test('sweep rejects a crossing even when both endpoints are clear, including relative motion',()=>{
  const [s]=straight(1,4)
  const pane={id:'glass',x:1,half:.005}
  assert.equal(auditPath([s],{pane}).first.event,'through-wall')
  s.feet[0]=0
  assert.equal(auditPath([s],{pane:{...pane,dx:-2}}).first.event,'through-wall')
  s.request=[-1,0]
  assert.equal(auditPath([s],{pane:{...pane,x:.295}}).first,null)
  assert.equal(auditPath([s],{pane:{...pane,x:.2949}}).first,null)
  assert.equal(auditPath([s],{pane:{...pane,x:.29489}}).first.event,'penetration')
})

test('intervals compare signed duration as well as endpoints, peak and settled pose',()=>{
  const fixture=(start,end,peak=1.93,x=0)=>({intervals:[{name:'walk',start,end,peak}],
    events:[],levels:[],edges:[],stops:[{feet:[x,0,0],step:504,speed:0}]})
  const baseline=fixture(10,100)
  for(const sign of [-1,1]){
    assert.equal(compare(baseline,fixture(10,100+sign,1.93,.001*sign)).first,null)
    const diff=compare(baseline,fixture(10-sign,100+sign))
    assert.equal(diff.first.event,'intervals[0].duration')
    assert.equal(Math.sign(diff.first.signed),sign)
  }
  assert.equal(compare(baseline,fixture(10,100,1.932)).first.unit,'m/s')
  assert.equal(compare(baseline,fixture(10,100,1.93,-.0011)).first.unit,'m')
})

test('stuck recovery reads a copy, without editing the recorded pose',()=>{
  const [c]=catalog()
  const rows=[{tick:0,held:['KeyW'],cameras:{player:{sample:{path:'player/0.png'}},wide:{sample:{path:'wide/0.png'}}},
    observations:{[adapter]:{events:[]}}}]
  diagnose(c,rows,{step:0,event:'test'},'arts-up/record')
  const a=readCourseFailure(c.id)
  a.held.pop()
  assert.deepEqual(readCourseFailure(c.id).held,['KeyW'])
  assert.equal(readCourseFailure('unknown'),null)
})

test('cancel at rest, reject stale clock, then deliver the previous callback during retry',async t=>{
  const c=catalog()[2],controller=new AbortController(),clean=[],listeners=new Set()
  const tick0=Date.parse(c.when),keys=new Set(),origin=[-13.25,4.294641,105]
  t.mock.method(Date,'now',()=>tick0)
  const waterloo={value:{year:2026,month:6,day:16,offset:-240},set(o){Object.assign(this.value,o)}}
  const gl={drawingBufferWidth:640,drawingBufferHeight:400,isContextLost:()=>false}
  const drain=async()=>{}
  globalThis.location={hostname:'localhost',search:'?qa'}
  globalThis.window={walk:{waterloo,terrain:{pending:new Map()},things:{ready:true},
    renderer:{getContext:()=>gl}},__take:{drain}}
  const motion={
    readMotion:()=>({owner:'walker',level:0,state:'supported',feet:origin,speed:0,contacts:[]}),
    canStand:()=>({clear:true}),onMotion:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)}
  }
  const player={x:origin[0],y:origin[1],z:origin[2],heading:c.pose[2]}
  const profiles=[]
  const lab={active:true,controller:motion,legacyGaits:on=>profiles.push(on),shoes:()=>[],reset:async()=>origin,clear(){}}
  controllerTests.set(player,lab)
  const ctx={id:adapter,signal:controller.signal,onCleanup:f=>clean.push(f),get:()=>motion,
    controls:{keys,clear:()=>keys.clear(),activity:{read:()=>({body:'idle',restraint:'free'})}},
    rooms:{},physics:{bodies:{tick:0}},city:{life:{},cam:{yaw:c.pose[2],pitch:.18}},
    scene:{getObjectByName:()=>({visible:true,parent:{getObjectByName:()=>true}})},
    avatar:{body:{},group:{visible:true},model:{visible:true}},ground:{surfaces:{revision:1}},player}
  try{
    capture.setup(ctx)
    const api=window.capture,fixtures={[adapter]:c.fixtures[adapter]}
    async function start(){
      await api.prepare(fixtures,c.seed)
      await api.ready([adapter+'/site'])
      assert.equal(listeners.size,1)
    }
    course.setup(ctx)
    await start()
    const [late]=listeners
    for(let i=0;i<=60;i++){
      if(i===1)keys.add('KeyW')
      if(i===40)keys.clear()
      api.observe(i)
    }
    api.dispose()
    assert.equal(listeners.size,0)
    assert.equal(window.__take.drain,drain)
    course.setup(ctx)
    Date.now.mock.mockImplementation(()=>tick0+64*1000/60)
    await assert.rejects(api.prepare(fixtures,c.seed),/stale context/)
    Date.now.mock.mockImplementation(()=>tick0)
    await start()
    late({kind:'repair'})
    assert.deepEqual(api.observe(0).observations[adapter].events,[])
    assert.equal(keys.size,0)
    keys.add('KeyW')
    api.dispose();api.dispose()
    assert.equal(keys.size+listeners.size,0)
    assert.deepEqual(profiles,[true,false,true,false])
  }finally{
    for(const fn of clean.reverse())fn()
    controllerTests.delete(player)
    delete globalThis.window
    delete globalThis.location
  }
})

test('reviewed inventory binds controls and rejects new or worse paving failures',async()=>{
  const {reviewed}=await import('./check.mjs')
  const cases=catalog(),base=reviewed(cases)
  for(const c of cases){
    const old=base.cases[c.id],copy=structuredClone(old)
    assert.equal(compare(old,copy).first,null)
    assert.deepEqual(old.groups,[3,3,3])
    const last=copy.levels.pop()
    assert.equal(compare(old,copy).first.step,last[0])
    copy.levels.push(last)
    const prior=copy.approach.violations[0]
    if(prior){
      prior.min-=.000001
      assert.equal(compare(old,copy).first.step,prior.step)
    }
    copy.approach.violations=[{step:2,side:'L',pivot:1,min:-.01,drift:0}]
    assert.equal(compare(old,copy).first.event,'paving shoe probe')
  }
  cases[0].inputs[1][0]--
  assert.throws(()=>reviewed(cases),/incompatible reviewed baseline/)
})

test('raw host duration mismatch is retained and cannot hide a changed image or pose',async()=>{
  const {match}=await import('./evidence.mjs')
  const pass={motion:['a'],digests:['b'],m:{build:'one',assets:'x',profile:{},case:{},start:{},initial:{}}}
  const raw={kind:'same',exact:false,differentSamples:0}
  const result=match(pass,pass,pass,raw)
  assert.equal(result.ok,true)
  assert.equal(result.rawExit,2)
  assert.equal(match(pass,pass,pass,{...raw,differentSamples:1}).ok,false)
  assert.equal(match(pass,pass,{...pass,digests:['c']},raw).ok,false)
  assert.equal(match({...pass,motion:['c']},pass,pass,raw).ok,false)
})
