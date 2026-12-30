import test from 'node:test'
import assert from 'node:assert/strict'
import {turn} from './turn.ts'
import {machine} from './printer.ts'
import {inspection} from './preview.ts'
import {motion,setMotion} from '../../motion.ts'

test('each new workbench model starts with the player’s motion setting',()=>{
  const previous=motion(),preview=inspection(undefined,en=>en,()=>{},()=>{})
  try{
    setMotion('on')
    preview.show('wooden-spoon')
    assert.equal(preview.qa.seekPreview().playing,false)
    setMotion('off')
    preview.show('cable-clip')
    assert.equal(preview.qa.seekPreview().playing,true)
  }finally{preview.reset();setMotion(previous)}
})

test('enabling reduced motion holds the displayed angle and still permits explicit play',()=>{
  const pose=turn(false)
  pose.command(1);pose.advance(.3)
  assert.equal(pose.motion(true),true)
  pose.advance(.3);assert.equal(pose.angle(),45)
  assert.equal(pose.playing(),false)
  pose.command(1);assert.equal(pose.angle(),135)
  pose.command(0);assert.equal(pose.motion(true),false)
  pose.advance(2.4);assert.equal(pose.angle(),225)
  pose.command(0);pose.motion(false);pose.advance(1)
  assert.equal(pose.angle(),225)
})

test('Preview clock wraps, reverses immediately, pauses mid step and resumes from the displayed yaw',()=>{
  const pose=turn(false)
  for(const [dt,angle] of [[0,0],[2.4,90],[2.4,180],[4.8,0],[2.4,90]]){
    pose.advance(dt);assert.equal(pose.angle(),angle)
  }
  pose.command(-1);pose.advance(.3);assert.equal(pose.angle(),45)
  pose.command(1);pose.advance(.6);assert.equal(pose.angle(),135)
  pose.advance(9);assert.equal(pose.angle(),135)
  pose.command(-1);pose.advance(.3);pose.command(0);pose.advance(.6)
  assert.equal(pose.angle(),90)
  pose.command(0);pose.advance(2.4);assert.equal(pose.angle(),180)
})
test('Reduced motion plays only by request and sides step instantly',()=>{
  const pose=turn(true)
  pose.advance(2.4);assert.equal(pose.angle(),0)
  pose.command(-1);assert.equal(pose.angle(),270)
  pose.command(1);assert.equal(pose.angle(),0)
  pose.command(0);pose.advance(2.4);assert.equal(pose.angle(),90)
})
test('Only the owner gets job details, with stable cancellation across ticks and invalidation on pause',()=>{
  const job={actor:'rival',id:'first',status:'running',remaining:15}
  const c={station:()=>({family:'3d-printer'}),machines:()=>[job]}
  let calls=0
  const read=(language=en=>en)=>machine(c,{read:()=>{calls++;return {complete:37,total:75,grams:15}}},'E5',language)
  assert.equal(read(),undefined);assert.equal(calls,0)
  job.actor='player'
  const first=read()
  assert.equal(first.detail,'15.0 s · 15 g · 37/75 layers')
  const french=read((_,fr)=>fr)
  assert.equal(french.status,'Impression')
  assert.equal(french.detail,'15,0 s · 15 g · 37/75 couches')
  assert.equal(french.signature,first.signature)
  job.remaining=14.9;assert.equal(first.signature,read().signature)
  job.status='paused';job.reason='power'
  assert.equal(read().status,'Power off');assert.notEqual(first.signature,read().signature)
  job.status='clearance';assert.equal(read().status,'Clear the output shelf')
})
