import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler} from 'three'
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
  // Nor down a drop of one metre beside it.
  const ledge=driver(0,x=>Math.abs(x)<1.35?1:0)
  ledge.tip(180)
  assert(ledge.climbOut())
  free(ledge,1)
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

// Tip a car whose engine is dead, then hold D until it comes to rest against a
// wall `gap` metres from the shell.
function lean(body,gap,height,roll){
  const s=driver(body)
  s.drive.operable=()=>false
  s.tip(roll)
  const e=s.car.matrix.elements
  const reach=Math.max(...[-widths[body],widths[body]].flatMap(u=>[0,1.5].map(h=>e[0]*u+e[4]*h)))
  s.physics.outdoor.box(s.car.x+reach+gap+.1,0,.2,14,0,0,height)
  for(let i=0;i<300&&s.up()<.98;i++)s.frame({right:1})
  for(let i=0;i<60;i++)s.frame()
  return s
}

test('the driver of a dead car can leave it at whatever angle a low wall stops it',()=>{
  const angles=[]
  for(const [body,gap,height,roll] of [[0,.05,.6,90],[0,.4,.8,90],[0,.8,1.1,180],[1,2,.6,180],[2,.8,.8,180],[3,.4,.6,90],[3,.4,.8,180]]){
    const s=lean(body,gap,height,roll),angle=Math.acos(Math.min(1,s.up()))*180/Math.PI,name=`car ${body} at ${angle.toFixed()} degrees`
    angles.push(angle)
    assert(s.climbOut(),name+': exit refused')
    assert.equal(s.drive.car,undefined)
    assert(Math.abs(s.player.y)<.02,name+': feet at '+s.player.y)
    assert(!s.physics.blocked(s.player.x,.13,s.player.z,.33,1.79),name)
    for(let i=0;i<60;i++)s.frame()
    assert(s.gap()>.05,name+': '+s.gap()+' m from the shell')
  }
  assert(angles.some(a=>a>15&&a<30)&&angles.some(a=>a>35&&a<60),'the walls must leave cars leaning: '+angles)
})

test('the driver of a level car hung up off the road can leave it',()=>{
  const s=driver(0)
  s.physics.outdoor.box(0,0,1.2,3,0,0,.8)
  s.tip(0)
  assert(s.up()>.99&&s.car.y>.5,[s.up(),s.car.y]+'')
  assert(s.climbOut(),'exit refused')
  free(s)
})

test('leaving wins over a held A or D',()=>{
  for(const roll of [180,90,-90])for(const right of [1,-1])for(const held of [1,8,15]){
    const s=driver(0),name=`from ${roll} degrees, key ${right} for ${held} frames`
    s.tip(roll)
    for(let i=0;i<held;i++)s.frame({right})
    assert.equal(s.drive.brakeBeforeExit,false,name+': offered the brake instead')
    assert(s.climbOut(),name+': exit refused')
    for(let i=0;i<60;i++)s.frame()
    assert(s.solid().v.length()<.3,name+': the car rolled on')
    free(s)
  }
  // One that is sliding along still has to stop first.
  const sliding=driver(0)
  sliding.tip(180)
  const b=sliding.solid()
  b.v.set(0,0,-9);sliding.bodies.wake(b.handle)
  sliding.frame()
  assert.equal(sliding.drive.brakeBeforeExit,true)
  assert.equal(sliding.climbOut(),false)
})

