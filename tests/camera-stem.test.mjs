import test from 'node:test'
import assert from 'node:assert/strict'
import {Chase} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import {canopy,trunkRadius,young,youngWidth} from '../src/canopy.ts'
import {plot} from '../src/arts-furniture.ts'
import {phys,plan,data,site} from './world.mjs'

const cp=Math.cos(.25),sp=Math.sin(.25)
const eye=(x,z)=>plan.terrain.at(x,z)+1.005
const reach=(x,z,yaw,max=4.85)=>phys.cameraLimit(x,eye(x,z),z,Math.sin(yaw)*cp,sp,Math.cos(yaw)*cp,max)
const beside=(x,z,r=5.2)=>[...phys.outdoor.grid.around(x,z,r)].filter(b=>b.slender&&Math.hypot(b.a[0]-x,b.a[1]-z)<r)

test('the arm keeps its length past the stems behind every court seat',()=>{
  // The north end of the first silver bench, where the arm fell to .8 m.
  for(const yaw of [0,-.08,-.12,-.25,-.4,-.55])assert.equal(reach(23.91768,73.15388,4.39251+yaw),4.85)
  for(const [u,v] of [[5.3,8.44],[5.3,9.04],[5.3,9.64],[5.3,16.2],[-1.63,1.3],[-1.63,1.9],[-1.63,2.5]]){
    const [x,z]=plot(u,v),[a,b]=plot(u+.88,v),back=Math.atan2(x-a,z-b)
    for(const max of [4.85,5.8])for(let t=-.9;t<=.9;t+=.02)assert.ok(reach(x,z,back+t,max)>max-.6,`${u}, ${v} falls to ${reach(x,z,back+t,max)} at ${t.toFixed(2)}`)
  }
})
test('a turn with the follow camera never jumps, seated or standing',()=>{
  for(const aspect of [1120/700,390/844])for(const sitting of [true,false]){
    const [x,z]=sitting?[23.91768,73.15388]:plot(6.18,8.44),cam=new Chase(),p=new Walker()
    cam.camera.aspect=aspect;cam.camera.updateProjectionMatrix()
    p.teleport(x,phys.height(x,z),z,4.39251);cam.place(4.79,.25)
    for(let i=0;i<40;i++)cam.tick(1/60,p,phys,!i,sitting)
    const last=cam.camera.position.clone()
    for(const way of [-1,1])for(let i=0;i<65;i++){
      cam.rotate(-way*.02/.004,0);cam.tick(1/60,p,phys,false,sitting)
      const moved=cam.camera.position.distanceTo(last);last.copy(cam.camera.position)
      assert.ok(moved<.13,`${moved.toFixed(2)} m in one step of .02`)
    }
    assert.ok(Math.abs(cam.yaw-4.79)<1e-9)
  }
})
test('the lens never rests in a stem, and the player still walks into it',()=>{
  let met=0
  for(const t of data.trees.filter(young)){
    const [x,z]=t,stem=beside(x,z,.1)[0]
    if(!stem)continue
    for(const away of [4.4,4.6,4.8,4.9]){
      const px=x-away,d=phys.cameraLimit(px,eye(px,z),z,cp,sp,0,4.85)
      const gap=Math.hypot(px+cp*d-x),y=eye(px,z)+sp*d
      if(y>stem.top)continue
      assert.ok(gap>=stem.r+.15,`lens ${gap} from the stem at ${[x,z]}`);met++
    }
    assert.ok(phys.blocked(x+.2,plan.terrain.at(x,z)+.2,z))
  }
  assert.ok(met>20,'lens cases '+met)
})
test('wider trunks and other solids still stop the arm',()=>{
  let trunks=0
  for(const t of data.trees){
    if(young(t)||trunks>60)continue
    const [x,z]=t,{sx,sz}=canopy(t),b=[...phys.outdoor.grid.around(x,z,1)].find(b=>b.a===b.b||b.a[0]===x&&b.a[1]===z)
    if(!b||Math.max(sx,sz)<youngWidth)continue
    assert.ok(!b.slender)
    const px=x-1.6
    if(phys.blocked(px,plan.terrain.at(px,z)+.2,z))continue
    assert.ok(reach(px,z,Math.PI/2)<1.7-trunkRadius(t),'arm passes the trunk at '+[x,z]);trunks++
  }
  assert.ok(trunks>50)
  // Only young trees are slender. Posts, hedges, rails and walls are not.
  const at=new Set(data.trees.filter(young).map(t=>t[0]+','+t[1]))
  for(const b of phys.outdoor.grid.around(0,0,900))if(b.slender)assert.ok(at.has(b.a.join()))
  assert.ok(trunkRadius([0,0,4.48,0])<.1)
})

test('the raised lens approaches the stem smoothly from either side of the silver bench',()=>{
  const bench=site.furniture.items.find(f=>f.finish==='silver'&&f.model==='Backed'&&Math.hypot(f.x-24,f.z-73)<2)
  const {x,y,z}=bench.seats.find(s=>Math.hypot(s.x-24.01,s.z-73.75)<.01),p=new Walker()
  p.teleport(x,y,z,0)
  const stem=beside(x,z).find(w=>Math.hypot(w.a[0]-23.89,w.a[1]-78.08)<.01)
  assert.ok(stem)
  for(const aspect of [1.6,390/844])for(const way of [-1,1])for(const pitch of [.28,.29,.30,.31,.32,.33,.39,.4,.41]){
    const cam=new Chase()
    cam.camera.aspect=aspect
    // Start on a .02 rad boundary so the orbit includes -.06 to -.04.
    cam.place(-way*3.14,pitch)
    const full=aspect===1.6?4.85:5.8
    for(let i=0;i<=315;i++){
      const last=cam.camera.position.clone()
      if(i)cam.rotate(-way*5,0)
      cam.tick(1/60,p,phys,!i,true)
      const lens=cam.camera.position
      if(i)assert.ok(lens.distanceTo(last)<.14,`jump at ${cam.yaw}, pitch ${pitch}: ${lens.distanceTo(last)}`)
      if(pitch<=.33)assert.equal(cam.arm,full)
      assert.ok(Math.hypot(lens.x-stem.a[0],lens.z-stem.a[1])>=stem.r+.165)
    }
  }
})
