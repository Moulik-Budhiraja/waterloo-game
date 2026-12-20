import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {MeshLambertMaterial,Vector3} from 'three'
import {Architecture} from '../../../../src/buildings.ts'
import {Walker} from '../../../../src/physics.ts'
import {local,distSq} from '../../../../src/geo.ts'
import {plan,phys,where,labels} from '../../../../tests/world.mjs'
import {SimulatedRooms} from '../../../../tests/routes.mjs'

const l=where('E3'),entry=l.doors.find(d=>d.yaw<0)
const at=(u,v)=>local(entry.x,entry.z,entry.yaw,u,v)
const uv=(x,z)=>local(0,0,-entry.yaw,x-entry.x,z-entry.z)
// u points right as viewed from outside. v points out toward Davis.
// The two glazing edges in northLobby are 64.617-66.350 and 64.617-62.684-.351.
const brick=64.617-66.350,opposite=64.617-62.684-.351
const csv=['near,fps,route,frame,key,u,v,y,phase,leftRad,rightRad,leftGap,rightGap,minGap,displacement,inside']
function pane(part){
  const mesh=part.children.find(o=>o.geometry?.type==='PlaneGeometry')
  mesh.updateWorldMatrix(true,false)
  const vertex=i=>new Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i).applyMatrix4(mesh.matrixWorld)
  const a=vertex(0),b=vertex(1),bottom=vertex(2)
  assert.ok(a.y>bottom.y&&Math.abs(a.distanceTo(b)-entry.w/2)<1e-6)
  return {a:[a.x,a.z],b:[b.x,b.z],low:bottom.y,high:a.y}
}
function gap(p,{a,b,low,high}){
  // Physics.move uses a vertical sweep of radius .30 from feet+.14 to feet+1.70.
  assert.ok(low<p.y+1.7&&high>p.y+.14)
  return Math.sqrt(distSq(p.x,p.z,a,b))-.30
}
for(const near of [true,false])for(const fps of [30,60])test('E3 '+(near?'near':'far')+' '+fps,()=>{
  const arch=new Architecture(plan,{...labels,walls:new MeshLambertMaterial()})
  const item=arch.make(l,near)
  arch.live.set(l,item)
  const d=item.panels.find(q=>Math.hypot(q.center[0]-entry.x,q.center[1]-entry.z)<.001)
  const world=Object.create(phys),rooms=new SimulatedRooms(world,labels)
  const n=Math.ceil(72/fps),dt=1/fps
  function replay(name,u,v,steps){
    rooms.enter()
    const p=new Walker(),[x,z]=at(u,v)
    p.teleport(x,world.height(x,z),z,d.yaw)
    assert.ok(!world.blocked(x,p.y+.14,z,.299,1.56),name)
    rooms.scan(p,true)
    arch.doors(p,1,()=>true)
    assert.equal(d.open,0)
    const minima={},stops=[],hits=[0,0],counts={}
    let frame=0,inside=false,previous=0
    for(const [key,seconds] of steps){
      const input={forward:+key.includes('W')-Number(key.includes('S')),right:+(key==='D')-Number(key==='A'),run:key.includes('+'),jump:false}
      for(let i=0;i<Math.round(seconds*fps);i++){
        const last=[p.x,p.z]
        for(let k=0;k<n;k++)p.tick(dt/n,input,d.yaw,world)
        rooms.scan(p)
        rooms.animate(dt,p)
        arch.doors(p,dt,q=>!!rooms.live.get(q)?.group.visible)
        assert.ok(!item.bank.visible&&d.parts.every(o=>o.visible))
        const panes=d.parts.map(pane)
        const angles=d.parts.map(o=>o.rotation.y-d.yaw)
        const angle=angles[1]
        assert.ok(Math.abs(angles[0]+angle)<1e-8)
        const phase=angle>previous?'opening':angle<previous?'closing':angle?'held':'shut'
        previous=angle
        counts[phase]=(counts[phase]??0)+1
        const gaps=panes.map(g=>gap(p,g)),min=Math.min(...gaps)
        gaps.forEach((g,j)=>{if(g<0)hits[j]++})
        const pos=uv(p.x,p.z),travel=Math.hypot(p.x-last[0],p.z-last[1])
        inside ||= rooms.active?.l===l
        minima[phase]=Math.min(minima[phase]??Infinity,min)
        if(key==='-'&&i===Math.round(seconds*fps)-1){
          assert.ok(travel<1e-6)
          stops.push([...pos,min])
        }
        csv.push([+near,fps,name,++frame,key,...pos,p.y,phase,...angles,...gaps,min,travel,+(rooms.active?.l===l)].map(a=>typeof a==='number'?+a.toFixed(7):a).join(','))
      }
    }
    assert.equal(d.open,0,name)
    assert.ok(minima.opening>0&&minima.closing>0&&Number.isFinite(minima.held),name)
    if(['brick0.5','opposite0.5','pier0.5','cross-1_0.75','through','run','pause'].includes(name))
      console.log({near,fps,name,minima,stop:stops[0],hits,inside})
    return {minima,stops,inside,hits,counts}
  }
  const rest=['-',1]
  // Match the acceleration and coasting distance for two seconds of W followed by release.
  const step=dt/n
  const distance=1.93*(2-step/Math.expm1(12*step)+step/Math.expm1(18*step))
  const approach=(name,u,v)=>replay(name,u,v+distance,[['W',2],rest,['S',2],rest])
  for(const [name,u] of [
    ['brick',brick+.5],['opposite',opposite-.5],['pier',brick-.5],['edge',opposite+.351-.5],
    ['jambL',-entry.w/2-.5],['jambR',entry.w/2+.5],['left',-.9],['right',.9]
  ]){
    for(const v of [.5,.75,.785,1,1.25,1.5,1.75,2]){
      const {stops,minima}=approach(name+v,u,v)
      const [x,z,g]=stops[0]
      assert.ok(Math.hypot(x-u,z-v)<.001,name+' stance refused at '+v)
      if(name==='pier'||v>=1.25)assert.ok(g>0)
      if(name==='pier')assert.ok(minima.held>1)
    }
  }
  for(const side of [-1,1]){
    for(const v of [.5,.75,1,1.21,1.22,1.25,1.5,1.75,2]){
      const {stops,minima,hits}=replay('cross'+side+'_'+v,side*4.3,v,[[side<0?'D':'A',4.5],rest])
      assert.ok(side*stops[0][0]<-4.3)
      if(v>=1.22)assert.ok(minima.held>0)
      if(v<=1.21)assert.ok(hits.every(count=>count>0),'recheck pass-through at '+v)
    }
  }
  const through=replay('through',0,4.3,[['W',4.4],rest,['S',4.4],rest])
  assert.ok(through.inside&&through.stops[0][1]<-4&&through.stops[1][1]>4&&through.minima.held>.58)
  const pause=replay('pause',0,4.1,[['W',.3],rest,['S',.3],rest])
  assert.equal(pause.counts.opening,Math.ceil(fps/3.9))
  assert.equal(pause.counts.closing,Math.ceil(fps/3.9))
  replay('run',.9,4.5,[['W+',.65],rest,['S+',.7],rest])
  // Positive control is only a probe on the closed glass. Never move the player here.
  const g=pane(d.parts[0])
  const probe={x:(g.a[0]+g.b[0])/2,z:(g.a[1]+g.b[1])/2,y:d.y}
  assert.ok(Math.abs(gap(probe,g)+.3)<1e-8)
  const [x,z]=local(probe.x,probe.z,d.yaw,0,.5)
  assert.ok(Math.abs(gap({x,z,y:d.y},g)-.2)<1e-8)
})
test.after(()=>{if(process.env.E3_TRACE)writeFileSync(process.env.E3_TRACE,csv.join('\n')+'\n')})

