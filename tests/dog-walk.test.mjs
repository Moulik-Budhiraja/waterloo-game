import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {phys} from './world.mjs'
import {pathways,sample} from '../src/paths.ts'
import {DogWalks,dogRoutes,walkingDog,walkTime} from '../src/dog-walk.ts'
import {walkFoot,walkCycle} from '../src/park-plan.ts'
import {firstName} from '../src/city-state.ts'
import {CENTER,inRing,nearLine,local} from '../src/geo.ts'

const load=name=>new GLTFLoader().parseAsync(new Uint8Array(readFileSync(new URL('../public/assets/'+name+'.glb',import.meta.url))).buffer,'')
const asset=await load('dog')
const paths=pathways(phys).paths
const dogs=new DogWalks(phys,paths)
dogs.asset=asset
const entries=[...dogs.routes]
test('Sparse, deterministic park and neighbourhood walks with morning and evening peaks',()=>{
  assert.deepEqual(dogRoutes(phys,paths),dogs.routes)
  const count=h=>entries.filter(([,c])=>walkingDog(c,h)).length
  assert.ok(count(8)>count(13)&&count(13)>count(1))
  assert.equal(count(18),count(8))
  assert.ok(count(8)<paths.length*.03)
  const park=phys.plan.data.areas.find(a=>a.name==='Waterloo Park').p
  const green=entries.filter(([m])=>m.path.every(p=>inRing(...p,park)))
  assert.ok(green.length>entries.length/2&&green.length<entries.length)
  assert.ok(entries.every(([m])=>!m.priority))
})
test('Planted paws hold during rests, stride scales with distance, and turns advance the clip',()=>{
  const [m,c]=entries[0],route={...m,time:0},end=m.span/m.speed
  assert.equal(walkTime(route,c,end+.2),walkTime(route,c,end+.7))
  assert.notEqual(walkTime(route,c,end+.2),walkTime(route,c,end+1.3))
  assert.ok(Math.abs(walkTime(route,c,.284/.6*c.scale/m.speed*.5)-.5)<1e-6)
  const paw=asset.animations[0].tracks.find(t=>t.name==='Paw.position')
  assert.ok(Math.abs(paw.times.at(-1)-paw.times[0]-1)<1e-6)
  assert.deepEqual(paw.values.slice(0,3),paw.values.slice(-3))
})
test('Actual model follows clear paths in both directions with a slack lead and bounded pool',async()=>{
  const group=(await load('pedestrian')).scene
  const parent=new T.Group()
  parent.add(group)
  const npc={group,bones:{HandL:group.getObjectByName('HandL')}}
  function show(m,t,world=phys,mobile=false){
    sample(m,t)
    group.position.set(m.x,phys.plan.floor(m.x,m.z),m.z)
    group.rotation.y=m.a
    dogs.show(world,npc,m,8,t,[],mobile)
  }
  for(const [m] of entries){
    for(let t=0;t<2*(m.span/m.speed+2.7);t+=.25){
      dogs.reset();show(m,t)
      assert.equal(dogs.used,1,'route '+m.tag+' at '+t)
    }
  }
  const [m]=entries[0]
  dogs.reset();show(m,0)
  const [model,cord]=dogs.pool[0].root.children
  const points=cord.geometry.attributes.position
  const at=i=>new T.Vector3().fromBufferAttribute(points,i)
  assert.ok(at(0).distanceTo(npc.bones.HandL.localToWorld(new T.Vector3(0,-.064,-.018)))<.001)
  assert.ok(at(12).distanceTo(model.getObjectByName('Lead_loop').getWorldPosition(new T.Vector3()))<.001)
  assert.ok(at(6).y<(at(0).y+at(12).y)/2)
  show(m,0);show(m,0)
  assert.equal(dogs.pool.length,2)
  dogs.reset();show(m,0,{...phys,wet:()=>false,blocked:()=>true})
  assert.ok(dogs.pool.every(s=>!s.root.visible))
  show(m,0,phys,true);show(m,0,phys,true)
  assert.equal(dogs.used,1)
})
test('Shared crowd tick shows the park pair outside and releases it indoors',async()=>{
  const {Crowd}=await import('../src/crowd.ts')
  const models=await Promise.all(['pedestrian','reader','scholar','varsity','runner','server','barista'].map(async name=>(await load(name)).scene))
  const camera=new T.PerspectiveCamera()
  const rooms={live:new Map()}
  const player={x:854,z:355,y:phys.plan.floor(854,355),elapsed:0}
  camera.position.set(player.x,player.y+1.6,player.z)
  camera.lookAt(858,player.y+.8,350)
  const crowd=new Crowd(phys,models)
  crowd.dogs.asset=asset
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  try{
    crowd.tick(player,rooms,camera,true,8)
    assert.ok(crowd.dogs.used>0)
    assert.ok(crowd.dogs.pool[0].root.children[0].position.distanceTo(camera.position)<10)
    const outside=new Map(crowd.dogs.visible)
    crowd.tick(player,{...rooms,active:{ground:false}},camera,true,8)
    assert.equal(crowd.dogs.used,0)
    assert.equal(crowd.dogs.visible.size,0)
    assert.ok(crowd.dogs.pool.every(slot=>!slot.root.visible))
    crowd.tick(player,rooms,camera,true,8)
    assert.deepEqual(crowd.dogs.visible,outside)
    assert.ok(crowd.dogs.pool[0].root.visible)
    // After turning at the southeast end, the same dog passes back in view.
    const [id,start]=outside.entries().next().value
    player.elapsed=35
    crowd.tick(player,rooms,camera,true,8)
    assert.ok(crowd.dogs.visible.get(id)?.distanceTo(start)>5)
    crowd.tick(player,rooms,camera,true,4)
    assert.equal(crowd.dogs.used,0)
  }finally{delete globalThis.document}
})

