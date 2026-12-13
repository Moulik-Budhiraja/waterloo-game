import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4} from 'three'
import {Architecture} from '../src/buildings.ts'
import {Chase} from '../src/camera.ts'
import {guides,silverGuide} from '../src/field-guides.ts'
import {Life} from '../src/life.ts'
import {Walker,Physics} from '../src/physics.ts'
import {visitor,visitorId,visitorOpening,visitorUV,visitorY} from '../src/park-lake-plan.ts'
import {fitPose} from '../tools/survey/pose.mjs'
import {stationReference} from '../tools/park-lake-survey.mjs'
import {actions,rowRoutes} from './activity.mjs'
import {clearFloor} from './park-structure.mjs'
import {floor,SimulatedRooms,walk} from './routes.mjs'
import {plan,labels,navigation,where,site} from './world.mjs'

const l=where(visitorId),r=floor(l,1)
const routes=rowRoutes(r,actions(r),.161)
test('the former station roof and transoms agree with the south lawn photograph',()=>{
  const pose=fitPose(stationReference())
  assert.ok(pose.rms<4.5&&pose.heldRms<5.4)
  assert.equal(pose.heldResiduals.length,5)
  assert.ok(pose.heldResiduals.every(([u,v])=>Math.hypot(u,v)<6.4))
  assert.ok(pose.focal>1075&&pose.focal<1221)
  const [x,z]=visitorUV(pose.eye[0],pose.eye[2])
  assert.ok(x< -28&&x> -32&&z>10&&z<12)
})

test('the timber leaves swing clear of the west entrance and meet again over the sill',()=>{
  const shell=new Architecture(plan,labels)
  const [door]=l.doors
  assert.equal(l.doors.length,1)
  assert.equal(l.b.base,visitorY)
  for(const near of [true,false]){
    const model=shell.make(l,near)
    shell.live.set(l,model)
    assert.equal(model.panels.length,1)
    const [pair]=model.panels
    assert.equal(pair.height,visitorOpening.h)
    const p=new Walker()
    const move=(u,t)=>{
      const [x,z]=visitor(u,visitorOpening.door)
      p.teleport(x,r.y,z,0)
      shell.doors(p,t)
      for(const [i,part] of pair.parts.entries()){
        const side=i?1:-1
        const [x,z]=visitorUV(part.position.x,part.position.z)
        const angle=part.rotation.y-door.yaw
        const hinge=x+side*door.w*.25*Math.sin(angle)
        const along=z+side*door.w*.25*Math.cos(angle)
        assert.ok(Math.abs(hinge-visitorOpening.west+.012)<.001)
        assert.ok(Math.abs(along-visitorOpening.door-side*door.w*.5)<.001)
      }
    }
    move(-15,.34)
    assert.equal(pair.open,0)
    for(let i=0;i<10;i++)move(-11.723,1/36)
    assert.equal(pair.open,1)
    for(const part of pair.parts){
      const [x,z]=visitorUV(part.position.x,part.position.z)
      assert.ok(x< -9.87&&Math.abs(z-visitorOpening.door)>1)
    }
    move(-4,.31)
    assert.equal(pair.open,0)
  }
})

test('walk from the sheltered platform through the gallery to the desk and back',()=>{
  const to=visitorId
  walk([[-11.951,-1.373],[-8.52,-1.373,to,1],[-1.406,-1.372,to,1],[.326,-1.371,to,1],
    [.341,.818,to,1],[1.765,.812,to,1],[.358,.719,to,1],[.137,-1.411,to,1],[-8.91,-1.379,to,1],[-11.945,-1.377]],1,
    phys=>{phys.outdoor=site.physics.outdoor})
  assert.deepEqual(clearFloor(r),[])
  const nav=navigation(r,.154)
  assert.ok(nav.components[nav.main]>58)
  for(const z of r.zones)assert.equal(nav.component(z.p,.594),nav.main,z.name)
  assert.equal(routes.length,14)
  for(const {point,positions} of routes)assert.ok(positions.length>0,point.label)
})

function activate(option){
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels)
  const p=new Walker(),cam=new Chase(),life=new Life(),crowd={selected:[]},notes=[]
  rooms.enter(r)
  const [u,v,yaw]=option.positions[option.positions.length>>1]
  const [x,z]=r.world(u,v)
  p.teleport(x,r.y,z,yaw)
  cam.place(yaw,.118)
  const offer=()=>life.offer(p,cam,rooms,site,crowd)
  const use=()=>{
    life.act(p,cam,rooms,site,crowd,{engine:{tone(){},piano:(...args)=>notes.push(args)}})
    p.elapsed+=1
  }
  assert.equal(offer().point,option.point)
  use()
  return {physics,rooms,p,cam,life,notes,offer,use}
}

test('the desk distributes a lake walk with three navigable spreads',()=>{
  const option=routes.find(q=>q.point.book!==undefined)
  assert.equal(option.point.label,'Take a park guide')
  const {life,offer,use}=activate(option)
  assert.equal(life.reading.id,silverGuide)
  const book=guides[life.reading.id]
  assert.equal(book.title,'Around Silver Lake')
  assert.equal(book.pages.length,3)
  for(let i=0;i<3;i++){
    assert.equal(life.reading.spread,i)
    assert.equal(offer().label,i===2?'Close book':'Turn page')
    use()
  }
  assert.equal(life.reading.opened,undefined)
  assert.equal(offer().label,'Return book')
  use()
  assert.equal(life.reading,undefined)
})

test('gallery keys move to the notes in both phrases, and all chairs allow standing up again',()=>{
  const option=routes.find(q=>q.point.motion==='piano')
  const keys=r.group.children.find(v=>v.name==='Piano keys')
  assert.equal(keys.count,88)
  const keyHeight=n=>{
    const m=new Matrix4()
    keys.getMatrixAt(n-21,m)
    return m.elements[13]
  }
  const phrases=[]
  for(let j=0;j<2;j++){
    const {notes,life,p}=activate(option)
    assert.equal(life.motion,'piano')
    assert.equal(notes.length,12)
    const phrase=notes.map(([hz])=>Math.round(69+12*Math.log2(hz/440)))
    phrases.push(phrase)
    const onset=notes[1][3]
    const before=keyHeight(phrase[1])
    r.activity.tick(onset+.056,p)
    assert.ok(keyHeight(phrase[1])<before-.004)
    r.activity.tick(3,p)
    assert.ok(Math.abs(keyHeight(phrase[1])-before)<.0001)
    life.stand(p)
  }
  assert.notDeepEqual(...phrases)
  const seats=routes.filter(q=>q.point.seat!==undefined)
  assert.equal(seats.length,12)
  for(const q of seats){
    const {p,life,physics}=activate(q)
    assert.ok(life.seat)
    life.stand(p)
    assert.equal(life.seat,undefined)
    assert.ok(!physics.blocked(p.x,p.y+.14,p.z))
  }
})
