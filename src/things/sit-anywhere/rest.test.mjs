import assert from 'node:assert/strict'
import test from 'node:test'
import {cycles,restClock,lateral} from './rest.ts'
import {foldingSeats} from '../../folding-seats.ts'
import {InstancedMesh,Matrix4} from 'three'

test('rest advances only on uninterrupted time and alternates visits',()=>{
  for(const [profile,names] of Object.entries(cycles)){
    for(let visit=0;visit<5;visit++){
      const clock=restClock(profile,visit),clear=()=>true
      assert.equal(clock.mirror,!!(visit%2))
      assert.equal(clock.tick(11.999,false,clear),names[visit%4])
      assert.equal(clock.tick(15,true,clear),'neutral')
      assert.equal(clock.tick(.001,false,clear),names[(visit+1)%4])
      assert.equal(clock.tick(36,false,clear),names[visit%4])
    }
  }
  assert.equal(restClock('backless',2).tick(0,false,n=>n!=='crossed'),'neutral')
})
test('lateral intent has strict limits',()=>{
  assert(!lateral(.22,0,false));assert(lateral(-1,.719,false))
  assert(!lateral(1,.72,false));assert(!lateral(1,0,true))
})
test('reserved cushions open before arrival and release from their current angle',()=>{
  let tick
  const mesh=new InstancedMesh(undefined,undefined,2),at=new Matrix4()
  const room={y:0,items:{entries:new Map([['chair',[new Matrix4(),new Matrix4().makeTranslation(.6,0,0)]]]),add:()=>new Matrix4()},
    world:(x,z)=>[x,z],group:{getObjectByName:()=>mesh},activity:{animate:f=>tick=f},patrons:[{type:'study',base:0,p:[.6,0]}]}
  const request=foldingSeats(room,'chair','pad',0,0,Math.PI/2)
  const p={x:2,y:0,z:0}
  const angle=dt=>{tick(dt,p);mesh.getMatrixAt(0,at);return Math.acos(at.elements[5])}
  angle(0)
  assert(!request(1,true));assert(request(0,true))
  assert(Math.abs(angle(.04)-Math.PI/4)<1e-5);assert.equal(angle(.04),0)
  request(0,false);assert(angle(.347)>1.57)
  request(0,true);angle(.04);request(0,false);assert(angle(.174)>1.57)
})

import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createCanvas} from '@napi-rs/canvas'
import {Person} from '../../people.ts'
import {Vector3} from 'three'
import {restPose} from './rest.ts'
import {fitSeat} from '../furniture-interactions/motion.ts'

test('student keeps the seat and loaded heel sockets on their planes',async()=>{
  const bytes=await readFile('public/assets/student.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const original=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const actor=new Person(scene).identify('player','seat')
    const socket=name=>{
      const [bone,x,y,z]=actor.body.description.sockets[name]
      return actor.bones[bone].localToWorld(new Vector3(x,y,z))
    }
    for(const profile of Object.keys(cycles))for(let i=0;i<4;i++){
      const clock=restClock(profile,i),top=profile==='ground'?0:profile==='low'?.108333:.45
      clock.tick(0,false,()=>true);clock.tick(.5,false,()=>true)
      actor.pose({x:0,y:top-.461,z:0,heading:0,moving:0,running:0,grounded:true,elapsed:1,phase:0,land:0,vy:0},()=>0,true,'seated')
      restPose(actor,clock,profile,0,false,()=>fitSeat(actor,top))
      const h=socket('seat'),left=socket('heelL'),right=socket('heelR')
      if(clock.name==='lean-back')for(const side of ['L','R']){
        assert(socket('palm'+side).distanceTo(new Vector3(side==='L'?-.22:.22,0,.2))<.005)
      }
      assert(Math.abs(h.y-top)<.001)
      if(clock.name!=='crossed')assert(Math.max(Math.abs(left.y),Math.abs(right.y))<.002)
    }
    // The lawn at G drops toward the feet. Sample heels and palms
    // independently, including the first fully settled frame.
    const {phys}=await import('../../../tests/world.mjs')
    const floor=(x,z)=>phys.height(x,z)
    const clock=restClock('ground',0),x=-705,z=-694,top=floor(x,z)
    clock.tick(0,false,()=>true);clock.settle(1)
    actor.pose({x,y:top-.461,z,heading:0,moving:0,running:0,grounded:true,elapsed:.8,phase:0,land:0,vy:0},()=>top,true,'seated')
    restPose(actor,clock,'ground',top,false,()=>fitSeat(actor,top),floor)
    for(const side of ['L','R']){
      const palm=socket('palm'+side),heel=socket('heel'+side)
      assert(Math.abs(palm.y-floor(palm.x,palm.z))<.005)
      assert(Math.abs(heel.y-floor(heel.x,heel.z))<.002)
    }
  }finally{globalThis.document=original}
})
