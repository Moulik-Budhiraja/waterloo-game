import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Person} from '../src/people.ts'
import {Gestures} from '../src/gestures.ts'
import {Life} from '../src/life.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {SimulatedRooms} from './routes.mjs'
import {plan,interior,labels,where,site} from './world.mjs'
import {approaches,actions} from './activity.mjs'
import {sauceLimit} from '../src/lazeez-food.ts'

function setup(){
  const life=new Life(),cam=new Chase(),p=new Walker(),world=new Physics(plan)
  const rooms=new SimulatedRooms(world,labels),r=interior(where(39606058))
  rooms.enter(r)
  const crowd={selected:r.patrons.map(q=>({x:q.p[0],z:q.p[1],y:q.base}))}
  const wait={forward:0,right:0,run:false,jump:false}
  const step=count=>{for(let i=0;i<count;i++)life.step(1/60,p,wait,cam,world)}
  const offer=()=>life.offer(p,cam,rooms,site,crowd)
  const act=()=>life.act(p,cam,rooms,site,crowd,{})
  const place=(u,v,a)=>{
    const [x,z]=r.world(u,v)
    assert.ok(!world.blocked(x,r.y+.11,z),[u,v].join(','))
    p.teleport(x,r.y,z,a)
    cam.place(a,.202)
  }
  const choose=({positions,point})=>{
    place(...positions[Math.floor(positions.length*.5)])
    assert.equal(offer()?.point,point)
    act()
  }
  const options=approaches(r)
  const order=product=>{
    choose(options.find(q=>q.point.product===product))
    assert.equal(life.product,product)
    assert.equal(life.motion,'collect')
    assert.equal(life.hotLines,0)
    step(48)
  }
  const sauce=actions(r).find(q=>q.hotSauce)
  const atSauce=()=>place(...r.toRoom([sauce.x+Math.sin(r.yaw)*.533,sauce.z+Math.cos(r.yaw)*.533]),r.yaw)
  return {r,life,cam,order,step,offer,act,choose,atSauce}
}

test('Lazeez · all three chicken orders allow zero to ten lines, then a meal at a table or stool',()=>{
  const {r,life,cam,order,step,offer,act,choose,atSauce}=setup()
  const seats=approaches(r,actions(r).filter(a=>a.seat!==undefined),.134)
  let index=0
  for(const kind of ['rocks','sticks','half'])for(let lines=0;lines<=sauceLimit;lines++){
    order(kind)
    atSauce()
    cam.yaw+=Math.PI
    assert.equal(offer()?.label,'Take a bite')
    cam.yaw-=Math.PI
    for(let n=1;n<=lines;n++){
      assert.equal(offer()?.label,'Add hot sauce · line '+n)
      act();step(14);act()
      assert.equal(life.hotLines,n)
      assert.equal(life.motion,'season')
      step(41)
      assert.equal(life.portions,4)
    }
    if(lines===sauceLimit)assert.equal(offer()?.label,'Take a bite')
    choose(seats[index++%seats.length])
    assert.ok(life.seat)
    for(let k=0;k<4;k++){
      assert.equal(life.hotLines,lines)
      assert.equal(offer()?.label,'Take a bite')
      act();step(96)
      assert.equal(life.portions,3-k)
    }
    assert.equal(life.hotLines,0)
    assert.equal(life.product,undefined)
    assert.equal(offer()?.label,'Stand up')
    act()
    assert.equal(life.seat,undefined)
  }
})

test('Lazeez · an intact chicken box stops offering hot sauce when it expires',()=>{
  const {life,order,atSauce,offer}=setup()
  order('rocks')
  atSauce()
  life.canConsume=()=>true
  assert.equal(offer()?.label,'Add hot sauce · line 1')
  life.canConsume=()=>false
  assert.ok(!offer()?.point?.hotSauce)
  assert.equal(life.portions,4)
  assert.equal(life.hotLines,0)
})

test('Lazeez · the sauce station leaves wraps, drinks and meals already started alone',()=>{
  const {life,cam,order,step,offer,act,atSauce}=setup()
  for(const kind of ['meal','drink','sticks']){
    order(kind)
    atSauce()
    if(kind==='sticks'){
      cam.yaw+=Math.PI
      act();step(96)
      cam.yaw-=Math.PI
      assert.equal(life.portions,3)
    }
    assert.ok(offer()?.consume)
    life.reset()
    assert.equal(life.hotLines,0)
    assert.equal(life.product,undefined)
  }
})

test('Lazeez · the bottle draws each line and forkfuls reach the mouth standing or seated',async()=>{
  const raw=readFileSync(new URL('../public/assets/student.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
  const actor=Object.assign(Object.create(Person.prototype),{
    group:new Group(),model:scene,bones:{},footShade:new Group(),shadow:[new Group(),new Group()]
  })
  actor.group.add(scene)
  scene.traverse(node=>{if(node.isBone)actor.bones[node.name]=node})
  const hands=new Gestures()
  const models=new Set()
  for(const kind of ['rocks','sticks','half'])for(const seated of [false,true]){
    const pose=(gesture,t,n,k=4)=>{
      actor.pose({x:262,y:7.755,z:-262,heading:seated?-2.64:.5,elapsed:t+2*k,land:0,
        moving:0,running:0,phase:0,grounded:true},()=>7.755,true,seated?'seated':'walk')
      hands.pose(actor,gesture,t,kind,seated,n,k)
    }
    pose('collect',.28,0)
    const meal=hands.held
    models.add(meal.food.geometry.getAttribute('position').count)
    for(let n=1;n<=sauceLimit;n++){
      pose('season',.38,n)
      assert.equal(meal.sauce.geometry.drawRange.count,(n-1)*meal.perLine)
      assert.ok(meal.pouring.visible&&meal.bottle.visible&&!meal.fork.visible)
      assert.ok(meal.pouring.scale.x>.43&&meal.pouring.scale.x<.61)
      pose(undefined,0,n)
      assert.equal(meal.sauce.geometry.drawRange.count,n*meal.perLine)
      assert.ok(!meal.pouring.visible&&!meal.bottle.visible&&meal.fork.visible)
    }
    for(let n=4;n>=1;n--){
      pose('eat',.71,3,n)
      assert.ok(meal.bite.visible&&meal.food.scale.x<1)
      assert.equal(meal.food.visible,n>1)
      const lips=actor.bones.Head.localToWorld(new Vector3(0,.08,-.105))
      const bite=meal.fork.localToWorld(new Vector3(0,.01,-.079))
      const gap=lips.distanceTo(bite)
      assert.ok(gap<.021,[kind,seated,n,gap].join(' '))
    }
  }
  assert.equal(models.size,3)
})

test('Lazeez · two customer cameras agree on the service door, window, bin, display and dining aisle',async()=>{
  const {checkDining}=await import('../tools/lazeez-photos.mjs')
  const photos=checkDining(where,plan)
  assert.deepEqual(photos.map(q=>[q.control.length,q.marks.length]),[[11,7],[8,8]])
  for(const q of photos){
    assert.ok(q.rms<3,q.key+' calibration '+q.rms)
    assert.ok(q.held<q.width*.0077,q.key+' held '+q.held)
    for(const mark of q.marks)assert.ok(mark.error<q.width*.012,q.key+' '+mark.mark+' '+mark.error)
  }
})
