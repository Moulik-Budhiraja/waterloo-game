import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,DoubleSide,FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {ArtsFurniture,asset,feet,furniture,places,plot,settle,size,superseded} from '../src/arts-furniture.ts'
import {beds,courtTrees,hedge,onPride,post,posts,pride} from '../src/arts-quad.ts'
import {benches} from '../src/tatham-court.ts'
import {porterLocal} from '../src/porter-plan.ts'
import {local,inRing} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Districts} from '../src/districts.ts'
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
    assert.ok(Math.abs(s.x-w)<.02&&Math.abs(s.z-d)<(model==='Backed'?.002:.0095)&&Math.abs(box.max.y-h)<.02,model+far+' '+s.toArray())
    assert.ok(Math.abs(box.min.y)<.0005,model+far+' stands at '+box.min.y)
    let triangles=0
    for(const p of parts)p.traverse(o=>{if(o.isMesh)triangles+=o.geometry.index.count/3})
    assert.ok(far?triangles<160:triangles>1000&&triangles<2650,model+far+' '+triangles)
  }
  assert.ok(bytes.length<320000)
})
// Heights of every surface of a part on the vertical through x, z.
const tris=new Map()
function surfaces(name){
  if(tris.has(name))return tris.get(name)
  const list=[],v=[0,1,2].map(()=>new Vector3())
  scene.updateMatrixWorld(true)
  scene.getObjectByName(name).traverse(o=>{
    if(!o.isMesh||o.material.name==='Bolt')return
    const p=o.geometry.attributes.position,n=o.geometry.index.array
    for(let i=0;i<n.length;i+=3){
      v.forEach((q,k)=>q.fromBufferAttribute(p,n[i+k]).applyMatrix4(o.matrixWorld))
      list.push(v.flatMap(q=>[q.x,q.y,q.z]))
    }
  })
  tris.set(name,list)
  return list
}
function levels(name,x,z){
  const found=[]
  for(const [a,b,c,d,e,f,g,h,i] of surfaces(name)){
    const area=(d-a)*(i-c)-(g-a)*(f-c)
    if(Math.abs(area)<1e-10)continue
    const s=((x-a)*(i-c)-(g-a)*(z-c))/area,t=((d-a)*(z-c)-(x-a)*(f-c))/area
    if(s>=-1e-6&&t>=-1e-6&&s+t<=1+1e-6)found.push(b+s*(e-b)+t*(h-b))
  }
  return found.sort((a,b)=>a-b)
}
const models=Object.keys(size),tiers=['','Far']
test('boards bear on the cast frame, near and far',()=>{
  for(const model of models)for(const far of tiers){
    const under=(model==='Table'?size.Table.h:size.Backless.h)-1.45*.0254
    let touched=0
    for(const s of [-1,1])for(const z of [-.12,-.085,-.04,.015,.05,.085,.13]){
      const x=s*feet[model].x+.02
      const wood=levels(model+'Timber'+far,x,z).filter(y=>y>under-.01&&y<under+.01)[0]
      if(wood===undefined)continue // a gap between two boards
      const top=levels(model+'Frame'+far,x,z).filter(y=>y<under+.01).at(-1)
      assert.ok(Math.abs(wood-top)<.0016,`${model}${far} board clears its frame by ${((wood-top)*1000).toFixed(1)} mm`)
      touched++
    }
    assert.ok(touched>=6,model+far+' samples '+touched)
  }
  // The backrest is bolted to the strut. Follow a level line from behind.
  for(const far of tiers){
    let gap=9
    const v=new Vector3(),wood=[],iron=[]
    for(const [k,list] of [['Timber',wood],['Frame',iron]])for(const q of surfaces('Backed'+k+far))for(let i=0;i<9;i+=3)if(q[i+1]>.55)list.push(v.set(q[i],q[i+1],q[i+2]).clone())
    const lean=p=>p.z+Math.tan(.21)*p.y
    gap=Math.min(...wood.map(lean))-Math.max(...iron.map(lean))
    assert.ok(Math.abs(gap)<.0035,'Backrest clears its strut by '+gap+far)
  }
})
// The game culls back faces, so a casting wound inside out shows the wood
// behind it. Follow lines from outside, as the player sees the piece.
test('every casting faces outward and is closed, near and far',()=>{
  scene.updateMatrixWorld(true)
  for(const model of models)for(const far of tiers){
    const edges=new Map(),key=(o,i)=>{const v=new Vector3().fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld);return v.toArray().map(n=>Math.round(n*1e5)).join()}
    let volume=0
    scene.getObjectByName(model+'Frame'+far).traverse(o=>{
      if(!o.isMesh||o.material.name!=='Frame')return
      const n=o.geometry.index.array
      for(let i=0;i<n.length;i+=3){
        const k=[0,1,2].map(j=>key(o,n[i+j])),[a,b,c]=k.map(s=>new Vector3(...s.split(',').map(Number)).divideScalar(1e5))
        volume+=a.dot(b.clone().cross(c))/6
        for(let j=0;j<3;j++){const e=k[j]+'|'+k[(j+1)%3];edges.set(e,(edges.get(e)??0)+1)}
      }
    })
    assert.ok(volume>.004&&volume<.02,`${model}${far} encloses ${volume}`)
    for(const e of edges.keys())assert.ok(edges.has(e.split('|').reverse().join('|')),model+far+' has an open or flipped edge')
  }
})
test('both uprights and the centre plate hide the boards from behind, near and far',()=>{
  const eye=new Vector3(),way=new Vector3(0,Math.sin(.21),Math.cos(.21))
  for(const far of tiers){
    const parts=['Frame','Timber'].map(k=>scene.getObjectByName('Backed'+k+far)),sides=[]
    for(const p of parts)p.traverse(o=>{if(o.isMesh){sides.push([o.material,o.material.side]);o.material.side=FrontSide}})
    try{
      const first=(x,y)=>new Raycaster(eye.set(x,y,-.1942-(y-.4452)*Math.tan(.21)).addScaledVector(way,-1),way).intersectObjects(parts,true)[0]?.object.material.name
      for(const y of [.58,.688,.76])for(const x of [-.86,-.81,-.76,-.015,.012,.76,.81,.86])assert.ok(['Frame','Bolt'].includes(first(x,y)),`Wood shows at ${x}, ${y} ${far}`)
      // The boards themselves still show between the plates.
      for(const x of [-.4,.4])assert.equal(first(x,.688),'Timber')
    }finally{for(const [m,side] of sides)m.side=side}
  }
})
test('the legs and the underside are solid from outside on every model',()=>{
  for(const model of models)for(const far of tiers){
    const part=scene.getObjectByName(model+'Frame'+far),{x}=feet[model],first=(o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(part,true)[0]
    part.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide})
    for(const s of [-1,1])for(const [o,d] of [[[s*x+.02,.2,2],[0,0,-1]],[[s*x+.02,.2,-2],[0,0,1]],[[s*x+.02,-1,.05],[0,1,0]],[[s*2,.2,.27],[-s,0,0]]]){
      const hit=first(o,d)
      if(!hit)continue
      assert.ok(hit.face.normal.clone().transformDirection(hit.object.matrixWorld).dot(new Vector3(...d))<0,model+far+' shows an inner face from '+o)
    }
    part.traverse(o=>{if(o.isMesh)o.material.side=FrontSide})
  }
})
test('nine young trees and a solid hedge line the court without reaching a bench',()=>{
  for(const [u,v] of courtTrees){
    const [x,z]=plot(u,v)
    assert.equal(data.trees.filter(t=>Math.hypot(t[0]-x,t[1]-z)<.02&&t[2]<5).length,1,'tree at '+[u,v])
    assert.ok(beds.some(b=>inRing(...porterLocal(x,z),b)),'tree outside its bed at '+[u,v])
    for(const f of items){
      const [a,b]=local(0,0,-f.yaw,x-f.x,z-f.z)
      assert.ok(Math.abs(a)>size[f.model].w/2+.07||Math.abs(b)>size[f.model].d/2+.07,f.id+' hits a tree')
    }
  }
  for(const v of [0,5,10,15]){const [x,z]=plot(hedge.u,v);assert.ok(phys.blocked(x,plan.terrain.at(x,z),z),'walk through the hedge at '+v)}
})
test('each foot rests on its pads, near and far',()=>{
  for(const model of models)for(const far of tiers){
    const {x,w,z,d}=feet[model]
    for(const s of [-1,1])for(const c of z)for(const e of [-1,1])for(const k of [-.4,0,.4]){
      // Either long edge of the casting, along the length of the pad.
      const low=levels(model+'Frame'+far,s*x+e*(w/2-.0035),c+k*d)[0]
      assert.ok(low>=-.0005&&low<.0016,`${model}${far} foot ${low} off its pad`)
    }
  }
})
function contact(f){
  // Both faces of each pad in the game world, sampled along its length.
  const v=new Vector3(),result={gap:-9,bury:-9,thick:0}
  for(const m of f.pads)for(const i of [-.5,0,.5])for(const j of [-.5,-.3,-.1,.1,.3,.5]){
    v.set(i,0,j).applyMatrix4(m)
    result.gap=Math.max(result.gap,v.y-plan.terrain.at(v.x,v.z))
    const foot=v.set(i,1,j).applyMatrix4(m).applyMatrix4(f.matrix.clone().invert())
    assert.ok(Math.abs(foot.y-.0015)<.0002,f.id+' pad stops '+foot.y+' from its casting')
    result.thick=Math.max(result.thick,m.elements[5])
  }
  const {x,w,z}=feet[f.model]
  for(const s of [-1,1])for(const e of [-1,1])for(let k=0;k<=20;k++){
    v.set(s*x+e*w/2,0,z[0]+(z[1]-z[0])*k/20).applyMatrix4(f.matrix)
    result.bury=Math.max(result.bury,plan.terrain.at(v.x,v.z)-v.y)
  }
  return result
}
test('every pad reaches the slope under it and no foot sinks out of sight',()=>{
  for(const f of items){
    assert.equal(f.pads.length,4)
    const {gap,bury,thick}=contact(f)
    assert.ok(gap<0,`${f.id} ${f.model} pad clears the ground by ${(gap*1000).toFixed(1)} mm`)
    assert.ok(bury<settle+.001,`${f.id} ${f.model} foot buried ${bury}`)
    // The ground grid twists more under the court north of the walk.
    assert.ok(thick<(furniture[f.id]?.[3]<0?.03:.02),`${f.id} pad ${thick} thick`)
  }
})
test('the east bench that used to hang clear stands on the slab',()=>{
  const f=items.find(f=>Math.hypot(f.x-21.49,f.z-71.73)<.02)
  assert.equal(f.model,'Backless')
  const {gap,bury}=contact(f)
  assert.ok(gap<0&&bury<settle+.001,`gap ${gap}, buried ${bury}`)
})
test('power posts stand clear of the furniture and the court is named for the quad',()=>{
  for(const [u,v] of posts){
    const [x,z]=plot(u,v),y=plan.terrain.at(x,z)
    assert.ok(phys.blocked(x,y+.2,z))
    for(const f of items){
      const [a,b]=local(0,0,-f.yaw,x-f.x,z-f.z)
      assert.ok(Math.abs(a)>size[f.model].w/2+post.w/2||Math.abs(b)>size[f.model].d/2+post.w/2,f.id+' hits a post')
    }
    const q=porterLocal(x,z)
    assert.ok(!beds.some(b=>inRing(...q,b)))
  }
  const names=new Districts(plan,[])
  for(const f of items.slice(0,furniture.length)){assert.ok(onPride(f.x,f.z));assert.equal(names.title(f.x,f.z,0),'Arts Quad')}
  assert.notEqual(names.title(...plot(22,10),0),'Arts Quad')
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
      const q=porterLocal(...c),[u,v]=local(0,0,-pride.a,q[0]-pride.p[0],q[1]-pride.p[1])
      assert.ok(v<0||Math.abs(u)>1.2,f.id+' over the colour bands')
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
  assert.ok(Object.keys(count(f)).every(k=>k==='Pads'||k.endsWith('Far')))
  const far=count(f)
  assert.equal(far.Pads,(far.BacklessTimberFar+far.BackedTimberFar+far.TableTimberFar)*4)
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
