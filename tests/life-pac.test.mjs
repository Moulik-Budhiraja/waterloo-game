import test from 'node:test'
import assert from 'node:assert/strict'
import {local,inRing} from '../src/geo.ts'
import {storeys,entranceLevel,stopHeight} from '../src/levels.ts'
import {pacAt,pacPoint,redLower,redGrade} from '../src/union-plan.ts'
import {deckY} from '../src/links.ts'
import {gallery} from '../src/pac-section.ts'
import {pacSkin} from '../src/pac-skin.ts'
import {pacRoof} from '../src/pac-roof.ts'
import {Batch} from '../src/mesh.ts'
import {conflicts} from '../tools/survey/shell-conflicts.mjs'
import {drawWorld} from '../tools/survey/roof-model.mjs'
import {height} from '../tools/survey/roof-observations.mjs'
import {fitPose,project} from '../tools/survey/pose.mjs'
import {where,plan,phys,labels} from './world.mjs'
import {actions,approaches,rowRoutes} from './activity.mjs'
import {floor,walk} from './routes.mjs'

const l=where('PAC'),r=floor(l,1)
test('the PAC plans, public lift, linked landings and ramp profile use the same floor numbering',()=>{
  assert.deepEqual(storeys(l),[1,2,3])
  assert.equal(entranceLevel(l),2)
  for(const [i,y] of [1.485,5.009,8.333].entries()){
    const room=floor(l,i+1)
    assert.equal(room.lift.home,2)
    assert.deepEqual(room.lift.stops,[1,2,3])
    assert.ok(Math.abs(room.y-y)<.001&&Math.abs(l.b.base+stopHeight(l,i+1)+.025-y)<.001)
  }
  const span=plan.paths.find(p=>p.line.name==='PAC to SLC')
  assert.deepEqual(span.ends.map(e=>e.level),[2,2])
  for(const [d,y] of [[0,5.009],[2.06,5.009],[11.816,6.167],[13.917,6.167],[21.124,6.769],[23.169,6.769],[span.length,7.319]]){
    assert.ok(Math.abs(deckY(span,d)-y)<.001)
  }
  const route=[29.567,33.78].map(z=>[9.718,z,'PAC',1])
  walk(route)
  walk(route.reverse())
})

test('the lower corridor passes under the common wall of the raised lobby',()=>{
  for(const level of storeys(l))assert.deepEqual(conflicts(floor(l,level),true),[],'PAC '+level)
  const path=[[-2.189,29.651],[-2.189,35.186],[4.61,35.186],[4.61,46.013]].map(([x,z])=>[x,z,'PAC',1])
  for(const route of [path,path.toReversed()])walk(route,1,w=>{w.outdoor=phys.outdoor})
  // The same line is solid at the entrance level.
  const [x,z]=pacPoint(3.08,35.186)
  assert.ok(phys.walls.blocked(x,5.081,z,.145,1.33))
})

test('both arms of the Red South stair meet without an exposed patch of terrain at the diagonal joint',()=>{
  for(let d=.012;d<3.8;d+=.071)for(const delta of [-.53,-.02,0,.02,.53]){
    const [x,z]=pacPoint(-63.723-d-Math.max(0,delta),42.239-d+Math.min(0,delta))
    const y=redGrade(d,redLower)
    assert.ok(Math.abs(plan.floor(x,z)-y)<.01)
    assert.ok(plan.terrain.at(x,z)<y+.036)
    assert.ok(!phys.blocked(x,y+.13,z))
  }
})

test('climb and descend all three aisles at either side and enter every unoccupied bleacher seat',()=>{
  const stairs=r.stairs.filter(s=>s.level===1&&s.rise>3)
  assert.equal(stairs.length,6)
  for(const s of stairs){
    const [x,z]=r.toRoom(s.bottom),[u,v]=r.toRoom(s.top)
    const sign=Math.sign(v-z)
    const route=[[x,z-sign,'PAC',1],[u,v-sign*.427,'PAC',1]]
    walk(route)
    walk(route.reverse())
  }
  const bank=([x,z])=>Math.abs(x+17.663)<16.11&&Math.abs(z+5.132)<22.43
  const seats=actions(r).filter(a=>a.seat!==undefined&&bank(r.toRoom([a.x,a.z])))
  const guests=r.patrons.filter(p=>p.type==='seated'&&bank(r.toRoom(p.p)))
  // Count the retractable banks only. The upper gallery is separate.
  assert.equal(seats.length+guests.length,2*13*(10+16+16+10))
  assert.ok(seats.length>1200)
  for(const q of rowRoutes(r,seats,.259))assert.ok(q.positions.length,'seat '+q.centre)
})

