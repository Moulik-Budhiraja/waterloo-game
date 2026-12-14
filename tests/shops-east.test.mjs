import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {align} from '../tools/survey/bundle.mjs'
import {project} from '../tools/survey/pose.mjs'
import {archive} from '../tools/survey/registration-3d.mjs'
import {eastPass} from '../tools/survey/photos/university-shops.mjs'
import {eastHeight} from '../tools/shops-verify.mjs'
import {Batch} from '../src/mesh.ts'
import {local} from '../src/geo.ts'
import {east,eastYaw,PIZZA,SHINWA} from '../src/plaza.ts'
import {arcadeFacade} from '../src/arcade.ts'
import {ground,where,phys,site} from './world.mjs'

const {poses}=align(JSON.parse(readFileSync(archive))[eastPass.tag],eastPass)
const toEast=(x,z)=>local(0,0,-eastYaw,x-345,z+253)
function boards(id){
  const l=where(id),d=l.doors[0],e=l.edges[d.edge]
  const m=new Batch(),panels={}
  const signs={sign(m,title,x,y,z,w,h){
    const [a,b,c]=m.world(x,y,z),[u,v]=toEast(a,c)
    panels[title]={x:u,y:b,z:v,w,h}
  }}
  m.frame(e.x,l.b.base,e.z,e.yaw,()=>arcadeFacade(m,new Batch(),l,e,signs))
  return panels
}

test('160 University · pizza cabinet and recessed restaurant sign in the reserved view',()=>{
  function corners({x,y,z,w,h},keys){
    return Object.fromEntries(keys.map((key,i)=>[key,[x+(i%2-.5)*w,y+(i<2?.5:-.5)*h,z]]))
  }
  const marks={
    ...corners(boards(SHINWA)['Shinwa Asian Cuisine'],[...'abcd']),
    ...corners(boards(PIZZA)['CAMPUS PIZZA'],[...'efgh'])
  }
  // Keep both ends of the approach in addition to the held-out frame.
  for(const [i,n,limit]of [[eastPass.test,8,5.4],[277000,8,5.2],[287750,6,8.4]]){
    const errors=[]
    for(const [key,p] of Object.entries(marks)){
      const found=eastPass.obs[i][key]
      if(!found)continue
      const [u,v]=project(poses[i],p)
      errors.push(Math.hypot(found[0]-u,found[1]-v))
    }
    assert.equal(errors.length,n)
    const rms=Math.sqrt(errors.reduce((s,e)=>s+e*e,0)/n)
    assert.ok(rms<limit,i+' has '+rms+' px RMS error')
  }
})

test('160 University · full roof at both detail levels, including the change in ridge height',()=>{
  for(const near of [true,false]){
    const height=eastHeight(near)
    for(let x=-35.975;x<60.796;x+=.152)for(let z=-18.75;z<(x<24.93?3.301:9.978);z+=.158){
      assert.ok(height(x,z)>12.018,'gap at '+[x,z])
    }
    // Classified points on both sides of the step and along all five slopes.
    for(const [x,z,y]of [[-33.939,.114,12.97],[-24.058,-12.192,13.82],[-12.131,-4.085,14.02],
      [22.86,-3.866,13.94],[31.899,-11.094,15.14],[37.336,-6.779,16.49],
      [32.104,1.933,14.01],[57.09,7.079,14.35],[37.977,7.907,15.44]]){
      assert.ok(Math.abs(height(x,z)-y)<.077,[x,z,height(x,z),y])
    }
  }
})

test('160 University · walk the camera route and reach every seat from Campus Pizza',()=>{
  for(const {eye:[u,,v]}of Object.values(poses)){
    const [x,z]=east(u,v)
    assert.ok(!phys.blocked(x,ground.at(x,z)+.081,z,.305),'blocked at '+[x,z])
  }
  const seats=[...new Set(site.points.around(...east(-33,7),8))].filter(a=>{
    const [x,z]=toEast(a.x,a.z)
    return x>-37&&x<-29&&z>3.623&&z<10.7&&a.seat!==undefined
  })
  assert.equal(seats.length,24)
  const step=.122,width=114,height=81,seen=new Uint8Array(width*height),queue=[]
  const distance=seats.map(()=>Infinity)
  function visit(i,j){
    if(i<0||i>=width||j<0||j>=height)return
    const idx=j*width+i
    if(seen[idx])return
    seen[idx]=1
    const [x,z]=east(-37.1+step*i,1.087+step*j)
    if(phys.blocked(x,ground.at(x,z)+.081,z,.305)||ground.surface(x,z)===1)return
    for(const [k,a]of seats.entries())distance[k]=Math.min(distance[k],Math.hypot(x-a.x,z-a.z))
    queue.push([i,j])
  }
  const d=where(PIZZA).doors[0]
  visit(Math.round((toEast(d.x,d.z)[0]+37.1)/step),0)
  for(let n=0;n<queue.length;n++){
    const [i,j]=queue[n]
    visit(i-1,j);visit(i+1,j);visit(i,j-1);visit(i,j+1)
  }
  assert.ok(Math.max(...distance)<.88,'seat approach distances '+distance)
})
