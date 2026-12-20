import assert from 'node:assert/strict'
import {test} from 'node:test'
import {ground,plan,phys,data} from '../../../tests/world.mjs'
import {Walker} from '../../physics.ts'
import {kerbs,stepTop} from '../../arts-steps.ts'
import {Terrain} from '../../terrain.ts'
import {Surfaces} from '../ground-surfaces/index.ts'
import {Refresh} from '../ground-surfaces/refresh.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PlayerController} from './controller.ts'

function cross(start,end,seconds){
  const p=new Walker(),[x,z]=start,yaw=Math.atan2(x-end[0],z-end[1])
  const service=phys.bodies=new PhysicsService(liveWorld({physics:phys,plan,ground,rooms:{live:new Map()},sound:{}}))
  const controller=new PlayerController(p,phys,service,()=>{})
  const contacts=[],levels=new Set()
  let air=0
  controller.onMotion(e=>{
    if(e.kind==='motion'){
      if(e.after.stone!==undefined)levels.add(e.after.stone)
      if(e.after.state==='airborne')air++
    }else if(e.kind==='contact')contacts.push(e.contact)
  })
  try{
    p.teleport(x,phys.height(x,z),z,yaw);phys.walkY=p.y
    for(let i=0;i<seconds*60;i++){
      controller.frame()
      controller.collect(1/60,{forward:1,right:0,run:false,jump:false},yaw)
      service.advance(1/60)
    }
    return {x:p.x,y:p.y,z:p.z,d:Math.hypot(p.x-x,p.z-z),air,levels:[...levels],contacts:contacts.slice(0,2)}
  }finally{controller.dispose();service.dispose();phys.bodies=undefined}
}

test('M2: Arts stair ramp both ways and the high and low approaches at both side kerbs',()=>{
  ground.surfaces=new Surfaces(data,ground)
  const tile=new Terrain(data,ground,{}).shape(-256,0)
  for(const east of [true,false]){
    const start=[-13.25,105],end=[-5.65,105]
    const result=east?cross(start,end,4):cross(end,start,4)
    assert.equal(result.levels.length,9,JSON.stringify(result))
    assert.equal(result.air,0)
  }
  tile.dispose();ground.surfaces=undefined
  for(const [i,k] of kerbs.entries()){
    const into=i?-1:1,stations=[]
    for(let s=k.a+.1;s<k.b-.1;s+=.01){
      const y=stepTop(...k.at(s,into*.001))
      if(y!==undefined)stations.push({s,h:k.top(s)-y})
    }
    const {s,h}=stations.sort((u,v)=>v.h-u.h)[0]
    const {s:low}=stations.find(v=>v.h<.15&&v.h>.05)
    const up=s=>cross(k.at(s,into*.85),k.at(s,0),.7)
    const blocked=up(s),allowed=up(low)
    console.log({i,h,s,low,blocked:blocked.d,allowed:allowed.d})
    assert(h>.2&&blocked.d<.5&&allowed.d>1,JSON.stringify({blocked,allowed}))
  }
})
test('M2: Ring Road gutter, kerb and lawn stay connected for raised and dropped profiles',()=>{
  const index=ground.surfaces=new Surfaces(data,ground)
  const t=new Terrain(data,ground,{}),key='0_-2',mesh={geometry:t.shape(0,-512)}
  t.tiles.set(key,{key,mesh})
  const refresh=new Refresh(index,t)
  try{
    for(const blend of [1,0]){
      assert.equal(refresh.start(blend).state,'ready')
      for(const east of [true,false]){
        const road=[78.829,-300],grass=[80.829,-300]
        const outcome=east?cross(road,grass,1.5):cross(grass,road,1.5)
        console.log({blend,east,d:outcome.d,air:outcome.air})
        assert(outcome.d>2.5&&outcome.air===0,JSON.stringify(outcome))
      }
    }
  }finally{mesh.geometry.dispose();ground.surfaces=undefined}
})
