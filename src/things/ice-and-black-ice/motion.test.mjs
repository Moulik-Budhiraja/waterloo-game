import test from 'node:test'
import assert from 'node:assert/strict'
import {Balance,slide,weight,lift} from './catch.ts'
import {tick} from './snap.ts'
import {segment} from '../player-controller/drive.ts'
import {empty,cell,valid,integrate,hour} from './water.ts'
import {apply} from './sources.ts'
const near=(v,t)=>assert.ok(Math.abs(v-t)<1e-8,v+' vs '+t)

test('matched outgoing velocity uses the production drive segment',()=>{
  for(const response of [1,.2,.15]){
    const r=segment({x:2,z:0},{x:0,z:0},2,2,2,response)
    near(r.duration,.2/response)
    near(r.move.x,.2/response)
    assert.equal(r.end.x,0)
  }
})
test('a loaded entry slides to peak, resumes low steps and recovers once',()=>{
  for(const speed of [1.499,1.5,2]){
    const events=[],b=new Balance(type=>events.push(type))
    b.enter(true,speed)
    assert.equal(b.distance(.1,speed),.1*speed)
    b.plant('left',speed,Math.PI/2,true)
    if(speed<1.5){assert.deepEqual(events,['shuffleStart']);continue}
    let d=0
    for(let i=0;i<72;i++){
      d+=b.distance(1/60,speed)
      b.advance(1/60,true)
      if(i===35)near(d,slide(speed,.6))
      if(i===59)near(d,.3*speed+.32)
    }
    assert.deepEqual(events,['slipStart','catchPeak','shuffleStart','recovered'])
    assert.equal(b.next,'right')
    b.enter(false,speed)
    assert.equal(events.at(-1),'shuffleEnd')
    b.advance(.4)
    near(b.blend,0)
  }
  for(const t of [0,.3,.6,.9,1.2])near(weight(t),1-Math.abs(t-.6)/.6)
  near(lift(.2),.025)
})
test('perpendicular request, reversal, repeated stop and loss of support',()=>{
  const events=[],b=new Balance(type=>events.push(type))
  b.enter(true,0)
  b.request(2,0,1,0);b.request(2,0,0,1)
  assert.deepEqual(events,[])
  b.request(2,0,1,0);b.request(2,0,-1,0)
  b.advance(.3);b.request(2,0,1,0);b.request(2,0,0,0)
  b.cancel('jump');b.advance(2)
  assert.deepEqual(events,['slipStart','cancelled'])
})
test('fracture follows the pool through partial thaw and vanishes on clearing or complete melt',()=>{
  const site={x:-.1,y:0,z:0,part:'walk',level:'ground',A:1,area:.0625,capacity:2}
  const s=empty(0),c=cell(s,site)
  c.I=1;c.crack={x:-.13,z:.1,yaw:0}
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
  const air={celsius:4,humidityPct:100,wind:[0,0],precipitation:'none',origins:{}}
  integrate(s,hour/2,air,{path:[]})
  assert.ok(c.crack)
  const copy=structuredClone(s)
  apply(copy,{...site,clear:.5},()=>site)
  assert.equal(Object.values(copy.cells)[0].crack,undefined)
  integrate(s,hour,air,{path:[]})
  assert.equal(c.crack,undefined)
})
test('source envelope is bounded and contains the specified partials',()=>{
  for(const t of [-1,0,.12,1])near(tick(t),0)
  for(let i=0;i<5760;i++){
    const t=i/48000
    assert.ok(Math.abs(tick(t))<=.25)
    near(tick(t),Math.min(t/.002,(.12-t)/.118)*(Math.sin(4400*Math.PI*t)/6+Math.sin(7400*Math.PI*t)/12))
  }
})

test('a refused voice is retired, two overlapping cracks have independent spatial sources',async()=>{
  const {snaps}=await import('./snap.ts')
  const calls=[],released=[]
  const audio=snaps({register(owner,id,source){
    calls.push({owner,id,source})
    return {requested:true,start:()=>id!=='refused',dispose:()=>released.push(id)}
  }})
  const a={x:0,y:0,z:0},b={...a,x:.25}
  assert.equal(audio.play('refused',a),false)
  assert.equal(audio.play('left',a),true)
  assert.equal(audio.play('right',b),true)
  audio.sweep()
  assert.deepEqual(released,['refused'])
  assert.deepEqual(calls.map(c=>c.source.point),[a,a,b])
  assert.ok(calls.every(c=>c.source.bus==='effects'))
  audio.sweep(true);audio.sweep(true)
  assert.deepEqual(released,['refused','left','right'])
})
