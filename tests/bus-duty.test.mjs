import test from 'node:test'
import assert from 'node:assert/strict'
import {act,advance,signOn,start,finishCrossing,duty,resident} from '../src/duty.ts'
import {pedestrianAhead,wheelchair} from '../src/boarding.ts'

function input(s,keys){
  for(const k of keys){
    act(s,k)
    if(s.crossing){
      assert.equal(act(s,'o'),'Passenger crossing')
      s.crossing.f=1
      finishCrossing(s)
    }
  }
}
for(const hold of [true,false])test('Full scheduled block, hold = '+hold,()=>{
  let s=start()
  assert.equal(act(s,'g'),'Duty closed')
  assert.deepEqual(s.inventory,[])
  signOn(s,[])
  input(s,'ggg')
  assert.equal(s.driving,false)
  input(s,'otafbta')
  const jo=s.residents[1]
  assert.equal(jo.accepted,false)
  input(s,'rab')
  assert.equal(jo.paid,0)
  input(s,'ff')
  assert.equal(jo.paid,300)
  assert.equal(jo.status,'waiting')
  act(s,'b')
  s=JSON.parse(JSON.stringify(s))
  s.crossing.f=1
  finishCrossing(s)
  input(s,'rtafb')
  if(hold)input(s,'htafb')
  input(s,'og')
  assert.equal(s.seconds,hold?140:120)
  assert.equal(s.residents[3].version,hold?1:2)
  input(s,'g');advance(s,1,false);assert.equal(s.progress,0)
  input(s,'g')
  for(const [i,keys] of ['otafbog','obcog',hold?'obog':'g','orbrog','obog','g','obo'].entries()){
    if(i===5)advance(s,460,true)
    while(s.driving&&s.seconds<1800)advance(s,.4,false)
    assert.equal(s.stop,i+1)
    input(s,keys)
  }
  s.relief=false;input(s,'g');assert.equal(s.receipts[duty],undefined)
  s.relief=true;input(s,'gg')
  assert.equal(s.receipts[duty],786)
  assert.equal(s.owner,'relief')
  assert.deepEqual(s.inventory,[])
  assert.deepEqual(s.residents.map(r=>r.paid),[0,300,400,0,0])
})
test('Capacity, retry and blocked threshold',()=>{
  const s=start();signOn(s,[])
  s.reader=false;input(s,'otaf');assert.equal(s.residents[0].validated,false)
  input(s,'cfb')
  for(let i=0;i<30;i++){
    const r=resident('r'+i,0,6,'WatCard',0,'class')
    r.status='aboard';s.residents.push(r)
  }
  input(s,'trafbrog')
  assert.equal(s.residents[1].reason,'capacity')
  assert.equal(s.residents[1].paid,0)
  advance(s,60,false);input(s,'g');advance(s,120,false)
  input(s,'obo');assert.equal(s.doors,true)
  input(s,'co');assert.equal(s.doors,false)
})
test('Walker inside the nose triggers a stop, side buffer permits departure',()=>{
  assert.equal(pedestrianAhead(4.57,.72,0,0,4),true)
  assert.equal(pedestrianAhead(4.57,2.12,0,0,4),false)
  assert.equal(wheelchair(1,.118).heading,Math.PI/2)
})
import {clearCoach} from '../src/boarding.ts'
import {smooth} from '../src/geo.ts'
test('University Club crossing keeps advancing even when both parties were stopped',()=>{
  const bus={x:0,z:0,dx:1,dz:0,dt:.4}
  const walker={x:4.57,z:.72,time:0,moving:0}
  for(let i=0;i<8;i++){
    walker.x=4.57;walker.z=.72+i*.4
    clearCoach(walker,bus,()=>assert.fail('nose crossing must retain priority'),smooth)
    assert.ok(walker.x>6.5||walker.z>1.85)
  }
  assert.equal(pedestrianAhead(walker.x,walker.z,0,1,4),false)
  Object.assign(walker,{x:4.4,z:.72})
  clearCoach(walker,bus,()=>{},smooth)
  assert.equal(pedestrianAhead(walker.x,walker.z,0,0,4),false)
})
