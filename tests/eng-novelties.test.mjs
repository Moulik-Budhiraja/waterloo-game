import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Walker} from '../src/physics.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import {dressStudent} from '../src/eng-hoodie.ts'
import {approaches,actions} from './activity.mjs'
import {where,interior} from './world.mjs'
import {floor,walk} from './routes.mjs'

const l=where('PSE')
const rack=r=>actions(r).find(p=>/hoodie|orange/.test(p.label))
test('Walk from the Engineering 7 atrium through 1419 to the hoodie rail and back',()=>{
  const r=floor(l,1)
  const route=[[12.29,24.034],[12.29,21.144],[8.12,21.144],[5.36,20.664],[5.36,19.3]]
    .map(p=>[...p,'PSE',1])
  for(const path of [route,route.slice().reverse()])walk(path,1)
  const [action]=approaches(r,[rack(r)])
  assert.ok(action.positions.some(([x,z])=>Math.hypot(x-5.36,z-19.3)<.18))
})

test('Changing at Novelties preserves the rig, leaves other students alone and works after returning',async()=>{
  const b=readFileSync('public/assets/student.glb')
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  const geometry=model=>model.getObjectByProperty('isMesh',true).geometry
  const p=new Walker(),other=scene.clone(),regular=geometry(scene),colors=regular.attributes.color
  const change=(label,next)=>{
    const room=interior(l,1)
    room.activity.tick(1/30,p)
    const point=rack(room),notes=[]
    assert.equal(point.label,label)
    point.run(f=>notes.push(f))
    assert.equal(notes.length,2)
    assert.equal(point.label,next)
    const pose=PlayerController.prototype.presentation.call({active:true,service:{},p,interpolatedFeet:()=>[0,0,0]})
    assert.notEqual(pose,p)
    dressStudent(scene,pose)
    const presented=geometry(scene)
    dressStudent(scene,p)
    assert.equal(presented,geometry(scene),next)
    dressStudent(other,new Walker())
    assert.equal(geometry(other),regular)
  }
  const first='Wear a purple hoodie',back='Change back into orange'
  change(first,back)
  const alternate=geometry(scene)
  for(const name of ['position','skinIndex','skinWeight','_part'])
    assert.deepEqual(alternate.attributes[name].array,regular.attributes[name].array)
  let count=0
  const changed=alternate.attributes.color
  for(let i=0;i<colors.count;i++){
    if(colors.getX(i)===changed.getX(i))continue
    assert.equal(regular.attributes._part.getX(i),1)
    assert.ok(colors.getX(i)>colors.getZ(i))
    assert.ok(changed.getZ(i)>changed.getX(i))
    count++
  }
  assert.ok(count>1000)
  change(back,first)
  assert.equal(geometry(scene),regular)
})