// How far the shell reaches to one side of the car, in the world.
function reach(s,side){
  const {half,len,top}=s.car.parking,e=s.car.matrix.elements;let most=-Infinity
  for(const i of [-half,half])for(const j of [0,top])for(const k of [-len,len])
    most=Math.max(most,side*(e[0]*i+e[4]*j+e[8]*k+e[12]))
  return most
}
for(const body of [0,1,2,3])test(`the driver of car ${body} never comes out through a wall beside or under its shell`,()=>{
  for(const roll of [0,90,-90,180])for(const side of [-1,1])for(const gap of [.05,.6]){
    const s=driver(body),name=[roll,side,gap]+''
    s.tip(roll)
    const at=reach(s,side)+gap
    s.physics.outdoor.box(side*(at+.025),0,.05,14,0,0,3)
    assert(s.climbOut(),name+': exit refused')
    free(s)
    assert(s.player.x*side<at,name+': came out through the wall')
  }
  // Held against a wall, then against one low enough for the roof to lean over it.
  for(const [gap,height,roll] of [[.3,3,90],[.15,1.1,90],[.3,1.1,180]]){
    const s=lean(body,gap,height,roll),name=[gap,height,roll]+''
    const wall=Math.min(...[...s.physics.outdoor.grid.cells.values()].flat().map(w=>Math.min(w.a[0],w.b[0])))
    assert(s.up()>.02&&s.up()<.98,name+': does not lean, '+s.up())
    if(height<2)assert(reach(s,1)>wall,name+': the roof is not over the wall')
    assert(s.climbOut(),name+': exit refused')
    assert(s.player.x<wall,name+': came out through the wall')
  }
})

// The ground tips up under a braked car, toward `from` degrees off its nose.
function slope(body,degrees,from){
  const x=Math.sin(from*Math.PI/180),z=Math.cos(from*Math.PI/180),most=Math.tan(degrees*Math.PI/180)
  let k=0
  const s=driver(body,(u,v)=>(u*x+v*z)*k)
  for(let i=0;i<120;i++){k=Math.min(most,most*i/100);s.frame({jump:true})}
  return s
}
// One that still slides has to stop first. Its driver brakes and presses E again.
function leaves(s,name){
  for(let i=0;i<4;i++){
    if(s.climbOut()){
      const {x,y,z}=s.player
      assert(Math.abs(y-s.physics.height(x,z))<.02,name+': feet off the ground')
      assert(s.gap()>-.04,name+': inside the shell')
      assert(s.walkOff()>1,name+': cannot walk')
      return
    }
    for(let j=0;j<60;j++)s.frame({jump:true})
  }
  assert.fail(name+': exit refused')
}
for(const body of [0,1,2,3])test(`the driver of car ${body} can leave it on a steep slope, whichever way it points or lies`,()=>{
  for(const from of [0,45,90,180,270])for(const degrees of [12,24,34]){
    const s=slope(body,degrees,from),tilt=Math.acos(s.up())*180/Math.PI
    assert(tilt>degrees-4,'tilt '+tilt)
    // It is on its wheels, so the door comes first.
    if(!from){const l=s.drive.landing();assert.equal(l.climb,false);assert.equal(l.v,.16)}
    leaves(s,degrees+' degrees from '+from)
  }
  for(const from of [0,90])for(const [roll,pitch] of [[90,30],[-90,-30],[180,0],[60,45]]){
    const s=slope(body,20,from),b=s.solid()
    b.q.setFromEuler(new Euler(pitch*Math.PI/180,0,roll*Math.PI/180,'YXZ'));b.p.y+=2.4
    s.bodies.wake(b.handle)
    for(let i=0;i<200;i++)s.frame({jump:true})
    leaves(s,[from,roll,pitch]+'')
  }
})

test('no foothold is behind a thin wall, over missing ground or on another storey',()=>{
  // Too thin and too close to the shell to touch the foothold itself.
  for(const side of [-1,1]){
    const s=driver(0)
    s.tip(180)
    s.wall(side*(widths[0]+.15),0,.1,8)
    assert(s.climbOut())
    free(s)
    assert((s.player.x-s.car.x)*side<widths[0],'came out through the wall')
  }
  // Nothing known under the car, and ledges level with its upturned floor.
  const pit=driver(0)
  pit.tip(180)
  const {y}=pit.car
  pit.physics.height=x=>Math.abs(x)<1.3?-6:y
  assert.equal(pit.climbOut(),false)
  assert.equal(pit.drive.car,pit.car)
  // The seat is now nearer the deck above than the level the car lies on.
  const low=driver(0)
  low.tip(180)
  low.physics.walkY=low.car.y
  low.physics.height=function(){return this.walkY>1.2?3:0}
  assert(low.climbOut(),'exit refused')
  free(low)
})
