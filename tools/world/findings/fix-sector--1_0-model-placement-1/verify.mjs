// Run from the game root with node --test tools/world/findings/fix-sector--1_0-model-placement-1/verify.mjs
// Optional KML argument via UW_REFILL_KML checks the nine coordinates against a fresh map export.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Ray,Triangle,Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {where} from '../../../../tests/world.mjs'
import {floor,walk} from '../../../../tests/routes.mjs'
import {senate,senateLocal,needlesTurn} from '../../../../src/needles-plan.ts'
import {fixture} from '../../../../src/drinking-fountain.ts'
import {fountainShape} from '../../../../src/fountain-model.ts'
import {desks} from '../../../../src/health-furniture.ts'

const report=JSON.parse(readFileSync(new URL('placement.json',import.meta.url)))
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
const project=({lat,lon})=>[(lon+80.542)*80920,(43.47-lat)*111110]
const room=p=>floor(where(p.building),p.level)
function surfaces(r,visit){
  const t=new Triangle()
  for(const {positions,indices} of [r.m,r.glass]){
    for(let j=0;j<indices.length;j+=3){
      t.a.fromArray(positions,3*indices[j])
      t.b.fromArray(positions,3*indices[j+1])
      t.c.fromArray(positions,3*indices[j+2])
      if(t.a.y!==t.b.y||t.a.y!==t.c.y)visit(t)
    }
  }
}

test('Map points are not flush anchors at any of the four heights checked by the fountain tests',()=>{
  assert.equal(report.placement,null)
  assert.equal(report.pins.length,9)
  const file=process.env.UW_REFILL_KML
  if(file){
    const entries=[...readFileSync(file,'utf8').matchAll(/Description: ((?:STC |NH \(new\) ).*?)<br>Latitude: ([\d.]+)<br>Longitude: ([-\d.]+)\]/g)]
    assert.equal(entries.length,9)
    for(const {building,landmarks,lat,lon} of report.pins)
      assert.ok(entries.some(([,name,y,x])=>name.startsWith(building)&&landmarks.every(id=>name.includes(id))&&+x===lon&&+y===lat))
  }
  const hit=new Vector3()
  for(const p of report.pins){
    const r=room(p),[x,z]=project(p),[u,v]=r.toRoom([x,z])
    near(x,p.gameXZ[0]);near(z,p.gameXZ[1])
    assert.equal(r.items.entries.get('fountain')?.length??0,0)
    const probes=[.33,.65,.9,1.3].map(y=>({q:new Vector3(u,y,v),gap:Infinity}))
    surfaces(r,t=>{
      for(const a of probes)a.gap=Math.min(a.gap,t.closestPointToPoint(a.q,hit).distanceTo(a.q))
    })
    for(const {gap} of probes){
      near(gap,p.gap)
      assert.ok(gap>.003)
    }
  }
})

