import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,MeshBasicMaterial,Vector3} from 'three'
import {ArtsFurniture,asset,furniture,places,plot,size,superseded} from '../src/arts-furniture.ts'
import {benches} from '../src/tatham-court.ts'
import {beds,pride} from '../src/arts-quad.ts'
import {porterLocal} from '../src/porter-plan.ts'
import {local,inRing} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Interiors} from '../src/interiors.ts'
import {site,phys,plan,labels,data} from './world.mjs'

const items=site.furniture.items
const bytes=await readFile(new URL('../public/assets/'+asset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const own=()=>{const f=new ArtsFurniture(site,new MeshBasicMaterial());f.adopt(scene);return f}
// Keep the shared world as it was for the other tests.
const restore=f=>site.furniture.set(f.id,{present:true,timber:true})

test('bench and table sizes match the maker data sheet, near and far',()=>{
  scene.updateMatrixWorld(true)
  for(const [model,{w,d,h}] of Object.entries(size))for(const far of ['','Far']){
    const box=new Box3(),parts=['Timber','Frame'].map(k=>scene.getObjectByName(model+k+far))
    for(const p of parts)box.expandByObject(p)
    const s=box.getSize(new Vector3())
    assert.ok(Math.abs(s.x-w)<.02&&Math.abs(s.z-d)<.05&&Math.abs(box.max.y-h)<.02,model+far+' '+s.toArray())
    assert.ok(box.min.y>=-.001&&box.min.y<(far?.035:.012),model+far+' stands at '+box.min.y)
    let triangles=0
    for(const p of parts)p.traverse(o=>{if(o.isMesh)triangles+=o.geometry.index.count/3})
    assert.ok(far?triangles<130:triangles>1000&&triangles<2200,model+far+' '+triangles)
  }
  assert.ok(bytes.length<320000)
})
test('every piece meets the ground, off the painted path and out of the beds',()=>{
  assert.equal(items.length,furniture.length+benches.length)
  for(const f of items){
    const {w,d}=size[f.model],v=new Vector3()
    for(const a of [-.81,.81])for(const b of [-.19,.19]){
      v.set(a,0,b).applyMatrix4(f.matrix)
      assert.ok(Math.abs(v.y-plan.terrain.at(v.x,v.z))<.035,f.id+' foot off by '+(v.y-plan.terrain.at(v.x,v.z)))
    }
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>local(f.x,f.z,f.yaw,a*w/2,b*d/2))
    for(const c of corners){
      const q=porterLocal(...c),[u]=local(0,0,-pride.a,q[0]-pride.p[0],q[1]-pride.p[1])
      assert.ok(Math.abs(u)>1.2,f.id+' over the colour bands')
    }
    for(const a of [-.81,.81]){
      const p=porterLocal(...local(f.x,f.z,f.yaw,a,0))
      assert.ok(!beds.some(b=>inRing(...p,b)),f.id+' stands in a shrub bed')
    }
  }
})
test('the player sits from both ends and the front, then returns to the same spot',()=>{
  const rooms=new Interiors(phys,labels),hush={selected:[]}
  let ends=0
  for(const f of items.filter(f=>f.model!=='Table')){
    const beside=items.some(q=>q.model==='Table'&&Math.hypot(q.x-f.x,q.z-f.z)<1)
    for(const [i,a] of [[0,-1.56],[2,1.56],[0,-.6],[1,0],[2,.6]]){
      const end=Math.abs(a)>1,[x,z]=local(f.x,f.z,f.yaw,a,end?0:beside?-.82:.87)
      if(end&&phys.blocked(x,phys.height(x,z),z))continue // butted against its neighbour
      const p=new Walker(),cam=new Chase(),life=new Life(),s=f.seats[i],y=phys.height(x,z)
      const yaw=Math.atan2(x-s.x,z-s.z)
      p.teleport(x,y,z,yaw);cam.place(yaw,.2)
      life.act(p,cam,rooms,site,hush,{})
      assert.ok(f.seats.some(q=>q===life.seat?.point),`${f.id} seat ${i} from ${a}`)
      life.act(p,cam,rooms,site,hush,{})
      assert.ok(!life.seat&&Math.hypot(p.x-x,p.z-z)<.01,`${f.id} did not stand up`)
      if(end)ends++
    }
  }
  assert.ok(ends>=24,'Open ends '+ends)
})
test('a seated backpack clears the backrest and hands clear the table',()=>{
  // Largest reach measured from the seated player in the running game, from
  // the seat point: pack .35 back at .62-.84 m high, hands .56 forward.
  const rest=scene.getObjectByName('BackedTimber'),v=new Vector3()
  let face=-9
  rest.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.y>.62)face=Math.max(face,v.z)}
  })
  const offset=(f,s)=>(s.x-f.x)*Math.sin(f.yaw)+(s.z-f.z)*Math.cos(f.yaw)
  for(const f of items){
    if(f.model==='Backed')for(const s of f.seats)assert.ok(offset(f,s)-.35>face-.005,f.id+' pack against '+face)
    const t=f.model==='Backless'&&items.find(q=>q.model==='Table'&&Math.hypot(q.x-f.x,q.z-f.z)<1)
    if(t)for(const s of f.seats)assert.ok(offset(f,s)+.53<.85-size.Table.d/2,f.id+' hands in table')
  }
})
test('removing a bench clears the way and its boards can break off the frame',()=>{
  const f=items.find(f=>f.model==='Backed'),[x,z]=local(f.x,f.z,f.yaw,0,.4),at=()=>phys.blocked(x,f.y+.14,z)
  assert.ok(at())
  try{
    site.furniture.set(f.id,{present:false})
    assert.ok(!at());assert.ok(f.seats.every(s=>s.y<-1000))
    assert.notEqual(site.furniture.nearest(f.x,f.z)?.id,f.id)
    site.furniture.set(f.id,{present:true,timber:false})
    assert.ok(at());assert.ok(f.seats.every(s=>s.y<-1000))
  }finally{restore(f)}
  assert.ok(at()&&f.seats.every(s=>Math.abs(s.y-f.y)<.1))
})
test('near and far instances swap by distance and a loose copy keeps its materials',()=>{
  const count=f=>Object.fromEntries(f.group.children.filter(m=>m.visible).map(m=>[m.name.slice(5),m.count]))
  const f=own(),mid=plot(0,10)
  f.update(...mid)
  const near=count(f)
  // The four by Tatham Centre are a hundred metres away.
  assert.equal(near.BacklessTimberFar+near.BackedTimberFar,benches.length)
  assert.equal(near.BacklessTimber+near.BackedTimber+near.TableTimber,furniture.length)
  f.update(mid[0]+90,mid[1])
  assert.ok(Object.keys(count(f)).every(k=>k.endsWith('Far')))
  f.update(mid[0]+400,mid[1])
  assert.deepEqual(count(f),{})
  f.update(...mid)
  const loose=f.take(0)
  assert.deepEqual(loose.children.map(m=>m.userData.finish),['Timber','Frame'])
  f.update(...mid)
  assert.equal(count(f).BackedTimber,near.BackedTimber-1)
  assert.equal(f.take(0),undefined)
})
test('measured pieces replace the mapped benches and keep the unverified ones',()=>{
  assert.ok(superseded(19.2,25.57,'bench')&&superseded(25.33,20.06,'bench'))
  for(const p of [[4.6,-36.47],[8.68,-39.56]]){
    assert.ok(!superseded(...p,'bench'))
    assert.ok(data.props.some(q=>q[0]===p[0]&&q[1]===p[1]&&q[2]==='bench'))
  }
  assert.ok(!superseded(19.2,25.57,'lamp'))
  assert.deepEqual(places,[-.6,0,.6])
})
