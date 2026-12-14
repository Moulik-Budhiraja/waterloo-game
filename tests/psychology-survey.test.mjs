import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {archive} from '../tools/survey/registration-3d.mjs'
import {psychology} from '../tools/survey/photos/psychology.mjs'
import {project} from '../tools/survey/pose.mjs'
import {align} from '../tools/survey/bundle.mjs'
import {fitRadial,roomAxes} from '../tools/survey/tabletops.mjs'
import {psychologySkin} from '../src/psychology-skin.ts'
import {pasLocal} from '../src/psychology-plan.ts'
import {Batch} from '../src/mesh.ts'
import {where,labels} from './world.mjs'

test('The fourth aerial view and the other three courtyard checks fit both meshes',()=>{
  const model=JSON.parse(readFileSync(archive))[psychology.tag]
  const {poses}=align(model,psychology)
  const site=where('PAS')
  for(const close of [false,true]){
    const m=new Batch(),points=[]
    psychologySkin(m,new Batch(),site,labels,close)
    for(let i=0;i<m.positions.length;i+=3){
      const y=m.positions[i+1]
      if(y<17)continue
      const [x,z]=pasLocal(m.positions[i],m.positions[i+2])
      points.push([x,y,z])
    }
    const errors=[]
    for(const [t,x,y,z,u,v,key] of psychology.held){
      const curb=key==='R'||key==='S'
      // The test uses the cross-section at the top of the parapet.
      // The corner below it in the CAD wall layer has a different depth.
      const target=key==='R'?[30.45,18.072,16.78]:key==='S'?[42.39,18.072,4.86]:[x,y,z]
      let best=Infinity,p
      for(const q of points){
        const d=Math.hypot(...q.map((v,i)=>v-target[i]))
        if(d<best){best=d;p=q}
      }
      assert.ok(best<(curb?.218:.427),key+' missed roof edge by '+best)
      const [a,b]=project(poses[t],p)
      errors.push(Math.hypot(a-u,b-v))
    }
    assert.equal(errors.length,22)
    assert.ok(Math.max(...errors)<12,errors.join(', '))
    assert.ok(Math.sqrt(errors.reduce((s,e)=>s+e*e,0)/errors.length)<7.9,errors.join(', '))
  }
})

test('Furniture fit recovers size and centre despite a missing wedge, rotation and a shifted seed',()=>{
  const sample=roomAxes([1,-3,1,4],[35,58,105,58])
  assert.deepEqual(sample(3,2),[85,38])
  const inside=(x,z)=>{
    const a=Math.atan2(x-2,z-1)
    return Math.hypot(x-2,z-1)<.831*(1-.105*Math.cos(3*(a-.681)))&&Math.abs(a+.744)>.069
  }
  const fit=fitRadial(inside,1.676,1.182,1.793,false)
  assert.ok(Math.hypot(fit.x-2,fit.z-1)<.033)
  assert.ok(Math.abs(fit.r-.831)<.023)
})