test('Use the synchronized model bounds, including the low edge below the cabinet',async()=>{
  const b=readFileSync(new URL('../../../../public/assets/fountain.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  const g=fountainShape(scene)
  g.computeBoundingBox()
  const {min,max}=g.boundingBox,m=report.currentMesh
  near(max.x-min.x,m.width);near(max.z,m.depth);near(min.z,0)
  near(min.y,m.bottom);near(max.y,m.top);near(max.y-min.y,m.height)
  near(fixture.width,m.width);near(fixture.depth,m.collisionDepth)
})

function bothWays(path,blocked=false){
  for(const points of [path,path.toReversed()]){
    if(blocked)assert.throws(()=>walk(points),/Cannot reach/)
    else walk(points)
  }
}

test('Projecting NH 3 to the nearby partition occupies the north elevator reserve',()=>{
  const p=report.pins.find(p=>p.building==='NH'&&p.level===3)
  const r=room(p),[u,v]=senateLocal(...r.toRoom(project(p)))
  const hit=new Vector3()
  function range(offset,sign){
    const [x,z]=senate(u+offset,v)
    const ray=new Ray(new Vector3(x,.75,z),new Vector3(sign*Math.sin(needlesTurn),0,sign*Math.cos(needlesTurn)))
    let d=Infinity
    surfaces(r,t=>{
      if(ray.intersectTriangle(t.a,t.b,t.c,false,hit))d=Math.min(d,ray.origin.distanceTo(hit))
    })
    return d
  }
  const back=range(0,-1),face=v-back
  near(back,p.gap)
  const test=report.needlesProjection
  near(u,test.northUV[0]);near(face,test.northUV[1])
  // The jamb only spans part of the fixture width. Measure here and on axis.
  const edge=range(-.20,1)+back
  near(range(0,1)+back-fixture.depth,test.centreRemaining)
  function collisionSpan(){
    const blocked=d=>{
      const [x,z]=r.world(...senate(u-.20,face+d))
      return r.barriers.blocked(x,r.y+.75,z,0,.001)
    }
    assert.ok(!blocked(1))
    function boundary(sign){
      for(let k=1;k<=12000;k++){
        const d=1+sign*k/10000
        if(blocked(d))return d
      }
      assert.fail('Missing barrier at the jamb section')
    }
    return boundary(1)-boundary(-1)
  }
  near(collisionSpan(),test.collisionBefore,.0003)
  near(edge,test.span);near(edge-fixture.depth,test.remaining)
  assert.ok(edge>1.5&&edge-fixture.depth<1.5)
  const centre=senate(u,face+fixture.depth/2)
  const args=[...centre,fixture.width,fixture.depth,needlesTurn,0]
  assert.ok(r.fits(...args,false))
  assert.equal(r.fits(...args),false)
  const lift=r.elevators.find(e=>e.name==='Needles Hall North')
  const [lu,lv]=senateLocal(...r.toRoom([lift.x,lift.z]))
  const reserve=r.reserved.find(b=>Math.abs(senateLocal(...b.p)[0]-lu)<.001)
  const [a,b]=senateLocal(...reserve.p)
  near(Math.sin(reserve.a-needlesTurn),0)
  assert.ok(Math.abs(u-a)+fixture.width/2<reserve.w/2)
  assert.ok(Math.abs(face+fixture.depth/2-b)+fixture.depth/2<reserve.d/2)
  const route=points=>points.map(([x,z])=>[...senate(x,z),'NH',3])
  const liftPath=route([[10,30.38],[12.7,30.38],[lu,30.38],[lu,lv]])
  const through=route([[10,30.38],[12.7,30.38],[14.034,30.38],[16,30.38],[17.78,30.38]])
  const insideLine=route([[10,30.38],[12.7,29.53],[14.034,29.53]])
  bothWays(liftPath);bothWays(through);bothWays(insideLine)
  // The test process alone gets a temporary instance. The game has no placement here.
  desks(r).fountain(...senate(u,face),needlesTurn)
  near(collisionSpan(),test.collisionAfter,.0003)
  bothWays(insideLine,true);bothWays(liftPath);bothWays(through)
})

test('Original STC hypothesis remains walkable from both sides despite the map discrepancy',()=>{
  const p=report.pins.find(p=>p.building==='STC'&&p.level===1)
  const r=room(p),s=report.scienceSection,[x,z]=s.localXZ
  const [wx,wz]=r.world(x,z),[px,pz]=project(p)
  near(wx,s.gameXYZ[0]);near(wz,s.gameXYZ[2]);near(r.y,s.gameXYZ[1])
  near(Math.hypot(wx-px,wz-pz),s.offset,.001)
  assert.ok(r.fits(x+fixture.depth/2,z,fixture.width,fixture.depth,Math.PI/2,0))
  const route=points=>points.map(([x,z])=>[x,z,'STC',1])
  const routes=[route([[-151.5,126.9],[-151.5,132],[-149.3,133.3],[-149.3,147.5]]),
    ...[-1,1].map(sign=>route([[-151.5,z+sign*.93],[-154.26,z+sign*.93],[-154.26,z+sign*2.86]]))]
  for(const path of routes)bothWays(path)
  const blocked=offset=>{
    const [a,b]=r.world(x+offset,z)
    return r.barriers.blocked(a,r.y+.14,b,.30,1.56)
  }
  assert.ok(!blocked(s.previousStandOff))
  desks(r).fountain(x,z,Math.PI/2)
  assert.ok(blocked(s.previousStandOff))
  assert.ok(!blocked(s.testedStandOff))
  let lo=.78,hi=.81
  for(let i=0;i<24;i++){
    const mid=(lo+hi)/2
    if(blocked(mid))lo=mid
    else hi=mid
  }
  near(hi,s.contactOffset,.00001)
  near(s.previousStandOff-hi,s.previousMargin,.00001)
  near(s.testedStandOff-hi,s.testedMargin,.00001)
  for(const path of routes)bothWays(path)
})
