import test from 'node:test'
import assert from 'node:assert/strict'
import {Camera,CubeTexture,Vector3} from 'three'
import {data,ground,phys,plan,site} from './world.mjs'
import {insideWorld,inRing,local,segments} from '../src/geo.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {beach,coveAt,fountain,lakeCrossings,plaza,plazaYaw,quay,sandRamps,sandStairs,silverLevel,stairY} from '../src/park-lake-plan.ts'
import {controlUV,jetHeading,jetMark} from '../src/park-spray.ts'
import {silverMirror,silverView,silverPlanarWeight} from '../src/park-water.ts'
import {parasols} from '../src/park-beaches.ts'
import {Air} from '../src/horizon.ts'
import {splashHours,spraySeason} from '../src/park-season.ts'
import {splashButton} from '../src/park-splash.ts'

const lake=data.areas.find(a=>a.name==='Silver Lake').p
const free=([x,z])=>!phys.wet(x,z)&&!phys.blocked(x,phys.height(x,z)+.152,z,.295,1.591)
const points=[...new Set([...site.points.cells.values()].flat())]

test('all eight lakeside spans carry a walkable surface between their shore landings',()=>{
  let overWater=0,metres=0
  for(const q of lakeCrossings){
    const line=data.streets.find(s=>s.bridge&&Math.hypot(s.p[0][0]-q.p[0][0],s.p[0][1]-q.p[0][1])<.08)
    assert.ok(line&&line.w>2.01&&line.p.length===q.p.length)
    for(const side of [-.31,0,.31]){
      let before
      for(const [a,,length,angle] of segments(q.p)){
        const n=Math.ceil(length/.164)
        for(let j=0;j<=n;j++){
          const [x,z]=local(...a,angle,j*length/n,side),y=phys.height(x,z)
          assert.ok(free([x,z]),'blocked '+q.kind+' at '+[x,z])
          assert.ok(insideWorld(x,z))
          assert.ok(y>silverLevel+1.302&&Math.abs(y-plan.floor(x,z))<.002)
          if(before!==undefined)assert.ok(Math.abs(before-y)<.091,'step at '+[x,z,y,before])
          before=y
          if(!side){
            if(j!==n)metres+=length/n
            if(inRing(x,z,lake))overWater++
            assert.ok(y>ground.at(x,z)-.027,'buried bridge '+[x,z])
          }
        }
      }
    }
  }
  assert.ok(overWater>733&&metres>320)
})

test('the stepped cascade, both side lanes and all five beach approaches have continuous routes',()=>{
  const routes=[[.17,-33.41,-4.141,0],[-19.08,-33.41,-27.297,0],[-35.92,-33.41,-27.297,0],
    [-4.213,4.906,23.446,0],[4.532,4.906,23.446,0]]
  for(const u of sandStairs.concat(sandRamps)){
    const {wall,edge}=coveAt(u)
    routes.push([u,wall-2.6,Math.min(edge-.641,wall+3.34),1])
  }
  for(const [u,from,to,shore] of routes){
    const levels=new Set()
    for(const lane of [-.216,0,.216]){
      let previous
      for(let v=from;v<to;v+=.047){
        const p=fountain(u+lane,v),y=phys.height(...p)
        assert.ok(free(p),'blocked stair '+[u+lane,v])
        if(previous!==undefined)assert.ok(Math.abs(previous-y)<.168,'sudden step '+[u,v,previous,y])
        if(!shore)assert.ok(Math.abs(y-stairY(v))<.054,'grade mismatch '+[u,v,y])
        if(!lane)levels.add(Math.round(100*y))
        previous=y
      }
    }
    if(shore)assert.ok(levels.has(Math.round(100*beach)))
    else assert.ok(levels.size>=6)
  }
  assert.equal(parasols.length,12)
  for(const [u,v] of parasols){
    assert.ok(!free(fountain(u,v)))
    assert.equal(plan.floor(...fountain(u,v)),beach)
  }
})

