import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,Group} from 'three'
import {readFileSync} from 'node:fs'
import {Person} from '../../../src/people.ts'
import {Cycles} from '../../../src/cycles.ts'
import {fork,grip} from '../../../src/things/bicycle-riding/frame.ts'
globalThis.document={createElement:()=>createCanvas(96,96)}
async function load(path){
 const b=readFileSync('public/'+path+'.glb')
 return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene
}
const actor=new Person(await load('assets/student')),root=await load('cycles'),bike=root.getObjectByName('bike'),bars=fork(bike)
actor.bones.Head.add(root.getObjectByName('PlayerHelmet'))
assert.equal(bars.children.length,20)
const c=Object.assign(Object.create(Cycles.prototype),{actor,root,p:{elapsed:0},key:new Group(),bike:{foot:0,lean:0},bars,resident:{title:true},mounted:true,active:0,near:()=>0,boughtAt:-1})
for(const a of [0,.52,-.52]){
 bars.rotation.y=a
 c.bike.lean=a
 let max=[0,0]
 for(let i=0;i<60;i++){
  c.pedal(bike,i*Math.PI/30);c.player()
  for(const sign of [-1,1]){
   const side=sign<0?'L':'R'
   const hand=actor.bones['Hand'+side].localToWorld(new Vector3(0,-.09,0))
   const foot=actor.bones['Foot'+side].localToWorld(new Vector3(0,-.106,-.06))
   max[0]=Math.max(max[0],hand.distanceTo(grip(new Vector3(sign*.31,1.06,-.255),a)))
   max[1]=Math.max(max[1],foot.distanceTo(bike.getObjectByName(sign<0?'PedalLeft':'PedalRight').position))
  }
 }
 assert(max.every(d=>d<.02))
 console.log(a,max)
}
