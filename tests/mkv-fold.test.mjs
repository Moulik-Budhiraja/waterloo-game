import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Bone,Vector3 as V} from 'three'
import test from 'node:test'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {Activity} from '../src/actions.ts'
import {counter,station,installCounter} from '../src/fold.ts'

function graph(file){
 const bytes=readFileSync(file)
 const g=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
 const nodes=g.nodes.map(n=>{
  const obj=new Bone()
  obj.name=n.name
  if(n.translation)obj.position.fromArray(n.translation)
  if(n.rotation)obj.quaternion.fromArray(n.rotation)
  if(n.scale)obj.scale.fromArray(n.scale)
  return obj
 })
 g.nodes.forEach((n,i)=>n.children?.forEach(j=>nodes[i].add(nodes[j])))
 const group=new Group()
 for(const i of g.scenes[g.scene??0].nodes)group.add(nodes[i])
 return {group,bones:Object.fromEntries(nodes.map(n=>[n.name,n])),g}
}
const person=graph('public/assets/student.glb')
const {group,bones:b}=person
const room=new Group()
room.rotation.y=.72
room.position.set(13,2,17)
room.add(group)
group.position.set(station.x,0,station.z)
group.rotation.y=station.yaw
const shirt=graph('public/assets/shirt.glb')
test('both GLBs keep the feet planted, palms near the seams and the hem connected at 30 and 60 fps',()=>{
 const primitives=shirt.g.meshes.flatMap(m=>m.primitives)
 const triangles=primitives.reduce((s,p)=>s+shirt.g.accessors[p.indices].count/3,0)
 assert(triangles<2000&&primitives.length<=10)
 const pos=o=>o.getWorldPosition(new V())
 const feet=[pos(b.FootL),pos(b.FootR)]
 let worst=0,drift=0
 for(const fps of [30,60]){
  const load={owner:'A',id:'1',state:'basket',seconds:0}
  room.add(shirt.group)
  const c=counter(shirt.group)
  assert(!c.start(person,'B',load))
  const old=c.start(person,'A',load)
  assert(!c.start(person,'A',load))
  old(1.8)
  c.unload()
  assert(!shirt.group.parent&&!shirt.group.visible)
  assert(!c.start(person,"A",load))
  room.add(shirt.group)
  const run=counter(shirt.group)
  const pause=run.start(person,'A',load)
  assert(!old(1)&&!pause(1,false))
  assert.equal(load.seconds,1.8)
  load.seconds=0
  const tick=run.start(person,'A',load)
  tick(NaN)
  for(let frame=1;frame<=fps*6;frame++){
   const active=tick(1/fps)
   assert.equal(active,frame<fps*6)
   drift=Math.max(drift,pos(b.FootL).distanceTo(feet[0]),pos(b.FootR).distanceTo(feet[1]))
   const {Crease,Hem,Collar}=shirt.bones
   assert.equal(Crease.visible,frame>3.4*fps)
   if(Crease.visible){
    assert(pos(Crease).distanceTo(pos(Collar))<1e-6)
    const edge=Crease.localToWorld(new V(0,0,.046))
    assert(edge.distanceTo(Hem.localToWorld(new V(0,-.023,0)))<1e-6)
   }
   const t=frame/fps
   for(const sign of [-1,1]){
    const hand=sign<0?b.HandL:b.HandR
    let target
    if(t>=1&&t<=2.6)target=shirt.bones[sign<0?'LeftSleeve':'RightSleeve'].localToWorld(new V(sign*.075,-.006,0))
    if(t>=3.4&&t<=5)target=shirt.bones.Hem.localToWorld(new V(sign*.084,-.023,.14))
    // Palm surface near the finger bases, with the hands turned flat.
    if(target)worst=Math.max(worst,target.distanceTo(hand.localToWorld(new V(-sign*.03,-.105,0))))
   }
  }
  assert.equal(load.state,'folded')
  assert(!tick(1)&&!run.start(person,'A',load))
  assert(b.Spine.rotation.x===0)
  run.unload()
 }
 assert(worst<.01&&drift<1e-6)
})

test('MKV folding survives dryer cooldown, refuses obstructions and releases the rig on cancellation',()=>{
 const life=new Life(),p=new Walker(),cam={yaw:Math.PI},crowd={selected:[]}
 const r={group:new Group(),activity:new Activity(),world:(x,z)=>[x,z],y:0,yaw:0,cleanup:[]}
 const phys={blocked:()=>false},rooms={active:r,phys}
 const offer=()=>life.offer(p,cam,rooms,null,crowd)
 const act=()=>life.act(p,cam,rooms,null,crowd,{})
 const scene=shirt.group.clone()
 installCounter(r,scene)
 p.teleport(station.x,0,station.z-.5,station.yaw)
 act()
 assert(!life.folding)
 p.teleport(station.x,0,station.z,station.yaw)
 life.delay=p.elapsed+1
 phys.blocked=()=>true
 assert(!offer())
 phys.blocked=()=>false
 life.shirt.owner='someone else'
 assert(!offer())
 life.shirt.owner='player'
 assert.equal(offer().label,'Fold shirt')
 act()
 p.elapsed+=.5
 life.pose(p,{...person,pose(){}},phys,cam)
 assert(scene.visible)
 assert(offer().point,'a tap must cancel instead of punching')
 act()
 assert(!scene.visible)
 assert.equal(life.shirt.seconds,.5)
 act()
 p.elapsed+=.5
 life.pose(p,{...person,pose(){}},phys,cam)
 assert.equal(life.shirt.seconds,1)
 life.reset()
 assert(!scene.visible)
 r.cleanup.forEach(f=>f())
 assert(!scene.parent&&!offer())
})
