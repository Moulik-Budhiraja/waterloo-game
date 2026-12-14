import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {align} from '../tools/survey/bundle.mjs'
import {project} from '../tools/survey/pose.mjs'
import {archive} from '../tools/survey/registration-3d.mjs'
import {auntyPass,nuriPass,groundOverlap} from '../tools/survey/photos/university-turn.mjs'
import {lowerHeight} from '../tools/shops-verify.mjs'
import {Batch} from '../src/mesh.ts'
import {local} from '../src/geo.ts'
import {east,eastYaw,NURI} from '../src/plaza.ts'
import {catering} from '../src/plaza-van.ts'
import {AUNTY,XIANG} from '../src/shops-east-plan.ts'
import {currentTenant} from '../src/shops-plan.ts'
import {arcadeFacade} from '../src/arcade.ts'
import {surveyedFront} from '../src/shops-front.ts'
import {ground,where,phys,site} from './world.mjs'

const archiveData=JSON.parse(readFileSync(archive))
const rig=q=>align(archiveData[q.tag],q).poses
const north=rig(nuriPass),south=rig(auntyPass)
const toEast=(x,z)=>local(0,0,-eastYaw,x-345,z+253)
const rms=values=>Math.sqrt(values.reduce((s,x)=>s+x*x,0)/values.length)

test('160 University · two independent camera fits meet at the corner',()=>{
  const checks=groundOverlap(south,north).filter(p=>p.held)
  assert.equal(checks.length,8)
  assert.ok(rms(checks.map(q=>q.gap))<.279)
  assert.ok(Math.max(...checks.map(q=>q.gap))<.451)
  for(const i of [269400,269600]){
    const a=south[i].eye,b=north[i].eye
    assert.ok(Math.hypot(...a.map((x,j)=>x-b[j]))<.205)
  }
})

function panels(id){
  const l=where(id),m=new Batch(),windows=new Batch(),list=[]
  const signs={sign(m,title,x,y,z,w,h,a=0){
    const corners=[]
    for(const dy of [.5,-.5])for(const dx of [-.5,.5]){
      const [X,Y,Z]=m.world(x+w*dx*Math.cos(a),y+h*dy,z-w*dx*Math.sin(a))
      const [u,v]=toEast(X,Z)
      corners.push([u,Y,v])
    }
    list.push({title,corners,a})
  }}
  for(const d of l.doors){
    const e=l.edges[d.edge]
    m.frame(e.x,l.b.base,e.z,e.yaw,()=>{
      if(id===NURI)arcadeFacade(m,windows,l,e,signs)
      else surveyedFront(m,windows,l,e,signs,currentTenant(l.b))
    })
  }
  return list
}

test('160 University · sign corners check both sides of the turn',()=>{
  const cabinet=panels(NURI).find(p=>p.title==='Nuri Village').corners
  for(const i of [271000,nuriPass.test,273800,275600]){
    const errors=['left','right','bottomL','bottomR'].map((key,j)=>{
      const [x,y]=project(north[i],cabinet[j]),[u,v]=nuriPass.obs[i][key]
      return Math.hypot(u-x,v-y)
    })
    assert.ok(rms(errors)<6.75,i+' sign error '+rms(errors))
  }
  // The left edge of the service lane sign was reserved in all frames.
  const p=panels(XIANG).find(q=>q.a===Math.PI/2&&q.title==='香满楼').corners[0]
  for(const i of [267000,auntyPass.test,269000]){
    const [u,v]=project(south[i],p),[x,y]=auntyPass.obs[i].sign
    assert.ok(Math.hypot(x-u,y-v)<13.2,i+' corner error '+[x-u,y-v])
  }
  const [a,b]=where(AUNTY).doors.map(d=>toEast(d.x,d.z))
  assert.ok(Math.hypot(a[0]-26.053,a[1]-21.317)<.025)
  assert.ok(Math.hypot(b[0]-26.053,b[1]-26.805)<.025)
  assert.ok(phys.blocked(...wall(26.053,28.25),.2))
})
function wall(u,v){
  const [x,z]=east(u,v)
  return [x,ground.at(x,z)+.118,z]
}

test('160 University · south block roof closes over all setbacks and three ridges',()=>{
  for(const near of [true,false]){
    const y=lowerHeight(near)
    for(const [x,z,h]of [[28.448,27.873,13.16],[30.629,29.193,13.71],[36.591,32.832,14.61],
      [28.826,26.24,13.23],[34.754,22.433,12.50],[34.043,44.299,14.57],[34.652,47.383,14.72],
      [37.53,45.957,14.4],[35.745,54.027,14.85],[41.002,36.134,12.07],[41.693,42.868,13.38],
      [45.929,49.167,12.29],[38.763,39.846,14.14]]){
      assert.ok(Math.abs(y(x,z)-h)<.078,[x,z,y(x,z),h])
    }
    for(let z=19.112;z<56.1;z+=.281){
      const end=z<24.133?36.139:z<26.116?41.106:46.312
      for(let x=24.27;x<end;x+=.264)assert.ok(y(x,z)>11.97,[x,z,y(x,z)])
    }
  }
})

test('160 University · all film positions and both accessible stalls remain clear',()=>{
  for(const set of [north,south])for(const [i,{eye:[u,,v]}]of Object.entries(set)){
    assert.ok(!phys.blocked(...wall(u,v),.31),'blocked camera '+i)
  }
  for(const [x,z]of [[16.987,6.121],[21.177,50.81]]){
    for(const dx of [-.831,0,.831])for(const dz of [-.831,0,.831]){
      assert.ok(!phys.blocked(...wall(x+dx,z+dz),.298),'blocked permit stall '+[x,z])
    }
  }
  for(let u=18.28;u<34.68;u+=.175){
    const [x,z]=east(u,14.675)
    assert.equal(ground.surface(x,z),5)
    assert.ok(!phys.blocked(...wall(u,14.675),.31))
  }
  const cars=site.cars.map(c=>toEast(c.x,c.z)).filter(([u,v])=>u>18&&u<24&&v>17&&v<52)
  assert.ok(cars.length>=5)
  assert.ok(phys.blocked(...wall(catering.u,catering.v),.21))
  for(let z=19.2;z<=52;z+=.111)assert.ok(!phys.blocked(...wall(25.27,z),.31),'sidewalk '+z)
})
