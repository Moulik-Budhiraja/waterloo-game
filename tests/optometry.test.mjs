import test from 'node:test'
import assert from 'node:assert/strict'
import {Chase} from '../src/camera.ts'
import {Physics,Walker} from '../src/physics.ts'
import {actions,approaches,standingY} from './activity.mjs'
import {createCanvas} from '@napi-rs/canvas'
import {Life} from '../src/life.ts'
import {lensImage} from '../src/optics-lesson.ts'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {where,phys,labels,plan,site} from './world.mjs'
import {review} from '../tools/survey/classroom-audit.mjs'
import {publicUse} from '../tools/survey/public-use.mjs'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'
import {Vector3} from 'three'
import {optometryShell,checkedProfile} from '../tools/survey/optometry-check.mjs'
import {sightlines,geometry} from '../tools/survey/sight.mjs'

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

test('the measured roof, curling parapets and 2026 addition agree with the laser and construction photo',()=>{
  // 85th percentile of roof returns within .61 m of each station. A
  // patch on an overhang can include hits from the lower surface too.
  const heights=[
    [-46,27,16.59],[-36,27,16.19],[-28,27,15.90],[-15,27,15.69],[-32,38.4,19.22],[-25,49.34,19.29],
    [14.05,41.32,18.66],[-2.87,43.33,15.68],[21.71,38.13,15.66],[8.034,-41.433,19.39],[30,-46,19.39],
    [4,-16.35,23.06],[41,4,23.12],[35,-21,23.1],[4,14,23.02],[25,-11,23.07],[23.81,10.14,29.47],
    [12.31,1.42,27.28],[10.137,-6.69,29.51],[9.86,8.516,29.48],[25.32,-6.62,29.49],[24.87,8.96,29.5],
    [18.53,.761,31.65],[46,-21.6,19.34],[38.1,-28.3,15.27],
    // The smaller fans, exhaust stacks and the curved ends of the
    // parapets each rise above the two adjacent decks.
    [13.641,-6.316,28.55],[25.059,.455,29.46],[18.503,7.524,29.45],[14.157,2.313,28.80],
    [14.198,-.831,28.09],[21.658,-3.525,28.25],[23.21,-1.555,28.97],[16.006,5.682,27.97],
    [14.589,-3.823,30.01],[15.914,-4.743,29.90],[25.384,-6.869,29.51],[13.373,11.661,29.45],
    [15.882,12.267,29.48],[19.61,12.26,29.47],[29.111,2.636,29.50],[19.71,-10.792,29.52],
    [6.398,2.598,29.51]
  ]
  const layers=optometryShell(),cast=geometry(layers)
  for(const [x,z,y] of heights){
    const d=cast(new Vector3(x,37,z),new Vector3(x,5,z),0)?.p.y
    assert.ok(Math.abs(d-y)<.149,'roof '+x+', '+z+' at '+d+' m, survey '+y)
  }
  const top=floor(l,4),vertices=top.m.positions
  let high=-Infinity
  for(let i=1;i<vertices.length;i+=3)high=Math.max(high,vertices[i]+top.y)
  assert.ok(high<23.042,'upper partitions protrude through the roof at '+high)
  const {score,profile}=checkedProfile(layers)
  assert.equal(score.count,53)
  assert.ok(score.rms<2.96&&score.p90<4.76,JSON.stringify(score))
  for(const q of profile)assert.ok(Math.abs(q.error)<6.76,JSON.stringify(q))
})

test('all four teaching rooms run the optics demonstrations from reachable lecterns',()=>{
  for(const f of [56,123,250])for(const d of [.47,.8,1.17,2,3,5]){
    const {image,scale}=lensImage(f,d*f)
    assert.ok(Math.abs(1/f-(1/image+1/(d*f)))<1e-9)
    assert.ok(Math.abs(image*1/(d*f)+scale)<1e-9)
    assert.equal(scale>0,d<1)
  }
  const old=globalThis.document
  const seen=[]
  try{
    globalThis.document={createElement:type=>{
      assert.equal(type,'canvas')
      const c=createCanvas(1024,544),g=c.getContext('2d'),print=g.fillText.bind(g)
      g.fillText=(msg,...args)=>{seen.push(msg);print(msg,...args)}
      return c
    }}
    const owners=[]
    for(const n of [1,3,4]){
      const r=floor(l,n),rooms=new SimulatedRooms(Object.create(phys),labels)
      rooms.live.set(r.l,r)
      rooms.enter(r)
      const p=new Walker(),cam=new Chase(),life=new Life(),crowd={selected:[]}
      const lecterns=actions(r).filter(q=>q.label==='Start presentation')
      assert.equal(lecterns.length,n===3?2:1)
      for(const {point,positions} of approaches(r,lecterns)){
        const [u,v,yaw]=positions[Math.floor(positions.length/2)]
        const [x,z]=r.world(u,v)
        p.teleport(x,standingY(r,u,v),z,yaw)
        cam.place(yaw,.14)
        const before=new Set(r.group.children)
        let surface
        for(const [i,title] of ['A converging lens','Finding the image plane','The magnifying glass',null].entries()){
          seen.length=0
          assert.equal(life.offer(p,cam,rooms,site,crowd)?.point,point)
          life.act(p,cam,rooms,site,crowd,{})
          surface??=r.group.children.find(q=>!before.has(q)&&q.material?.map?.isCanvasTexture)
          assert.ok(surface)
          const screen=r.screens.find(q=>Math.hypot(q.x-surface.position.x,q.z-surface.position.z)<.127)
          if(!i)owners.push(screen.owner)
          for(let j=0;j<35;j++){
            p.elapsed+=.05
            r.activity.tick(.05,p)
            if(screen.owner==='OPT 1129'&&j===12&&(i===0||i===3)){
              const rail=r.group.getObjectByName('Screen rail')
              assert.ok(surface.scale.y>.2&&surface.scale.y<.8)
              assert.ok(Math.abs(rail.position.y+surface.scale.y*(screen.h-.07)*.5-surface.position.y)<1e-5)
            }
          }
          if(title)assert.ok(seen.includes(title),title)
          else assert.deepEqual(seen,[])
          assert.equal(surface.visible,!!title)
        }
        assert.equal(point.label,'Start presentation')
      }
    }
    assert.deepEqual(owners.sort(),['OPT 1129','OPT 309','OPT 347','OPT 401'])
  }finally{
    if(old===undefined)delete globalThis.document
    else globalThis.document=old
  }
})

