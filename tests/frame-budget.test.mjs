import test from 'node:test'
import assert from 'node:assert/strict'
import {BackSide,BoxGeometry,DoubleSide,FrontSide,BufferGeometry,Color,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,MeshLambertMaterial,MeshPhongMaterial,OrthographicCamera,PerspectiveCamera,Scene,SphereGeometry,Texture,Vector3,WebGLCoordinateSystem} from 'three'
import {courtMirror} from '../src/eng-court.ts'
import {eligible,fixed,snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {WorldFinishes} from '../src/things/material-library/world.ts'
import {bind,surfaceAt} from '../src/things/material-library/index.ts'
import {Architecture} from '../src/buildings.ts'
import {drawTimer,FrameBudget,renderSettings} from '../src/frame-budget.ts'
import {grassPatch} from '../src/grass.ts'
import {Ground} from '../src/height.ts'
import {Interiors} from '../src/interiors.ts'
import {Terrain} from '../src/terrain.ts'
import {Batch,clipInstances} from '../src/mesh.ts'
import {Motors} from '../src/motors.ts'
import {Room} from '../src/room.ts'
import {PHO,FARAH} from '../src/plaza.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'

function feed(budget,count,delta=1000/60){
  let changes=0
  for(let i=0;i<count;i++)if(budget.sample(delta))changes++
  return changes
}

test('batched quads match individually transformed vertices, UVs, lighting and winding',()=>{
  const batch=new Batch(),reference=new Batch()
  const frame=(b,fn)=>b.frame(13,.3,-4,.8,()=>b.frame(3,-2,1,-.28,fn))
  const a=[.2,1,2],b=[2,1,3],c=[2,3,4],d=[.2,3,3]
  const point=p=>new Vector3().fromArray(p)
  const normal=point(b).sub(point(a)).cross(point(d).sub(point(a))).normalize().toArray()
  for(const [color,uv,n] of [[0x77ccbb,undefined,undefined],[new Color(.9,.3,.1),[1,.1,2.5,.9],[0,1,0]]]){
    frame(batch,()=>batch.quad(a,b,c,d,color,12,uv,n,.72,.96))
    frame(reference,()=>{
      const i=reference.kinds.length
      const length=p=>Math.hypot(a[0]-p[0],a[1]-p[1],a[2]-p[2])
      const [u,v,U,V]=uv??[0,0,length(b),length(d)]
      for(const [p,x,y,ao] of [[a,u,v,.72],[b,U,v,.72],[c,U,V,.96],[d,u,V,.96]])
        reference.add(p,n??normal,color,12,x,y,ao)
      reference.indices.push(i,i+1,i+2,i,i+2,i+3)
    })
  }
  for(const key of ['positions','normals','colors','uvs','kinds','indices'])assert.deepEqual(batch[key],reference[key])
})

test('captured faces keep their coordinates and UVs across nested and consecutive boxes',()=>{
  const batch=new Batch(),faces=[],snapshots=[]
  const quad=batch.quad.bind(batch)
  const inner=new Batch()
  batch.quad=(...args)=>{
    faces.push(args)
    snapshots.push(structuredClone(args))
    inner.box(1,3,2,3,4,7,0xdecade,1,.2)
    quad(...args)
  }
  batch.frame(3,1,0,-.7,()=>{
    batch.box(2,.5,-2,8,3,5,0x88aabb,1,1.1)
    batch.box(-4,.8,5,1,.1,2,0xaabb66,6,-.1)
  })
  assert.equal(faces.length,12)
  assert.deepEqual(faces,snapshots)
  const direct=new Batch()
  direct.frame(3,1,0,-.7,()=>{
    direct.box(2,.5,-2,8,3,5,0x88aabb,1,1.1)
    direct.box(-4,.8,5,1,.1,2,0xaabb66,6,-.1)
  })
  for(const key of ['positions','normals','colors','uvs','kinds','indices'])assert.deepEqual(direct[key],batch[key])
})

test('staged atriums publish complete stacks, release abandoned floors and finish on demand',t=>{
  // Control the per-frame construction budget even on a busy test runner.
  let now=0,cost=5
  t.mock.method(performance,'now',()=>now+=cost)
  const l={b:{id:1,ref:'TEST',visit:true,publicLevels:3},doors:[{x:41,z:0}]}
  const plan={paths:[],at:()=>undefined,blocks:{around:()=>[l]}}
  const rooms=new Interiors({plan},{}),made=[],released=[]
  rooms.floor=function*(layout,level){
    const group=new Group()
    const r={l:layout,level,group,ground:level===1,cleanup:[],
      setVisible(visible){for(const floor of this.layers)floor.group.visible=visible},
      release(){released.push(r)}}
    made.push(r)
    return r
  }
  const scan=(elapsed,x=0)=>rooms.scan({x,y:0,z:0,elapsed})
  scan(0)
  assert.equal(made.length,0)
  cost=.1
  scan(.2)
  scan(.22)
  assert.equal(made.length,2)
  assert.equal(rooms.live.size,0)
  assert.equal(rooms.group.children.length,0)
  scan(.24)
  assert.deepEqual(rooms.live.get(l).layers.map(r=>r.level),[1,2,3])
  assert.equal(rooms.group.children.length,3)
  assert(made.every(r=>!r.group.visible))
  scan(.4,5)
  assert(made.every(r=>r.group.visible))
  scan(.6,-80)
  assert.equal(released.length,3)
  scan(.8)
  scan(1,-80)
  assert.equal(released.length,4)
  assert.equal(rooms.group.children.length,0)
  scan(1.2)
  const urgent=rooms.load(l,2)
  assert.equal(urgent.level,2)
  assert.equal(urgent.layers.find(r=>r.level===1),made[4])
  assert.equal(made.length,7)
  rooms.unload(urgent)
  assert.equal(new Set(released).size,7)
})

test('incremental room construction preserves walls, furniture and glazing before publication',async t=>{
  const {phys,labels,where,interior}=await import('./world.mjs')
  const rooms=new Interiors(phys,labels)
  // Stop at every construction boundary. Keep CPU batches for comparison.
  let now=0
  t.mock.method(performance,'now',()=>now+=4)
  t.mock.method(Room.prototype,'render',function(){return this.group})
  for(const id of ['E3','E5',PHO,FARAH]){
    const l=where(id)
    rooms.load(l,undefined,true)
    let frames=1
    while(!rooms.live.has(l)&&frames<500){
      assert.equal(rooms.group.children.length,0)
      rooms.advance()
      frames++
    }
    const first=rooms.live.get(l)
    assert(first&&frames>(first.layers?.length??1))
    for(const room of first.layers??[first]){
      const ref=interior(l,room.level)
      assert.deepEqual(room.marks,ref.marks)
      assert.deepEqual(room.panes,ref.panes)
      for(const part of ['m','glass'])for(const key of ['positions','indices','colors','normals','uvs','kinds']){
        const a=room[part][key],b=ref[part][key]
        assert.equal(a.length,b.length)
        assert(a.every((value,i)=>value===b[i]),id+' '+room.level+' '+part+' '+key)
      }
    }
    rooms.unload(first)
  }
})

test('approaching a multi-storey building respects the physics-only room loader',t=>{
  t.mock.method(performance,'now',()=>0)
  const l={b:{id:1,ref:'TEST',visit:true,publicLevels:3},doors:[{x:41,z:0}]}
  const plan={paths:[],at:()=>undefined,blocks:{around:()=>[l]}}
  class NavigationRooms extends Interiors{
    load(layout,level=1){
      const r={l:layout,level,ground:true,setVisible(value){this.visible=value}}
      this.live.set(layout,r)
      return r
    }
  }
  const rooms=new NavigationRooms({plan},{})
  rooms.scan({x:0,y:0,z:0,elapsed:0})
  assert.equal(rooms.live.get(l).visible,false)
  rooms.scan({x:4,y:0,z:0,elapsed:.2})
  assert.equal(rooms.live.get(l).visible,true)
  assert.equal(rooms.group.children.length,0)
})

test('prepared exteriors stay off scene until needed and retire with distance',()=>{
  const layouts=[116,119,123,129].map(x=>({origin:[x,0],b:{ref:'X'+x,p:[[x,0],[x+1,0],[x,1]]}}))
  const arch=new Architecture({layouts:[],blocks:{around:()=>layouts}}, {})
  const made=[],disposed=[]
  arch.make=(layout,near)=>{
    const group=new Group(),mesh=new Mesh(new BoxGeometry())
    group.add(mesh)
    const model={layout,near,group,panels:[]}
    mesh.geometry.addEventListener('dispose',()=>disposed.push(model))
    if(near)made.push(model)
    return model
  }
  arch.update(0,0,true)
  arch.update(0,0,true)
  assert.equal(made.length,3)
  assert.equal(arch.group.children.length,4)
  assert.ok(made.every(m=>!m.group.parent&&!arch.live.get(m.layout).near))
  arch.update(3,0)
  assert.equal(arch.live.get(layouts[0]),made[0])
  assert.equal(made.length,3)
  assert.equal(made[0].group.parent,arch.group)
  arch.update(-30,0)
  assert.ok(made.every(m=>disposed.includes(m)))
  assert.equal(arch.group.children.length,4)
})

test('ambient lighting counts both sides of a window or parked windscreen once',()=>{
  const g=new BoxGeometry()
  g.clearGroups()
  for(let i=0;i<2;i++)g.addGroup(0,g.index.count,i)
  const pair=[BackSide,FrontSide].map(side=>new MeshPhongMaterial({side,transparent:true,opacity:.23}))
  const car=new InstancedMesh(g,pair,1)
  const finishes=new WorldFinishes(),window=new Mesh(g,pair.map(m=>m.clone()))
  finishes.track(window.material,'pane')
  for(const mesh of [car,window]){
    assert.ok(eligible(mesh))
    assert.equal(fixed(mesh),mesh===window)
    const packets=snapshot([mesh],new Vector3(),10)
    assert.equal(packets.length,1)
    assert.equal(packets[0].transmission,1-.23)
    assert.equal(packets[0].end,g.index.count)
  }
  g.groups[0].count-=3
  assert.equal(eligible(car),false,'different faces can have unrelated materials')
  assert.equal(eligible(window),false)
  for(const side of [...pair,...window.material])side.dispose()
  car.dispose();g.dispose()
})

test('window passes share a finish through overrides, shader refreshes and disposal',()=>{
  const finishes=new WorldFinishes()
  const arch=new Architecture({layouts:[]},{finishes})
  const [back,front]=arch.glazing
  const mesh=new Mesh(new BoxGeometry(),arch.glazing)
  const ref={pack:{arrays:[new Texture(),new Texture()]},attach:()=>()=>{}}
  const switches=enabled=>{
    const versions=arch.glazing.map(m=>m.version)
    finishes.update(enabled?ref:undefined)
    assert.deepEqual(arch.glazing.map(m=>m.version),versions.map(v=>v+1))
    assert.equal(surfaceAt({object:mesh}).family,enabled?'glass':null)
    assert.equal(finishes.count,enabled?4:0)
    assert.equal(back.customProgramCacheKey(),front.customProgramCacheKey())
  }
  switches(true)
  const override=bind(mesh,{family:'plastics',owner:'shop',part:'front'},ref)
  assert.equal(surfaceAt({object:mesh}).family,'plastics')
  assert.equal(mesh.material.side,DoubleSide)
  assert.ok(mesh.material.transparent)
  override.release()
  assert.equal(mesh.material,arch.glazing)
  assert.equal(surfaceAt({object:mesh}).family,'glass')
  switches(false)
  switches(true)
  // The display case and storefront have independent finishes.
  arch.displayGlass.dispose()
  arch.shopGlass.material.dispose()
  assert.equal(finishes.count,2)
  back.dispose()
  assert.equal(finishes.count,2)
  front.dispose()
  assert.equal(finishes.count,1)
  arch.doorGlass.dispose()
  assert.equal(finishes.count,0)
  mesh.geometry.dispose()
  for(const t of ref.pack.arrays)t.dispose()
})

test('a partial facade can be abandoned or finished on arrival without exposing gaps',async t=>{
  const {where,labels,plan}=await import('./world.mjs')
  const l=where('E2'),[x,z]=l.b.p.concat(l.b.survey).reduce((a,b)=>b[0]>a[0]?b:a)
  const local=Object.assign(Object.create(plan),{layouts:[],sceneBlocks:{around:()=>[l]}})
  const arch=new Architecture(local,{...labels,walls:new MeshBasicMaterial()})
  let now=0
  t.mock.method(performance,'now',()=>++now)
  arch.update(x+140,z,true)
  const far=arch.live.get(l)
  arch.update(x+122,z)
  assert(arch.staging)
  assert.deepEqual(arch.group.children,[far.group])
  arch.update(x+142,z)
  assert.equal(arch.staging,undefined)
  arch.update(x+122,z)
  assert(arch.staging)
  arch.update(x+111,z)
  const near=arch.live.get(l)
  assert.equal(arch.staging,undefined)
  assert(near.near)
  assert.deepEqual(arch.group.children,[near.group])
  const panes=near.group.children.filter(o=>o.material===arch.glazing)
  assert.ok(panes.length)
  assert.deepEqual(arch.glazing.map(m=>m.side),[BackSide,FrontSide])
  for(const material of arch.glazing){
    assert.ok(material.transparent)
    assert.equal(material.depthWrite,false)
    assert.equal(material.opacity,.23)
  }
  for(const {geometry} of panes){
    assert.deepEqual(geometry.groups,[0,1].map(materialIndex=>({start:0,count:geometry.index.count,materialIndex})))
  }
  const direct=arch.make(l,true)
  assert.equal(near.group.children.length,direct.group.children.length)
  for(const [i,mesh] of near.group.children.entries()){
    const g=mesh.geometry,ref=direct.group.children[i].geometry
    assert.deepEqual(g.index.array,ref.index.array)
    for(const key of Object.keys(g.attributes))assert.deepEqual(g.attributes[key].array,ref.attributes[key].array)
    ref.dispose()
  }
  arch.update(x+500,z)
  for(const side of arch.glazing)side.dispose()
  arch.doorGlass.dispose();arch.gfx.walls.dispose()
})

test('an opening survives a full turn without showing its room or rebuilding it on return',()=>{
  const plan={paths:[],at:()=>undefined,blocks:{around:()=>[]}}
  const rooms=new Interiors({plan},{})
  const l={b:{id:1,ref:'PSE',visit:true},doors:[{x:330,z:0}]}
  const p={x:0,z:0,y:0,elapsed:0}
  let builds=0
  rooms.load=(layout,level)=>{
    if(!rooms.live.has(layout)){
      builds++
      rooms.live.set(layout,{ground:true,level,setVisible(value){this.visible=value}})
    }
    return rooms.live.get(layout)
  }
  rooms.unload=()=>rooms.live.delete(l)
  const release=rooms.retainOpening(l,1)
  const room=rooms.live.get(l)
  assert.equal(room.visible,false)
  for(let i=0;i<3;i++){
    rooms.detailRooms.add(l)
    rooms.load(l,1).setVisible(true)
    rooms.scan(p,true)
    assert.equal(room.visible,true)
    rooms.detailRooms.delete(l)
    rooms.scan(p,true)
    assert.equal(room.visible,false)
    assert.equal(rooms.live.get(l),room)
    assert.equal(rooms.active,undefined)
  }
  assert.equal(builds,1)
  release()
  rooms.scan(p,true)
  assert.equal(rooms.live.size,0)
})

test('large displays start within the scene budget and recover full quality with headroom',()=>{
  for(const [w,h,dpr,mobile] of [[1280,720,1,false],[1600,1000,1,false],[1440,900,1,false],[844,390,3,true],[1280,900,3,true]]){
    assert.equal(new FrameBudget(w,h,dpr,mobile).level,0)
  }
  const b=new FrameBudget(1440,900,2,false)
  assert.equal(b.level,1)
  assert.equal(renderSettings(b.level,1440,900,2,false).output,1600/1440)
  for(let i=0;i<390;i++)b.sample(1000/60,false,12)
  assert.equal(b.level,1)
  for(let i=0;i<24;i++)b.sample(1000/60,false,6)
  assert.equal(b.level,0)
})

test('a slow start tries half-rate sun shadows before dropping more scene detail',()=>{
  const b=new FrameBudget(1920,1080,1,false)
  assert.equal(b.level,1)
  assert.equal(feed(b,10,1000/30),1)
  assert.equal(b.level,2)
  assert.equal(feed(b,36),0)
  feed(b,24,1000/30)
  assert(b.level>2)
})

test('steady refresh, jitter, isolated stalls and resuming a tab leave full quality intact',()=>{
  const b=new FrameBudget()
  for(const hz of [60,90,120,144])assert.equal(feed(b,120,1000/hz),0)
  for(let i=0;i<240;i++)b.sample(i===100?118:i%2?16.6:16.8)
  assert.equal(b.level,0)
  for(const gap of [0,-1,NaN,Infinity,2000]){
    b.reset()
    feed(b,7,33.3)
    b.sample(gap)
    feed(b,24)
    assert.equal(b.level,0)
  }
})

test('react promptly to sustained overload, recover slowly and back off a failed upgrade',()=>{
  const b=new FrameBudget()
  feed(b,15,1000/30)
  assert(b.level>0)
  feed(b,200,21)
  const lowest=b.level
  assert(lowest>2)
  assert.equal(feed(b,240,50),0)
  b.reset()
  assert.equal(feed(b,240),0)
  assert.equal(feed(b,150),1)
  assert.equal(b.level,lowest-1)
  feed(b,37,20)
  assert.equal(b.level,lowest)
  assert.equal(feed(b,400),0)
  feed(b,4500)
  assert.equal(b.level,0)
})

test('a costly attempt to re-enable multisampling returns to the previous setting',()=>{
  const b=new FrameBudget()
  feed(b,26,19)
  assert.equal(b.level,1)
  for(let i=0;i<390&&b.level===1;i++)b.sample(1000/60)
  assert.equal(b.level,0)
  feed(b,14,1000/30)
  assert.equal(b.level,1)
  assert.equal(feed(b,420),0)
  // A second overload can recover resolution independently of the MSAA retry.
  for(let i=0;i<48&&b.level===1;i++)b.sample(21)
  assert.equal(b.level,2)
  assert.equal(feed(b,390),1)
  assert.equal(b.level,1)
})

test('consecutive very slow frames trigger adaptation even below four FPS',()=>{
  const b=new FrameBudget()
  feed(b,15,310)
  assert(b.level>0)
})

test('persistent missed refreshes reduce quality even when each window has only one miss',()=>{
  const b=new FrameBudget()
  feed(b,2)
  for(let i=0;i<2;i++){
    feed(b,23)
    b.sample(1000/30)
    assert.equal(b.level,i)
  }
})

test('lower resolutions absorb a brief pair of misses but still react to sustained pressure',()=>{
  for(const level of [3,4]){
    const b=new FrameBudget()
    b.level=level
    feed(b,2)
    const windowWithMisses=n=>{feed(b,24-n);feed(b,n,1000/30)}
    windowWithMisses(2)
    assert.equal(b.level,level)
    windowWithMisses(0)
    windowWithMisses(1)
    windowWithMisses(1)
    assert.equal(b.level,level)
    windowWithMisses(1)
    assert.equal(b.level,level+1)
    for(let i=0;i<400&&b.level!==level;i++)b.sample(1000/60)
    assert.equal(b.level,level)
    feed(b,4) // Let the new render targets settle before the first window.
    windowWithMisses(2)
    assert.equal(b.level,level+1)
  }
})

test('small scene upgrades recover faster only with sustained draw headroom',()=>{
  for(const level of [3,4,5]){
    for(const ms of [undefined,0,NaN,Infinity,12,16,9]){
      const b=new FrameBudget()
      b.level=level
      for(let i=0;i<170;i++)b.sample(1000/60,true,ms)
      assert.equal(b.level,level)
      for(let i=0;i<72;i++)b.sample(1000/60,true,ms)
      assert.equal(b.level,ms===9?level-1:level)
      if(ms!==9){
        for(let i=0;i<144;i++)b.sample(1000/60,true,ms)
        assert.equal(b.level,level-1)
      }
    }
  }
  const b=new FrameBudget()
  b.level=3
  for(let i=0;i<420;i++)b.sample(1000/60,true,8,true)
  assert.equal(b.level,3)
  for(let i=0;i<60;i++)b.sample(1000/60,true,8)
  assert.equal(b.level,2)
})

test('one missed refresh delays low-resolution recovery and regular misses prevent it',()=>{
  const b=new FrameBudget()
  b.level=4
  feed(b,2)
  const window=missed=>{
    for(let i=0;i<24;i++)b.sample(i<missed?1000/30:1000/60,true,9)
  }
  for(let i=0;i<32;i++){window(0);window(1)}
  assert.equal(b.level,4)
  for(let i=0;i<7;i++)window(0)
  window(1)
  window(0)
  assert.equal(b.level,4)
  window(0)
  assert.equal(b.level,3)
})

test('a failed small upgrade keeps the full backoff despite fast draw samples',()=>{
  const b=new FrameBudget()
  b.level=5
  const smooth=n=>{for(let i=0;i<n;i++)b.sample(1000/60,true,6)}
  smooth(195)
  assert.equal(b.level,4)
  smooth(65)
  feed(b,26,1000/30)
  assert.equal(b.level,5)
  smooth(670)
  assert.equal(b.level,5)
  smooth(144)
  assert.equal(b.level,4)
})

test('high refresh displays respect backoff after a failed quality probe',()=>{
  const b=new FrameBudget()
  feed(b,26,19)
  for(let i=0;i<300&&b.level===1;i++)b.sample(1000/120)
  assert.equal(b.level,0)
  feed(b,14,1000/30)
  assert.equal(b.level,1)
  assert.equal(feed(b,720,1000/120),0)
})

test('restoration during motion stops at native resolution until the camera settles',()=>{
  const b=new FrameBudget()
  feed(b,11,30)
  assert.equal(b.level,2)
  for(let i=0;i<960;i++)b.sample(1000/60,true)
  assert.equal(b.level,1)
  feed(b,70)
  assert.equal(b.level,1)
  feed(b,60)
  assert.equal(b.level,0)
})

test('a spin defers a quality increase until the view settles, even while walking',()=>{
  const b=new FrameBudget()
  feed(b,11,30)
  for(let i=0;i<720;i++)b.sample(1000/60,true,8,true)
  assert.equal(b.level,2)
  for(let i=0;i<20;i++)b.sample(1000/60,true,8)
  assert.equal(b.level,2)
  for(let i=0;i<36;i++)b.sample(1000/60,true,8)
  assert.equal(b.level,1)
})

test('a saturated GPU defers restoring full-rate shadows even at steady vsync',()=>{
  const b=new FrameBudget()
  feed(b,11,30)
  assert.equal(b.level,2)
  for(let i=0;i<720;i++)b.sample(1000/60,true,16)
  assert.equal(b.level,2)
  for(let i=0;i<24;i++)b.sample(1000/60,true,9)
  assert.equal(b.level,1)
})

test('the GPU budget can defer MSAA without delaying resolution recovery',()=>{
  const b=new FrameBudget()
  feed(b,11,30)
  assert.equal(b.level,2)
  for(let i=0;i<1200;i++)b.sample(1000/60,false,12)
  assert.equal(b.level,1)
  for(let i=0;i<24;i++)b.sample(1000/60,false,6)
  assert.equal(b.level,0)
})

test('draw timing is optional, never waits and leaves other GPU queries alone',()=>{
  assert.equal(drawTimer({}),undefined)
  assert.equal(drawTimer({createQuery(){},getExtension:()=>null}),undefined)
  let current,available=false,disjoint=false,read=0,released=0
  const gl={
    getExtension:()=>({TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}),
    QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,
    createQuery:()=>({}),
    beginQuery(target,q){assert.equal(target,1);assert(!current);current=q},
    endQuery(target){assert.equal(target,1);assert(current);current=null},
    getQuery:()=>current,
    getQueryParameter(q,param){
      if(param===3)return available
      assert(available&&!disjoint)
      read++;return 12200000
    },
    getParameter:param=>{assert.equal(param,2);return disjoint},
    deleteQuery(){released++}
  }
  const timer=drawTimer(gl)
  timer.begin(0,true)()
  assert.equal(timer.begin(10,true),undefined)
  timer.begin(400,true)()
  assert.equal(timer.ms,undefined)
  available=true
  timer.begin(800,true)()
  assert.equal(timer.ms,12.2)
  disjoint=true
  timer.begin(1200,true)()
  assert.equal(timer.ms,undefined)
  assert.equal(timer.begin(1600,false),undefined)
  current={}
  assert.equal(timer.begin(2000,true),undefined)
  assert.equal(read,1)
  assert.equal(released,4)
})

test('courtyard mirror covers the projected glass and its clamped filter samples at any angle',()=>{
  const eye=new PerspectiveCamera(67,1.6,.07,700),scene=new Scene()
  const plane=courtMirror({layouts:[{b:{ref:'E5',base:3},edges:[null,{b:[0,0],yaw:0}]}]},eye,false)
  plane.updateMatrixWorld(true)
  const buffer=plane.getRenderTarget(),tex=plane.material.uniforms.textureMatrix.value
  let current=null,draws=0
  const renderer={getRenderTarget:()=>current,setRenderTarget:t=>{current=t},xr:{enabled:false},
    shadowMap:{autoUpdate:true},state:{buffers:{depth:{setMask(){}}}},autoClear:true,
    render(){
      assert.equal(current,buffer)
      draws++
      if(!buffer.scissorTest)return
      const {scissor:rect,width,height}=buffer
      assert.equal(rect.x%2,0)
      assert.equal(rect.y%2,0)
      const pos=plane.geometry.attributes.position
      const clamp=(a,w)=>Math.max(0,Math.min(w-1,Math.floor(a)))
      for(let i=0;i<pos.count;i++){
        const uv=new Vector3().fromBufferAttribute(pos,i).applyMatrix4(tex)
        for(const offset of [-.5,.5]){
          const x=clamp(uv.x*width+offset,width),y=clamp(uv.y*height+offset,height)
          assert(x>=rect.x&&x<rect.x+rect.z)
          assert(y>=rect.y&&y<rect.y+rect.w)
        }
      }
    }}
  function draw(x,z,look){
    eye.position.copy(plane.position).add(new Vector3(x,1,z))
    eye.lookAt(plane.position.clone().add(new Vector3(look,0,0)))
    eye.updateMatrixWorld(true)
    plane.onBeforeRender(renderer,scene,eye,plane.geometry,plane.material,null)
    assert.equal(scene.matrixWorldAutoUpdate,true)
    assert.equal(current,null)
  }
  draw(0,42,0)
  assert(buffer.scissorTest&&buffer.scissor.z<buffer.width/2&&buffer.scissor.w<buffer.height/2)
  draw(3,12,-13)
  assert.equal(buffer.scissorTest,true)
  draw(-4,10,14)
  assert.equal(buffer.scissorTest,true)
  draw(4,.1,0)
  assert.equal(buffer.scissorTest,false)
  assert.equal(draws,4)
  plane.dispose();plane.geometry.dispose()
})

test('street reflections refresh one face per frame and restore previous render state',()=>{
  const models=Array.from({length:4},()=>{
    const g=new BoxGeometry()
    return g.setAttribute('_surface',g.attributes.position)
  })
  const cars=new Motors([],models,false),scene=new Scene(),seen=[]
  const saved={}
  let target=saved,face=3,level=2
  const renderer={
    xr:{enabled:false},shadowMap:{autoUpdate:true},coordinateSystem:WebGLCoordinateSystem,
    getRenderTarget:()=>target,getActiveCubeFace:()=>face,getActiveMipmapLevel:()=>level,
    setRenderTarget(t,f,l=0){target=t;face=f;level=l},
    render(s,camera){
      assert.equal(target,cars.sky.renderTarget)
      assert.equal(camera,cars.sky.children[face])
      assert.equal(s,scene)
      assert.equal(cars.group.visible,false)
      assert.equal(renderer.shadowMap.autoUpdate,false)
      seen.push(face)
    }
  }
  cars.staggerReflections=true
  const draw=()=>{
    cars.reflect(renderer,scene)
    assert.equal(target,saved)
    assert.deepEqual([face,level],[3,2])
    assert(cars.group.visible&&renderer.shadowMap.autoUpdate&&scene.matrixWorldAutoUpdate)
    return seen.splice(0)
  }
  assert.deepEqual(draw(),[0,1,2,3,4,5])
  assert.deepEqual(draw(),[])
  cars.moved=true
  for(let i=0;i<6;i++)assert.deepEqual(draw(),[i])
  assert.deepEqual(draw(),[])
  cars.moved=true
  assert.deepEqual(draw(),[0])
  cars.weather(1,1)
  assert.deepEqual(draw(),[0,1,2,3,4,5])
  assert.deepEqual(draw(),[])
})

test('a successful return to full quality ends the probe before a later slowdown',()=>{
  const b=new FrameBudget()
  feed(b,26,19)
  feed(b,600)
  assert.equal(b.level,0)
  b.reset()
  for(let i=0;i<30&&!b.level;i++)b.sample(1000/30)
  assert.equal(b.level,2)
})

test('shadow reuse is bounded by time and cannot skip a new map or a resumed frame',()=>{
  const b=new FrameBudget()
  for(let i=0;i<5;i++)assert(b.refreshShadow(i*16.7,true))
  feed(b,11,30)
  assert.equal(b.level,2)
  assert(b.refreshShadow(100,true))
  assert(!b.refreshShadow(116.7,true))
  b.reset()
  feed(b,120,30)
  assert(b.refreshShadow(100,true))
  assert(!b.refreshShadow(116.7,true))
  assert(b.refreshShadow(133.3,true))
  assert(b.refreshShadow(150,false))
  assert(b.refreshShadow(186,true))
  b.reset()
  assert(b.refreshShadow(202,true))
})

test('instance trimming respects each camera and restores the original order, count and attributes',()=>{
  const batch=new InstancedMesh(new SphereGeometry(1),new MeshBasicMaterial(),4)
  const eye=new PerspectiveCamera(60,1,.1,100),sun=new OrthographicCamera(-3,3,3,-3,.1,100)
  const place=(i,x)=>batch.setMatrixAt(i,new Matrix4().makeTranslation(x,0,-10))
  batch.position.x=10
  batch.updateMatrixWorld()
  place(0,30);place(1,-10);place(2,10);place(3,14)
  const source=batch.instanceMatrix.array.slice()
  clipInstances(batch)
  batch.onBeforeRender(null,null,eye)
  assert.equal(batch.count,2)
  batch.onAfterRender()
  assert.equal(batch.count,4)
  sun.position.x=24
  sun.updateMatrixWorld()
  batch.onBeforeShadow(null,null,eye,sun)
  assert.equal(batch.count,4)
  batch.onAfterShadow()
  sun.position.x=-20
  sun.updateMatrixWorld()
  batch.onBeforeShadow(null,null,eye,sun)
  assert.equal(batch.count,0)
  batch.onAfterShadow()
  assert.equal(batch.count,4)
  assert.deepEqual(batch.instanceMatrix.array,source)
  place(2,-10)
  batch.count=3
  batch.onBeforeRender(null,null,eye)
  assert.equal(batch.count,3)
  batch.onAfterRender()
  assert.equal(batch.count,3)
})

test('scene resolution decreases monotonically on high-DPI and touch displays',()=>{
  const b=new FrameBudget()
  feed(b,240,30)
  for(const [w,h,dpr,touch] of [[1440,900,2,false],[1280,720,1,false],[3840,2160,1,false],[844,390,3,true],[390,844,1,true]]){
    let prev=Infinity,oldShadow=Infinity
    for(let level=0;level<=b.level;level++){
      const {output,scale,samples,shadow}=renderSettings(level,w,h,dpr,touch)
      const pixels=w*h*(output*scale)**2
      assert(output<=dpr&&scale>0&&scale<=1)
      assert(pixels<=prev+.001&&shadow<=oldShadow)
      assert(shadow>=1536)
      if(!level){
        assert.equal(scale,1)
        assert.equal(samples,touch?2:4)
        assert.equal(shadow,touch?1536:3072)
      }
      prev=pixels;oldShadow=shadow
    }
    assert(prev>=Math.min(500000,w*h*.75**2)-1)
  }
})

test('sliding the lawn samples only new cells and preserves the exact ordered matrices',()=>{
  const size=37,step=.413,capacity=(size*2+1)**2
  const make=()=>new InstancedMesh(new BufferGeometry(),new MeshBasicMaterial(),capacity)
  const current=make(),fresh=make()
  const data=m=>m.instanceMatrix.array.subarray(0,m.count*16)
  let calls=0,offset=0
  const height=(x,z)=>Math.sin(x+z)>0?Math.cos(x-z)+offset:undefined
  const fill=grassPatch(current,size,step,(x,z)=>{calls++;return height(x,z)})
  const reference=grassPatch(fresh,size,step,height)
  fill(0,0)
  const full=calls
  assert(full>capacity/2)
  for(const [x,z] of [[1,-1],[3,0],[6,3],[3,0],[0,0],[-3,-3],[-6,0],[500,-300],[0,0]]){
    calls=0
    fill(x,z);reference(x,z,true)
    assert.deepEqual(data(current),data(fresh))
    if(x===1)assert.equal(calls,0)
    if(x===3)assert(calls<full*.25)
    if(x===500)assert.equal(calls,full)
  }
  offset=1
  fill(0,0,true);reference(0,0,true)
  assert.deepEqual(data(current),data(fresh))
  assert.deepEqual(current.instanceMatrix.updateRanges,[{start:0,count:current.count*16}])
})

test('staged lawn updates never draw partial patches or overwrite a newer arrival',()=>{
  const size=59,step=.342
  const make=()=>new InstancedMesh(new BufferGeometry(),new MeshBasicMaterial(),(size*2+1)**2)
  const mesh=make(),fresh=make()
  const data=m=>m.instanceMatrix.array.slice(0,m.count*16)
  let calls=0
  const height=(x,z)=>{calls++;return Math.sin(x-z)}
  const fill=grassPatch(mesh,size,step,height),reference=grassPatch(fresh,size,step,height)
  fill(0,0)
  const first=data(mesh),version=mesh.instanceMatrix.version
  calls=0
  fill(3,3,false,true)
  assert.equal(calls,0)
  fill.advance()
  assert.equal(calls,512)
  assert.equal(mesh.instanceMatrix.version,version)
  assert.deepEqual(data(mesh),first)
  for(let i=0;i<7;i++)fill.advance()
  assert.equal(mesh.instanceMatrix.version,version+1)
  reference(3,3)
  assert.deepEqual(data(mesh),data(fresh))
  fill(6,3,false,true)
  fill.advance()
  fill(-85,100)
  for(let i=0;i<7;i++)fill.advance()
  reference(-85,100,true)
  assert.deepEqual(data(mesh),data(fresh))
})

test('cancelling a paused terrain survey releases its grid and image exactly once',async t=>{
  const frames=[],original=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>frames.push(fn)
  t.after(()=>{
    if(original)globalThis.requestAnimationFrame=original
    else delete globalThis.requestAnimationFrame
  })
  let now=1,grids=0,images=0,started=0
  t.mock.method(performance,'now',()=>now)
  const ground=new Ground(new Int16Array(257*257).buffer)
  const index=ground.surfaces=new Surfaces()
  index.compileSteps=function*(g){
    started++
    g.addEventListener('dispose',()=>grids++)
    now+=2
    yield
    assert.fail('a cancelled survey resumed')
  }
  const terrain=new Terrain({tiles:['0_0']},ground,{})
  terrain.image=async()=>{
    const image=new Texture()
    image.addEventListener('dispose',()=>images++)
    return image
  }
  const pending=terrain.load(0,0,true)
  await Promise.resolve()
  frames.shift()(now)
  await Promise.resolve()
  assert.deepEqual([started,grids,images],[1,0,0])
  terrain.clear()
  frames.shift()(now)
  await pending
  terrain.clear()
  assert.deepEqual([grids,images],[1,1])
  assert.equal(terrain.tiles.size+index.tiles.size+terrain.pending.size+frames.length,0)
})

test('streaming publishes one complete terrain mesh and matching contacts, and abandons retired work',async t=>{
  const frames=[]
  const original=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>frames.push(fn)
  t.after(()=>{
    if(original)globalThis.requestAnimationFrame=original
    else delete globalThis.requestAnimationFrame
  })
  let now=0
  t.mock.method(performance,'now',()=>now+=.1)
  const next=async()=>{
    const callback=frames.shift()
    assert(callback)
    callback(now)
    await Promise.resolve()
  }
  const ground=new Ground(new Int16Array(257*257).buffer)
  const index=ground.surfaces=new Surfaces()
  const terrain=new Terrain({tiles:['0_0']},ground,{material:()=>new MeshLambertMaterial()})
  let disposed=0
  terrain.image=async()=>{
    const texture=new Texture()
    texture.addEventListener('dispose',()=>disposed++)
    return texture
  }
  const retired=terrain.load(0,0,true)
  await Promise.resolve()
  await next()
  assert.equal(terrain.tiles.size,0)
  assert.equal(index.tiles.size,0)
  terrain.clear()
  await next()
  await retired
  assert.equal(disposed,1)
  assert.equal(terrain.pending.size,0)
  assert.equal(terrain.group.children.length,0)

  const pending=terrain.load(0,0,true)
  await Promise.resolve()
  await next()
  assert.equal(terrain.tiles.size,0)
  assert.equal(terrain.load(0,0),pending)
  await next()
  await pending
  assert.equal(terrain.tiles.size,1)
  assert(index.tiles.has('0_0'))
  assert.equal(frames.length,0)
  const live=terrain.tiles.get('0_0').mesh.geometry
  const reference=terrain.shape(0,0,new Surfaces())
  for(const k of Object.keys(reference.attributes))assert.deepEqual(live.attributes[k].array,reference.attributes[k].array)
  assert.deepEqual(live.index.array,reference.index.array)
  reference.dispose()
  terrain.clear()
  assert.equal(disposed,2)
  assert.equal(index.tiles.size,0)
})

test('a shop in the retention band is not published until the player approaches',t=>{
  t.mock.method(performance,'now',()=>0)
  const l={b:{id:1,ref:'TEST',shop:'Test',visit:true},doors:[{x:90,z:0}]}
  const plan={paths:[],at:()=>undefined,blocks:{around:()=>[l]}}
  const rooms=new Interiors({plan},{})
  const p={x:0,y:0,z:0,elapsed:0}
  let loads=0
  rooms.load=layout=>{
    loads++
    const room={l:layout,ground:true,setVisible(value){this.visible=value}}
    rooms.live.set(layout,room)
    return room
  }
  rooms.unload=room=>rooms.live.delete(room.l)
  rooms.scan(p,true)
  assert.equal(loads,0)
  p.x=20;p.elapsed=.2;rooms.scan(p)
  assert.equal(loads,1)
  const room=rooms.live.get(l)
  assert.equal(room.visible,true)
  p.x=0;p.elapsed=.4;rooms.scan(p)
  assert.equal(rooms.live.get(l),room)
  assert.equal(room.visible,false)
  p.x=20;p.elapsed=.6;rooms.scan(p)
  assert.equal(loads,1)
  assert.equal(room.visible,true)
  p.x=-40;p.elapsed=.8;rooms.scan(p)
  assert.equal(rooms.live.size,0)
})

test('the tile survey can yield between triangle runs without losing terrain data',async()=>{
  const ground=new Ground(new Int16Array(257*257).buffer)
  const terrain=new Terrain({tiles:['0_0']},ground,{})
  const reference=terrain.shape(0,0,new Surfaces())
  const surfaces=new Surfaces(),steps=Terrain.build(ground,0,0,surfaces)
  let yields=0
  let step=steps.next()
  while(!step.done){
    assert.equal(surfaces.tiles.size,0)
    await Promise.resolve()
    yields++
    step=steps.next()
  }
  assert.ok(yields>1)
  assert.ok(surfaces.tiles.has('0_0'))
  const live=step.value
  assert.deepEqual(live.index.array,reference.index.array)
  for(const k of Object.keys(reference.attributes))assert.deepEqual(live.attributes[k].array,reference.attributes[k].array)
  reference.dispose();live.dispose()
  assert.equal(surfaces.tiles.size,0)
})
