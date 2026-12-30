import test from 'node:test'
import assert from 'node:assert/strict'
import {Framing,Recovery} from './framing.ts'
const near=(x,y)=>assert(Math.abs(x-y)<.0001,x+' vs '+y)
test('wheel credit expires, reverses, caps and steps from numeric distances',()=>{
  const f=new Framing()
  assert(!f.wheel(79,0))
  assert(!f.wheel(1,.15))
  assert(f.wheel(-80,.16))
  assert(!f.wheel(-79,.17))
  assert.equal(f.credit,0)
  assert(f.wheel(360,.2))
  assert.equal(f.zoom.target,7.2)
  assert(f.wheel(-90,.21))
  assert.equal(f.credit,-10)
  f.zoom.select(4.9)
  f.step(-1)
  near(f.zoom.target,4.85)
  f.zoom.select(4.8)
  f.step(1)
  near(f.zoom.target,4.85)
})
test('simultaneous reversals rebase at the presented value',()=>{
  for(const hz of [30,60,120]){
    const f=new Framing()
    for(const [sign,z,x] of [[-1,3.775,0],[1,4.3125,.21]]){
      f.step(sign);f.step(0)
      for(let i=0;i<hz/10;i++)f.advance(1/hz,false)
      near(f.zoom.value,z);near(f.side.value,x)
    }
    f.advance(0,true);near(f.zoom.value,4.85);near(f.side.value,.42)
  }
})
test('hold and restore through a second obstruction',()=>{
  for(const repeat of [false,true]){
    const r=new Recovery()
    for(let t=1;t<=120;t++){
      const hit=t<=12||repeat&&t>36&&t<=42
      const d=r.update(1/60,4.85,hit?.88:4.85,false)
      if(t<=18||hit)near(d,.88)
      if(t===36)near(d,1.50877)
      if(t>=(repeat?120:90))near(d,4.85)
    }
  }
})

import {Views} from './views.ts'
test('exclusive ownership resists stale release, blends back and clears on reset',()=>{
  const v=new Views(),base={distance:2.7,side:-.42,yaw:.46,pitch:.14,field:55}
  const first=v.request('reader','close',{...base,distance:1},1)
  assert(first)
  assert.equal(v.request('other','close',base,2),undefined)
  assert.equal(v.request('reader','close',base,1),undefined)
  const second=v.request('reader','close',{...base,distance:2},2)
  first.release();first.release()
  near(v.compose({...base},0,false).distance,2)
  second.release()
  near(v.compose({...base},.1,false).distance,2.35)
  near(v.compose({...base},.1,false).distance,2.7)
  const travel=v.request('flight','travel',base,3)
  v.reset()
  const next=v.request('chair','table',base,4)
  travel.release()
  assert.equal(v.active.owner,'chair')
  next.release()
  assert(!v.request('chair','table',{...base,yaw:NaN},5))
})
test('frame contributions are ordered and last for one presentation',()=>{
  const v=new Views(),base={distance:2.7,side:-.42,yaw:.46,pitch:.14,field:55}
  v.submit('camera-feel-effects',{field:2})
  v.submit('aim-mode',{field:47})
  v.submit('spectating',{pitch:1})
  v.cancelPassive()
  const pose=v.compose({...base},0,false)
  near(pose.pitch,.14);near(pose.field,49)
  near(v.compose({...base},0,false).field,55)
})

import {Vector3} from 'three'
import {Safety} from './safety.ts'
test('diagonal pane restricts the eye without changing the requested pose',()=>{
  const safety=new Safety()
  const anchor=new Vector3(0,1.6,0),pivot=new Vector3(0,2.05,0)
  const q={anchor,pivot,head:anchor.clone(),eye:new Vector3(.42,2.05,4.85),
    distance:4.85,side:.42,direction:new Vector3(0,0,-1),near:.052,aspect:16/9,field:55,dt:1/60,snap:true}
  const world={cameraLimit:(...args)=>args[6],viewCast:(x,y,z,a,b,c)=>c>2&&z<=2?(2-z)/(c-z):1}
  const before=JSON.stringify(q)
  const result=safety.resolve(q,world,4.85)
  assert(result.visible&&result.eye.z<2&&result.eye.z>1.5)
  assert.equal(JSON.stringify(q),before)
  q.snap=false
  world.viewCast=()=>1
  for(let i=0;i<6;i++)near(safety.resolve(q,world,4.85).distance,result.distance)
  for(let i=0;i<60;i++)safety.resolve(q,world,4.85)
  near(safety.previous.z,4.85)
})

test('tight head-relative framing keeps three silhouette probes and aim clear',()=>{
  const safety=new Safety(),anchor=new Vector3(0,1.6,0)
  const q={anchor,head:anchor.clone(),pivot:new Vector3(0,2.05,0),eye:new Vector3(.42,2.05,4.85),
    distance:4.85,side:.42,direction:new Vector3(0,0,-1),near:.052,aspect:16/9,field:55,dt:1/60,snap:true}
  const world={cameraLimit:(...args)=>args[6]}
  for(const reach of [.23447,.178]){
    const result=safety.resolve(q,world,reach)
    assert(result.visible)
    near(result.distance,reach)
    assert(Math.abs(result.side)>.14)
    assert(Math.abs(result.side)<.9*reach*Math.tan(55*Math.PI/360)*q.aspect)
  }
})
