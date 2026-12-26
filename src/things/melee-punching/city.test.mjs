import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DamageModel} from '../damage-model/model.ts'

for(const cause of ['fist','runningPunch','charged'])for(const bare of [true,false]){
  test(cause+' glass, bare='+bare+' is one durable transaction',()=>{
    const model=new DamageModel()
    const pane={key:'shop/door',kind:'glass',owner:'shop',source:'shop',profile:'glass',removable:true}
    model.registerPart(pane)
    model.bindOwner('test')
    const op={target:pane.key,actor:'player',producer:'test',serial:1,event:'blow',incident:'door',revision:0,
      cause,bare,zone:'rightArm',point:[0,1,0],normal:[0,0,-1],time:0}
    const receipt=model.applyBatch([op])
    assert.equal(receipt.status,'accepted')
    assert.equal(receipt.results.length,bare?2:1)
    assert.equal(model.readPart(pane.key).blocking,false)
    if(bare)assert.equal(model.readBody().wounds[0].zone,'rightArm')
    const loaded=new DamageModel(model.save())
    loaded.bindOwner('test')
    loaded.registerPart(pane)
    assert.deepEqual(loaded.applyBatch([op]),receipt)
    loaded.contact(pane.key,'player',cause,{bare:true})
    assert.equal(loaded.hp,bare?95:100)
    assert.equal(loaded.readPart(pane.key).cp,0)
  })
}

import {adoption} from './adoption.ts'
import {Vector3} from 'three'
test('equipment and foley handover is exclusive and old disposal cannot detach a new owner',()=>{
  const a=adoption(),calls=[]
  const old=a.register('b',{protected:side=>side==='R',cue:()=>{calls.push('b');return true}})
  a.register('a',{cue:()=>{calls.push('a');return true}})
  assert(!a.bare(true)&&a.bare(false))
  assert(a.play('glass',new Vector3(),1,true))
  assert.deepEqual(calls,['a'])
  old()
  a.register('b',{release:id=>calls.push(id)})
  old();a.release('station','receipt')
  assert.deepEqual(calls,['a','station'])
  assert(a.bare(true))
  a.dispose();assert(!a.play('metal',new Vector3(),1,true))
})

import {Group} from 'three'
import {humans} from '../../people.ts'
import {owners} from './owners.ts'
test('role rebinding, moving support, overlap with Crowd and stream exit use the current participant',()=>{
  const scene=new Group(),seat=new Group(),person={group:new Group()},ref=new WeakRef(person)
  humans.add(ref);scene.add(seat);seat.add(person.group)
  seat.position.z=.5
  let id
  const world=owners({scene,player:new Vector3(),get:()=>({forBody:a=>a===person?id:undefined})})
  try{
    assert.equal(world.nearby([])[0].id,undefined)
    for(const role of ['station','driver','shop','indoor','train','town']){
      id=JSON.stringify([role,'owner'])
      const [current]=world.nearby([])
      assert.equal(current.id,id);assert.equal(current.at.z,.5)
      assert.deepEqual(world.nearby([{actor:{person}}]),[])
    }
    seat.visible=false;assert.deepEqual(world.nearby([]),[])
    seat.visible=true;seat.position.z=5;assert.deepEqual(world.nearby([]),[])
    seat.position.z=0;seat.removeFromParent();assert.deepEqual(world.nearby([]),[])
  }finally{humans.delete(ref)}
})