test('museum exhibits can be approached, inspected and released on both phone and desktop',()=>{
  const r=floor(l,1),world=Object.create(phys),rooms=new SimulatedRooms(world,labels)
  rooms.live.set(l,r)
  rooms.enter(r)
  const exhibits=actions(r).filter(q=>q.inspect)
  const wheels=r.group.getObjectByName('Museum trial wheels')
  assert.equal(exhibits.length,4)
  for(const ratio of [390/844,1080/648])for(const {point,positions} of approaches(r,exhibits)){
    const [u,v,yaw]=positions[Math.floor(positions.length/2)]
    const [x,z]=r.world(u,v)
    const p=new Walker(),cam=new Chase(),life=new Life(),crowd={selected:[]}
    cam.camera.aspect=ratio
    cam.camera.updateProjectionMatrix()
    p.teleport(x,world.height(x,z),z,yaw)
    cam.place(yaw,.06)
    cam.tick(0,p,world,true)
    assert.equal(life.offer(p,cam,rooms,site,crowd)?.point,point)
    const start=wheels.children[0].rotation.z
    life.act(p,cam,rooms,site,crowd,{})
    const tick=()=>{for(let i=0;i<30;i++){r.activity.tick(1/60,p);cam.tick(1/60,p,world)}}
    tick()
    assert.equal(cam.detail.blend,1,point.label)
    const item=point.inspect
    for(const i of [-1,1])for(const j of [-1,1]){
      const edge=new Vector3(item.x+i*item.width*.5*Math.cos(item.yaw),item.y+j*item.height*.5,
        item.z-i*item.width*.5*Math.sin(item.yaw)).project(cam.camera)
      assert.ok(Math.abs(edge.x)<1&&Math.abs(edge.y)<.9&&edge.z<1,point.label)
    }
    const rotation=(point.repeat?Math.PI/3:0)+start
    assert.ok(Math.abs(wheels.children[0].rotation.z-rotation)<1e-7)
    assert.ok(Math.abs(wheels.children[1].rotation.z+rotation)<1e-7)
    if(point.repeat)cam.rotate(31,0)
    else life.act(p,cam,rooms,site,crowd,{})
    tick()
    assert.equal(cam.detail.blend,0,point.label)
  }
})

test('the island ramps line up with both sidewalks, the entrance and the four photographed light standards',async()=>{
  const {optPoint}=await import('../src/optometry-plan.ts')
  const {optCrossing,optLights}=await import('../src/optometry-site.ts')
  const {optometryPhoto}=await import('../tools/survey/photos/optometry.mjs')
  const {project}=await import('../tools/survey/pose.mjs')
  const {pose}=optometryPhoto(),g=plan.terrain
  assert.equal(optCrossing.length,4)
  assert.equal(optLights.length,4)
  for(const [i,[u,v,h]] of optLights.entries()){
    const [x,z]=optPoint(u,v),y=g.at(x,z)
    const [a,b]=project(pose,[u,y+h,v])
    const [s,t]=[[598,19],[1070,77],[50,136],[1125,174]][i]
    assert.ok(Math.hypot(a-s,b-257.4-t)<7.2,'light '+i+' at '+[a,b-257.4])
    assert.ok(phys.blocked(x,y+.111,z,.139,1.42))
  }
  for(const u of [78.72,79.521,80.322]){
    for(const v of optCrossing)assert.equal(g.surface(...optPoint(u,v)),3)
    for(const v of [30.14,32.252,54.981,58.877])assert.equal(g.surface(...optPoint(u,v)),5)
    let y
    for(let v=26.86;v<61.49;v+=.161){
      const p=optPoint(u,v),h=g.at(...p)
      if(y!==undefined)assert.ok(Math.abs(h-y)<.055*.161,'slope at '+[u,v]+' was '+(h-y)/.161)
      y=h
      assert.ok(!phys.blocked(p[0],y+.127,p[1],.294,1.53))
    }
    const route=[[u,61.398],[u,27.278],[32.481,27.278],[32.481,18.32,'OPT',1]]
    walk(route,1,w=>w.outdoor=phys.outdoor)
    walk(route.toReversed(),1,w=>w.outdoor=phys.outdoor)
  }
  for(const uv of [[83,55],[87,50],[84.1,36.023],[88,39],[89,44.5]])assert.equal(g.surface(...optPoint(...uv)),5)
  for(const uv of [[69,45.11],[86.214,43.217],[45,44.509]])assert.equal(g.surface(...optPoint(...uv)),2)
})
