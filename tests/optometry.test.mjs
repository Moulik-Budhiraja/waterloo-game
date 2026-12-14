import test from 'node:test'
import assert from 'node:assert/strict'
import {Chase} from '../src/camera.ts'
import {Physics,Walker} from '../src/physics.ts'
import {actions} from './activity.mjs'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {where,phys,labels,plan} from './world.mjs'
import {review} from '../tools/survey/classroom-audit.mjs'
import {publicUse} from '../tools/survey/public-use.mjs'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'
import {sightlines} from '../tools/survey/sight.mjs'

const l=where('OPT')

// Local coordinates measured along the axes of the four registered
// plan sheets. A missing level means an approach on the outdoor grade.
const routes={
 library:[[1.965,34.296,2],[5.841,34.296,2],[7.182,35.84,2],[7.182,38.68,2],[5.623,38.68,2]],
 stacks:[[7.221,36.882,2],[9.624,36.882,2],[9.624,47.803,2],[16.936,48.612,2],[16.921,51.251,2],[20.427,51.25,2],[20.621,42.836,2]],
 museum:[[-2.542,34.633,1],[-2.542,42.554,1],[-4.522,47.384,1],[-.073,47.384,1]],
 front:[[32.48,25],[32.48,18.43,1],[27,16,1],[16.63,15.98,1],[16.64,20.94,1]],
 cafe:[[23.11,29.11],[15.6,29.11,1],[9.6,29.12,1],[9.332,25.77,1],[9.36,22.213,1],[9.25,17.2,1],[14.6,17.15,1]],
 X:[[-46.68,34.43],[-46.68,27.91,2],[-40.6,27.88,2],[-36.05,27.912,2],[-29.082,27.912,1]],
 stairW:[[-29.083,27.912,1],[-35.99,27.912,2],[-42.393,27.84,2]],
 a1129:[[-40.64,34.32,1],[-40.64,39.24,1],[-40.031,38.471,1],[-22.06,38.471,2],[-21.672,39.505,2],[-18.32,39.505,2]],
 b1129:[[-40.56,43.289,1],[-40.53,50.45,1],[-22.057,50.45,2],[-21.59,49.388,2],[-18.173,49.388,2]],
 c347:[[15.48,15.442,3],[12.761,10.307,3],[14.898,8.656,3],[17.689,8.773,3],[17.689,-5.037,3],[16.72,-6.243,3]],
 d347:[[19.93,15.651,3],[22.616,10.307,3],[20.476,8.668,3],[17.69,8.74,3],[17.69,-5.124,3]],
 f309:[[3.45,-11.931,3],[.824,-11.932,3],[-.644,-12.437,3],[-4.642,-12.454,3]],
 f401:[[4.999,-3.761,4],[2.669,-3.761,4],[2.565,-5.926,4],[-1.882,-6.092,4]]
}
for(let n=1;n<=3;n++)routes['core'+n]=[[14.71,20.359,n],[14.71,24.728,n],[16.58,24.728,n],[16.58,23.59,n+1],[16.58,20.374,n+1]]
const arc=(a,n)=>[30.921+1.268*Math.cos(a),14.224+1.268*Math.sin(a),n]
routes.spiral=[arc(-1.041,1),...Array.from({length:13},(_,j)=>arc(-.173+4.762*j/12,j<7?1:2)),arc(5.55,2)]
test('OPT public entrances, reading rooms and teaching aisles work in both directions',()=>{
  for(const [name,route] of Object.entries(routes))for(const reverse of [false,true]){
    const p=route.map(([x,z,n])=>n?[x,z,'OPT',n]:[x,z])
    if(reverse){
      // The landing in the switchback belongs to the flight just taken.
      if(name.startsWith('core'))for(const j of [1,2])p[j][3]++
      if(name==='spiral')p[7][3]=2
      p.reverse()
    }
    const m=p.find(a=>a[2])[3]
    walk(p,m,w=>w.outdoor=phys.outdoor)
  }
})

test('the Optometry lift lands at each floor with the controls in reach',()=>{
  const w=new Physics(plan),s=new SimulatedRooms(w,labels),p=new Walker(),cam=new Chase()
  w.outdoor=phys.outdoor
  const r=floor(l,1)
  s.enter(r)
  p.teleport(r.lift.x,r.y,r.lift.z,0)
  for(const n of [2,3,4,1,4,3,2,1]){
    assert.ok(s.liftAvailable(p))
    s.choose(n,p,cam)
    assert.equal(s.active.level,n)
    assert.ok(s.liftAvailable(p))
  }
})

test('OPT capacity, every seat to every screen sample, and all public activities',()=>{
  const data=review(['OPT'])
  const expected={'309':72,'347':248,'401':90,'1129':135}
  assert.deepEqual(Object.fromEntries(data.map(q=>[q.id,q.actual])),expected)
  for(const q of data){
    assert.equal(q.projectors,1)
    assert.equal(q.expected,q.actual)
    assert.equal(q.terraces,({'1129':10,'347':13})[q.id]??1)
  }
  const views=sightlines('OPT')
  assert.equal(views.length,4)
  assert.equal(views.reduce((s,q)=>s+q.rays,0),545*9)
  for(const q of views)assert.deepEqual(q.blocked,[])
  let seats=0,controls=0
  for(let n=1;n<=4;n++){
    const r=floor(l,n),result=publicUse(r)
    assert.deepEqual(result.misses,[])
    assert.deepEqual(neighbouringSeats(r,.44).close,[])
    seats+=result.seats
    controls+=result.actions
  }
  assert.ok(seats>=500&&controls>=38)
  assert.ok(actions(floor(l,1)).some(q=>q.product==='coffee'))
  assert.ok(actions(floor(l,2)).some(q=>q.book!==undefined))
})

test('Lot X entry answers the desk call and releases from either side without trapping a visitor',()=>{
  const r=floor(l,2),p=new Walker()
  const button=actions(r).find(q=>q.label==='Call the Optometry desk')
  const gate=r.group.children.filter(q=>q.name==='Optometry vestibule leaf')
  const led=r.group.getObjectByName('Optometry visitor signal')
  const aperture=()=>gate[1].position.z-gate[0].position.z-.754
  const go=(u,v,n)=>{
    const [x,z]=r.world(u,v)
    p.teleport(x,r.y,z,0)
    for(let i=0;i<n;i++)r.activity.tick(.05,p)
  }
  assert.equal(gate.length,2)
  assert.ok(button?.run)
  const notes=[],start=led.material
  go(-46.99,27.051,200)
  assert.ok(aperture()<.05)
  button.run((f)=>notes.push(f))
  assert.equal(notes.length,3)
  go(-46.99,27.051,24)
  assert.notEqual(led.material,start)
  assert.ok(aperture()>1.5)
  go(-44.507,28.067,200)
  assert.ok(aperture()>1.5)
  go(-39.977,27.929,200)
  assert.equal(led.material,start)
  assert.ok(aperture()<.05)
  go(-42.969,27.929,12)
  assert.ok(aperture()>1.5)
  go(-39.977,27.929,200)
  go(-46.182,27.929,12)
  assert.ok(aperture()>1.5)
  go(-39.977,27.929,200)
  assert.equal(button.label,'Call the Optometry desk')
})
