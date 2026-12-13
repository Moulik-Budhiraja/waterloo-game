import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground} from './world.mjs'
import {boxRing,inRing,local,midpoint,winding,CENTER} from '../src/geo.ts'
import {edgeFrame} from '../src/layout.ts'
import {homeEntries} from '../src/city-homes.ts'
import {registerRoof,similarity} from '../tools/city-laser.mjs'
import {solvePitch,partition} from '../tools/city-pitch.mjs'
import {registered} from '../tools/city-profiles.mjs'
import laser from '../tools/city-laser.json' with {type:'json'}

test('off-axis roof returns separate a building displacement from its eave overhang',()=>{
  const yaw=.384,x0=12,z0=34,dx=.688,dz=-.533
  const p=boxRing(x0,z0,16,12,yaw)
  const points=[]
  for(let i=-80;i<80;i++)for(let j=-70;j<70;j++){
    const [x,z]=local(x0+dx,z0+dz,yaw,i*.162,j*.147)
    points.push({x,z,roof:Math.abs(i*.162)<8.259&&Math.abs(j*.147)<6.259,hold:(i+j)%5===0})
  }
  const fit=registerRoof(p,points)
  assert.ok(fit&&Math.hypot(fit.dx-dx,fit.dz-dz)<.129)
  assert.ok(Math.abs(fit.dr-.259)<.086)
  const roof=boxRing(x0+fit.dx,z0+fit.dz,16+2*fit.dr,12+2*fit.dr,yaw)
  assert.ok(similarity(points,roof,true)>.977)
  assert.ok(similarity(points,boxRing(x0+fit.dx,z0+fit.dz,16,12,yaw),true)>similarity(points,p,true))
  assert.equal(registerRoof(p,points.filter(t=>t.roof)),undefined)
})

test('a continuous pitched roof stays whole while an attached garage has an independent ridge',()=>{
  const p=boxRing(0,0,16,12,0),samples=[],split=[]
  for(let x=-7.935;x<8;x+=.18)for(let z=-5.983;z<6;z+=.211){
    const y=5.31+2.16*(1-Math.abs(z)/6)
    samples.push({x,z,y});split.push({x,z,y:y-(x>2.23?2.64:0)})
  }
  const whole=solvePitch(p,samples,0)
  assert.ok(!whole.s&&Math.abs(whole.p[0]-5.31)<.038&&Math.abs(whole.p[2]-2.16)<.064)
  const {s:[angle,cut,main,low]}=solvePitch(p,split,0)
  assert.ok(Math.abs(main[0]-5.31)<.056&&Math.abs(low[0]-2.67)<.061)
  const [high,wing]=partition(p,angle,cut)
  assert.ok(Math.abs(winding(p)-winding(high)-winding(wing))<.052)
  assert.ok(inRing(4,1,wing)&&inRing(1,2,high))
})

test('registered residential roofs preserve the street opening and both garage thresholds',()=>{
  const buildings=data.blocks.filter(b=>b.city)
  const active=buildings.filter(b=>{
    const row=laser[b.id]
    const d=Math.hypot(...midpoint(b.p).map((x,i)=>x-CENTER[i]))
    return d<=1000&&row?.move&&registered(b.p,row,row.move)
  })
  assert.ok(active.length>=86)
  const split=buildings.filter(b=>b.city.wing)
  assert.ok(split.length>=49)
  for(const b of split){
    const c=b.city,{main,p,h,form}=c.wing
    assert.ok(Math.abs(winding(b.p)-winding(main)-winding(p))<.13)
    assert.ok(b.h>h&&Math.abs(winding(main))>38&&Math.abs(winding(p))>12)
    for(const ring of [main,p]){
      const eave=b.base+(ring===main?b.h-(c.form?.rise??0):h-(form?.rise??0))
      for(const e of edgeFrame(ring))for(const d of homeEntries(b,e)){
        const at=(u,v)=>local(e.x,e.z,e.yaw,d.x+u*d.w,v)
        assert.ok(eave-ground.at(...at(0,.16))>=2.376,'Insufficient roof height at '+b.id)
        assert.ok(Math.abs(d.x)+d.w*.5<=e.length*.5+.018,'Door spans a step at '+b.id)
      }
    }
  }
  for(const [id,n] of [[220675423,1],[220675428,2]]){
    const b=split.find(b=>b.id===id)
    assert.equal(b.levels,2)
    assert.equal(b.city.wing.levels,1)
    const garage=edgeFrame(b.city.wing.p).flatMap(e=>homeEntries(b,e)).filter(d=>d.garage)
    assert.equal(garage.length,n)
    assert.ok(Math.abs(b.h-7.51)<.421)
  }
})
