import assert from 'node:assert/strict'
import test from 'node:test'
import {Camera,CubeTexture} from 'three'
import {Chase} from '../src/camera.ts'
import {local,segments} from '../src/geo.ts'
import {mill,millDeck,silverLevel,visitor,visitorSteps,visitorY} from '../src/park-lake-plan.ts'
import {beds,crest,fallHeight,spillPath,tailLevel,weirName} from '../src/park-weir-plan.ts'
import {silverMirror} from '../src/park-water.ts'
import {data,phys,plan,site} from './world.mjs'

const free=(x,z)=>!phys.wet(x,z)&&!phys.blocked(x,phys.height(x,z)+.145,z,.29,1.59)
test('every stone in the curved crest shares its corners with the adjacent block',()=>{
  const lake=data.areas.find(q=>q.name==='Silver Lake')
  const pool=data.areas.find(q=>q.name===weirName)
  for(const [i,[x,z]] of crest.entries()){
    assert.ok(lake.p.some(([u,v])=>Math.hypot(u-x,v-z)<.01))
    if(i>=6)assert.ok(pool.p.some(([u,v])=>Math.hypot(u-x,v-z)<.01))
    if(i===0||i===beds.length)continue
    for(const distance of [-.793,0,.592]){
      const [u,v]=beds[i-1].at(1,distance),[a,b]=beds[i].at(0,distance)
      assert.ok(Math.hypot(a-u,b-v)<.002)
    }
  }
})

test('upper and lower water planes have separate surveyed levels and use one reflection',()=>{
  assert.ok(fallHeight>1.44&&fallHeight<1.56)
  for(const [x,z,y] of [[1283.15,490.008,silverLevel],[1280.36,492.28,silverLevel],
    [1284.61,498.214,tailLevel],[1293.2,505.12,tailLevel],[1289.71,492.486,tailLevel]]){
    assert.ok(phys.wet(x,z))
    assert.ok(phys.height(x,z)<y-.131)
  }
  const sky=new CubeTexture()
  for(const mobile of [false,true]){
    const mirror=silverMirror(plan,new Camera(),mobile,sky,{value:0})
    const geo=mirror.geometry,p=geo.getAttribute('position')
    let bottom=0
    for(let i=0;i<p.count;i++){
      const h=p.getZ(i)+mirror.position.y
      if(h<silverLevel-.02)bottom++
      assert.ok(Math.min(Math.abs(h-silverLevel),Math.abs(h-tailLevel))<.001)
    }
    assert.equal(bottom,data.areas.find(q=>q.name===weirName).p.length)
    for(let i=0;i<geo.index.count;i+=3){
      const y=p.getZ(geo.index.getX(i))
      for(let j=1;j<3;j++)assert.equal(p.getZ(geo.index.getX(i+j)),y)
    }
    geo.dispose()
    mirror.material.uniforms.surfaceNoise.value.dispose()
    if(mobile)mirror.material.dispose()
    else mirror.dispose()
  }
  sky.dispose()
})

test('water accelerates down the ledge into the moving foam and is culled when away from the mill',()=>{
  const stream=site.group.getObjectByName('Mill falls')
  const stone=site.group.getObjectByName('Mill dam')
  const geo=stream.geometry,p=geo.getAttribute('position'),flow=geo.getAttribute('water')
  assert.equal(p.count,flow.count)
  assert.ok(stone.geometry.getAttribute('position').array.every(Number.isFinite))
  let descents=0,foam=0,full=0
  for(let i=0;i<p.count;i++){
    const f=flow.getW(i),t=flow.getY(i)
    if(f===1){foam++;continue}
    if(t!==0)continue
    let last=0
    for(let j=1;j<=10;j++){
      const diff=p.getY(i+j-1)-p.getY(i+j)
      assert.ok(diff>last&&flow.getW(i+j)===0)
      last=diff
    }
    if(p.getY(i)-p.getY(i+10)>1.43)full++
    descents++
  }
  assert.ok(descents>87&&full>20&&foam>290)
  const clock=stream.material.uniforms.clock.value
  site.tick(.125,{x:1278.17,z:498.474})
  assert.ok(stream.visible&&stream.material.uniforms.clock.value>clock+.12)
  site.tick(.1,{x:0,z:0})
  assert.ok(!stream.visible)
})

test('the lower trail, upper parapet and whole mill viewing platform are unobstructed',()=>{
  const cliff=[[1262.6,505.25],[1273.89,506.08],[1282.15,508.81],[1296.67,515.79],[1301.19,514.18],[1304.18,509.39]]
  for(const route of [spillPath,cliff])for(const [a,,d,t] of segments(route)){
    for(const k of [-.45,0,.45])for(let s=.01;s<d;s+=.15){
      const [x,z]=local(...a,t,s,k),y=phys.height(x,z)
      assert.ok(free(x,z),'blocked at '+[x,z])
      assert.ok(Math.abs(phys.height(...local(...a,t,s+.15,k))-y)<.076)
    }
  }
  for(let u=-5.3;u<=9.6;u+=.4)for(let v=-11.692;v<= -7.454;v+=.37){
    const [x,z]=mill(u,v)
    assert.ok(free(x,z),'rail crossing the overlook at '+[u,v])
    assert.ok(Math.abs(phys.height(x,z)-millDeck)<.01)
  }
  const x=1278.172,z=498.474,p={x,z,y:phys.height(x,z),running:0}
  const cam=new Chase()
  cam.place(Math.atan2(x-1284.46,z-493.37),.143)
  cam.tick(0,p,phys,true)
  assert.ok(cam.arm>2.671&&cam.arm<3.588)
})

test('the station veranda has three shallow risers to the lawn and a level route to the trail',()=>{
  for(const u of [-19.84,-16.191,-11.248]){
    let previous=visitorY
    for(const v of visitorSteps){
      const [x,z]=visitor(u,v+.071)
      const y=plan.floor(x,z)
      assert.ok(Math.abs(y-previous+.122)<.002)
      previous=y
    }
    assert.ok(Math.abs(plan.floor(...visitor(u,1.71))-previous)<.128)
  }
  for(let v=-5.33;v<.231;v+=.141){
    const [x,z]=visitor(-11.124,v)
    assert.ok(free(x,z)&&Math.abs(plan.floor(x,z)-visitorY)<.009)
  }
})
