import assert from 'node:assert/strict'
import {Interiors} from '../src/interiors.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {where,interior,navigation,plan,labels} from './world.mjs'
import {entranceLevel} from '../src/room.ts'

const rooms=new Map()
export function floor(l,n){
  const id=l.b.id+'_'+n
  if(!rooms.has(id))rooms.set(id,interior(l,n))
  return rooms.get(id)
}
export class SimulatedRooms extends Interiors{
  load(l,n=entranceLevel(l)){
    const r=floor(l,n)
    this.live.set(l,r)
    return r
  }
  unload(r){this.live.delete(r.l)}
}
export function walk(route,startLevel,exterior){
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels)
  const p=new Walker(),cam=new Chase()
  const [x,z,ref,level]=route[0]
  const key=ref??route.find(p=>p[2])?.[2]
  const start=floor(where(key),startLevel??level)
  exterior?.(world)
  if(ref)scene.enter(start)
  const local=(x,z)=>start.world(x,z)
  const [sx,sz]=local(x,z)
  p.teleport(sx,world.height(sx,sz),sz,0)
  function state(){return [start.toRoom([p.x,p.z]).map(f=>Number(f.toFixed(2))),scene.active?.l.b.ref,scene.active?.level,p.y.toFixed(2)].join(' ')}
  for(const [u,v,at,n] of route){
    const [x1,z1]=local(u,v),theta=Math.atan2(p.x-x1,p.z-z1)
    cam.place(theta,.103)
    cam.tick(0,p,world,true)
    const time=Math.hypot(x1-p.x,z1-p.z)
    for(let i=0;i<Math.ceil((time+1.7)*40);i++){
      const d=Math.hypot(x1-p.x,z1-p.z)
      if(d<.045)break
      const last=p.y
      const yaw=Math.atan2(p.x-x1,p.z-z1)
      p.tick(1/90,{right:0,forward:1,run:d>1.05,jump:false},yaw,world)
      scene.scan(p)
      cam.tick(1/90,p,world)
      assert.ok(Math.abs(last-p.y)<.081,'Unexpected vertical step '+state()+' from '+last.toFixed(2)+' heading to '+[u,v])
      assert.ok(cam.arm>.2&&cam.arm<7.45,'Blocked camera at '+state())
    }
    p.vx=p.vz=0
    assert.ok(Math.hypot(x1-p.x,z1-p.z)<.068,'Cannot reach '+[u,v]+' from '+state())
    assert.equal(typeof at==='number'?scene.active?.l.b.id:scene.active?.l.b.ref,at,state())
    assert.equal(scene.active?.level,n,state())
    assert.ok(!world.blocked(x1,p.y+.17,z1,.253,1.65),'Obstructed at '+state())
  }
  return {world,scene,p,cam}
}
