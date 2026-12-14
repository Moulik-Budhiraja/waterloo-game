import test from 'node:test'
import assert from 'node:assert/strict'
import {Chase} from '../src/camera.ts'
import {local,segments} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {islandY} from '../src/park-island-plan.ts'
import {ground,phys,site} from './world.mjs'

const slides=[...new Set([...site.points.cells.values()].flat())].filter(q=>q.slide)
const approach=[[1126,327.711],[1121.45,328.45],[1115.902,328.977],[1113.392,327.066],[1112.47,326.37],
  [1111.409,326.814],[1109.382,328.461],[1108.558,328.807],[1107.925,329.072],[1107.69,328.511],
  [1107.477,328.002],[1107.27,327.509]]
const open=(x,z)=>!phys.blocked(x,phys.height(x,z)+.14,z,.299,1.57)&&!phys.wet(x,z)

test('the two ramp turns, intermediate platform and six risers carry a continuous walk',()=>{
  // Control positions are sampled independently of the drawing stations.
  for(const [x,z,h] of [[1121.31,328.453,.051],[1120.05,328.728,.18],[1118.7,328.81,.33],
    [1116.24,328.99,.482],[1115.27,328.58,.55],[1114.52,327.974,.67],[1112.52,326.36,.691],
    [1111.13,327.091,.69],[1110.338,327.572,.793],[1109.221,328.337,.978],[1108.245,328.98,1.226],
    [1107.803,328.83,1.218],[1107.18,327.355,1.651]]){
    assert.ok(Math.abs(phys.height(x,z)-islandY-h)<.126,'deck elevation '+[x,z])
  }
  for(const offset of [-.18,0,.18]){
    let steps=0,last
    for(const [a,,length,angle] of segments(approach)){
      if(offset)last=undefined
      for(let d=0;d<=length;d+=.021){
        const [x,z]=local(...a,angle,d,offset),level=phys.height(x,z)
        assert.ok(open(x,z),'blocked '+[x,z])
        if(last!==undefined){
          const rise=level-last
          if(offset===0&&rise>.081)steps++
          assert.ok(Math.abs(rise)<.162,'floor jump '+[x,z,level,last])
        }
        last=level
      }
    }
    if(offset===0)assert.equal(steps,6)
  }
})

function walkTo(p,goal){
  const [x,z]=goal
  for(let i=0;i<366;i++){
    const d=Math.hypot(p.x-x,p.z-z)
    if(d<.057)return
    p.tick(1/60,{forward:Math.min(1,d*4),right:0,jump:false,run:false},Math.atan2(p.x-x,p.z-z),phys)
  }
  assert.fail('Unable to walk from '+[p.x,p.z]+' to '+goal)
}

test('all five lanes are reachable from the public path, stay in view and dismount onto level ground',()=>{
  assert.equal(slides.length,5)
  for(const q of slides){
    const p=new Walker(),life=new Life(),cam=new Chase(),rooms={phys},crowd={selected:[]}
    p.teleport(approach[0][0],phys.height(...approach[0]),approach[0][1],.207)
    const last=q.y>islandY+1.5?12:q.y>islandY+1?9:5
    for(const goal of approach.slice(1,last))walkTo(p,goal)
    walkTo(p,[q.x,q.z])
    assert.ok(Math.abs(p.y-q.y)<.008)
    const {slide}=q
    cam.camera.aspect=1.62
    cam.place(slide.sample(0).heading,.175)
    cam.tick(.02,p,phys,true,false)
    const offer=()=>life.offer(p,cam,rooms,site,crowd)
    assert.equal(offer()?.point,q)
    life.act(p,cam,rooms,site,crowd,{})
    const start=[p.x,p.z]
    let distance=0,lowest=Infinity
    const held={forward:1,right:.1,run:true,jump:true}
    for(let i=0;i<171&&life.seat;i++){
      assert.equal(offer(),undefined)
      life.step(1/60,p,held,cam,phys)
      cam.tick(1/60,p,phys,false,true)
      const d=Math.hypot(p.x-start[0],p.z-start[1])
      assert.ok(d>=distance-.0001&&d<distance+.097)
      assert.ok(cam.arm>3.771,'view blocked on lane '+[q.x,q.z])
      lowest=Math.min(lowest,p.y+.447)
      distance=d
    }
    assert.equal(life.seat,undefined)
    assert.equal(held.jump,false)
    assert.ok(distance>2.371&&distance<3.71)
    assert.ok(Math.abs(lowest-islandY)<.004)
    assert.ok(Math.abs(p.y-ground.at(p.x,p.z))<.012)
    assert.ok(open(p.x,p.z))
    assert.equal(offer()?.point,undefined)
    const [x,z]=[p.x,p.z]
    p.tick(.016,{forward:1,right:0,run:false,jump:false},p.heading,phys)
    assert.ok(Math.hypot(p.x-x,p.z-z)>.002)
  }
})

test('the ride is offered from the steps and decks, never from the ground beside a low slide',()=>{
  const p=new Walker(),life=new Life(),cam=new Chase()
  for(const q of slides){
    const pt=q.slide.sample(0),[x,z]=local(pt.x,pt.z,pt.heading,0,-.417)
    const y=phys.height(x,z)
    assert.ok(Math.abs(y-islandY)<.008)
    p.teleport(x,y,z,pt.heading+Math.PI)
    cam.place(pt.heading+Math.PI,.11)
    assert.equal(life.offer(p,cam,{phys},site,{selected:[]})?.point?.slide,undefined)
  }
})
