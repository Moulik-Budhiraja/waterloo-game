import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys,site} from './world.mjs'
import {inRing,local} from '../src/geo.ts'
import {shot} from '../src/park-games.ts'
import {sandBeds,sandCourts} from '../src/west-volleyball-plan.ts'

const floor=(x,z)=>ground.at(x,z)
const controls=[...new Set([...site.points.cells.values()].flat())]
const clear=([x,z])=>!phys.blocked(x,floor(x,z)+.12,z,.292,1.681)

test('all five sand courts align with the aerial net centres and have flat, unobstructed end zones',()=>{
  const surveyed=[[-229.47,94.57],[-229.94,355.85],[-725.31,-553.92],[-718.08,-539.73],[-711.34,-525.55]]
  const mapped=data.areas.filter(a=>a.sport==='beachvolleyball')
  assert.equal(sandCourts.length,surveyed.length)
  for(const {centre:[x,z],point,index} of sandCourts){
    assert.ok(Math.hypot(x-surveyed[index][0],z-surveyed[index][1])<.23)
    assert.equal(mapped.filter(a=>inRing(x,z,a.p)).length,1)
    assert.ok(!clear([x,z]),'net collision')
    for(const side of [-1,1]){
      assert.ok(!clear(point(side*5.067,0)),'end post collision')
      for(let i=-4;i<=4;i+=.44)for(let j=.427;j<=8.57;j+=.491)
        assert.ok(clear(point(i,j*side)),'court '+index+' clear at '+[i,j*side])
    }
  }
  for(const {centre,yaw,grade,w,d} of sandBeds)
    for(let u=-w/2;u<w/2;u+=.39)for(let v=-d/2;v<d/2;v+=.39){
      const p=local(...centre,yaw,u,v)
      assert.ok(Math.abs(floor(...p)-grade)<.011,'exposed sand at '+p)
      if(Math.abs(u)<w*.5-.42&&Math.abs(v)<d*.5-.42)assert.equal(ground.surface(...p),2)
    }
})

test('overhead sets clear the net, land in bounds, settle in sand and reset on both ends',()=>{
  for(const {centre,yaw,plays} of sandCourts)for(const play of plays){
    const [x,z]=play.origin
    const action=controls.find(c=>Math.hypot(c.x-x,c.z-z)<.012&&c.motion==='throw')
    assert.equal(action?.label,'Set a volleyball')
    assert.ok(clear([x,z]))
    const ball=site.group.children.find(q=>q.name==='volleyball ball'&&Math.hypot(q.position.x-x,q.position.z-z)<1)
    const first=ball.position.clone()
    const at=t=>shot(play,t,floor)
    const start=at(.25)
    const uv=p=>local(0,0,-yaw,p.x-centre[0],p.z-centre[1])
    const flight=play.flight
    const [u,v]=uv(at(.25+flight))
    assert.ok(Math.abs(u)<3.882&&Math.abs(v)<7.882&&v*play.side<0)
    const t=.25+flight*Math.abs(uv(start)[1])/(Math.abs(uv(start)[1])+Math.abs(v))
    assert.ok(at(t).y-floor(...centre)>2.651)
    action.run()
    for(let j=0;j<33;j++)site.tick(t/33,{x,z})
    assert.ok(ball.position.distanceTo(at(t))<.001)
    const land=at(.25+flight)
    assert.ok(land.y-floor(land.x,land.z)<.123)
    const end=at(4.809)
    assert.ok(Math.abs(uv(end)[1])<7.99)
    assert.ok(Math.abs(end.y-floor(end.x,end.z)-.119)<.002)
    site.tick(7,{x,z})
    assert.ok(ball.position.distanceTo(first)<.001)
  }
})
