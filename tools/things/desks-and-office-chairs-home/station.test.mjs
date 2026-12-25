import test from 'node:test'
import assert from 'node:assert/strict'
import {station,valid} from '../../../src/things/desks-and-office-chairs-home/station.ts'
import {condition} from '../../../src/things/desks-and-office-chairs-home/condition.ts'
import {fixtureInventory} from '../../../src/things/desks-and-office-chairs-home/custody.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
function make(desk='lift',chair='task',save){
 const w=station('H',desk,chair,save,()=>{},()=>{},()=>false,()=>{})
 Object.assign(w.facts,{rights:true,power:true,cable:400})
 if(!save)w.s.placement='park'
 return w
}
test('brake, remaining travel, reverse and malformed saves',()=>{
 const w=make()
 assert(w.press('height',()=>true));w.tick(4700)
 assert.equal(w.s.height,910)
 w.facts.power=false;w.tick(5000);assert(!w.inspect().motor)
 const s=w.suspend()
 for(const height of [NaN,Infinity,739,1081])assert(!valid({...s,height}))
 const r=make('lift','task',s);assert(!r.inspect().motor)
 r.facts.cable=170;assert(r.press('height',()=>true));r.tick(4700);assert.equal(r.s.height,1080)
 r.facts.cable=340;assert(r.press('height',()=>true));r.tick(8950);assert.equal(r.s.height,740)
})
test('drawer and leaf interlock, failed stay and repair',()=>{
 const w=make('secretary'),c=condition(w,'H',new DamageModel())
 assert(w.press('drawer',()=>true));w.tick(650);w.stop()
 assert.equal(w.s.drawer,97.5);assert(!w.can('leaf'));assert(!w.inspect().access)
 assert(w.press('drawer',()=>true));w.tick(650);assert(w.inspect().access)
 assert(w.press('drawer',()=>true));w.tick(850)
 assert(w.press('leaf',()=>true));w.tick(850);assert(w.inspect().ready)
 assert(c.impact('stay',0));assert(!w.inspect().ready)
 assert(c.impact('stay',100));assert(w.inspect().ready);c.dispose()
})
test('chair custody, duplicate delivery and journal replay',()=>{
 const w=make('full','kitchen'),a=fixtureInventory('kitchen',true,false)
 w.bindMove(a.move)
 for(const step of ['preview','grip','place','place'])assert(w.transfer(step,1))
 const b=fixtureInventory('kitchen',false,false,a.save())
 assert.deepEqual(a.inspect(),b.inspect());assert.equal(b.inspect().chair.owner,'H')
 assert.equal(b.inspect().chair.revision,2)
})
test('default work duration, exclusive boundary and early interruption',()=>{
 for(const duration of [undefined,400,401]){
  const w=make('full');w.s.placement='desk';w.assign('B')
  w.device({id:'laptop',powered:true,allowed:true,open:true,ready:true,input:true,z:172,y:16.5,keys:[-90,90,-60,60]})
  assert(w.work({id:'B',seated:()=>true,hands:()=>true,fit:()=>0},duration))
  w.tick(60500)
  assert.equal(w.inspect().events.filter(e=>e.event==='key').length,duration===undefined?240:duration===400?2:3)
 }
})
