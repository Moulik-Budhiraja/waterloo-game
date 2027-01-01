import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Person} from '../../people.ts'
import {childPose} from '../group-walking-and-formations/carry.ts'
import {skinInventory} from '../../../tools/things/character-animation/inventory.mjs'
import {compare} from '../../../tools/things/character-animation/cast.mjs'
import {playLayer,masks,owns} from './layers.ts'
import {sampleBody,subscribeBody} from './rig.ts'

test('a human skin cannot pass as an animal, a prop, an art study or the age-four passenger',()=>{
  const adult=readFileSync('public/assets/student.glb')
  const replace=path=>skinInventory(file=>file==='public/assets/things/'+path?adult:readFileSync(file))
  assert.throws(()=>replace('dog-breeds/companion/companion-l0.glb'),/companion-l0/)
  assert.throws(()=>replace('animal-rigs-and-locomotion/deck.glb'),/compatibility source/)
  assert.throws(()=>replace('group-walking-and-formations/child.glb'),/child.glb/)
  assert.throws(()=>replace('art-reference-set/person.glb'),/art-reference-set\/person.glb/)
  assert.deepEqual(skinInventory().studies,['person-reduced','person'].map(n=>'assets/things/art-reference-set/'+n+'.glb'))
})

test('all registered human skins keep their bones, drop controls on reuse and restore identity',async()=>{
  const document=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const {adults,child}=skinInventory()
    for(const {path} of [...adults,child]){
      const bytes=readFileSync('public/'+path)
      const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer,'')
      const a=new Person(scene,0).resident(['city','007'])
      const h=a.body,hand=a.bones.HandR
      const p={x:0,y:0,z:0,phase:0,elapsed:0,grounded:true,moving:0,running:0,vy:0,land:0,heading:2.45}
      a.pose(p,()=>0);sampleBody(h,0)
      subscribeBody(h,()=>{})
      playLayer(h,{kind:'gesture',token:'reach',start:.3,rate:1,mask:masks.R,clip:{duration:1.08}})
      a.pose({...p,elapsed:1.38},()=>0)
      assert(!owns(h,'HandR'))
      if(path===child.path){
        childPose(a,1)
        assert.equal(a.bones.Hips.position.y,.46)
        assert(!a.footShade.visible)
        childPose(a,0)
        assert(a.footShade.visible)
      }else assert(a.feet.locks.L&&a.feet.locks.R,path)
      a.resident(['city','007']);assert.equal(a.body,h)
      a.resident(['city',7])
      assert(h.released&&!h.listeners.size&&!h.history.length&&!a.feet.last)
      assert.notEqual(a.body.seed,h.seed)
      a.resident(['city','007'])
      assert.equal(a.body.seed,h.seed);assert.equal(a.bones.HandR,hand)
      a.pose(p,()=>0)
      a.canonical('town-id',123)
      assert.equal(a.group.rotation.y,p.heading)
      a.releaseRig();a.releaseRig();a.ensureRig()
      assert.equal(a.body.seed,123);assert.equal(a.bindings.active.size,1)
      a.releaseRig();assert.equal(a.bindings.active.size,0)
    }
  }finally{globalThis.document=document}
})
test('pixel comparison rejects a 3-unit change, missing coverage and empty subjects',()=>{
  const ref=[8,0,0,255],bg=[0,0,0,255]
  assert.equal(compare(ref,[10,0,0,255],bg).max,2)
  assert.throws(()=>compare(ref,[11,0,0,255],bg))
  assert.throws(()=>compare([1,0,0,255],bg,bg))
  assert.throws(()=>compare(bg,bg,bg))
})
