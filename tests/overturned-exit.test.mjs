import test from 'node:test'
import assert from 'node:assert/strict'
import {driver} from './overturned.mjs'
import {lengths,widths} from '../src/road-contact.ts'

const poses={'its roof':180,'its left side':90,'its right side':-90}
// Standing on the road in the open, clear of the shell, and able to walk.
function free(s,y=0){
  assert.equal(s.drive.car,undefined)
  assert.equal(s.service.occupant('player'),null)
  assert(Math.abs(s.player.y-y)<.02,'feet at '+s.player.y)
  assert(s.gap()>.1,'only '+s.gap()+' m from the shell')
  assert(Math.hypot(s.player.x-s.car.x,s.player.z-s.car.z)<4)
  assert(!s.physics.blocked(s.player.x,y+.13,s.player.z,.33,1.79))
}

for(const body of [0,1,2,3])for(const [name,roll] of Object.entries(poses))
  test(`the driver climbs out of car ${body} on ${name}`,()=>{
    const s=driver(body)
    s.tip(roll)
    assert(s.up()<.5,'the car must still be over')
    assert(s.climbOut(),'exit refused')
    free(s)
    assert(s.walkOff()>1)
  })

for(const [name,roll] of Object.entries(poses))test(`a plain cabin exit works from ${name}`,()=>{
  const s=driver(0)
  s.tip(roll)
  assert(s.climbOut(false),'exit refused')
  free(s)
})

test('an overturned car against a wall never lets the driver out through it',()=>{
  for(const side of [-1,1]){
    const s=driver(0)
    s.tip(180)
    s.wall(side*(widths[0]+.3),0,.2,8)
    assert(s.climbOut())
    free(s)
    assert((s.player.x-s.car.x)*side<widths[0],'came out through the wall')
  }
})

test('a driver walled in on both sides leaves past an end, or stays seated when that is shut too',()=>{
  const s=driver(0)
  s.tip(180)
  for(const side of [-1,1])s.wall(side*(widths[0]+.3),0,.2,8)
  s.wall(0,-lengths[0]-.4,3,.2)
  assert(s.climbOut())
  free(s)
  assert(Math.abs(s.player.x-s.car.x)<widths[0])
  assert(s.player.z>s.car.z+lengths[0])

  const shut=driver(0)
  shut.tip(180)
  for(const side of [-1,1])shut.wall(side*(widths[0]+.3),0,.2,8)
  for(const end of [-1,1])shut.wall(0,end*(lengths[0]+.4),3,.2)
  const seat=shut.service.occupant('player')
  assert.equal(shut.climbOut(),false)
  assert.equal(shut.service.occupant('player'),seat)
  assert.equal(shut.climbOut(false),false)
  assert.equal(shut.drive.car,shut.car)
})

test('an overturned car on a narrow deck never puts the driver on the road below',()=>{
  const deck=w=>(x,z)=>Math.abs(x)<w&&Math.abs(z)<20?6:0
  // Room beside the car, but only off its ends.
  const s=driver(0,deck(1.35))
  s.tip(180)
  assert(s.climbOut())
  free(s,6)
  // The same car resting on a surface the walking map does not know.
  const lost=driver(0)
  lost.tip(180)
  const {floor}=lost.physics.plan
  lost.physics.height=lost.physics.plan.floor=(x,z)=>floor(x,z)-6
  assert.equal(lost.climbOut(),false)
  assert.equal(lost.drive.car,lost.car)
})

test('an upright car still needs a clear door and lands where it always did',()=>{
  for(const framework of [true,false]){
    const open=driver(0)
    for(let i=0;i<60;i++)open.frame()
    assert(open.climbOut(framework))
    assert(Math.hypot(open.player.x+1.61,open.player.z-.16)<.01,[open.player.x,open.player.z]+'')
    const boxed=driver(0)
    for(let i=0;i<60;i++)boxed.frame()
    for(const side of [-1,1])boxed.wall(side*(widths[0]+.3),0,.2,8)
    assert.equal(boxed.climbOut(framework),false)
    assert.equal(boxed.drive.car,boxed.car)
  }
})
