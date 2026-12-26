import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {data,venues,ground,phys,plan,site,where} from './world.mjs'
import {bounds,local,segments,inRing,distSq} from '../src/geo.ts'
import {footprint,insideDistance} from '../src/layout.ts'
import {graduateFloor} from '../src/graduate-steps.ts'
import {envGround} from '../src/environment-plan.ts'
import {mlGround} from '../src/languages-plan.ts'
import {porterFloor} from '../src/porter-plan.ts'
import {stepHeight} from '../src/math-plan.ts'
import {redFloor} from '../src/union-plan.ts'
import {westLanding} from '../src/west-plan.ts'
import {couttsTread} from '../src/coutts-steps.ts'
import {stadiumFloor} from '../src/grounds.ts'
import {plazaFloor,platforms} from '../src/rail-line.ts'
import {m3Apron} from '../src/m3-plan.ts'
import {healthCourt} from '../src/health-plan.ts'

test('floor queries keep each surveyed approach, court and transit platform above or below the terrain',()=>{
  const approaches=[
    [96.5,29,graduateFloor],[-32.5,202,envGround],[-46.5,105.5,mlGround],[-20.5,22.5,porterFloor],
    [-157.5,-186.5,stepHeight],[-316.5,-193.5,redFloor],[-358,216,westLanding],[113,-5.5,couttsTread],
    [-630,-470,stadiumFloor],[149,-472.5,plazaFloor],[-164.5,-329.5,m3Apron],[-317,-404,healthCourt]
  ]
  for(const [x,z,survey] of approaches){
    const base=ground.finished(x,z)
    const y=survey(x,z,survey===m3Apron||survey===healthCourt?base:ground)
    assert.ok(Number.isFinite(y)&&y!==base,survey.name)
    assert.equal(plan.floor(x,z),y,survey.name)
  }
  for(const s of platforms)assert.equal(plan.floor(s.cx,s.cz),s.deck(0),s.name)
})

test('the ground is cut away under public floors across tile boundaries',async()=>{
  const byTile=new Map()
  let checked=0,sloping=0
  for(const {b} of venues) {
    const [x0,z0,x1,z1]=bounds(b.p)
    let n=0
    for(let x=x0+.37;x<x1;x+=1.27)for(let z=z0+.43;z<z1;z+=1.27){
      if(!footprint(b,x,z)||insideDistance(x,z,b.p)<.549||b.holes?.some(q=>insideDistance(x,z,q)<.55))continue
      const i=Math.floor(x/256),j=Math.floor(z/256),k=i+'_'+j
      if(!byTile.has(k))byTile.set(k,[])
      const samples=byTile.get(k)
      samples.push([Math.floor((x-256*i)*6+2),Math.floor((z-256*j)*6+2),b.name])
      if(ground.surface(x,z)!==8)assert.fail('Missing indoor floor in '+b.name+' at '+x+', '+z)
      if(ground.at(x,z)>b.base+.05)sloping++
      n++;checked++
    }
    assert.ok(n>2,'No public area in '+b.name)
  }
  assert.ok(sloping>300,'The test should exercise sloped sites')
  assert.ok(checked>45000)
  const g=createCanvas(1540,1540).getContext('2d')
  for(const [key,samples] of byTile){
    const texture=await loadImage(readFileSync(new URL('../public/assets/land/'+key+'.png',import.meta.url)))
    g.clearRect(0,0,1540,1540);g.drawImage(texture,0,0)
    const tile=g.getImageData(0,0,1540,1540).data
    for(const [x,z,name] of samples){
      const alpha=tile[4*(x+1540*z)+3]
      if(alpha>3)assert.fail('Terrain over floor in '+name+' on tile '+key+' at '+x+', '+z)
    }
  }
})
test('no terrain holes on public paths away from buildings',()=>{
  let n=0
  for(const r of data.streets)if(!r.sky&&r.type==='foot'){
    for(const [a,,length,angle] of segments(r.p))for(let d=.2;d<length;d+=3){
      const [x,z]=local(...a,angle,d,0)
      if(Math.hypot(x+21.24,z-30.51)>999)continue
      if(ground.surface(x,z)===8){
        const found=venues.some(({b})=>footprint(b,x,z)||insideDistance(x,z,b.p)<.65)
        assert.ok(found,'Hole near '+x+', '+z)
      }
      n++
    }
  }
  assert.ok(n>3000)
})
test('plaza parking follows the storefronts and vehicle roofs keep the camera out',()=>{
  let n=0
  for(const car of site.cars) {
    assert.ok(phys.blocked(car.x,car.y+.5,car.z,.11,.26,true),'Camera inside car')
    assert.ok(phys.blocked(car.x,car.y+1.31,car.z,.119,.21,true),'Camera through roof')
    const [u,v]=local(0,0,-.462,car.x-345,car.z+253)
    if(u> -36&&u<29&&v>3&&v<9){
      n++
      assert.ok(Math.abs(Math.cos(car.a-.462))>.997)
      assert.equal(ground.surface(car.x,car.z),5)
    }
  }
  assert.ok(n>=7)
})