test('the ball crosses each of the four hoops at rim height and returns to its free-throw line',()=>{
  const throws=actions(r).filter(a=>a.label==='Shoot a free throw')
  const balls=r.group.children.filter(b=>b.name==='basketball ball')
  assert.equal(throws.length,4)
  assert.equal(balls.length,4)
  for(const q of approaches(r,throws,.226)){
    assert.ok(q.positions.length)
    const {point:p,centre}=q
    const a=p.yaw-r.yaw
    const [x,z]=local(...centre,a,0,12.488-7.79)
    const ball=balls.find(b=>Math.hypot(b.position.x-centre[0],b.position.z-centre[1])<.5)
    const start=ball.position.clone()
    p.run()
    r.activity.tick(.25)
    assert.ok(Math.abs(ball.position.y-1.901)<.001)
    r.activity.tick(1.082)
    assert.ok(Math.hypot(ball.position.x-x,ball.position.z-z,ball.position.y-3.05)<.001)
    r.activity.tick(3.5)
    assert.ok(ball.position.distanceTo(start)<.001)
  }
})

test('court roofs, stair tower crowns and pool decks agree with withheld laser elevations at both detail levels',()=>{
  const checks=[[-41.4,-26.7,21.16],[3.75,18.9,21.13],[-41.41,18.9,21.14],[3.7,-26.8,21.12],
    [-23,-4,18.55],[-19,-21,18.35],[-15,14,18.35],[-48,-15,13.26],[-50,7,12.06],[-45,9,14.67],
    [7,-18,15.06],[10,-8,13.66],[15,8,11.45],[-22,24,15.09],[-28,-35,14.52],[-28,29,14.26],
    [-11,-31,15.32],[36,0,9.63],[49,7,9.63],[21,-17,9.66],[-51,28,8.57],[-48,-37,8.59],[-23,38,8.56]]
  const subset=Object.create(plan)
  subset.layouts=[l]
  for(const near of [true,false]){
    const {grid}=drawWorld(subset,near)
    let sum=0
    for(const [u,v,y] of checks){
      const [x,z]=pacPoint(u,v).map(q=>Math.floor(q*2))
      const mesh=grid.get(32*(x>>9)+(z>>9))
      const delta=height(mesh[(z&511)*512+(x&511)])-y
      assert.ok(Math.abs(delta)<.18,'roof height '+[u,v,delta])
      sum+=delta*delta
    }
    assert.ok(Math.sqrt(sum/checks.length)<.086)
    const m=new Batch()
    pacRoof(m,l.b.p.map(p=>pacAt(...p)),near)
    for(const i of m.indices){
      const x=m.positions[3*i],y=m.positions[3*i+1],z=m.positions[3*i+2]
      if(y<11.362)assert.ok(!inRing(x,z,gallery),'roof cuts the gallery at '+[x,y,z])
    }
  }
})

test('the south elevation projects onto the withheld corners from the Village to SLC walk',()=>{
  // E5X78gqf8D8 at 49 seconds. Fit a single camera to this pan using
  // independent laser corners and stair endpoints in the PAC frame.
  const points=[[-43.47,21.16,16.986,711,23],[-43.47,21.16,-24.884,311,182],
    [-43.47,21.16,-28.902,289,190],[-39.55,21.16,-24.884,353,188],
    [-60.427,3.138,42.857,995,546],[-60.427,6.529,42.857,995,304],
    [-60.072,3.139,16.976,311,467],[-55.831,4.984,16.976,423,411],
    [-63.813,3.14,17.061,179,467],[-67.523,1.462,17.061,39,530]]
  const held=[[-58.721,9.937,14.646,321,263],[-43.47,21.16,20.829,775,1],[-39.631,21.16,20.829,839,20],
    [-37.229,14.36,29.714,1077,161],[-43.38,14.563,20.917,773,159]]
  const pose=fitPose({width:1280,height:720,points,radial:true,
    initial:{eye:[-81,3,54],yaw:-.72,pitch:-.028,roll:0,focal:878,k1:.02}})
  assert.ok(pose.rms<4.6)
  const m=new Batch(),vertices=[]
  pacSkin(m,l,labels,true)
  for(const i of new Set(m.indices)){
    const [x,z]=pacAt(m.positions[i*3],m.positions[i*3+2])
    vertices.push([x,m.positions[i*3+1],z])
  }
  let sum=0
  for(const [x,y,z,u,v] of held){
    const d=p=>Math.hypot(x-p[0],y-p[1],z-p[2])
    const p=vertices.reduce((a,b)=>d(a)<d(b)?a:b)
    assert.ok(d(p)<.213,'missing roof feature '+[x,y,z])
    const [U,V]=project(pose,p)
    assert.ok(Math.hypot(U-u,V-v)<13,'projection error at '+[x,y,z])
    sum+=(U-u)**2+(V-v)**2
  }
  assert.ok(Math.sqrt(sum/held.length)<7.47)
})