test('Kiran and the dog stay on the pedestrian side of the median through both turns',()=>{
  const [m,c]=entries.find(([m])=>m.companionSeed===95)
  assert.equal(firstName(m.tag),'Kiran C.')
  const probe={...m}
  for(let i=0;i<=Math.ceil(20*(m.span/m.speed+2.7));i++){
    sample(probe,i/10)
    const {x,z,a}=probe
    if(i===350)assert.ok(Math.hypot(x-866,z-360)<.3)
    for(const p of [[x,z],local(x,z,a,-.76,-c.lead)]){
      assert.ok(nearLine(...p,walkFoot,1.88))
      assert.ok(!nearLine(...p,walkCycle,1.95))
    }
  }
})

function parkWalks(walks){
  const park=phys.plan.data.areas.find(a=>a.name==='Waterloo Park').p
  return [...walks].filter(([m])=>m.path.every(p=>inRing(...p,park)))
    .map(([m,c])=>JSON.stringify([m.path,m.time,m.speed,c,m.tag])).sort()
}

test('expanding the walking boundary preserves park walkers’ identities and timing',()=>{
  // Replay the previous boundary on exactly the same streets and collision data.
  const before=(x,z,margin=0)=>{
    const u=x-CENTER[0],v=z-CENTER[1],r=Math.hypot(u,v)
    const alignment=Math.max(0,(u*Math.cos(.376)+v*Math.sin(.376))/(r||1))
    return r+margin<=1200+320*alignment**22
  }
  const old=pathways(phys,before).paths
  assert.ok(paths.length>old.length)
  assert.deepEqual(parkWalks(new DogWalks(phys,old).routes),parkWalks(entries))
})

test('a new outer street and a changed path order leave established park walks intact',()=>{
  const {plan}=phys
  const extra={type:'foot',p:[[1240,-200],[1269,-200]],w:2.5}
  const shuffled=Object.create(phys)
  shuffled.plan=Object.create(plan)
  shuffled.plan.data={...plan.data,streets:[extra,...plan.data.streets.toReversed()]}
  const other=pathways(shuffled).paths
  // Verify that the inserted street actually produces a walk.
  assert.equal(other.length,paths.length+1)
  const first=other.find(m=>!m.priority)
  assert.ok(first.path.every(([x,z])=>x>=1240&&x<=1269&&Math.abs(z+200)<1))
  assert.deepEqual(parkWalks(new DogWalks(shuffled,other).routes),parkWalks(entries))
  for(const network of [paths,other])assert.equal(new Set(network.map(m=>m.tag)).size,network.length)
})

test('Park dogs follow the slope under each paw without losing the stride lift',async()=>{
  const group=(await load('pedestrian')).scene
  new T.Group().add(group)
  const npc={group,bones:{HandL:group.getObjectByName('HandL')}}
  const walks=new DogWalks(phys,pathways(phys).paths)
  walks.asset=asset
  let raised=0,planted=0
  for(const [tag,t] of [[643,111.47],[95,173.43],[643,173.43],[643,173.43]]){
    const m=[...walks.routes.keys()].find(m=>m.tag===tag)
    sample(m,t)
    group.position.set(m.x,phys.plan.floor(m.x,m.z),m.z)
    group.rotation.y=m.a
    walks.reset()
    walks.show(phys,npc,m,8,t,[],false)
    assert.equal(walks.used,1)
    const model=walks.pool[0].root.children[0]
    for(const name of ['Paw','Paw001','Paw002','Paw003']){
      const paw=model.getObjectByName(name)
      const p=paw.getWorldPosition(new T.Vector3())
      const lift=(paw.position.y-.031)*model.scale.y
      const gap=p.y-.031*model.scale.y-phys.plan.floor(p.x,p.z)
      assert.ok(Math.abs(gap-lift)<.001,tag+' '+name+' gap '+gap+' expected '+lift)
      const index=Number(name.slice(3)),side=index%2?'001':''
      const upper=model.getObjectByName((index<2?'Arm':'Thigh')+side)
      const lower=model.getObjectByName((index<2?'Forearm':'Shank')+side)
      const heel=model.getObjectByName('Pastern'+name.slice(3))
      const tip=part=>part.localToWorld(new T.Vector3(0,-.212,0))
      const ankle=heel.getWorldPosition(new T.Vector3()).multiplyScalar(2).sub(p)
      assert.ok(tip(upper).distanceTo(lower.getWorldPosition(new T.Vector3()))<.005)
      assert.ok(tip(lower).distanceTo(ankle)<.005)
      if(lift>.03)raised++
      if(lift<.001)planted++
    }
  }
  assert.ok(raised&&planted)
})
