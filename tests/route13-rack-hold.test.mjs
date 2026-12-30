import test from 'node:test'
import assert from 'node:assert/strict'
import {local} from '../src/geo.ts'
import {Shift} from '../src/ion.ts'
import {boardingFloor,reader13,route13} from '../src/terminal-plan.ts'
import {access} from '../src/things/grt-bus-fleet/access.ts'
import {rack} from '../src/things/grt-bus-fleet/rack.ts'
import {bindRack} from '../src/things/grt-bus-fleet/rack-controls.ts'

function visit(){
  const shift=new Shift(),player={},equipment=access(1.295)
  const coach={equipment,rack:rack(equipment,route13.w,()=>false)}
  const controls=bindRack({player,controls:{},city:{life:{commute:shift}}},()=>coach)
  const trip=shift.service()[0]
  shift.now=trip.time-40
  shift.network={id:trip.id,rows:[trip],distance:0,open:true,admit:true}
  shift.resident.stage=4
  assert.ok(equipment.operate('open'));equipment.tick(2)
  const place=([x,z])=>{
    Object.assign(player,{x,z,y:boardingFloor(x,z)??route13.y+.16})
    shift.platform(player)
    controls.tick(coach,1/60)
  }
  const curb=v=>place(local(route13.x,route13.z,route13.angle,route13.doors[0],v))
  curb(2)
  return {shift,player,equipment,rack:coach.rack,curb,board:()=>place(reader13())}
}

test('boarding Route 13 after an unused rack signal releases the departure hold at the reader',()=>{
  const {shift,player,equipment,rack,curb,board}=visit()
  assert.ok(rack.operate({actor:'player',action:'signal'}))
  curb(1.45)
  assert.equal(shift.aboard,0)
  assert.equal(equipment.site.rackHold,true)
  board()
  assert.ok(shift.act(player))
  assert.equal(shift.resident.ticket,shift.network.id)
  assert.equal(rack.read().hold,'')
  assert.ok(equipment.operate('close'));equipment.tick(2)
  assert.equal(equipment.read().sealed,true)
  assert.equal(equipment.read().ready,true)
})

test('boarding leaves another rider’s hold and active rack work alone',()=>{
  for(const actor of ['other','player']){
    const {rack,board}=visit()
    assert.ok(rack.operate({actor,action:'signal'}))
    if(actor==='player')assert.ok(rack.operate({actor,action:'handle'}))
    board()
    assert.equal(rack.read().hold,actor)
    if(actor==='player')assert.ok(rack.read().motion)
  }
})

test('a loaded rack stays reserved through boarding and a fresh onboard retrieval signal survives alighting',()=>{
  const {rack,board,curb}=visit(),actor='player'
  const bike={owner:actor,id:'bike',kind:'ordinary',kg:15,wheel:.65,base:1,tyre:.04,bars:.6,condition:1}
  assert.ok(rack.operate({actor,action:'signal'}))
  assert.ok(rack.operate({actor,action:'handle'}));rack.tick(1.4)
  assert.ok(rack.operate({actor,action:'load',bike}));rack.tick(1.7)
  board()
  assert.equal(rack.read().hold,actor)
  assert.ok(rack.operate({actor,action:'clear'}))
  assert.ok(rack.operate({actor,action:'signal'}))
  board();curb(1.45)
  assert.equal(rack.read().hold,actor)
  assert.equal(rack.read().slots[0].bike.id,bike.id)
})