test('the spray button meets the pushing hand and starts a timed sequence',()=>{
  const spray=site.group.getObjectByName('Silver Lake jets and mist')
  const control=points.find(q=>q.label==='Start the splash jets')
  assert.ok(control&&free(jetMark)&&Math.abs(phys.height(...jetMark)-quay)<.005)
  const check=local(...jetMark,jetHeading,-.28,.49),button=fountain(...controlUV)
  assert.ok(Math.hypot(check[0]-button[0],check[1]-button[1])<.015)
  const life=new Life(),p=new Walker(),cam=new Chase()
  const [x,z]=jetMark,yaw=Math.PI+jetHeading
  p.teleport(x,quay,z,yaw)
  cam.place(yaw,.1)
  assert.equal(life.offer(p,cam,{phys},site,{selected:[]})?.point,control)
  life.act(p,cam,{phys},site,{selected:[]},{})
  assert.equal(life.motion,'push')
  assert.ok(spray.geometry.attributes.position.count>7400)
  for(const a of Object.values(spray.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
  site.tick(.22,p)
  const {burst,clock}=spray.material.uniforms,start=clock.value
  assert.ok(spray.visible&&burst.value<.02)
  site.tick(.61,p)
  assert.ok(burst.value>.99&&clock.value>start+.58)
  site.tick(22,p)
  assert.ok(burst.value<.02)
  site.tick(.04,{x:0,z:0})
  assert.equal(spray.visible,false)
})

test('automatic splash hours stop after Labour Day while both manual activators work in winter',()=>{
  const date=(month,day,hour=12,year=2026)=>({year,month,day,hour})
  assert.ok(!spraySeason(date(4,30))&&spraySeason(date(5,1)))
  assert.ok(spraySeason(date(9,30))&&!spraySeason(date(10,1)))
  assert.ok(!splashHours(date(5,31))&&splashHours(date(6,1,10)))
  assert.ok(!splashHours(date(6,7,9.999))&&!splashHours(date(7,9,19)))
  assert.ok(splashHours(date(9,7,18.999))&&!splashHours(date(9,8)))
  assert.ok(splashHours(date(9,1,15,2025))&&!splashHours(date(9,2,12,2025)))
  const previous=site.gfx.air
  try{
    site.gfx.air={localDate:date(12,9),snowpack:{value:.8},toSun:{value:{y:.32}}}
    const fountain=site.group.getObjectByName('Silver Lake jets and mist')
    const splash=site.group.getObjectByName('Waterloo Park spray')
    const move=([x,z],dt)=>site.tick(dt,{x,z})
    move(jetMark,25)
    assert.equal(fountain.material.uniforms.enabled.value,0)
    assert.ok(fountain.visible)
    points.find(q=>q.label==='Start the splash jets').run()
    move(jetMark,.73)
    assert.equal(fountain.material.uniforms.enabled.value,1)
    move(splashButton,25)
    assert.equal(splash.visible,false)
    points.find(q=>q.label==='Start the water jets').run()
    move(splashButton,.43)
    assert.ok(splash.visible&&splash.count>450)
    move(splashButton,24)
    assert.equal(splash.visible,false)
    site.gfx.air.localDate=date(7,17)
    site.gfx.air.snowpack.value=0
    site.gfx.air.toSun.value.y=.63
    move(splashButton,.04)
    assert.ok(splash.visible)
    move(jetMark,.04)
    assert.equal(fountain.material.uniforms.enabled.value,1)
  }finally{
    site.gfx.air=previous
  }
})

test('the lake fades to the sky probe before the reflected dome clips on ascent',()=>{
  assert.equal(silverPlanarWeight(silverLevel+17),1)
  let previous=1
  for(let h=18;h<=75;h++){
    const weight=silverPlanarWeight(silverLevel+h)
    assert.ok(weight<=previous&&previous-weight<.05)
    previous=weight
  }
  assert.equal(previous,0)
  assert.equal(silverPlanarWeight(202),0)
})

test('Silver Lake has a level waterline and keeps live reflection work local to the waterfront',()=>{
  for(const [x,z] of [[1004,435],[1101,421],[1241,423]]){
    assert.ok(phys.wet(x,z)&&ground.at(x,z)<silverLevel-.1)
  }
  for(const p of [fountain(.19,.33),fountain(.16,37.75)])assert.ok(!free(p))
  assert.equal(phys.height(...fountain(.19,.33)),plaza)
  const view=new Vector3(1087.094,quay+1.72,376.925)
  assert.ok(free([view.x,view.z]))
  assert.ok(silverView(lake,view,new Vector3(.36,-.1,.928)))
  assert.ok(!silverView(lake,new Vector3(12,3,224),new Vector3(1,0,0)))
  assert.ok(!silverView(lake,new Vector3(1107,1,304),new Vector3(0,0,-1)))
  const sky=new CubeTexture(),camera=new Camera(),air=new Air()
  for(const mobile of [true,false]){
    const surface=silverMirror(plan,camera,mobile,sky,{value:0},air)
    assert.equal(surface.material.uniforms.cube.value,sky)
    for(const key of ['toSun','wind','twilight','wetness'])assert.equal(surface.material.uniforms[key],air[key])
    assert.ok(surface.geometry.attributes.position.count>=97)
    assert.ok(surface.position.y===silverLevel)
    if(mobile)assert.ok(!surface.isReflector)
    else assert.ok(surface.getRenderTarget().width<=512)
    surface.geometry.dispose()
    surface.material.uniforms.surfaceNoise.value.dispose()
    if(mobile)surface.material.dispose()
    else surface.dispose()
  }
  sky.dispose()
})

test('the ION tracks clear the freight crossover and use different tracks through Erb and Caroline',()=>{
  const [south,north]=[true,false].map(dir=>site.tracks.find(q=>q.south===dir))
  for(const t of [south,north]){
    assert.ok(t.length>2900)
    for(const q of [t.sample(0),t.sample(t.length)])assert.ok(!insideWorld(q.x,q.z,-60))
    const end=t.nearest(1357.2,633.1)
    let count=0
    for(let d=t.nearest(948,496);d<end+6;d+=2.011){
      const q=t.sample(d),other=t===south?north:south
      const a=other.sample(other.nearest(q.x,q.z)),gap=Math.hypot(a.x-q.x,a.z-q.z)
      assert.ok(gap>4.07&&gap<8.53,'track gap '+gap+' at '+[q.x,q.z])
      assert.ok(Math.abs(q.grade)<.06)
      count++
    }
    assert.ok(count>197)
  }
  assert.ok(south.sample(south.length).z-north.sample(north.length).z>162)
})