// The unbound measurements above remain the historical control. Replay the
// lateral approach against the actual adopted leaf transforms and movement grid.
test('E3 bound north pair stops lateral penetration at 1.21 m and clears the centre',async()=>{
  const {shell}=await import('../../../../src/things/door-handling/mounts.ts')
  const {Bounds}=await import('../../../../src/physics.ts')
  const arch=new Architecture(plan,{...labels,walls:new MeshLambertMaterial()})
  const model=arch.make(l,true)
  arch.live.set(l,model)
  const panel=model.panels.find(p=>Math.hypot(p.center[0]-entry.x,p.center[1]-entry.z)<.001)
  arch.doors({x:0,y:0,z:0},0,()=>true)
  const m=shell(l,model,panel),world=Object.create(phys)
  world.movingDoors=new Bounds()
  for(const [i,leaf] of m.leaves.entries()){
    leaf.q=1;m.draw(leaf,i);leaf.bounds(world.movingDoors)
  }
  const panes=panel.parts.map(pane)
  for(const side of [-1,1])for(const v of [.50,.75,1,1.21,1.22,1.25]){
    let [x,z]=at(side*4.3,v),deflection=0
    for(let i=0;i<360;i++){
      const [dx,dz]=local(0,0,entry.yaw,-.025*side,0)
      const [u,w]=world.move(x,z,panel.y,dx,dz)
      deflection+=Math.hypot(u-x-dx,w-z-dz)
      x=u;z=w
      for(const g of panes)assert(gap({x,z,y:panel.y},g)>=-.001)
    }
    // A graze at the tip can slide around the corner without penetration.
    if(v<=1.21)assert(deflection>.001)
    if(v<=.75)assert(uv(x,z)[0]*side>entry.w/2)
    if(v>=1.25)assert(uv(x,z)[0]*side<-4.3)
  }
  for(let i=-50;i<=50;i++){
    const [x,z]=at(0,i*.03)
    assert(!world.movingDoors.blocked(x,panel.y+.14,z,.30,1.56))
  }
})
