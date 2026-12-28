import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {installSelfCheck,selfCheck} from '../src/self-check.ts'
import {porterDesk,porterOrigin,porterYaw} from '../src/porter-plan.ts'
import {interior,labels,navigation,where} from './world.mjs'

const bytes=readFileSync(new URL('../public/assets/self-check.glb',import.meta.url))
const parse=()=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const size=o=>new T.Box3().setFromObject(o,true)
const near=(a,b,e=.004)=>assert.ok(Math.abs(a-b)<e,a+' is not '+b)
const vertices=o=>{
  const all=[]
  o.updateWorldMatrix(true,true)
  o.traverse(m=>{
    if(!m.isMesh)return
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++)all.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld))
  })
  return all
}
const floorY=where('LIB').b.base+.025
const room=(y,yaw=porterYaw,[x,z]=porterOrigin)=>{
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;return g
}
async function fixture(t){
  const {scene}=await parse()
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    assert.equal(url,'/assets/self-check.glb')
    return {scene}
  })
}

test('The self-check matches the 3M component sizes and separates its parts',async()=>{
  const {scene}=await parse()
  const stand=new T.Box3()
  for(const n of ['Stand','MoveMonitor','BreakGlass'])stand.union(size(scene.getObjectByName(n)))
  const s=stand.getSize(new T.Vector3())
  near(s.x,.404);near(s.y,.668);near(s.z,.246)
  near(stand.min.y,0,.0005)
  const p=size(scene.getObjectByName('Printer')).getSize(new T.Vector3())
  near(p.x,.159);near(p.y,.149);near(p.z,.216)
  let triangles=0,draws=0
  scene.traverse(o=>{if(o.isMesh){triangles+=o.geometry.index.count/3;draws++}})
  assert.ok(triangles<12000,triangles)
  assert.ok(draws<=24,draws)
  for(const n of ['State0','State1','State2','Pad','FuelReceipt'])assert.ok(scene.getObjectByName(n),n)
  // The arm has to meet the monitor rather than stop short of it.
  assert.ok(size(scene.getObjectByName('Stand')).intersectsBox(size(scene.getObjectByName('MoveMonitor'))))
})

test('Only the entry floor of Porter gets one unit, whatever else listens for rooms',async t=>{
  await fixture(t)
  const rooms=new T.Group(),seen=[]
  const other=e=>{
    // Same shape as the SLC notice installer. It must always get the room.
    seen.push(e.child)
    if(e.child.userData.notice)e.child.add(new T.Object3D())
  }
  rooms.addEventListener('childadded',other)
  const prepared=[]
  await Promise.all([installSelfCheck(rooms,floorY,unit=>prepared.push(unit)),installSelfCheck(rooms,floorY)])
  assert.deepEqual(prepared,[])
  const later=[]
  rooms.addEventListener('childadded',e=>later.push(e.child))
  const main=room(floorY),third=room(floorY+4.374),slc=room(floorY,.2,[100,-100])
  rooms.add(main);rooms.add(third);rooms.add(main)
  await Promise.resolve()
  assert.deepEqual(seen,[main,third,main])
  assert.deepEqual(later,seen)
  slc.userData.notice=true
  rooms.add(slc)
  await Promise.resolve()
  assert.deepEqual([main,third,slc].map(r=>r.children.filter(o=>o.name==='Porter self-check').length),[1,0,0])
  const unit=main.getObjectByName('Porter self-check')
  assert.deepEqual([0,1,2].map(i=>unit.getObjectByName('State'+i).visible),[true,false,false])
  // Leaving and coming back builds a new room from the same geometry.
  const again=room(floorY)
  rooms.remove(main);rooms.add(again)
  await Promise.resolve()
  const second=again.getObjectByName('Porter self-check')
  assert.ok(second&&second!==unit)
  assert.deepEqual(prepared,[unit])
  assert.equal(second.getObjectByName('Pad').material,unit.getObjectByName('Pad').material)
  second.traverse(o=>{if(o.isMesh)assert.ok(o.userData.shared)})
})

test('It stands wholly on the counter, clear of the lift wall, and faces the aisle',async t=>{
  await fixture(t)
  const rooms=new T.Group(),main=new T.Group()
  main.position.set(porterOrigin[0],floorY,porterOrigin[1]);main.rotation.y=porterYaw
  rooms.add(main)
  await installSelfCheck(rooms,floorY)
  const unit=main.getObjectByName('Porter self-check')
  main.position.set(0,0,0);main.rotation.y=0
  const points=vertices(unit)
  const onSlab=p=>[...Array(12).keys()].some(i=>{
    const a=(i+.5)*Math.PI/24,{x,z}=porterDesk(a),dx=p.x-x,dz=p.z-z
    return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<.35&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<.3935
  })
  assert.ok(points.every(onSlab))
  near(Math.min(...points.map(p=>p.y)),1.121+.033,.0005)
  // Face of the wall beside the lift is at z 4.4725.
  assert.ok(Math.min(...points.map(p=>p.z))-4.4725>.15)
  const front=new T.Vector3(0,0,1).applyQuaternion(unit.quaternion)
  const out=new T.Vector3(selfCheck.x+10.966,0,selfCheck.z-3.817).normalize()
  assert.ok(front.dot(out)>.999)
  const r=interior(where('LIB'),2),nav=navigation(r,.1)
  const user=[selfCheck.x+front.x*.95,selfCheck.z+front.z*.95]
  for(const p of [user,[-4.601,.654],[-3.1,8.2],[0,10.5]])assert.equal(nav.component(p,.2),nav.main)
})

const mesh=r=>new T.Mesh(r.m.geometry(),new T.MeshBasicMaterial({side:T.DoubleSide}))
const cast=(o,from,to,far=Infinity)=>{
  const a=new T.Vector3(...from),b=new T.Vector3(...to).sub(a)
  return new T.Raycaster(a,b.clone().normalize(),0,Math.min(far,b.length())).intersectObject(o,true)
}

// Corners of the button's front face. Its panel shares a mesh with the prompt
// above it, so split the mesh into loose pieces and take the button's slab.
function buttonFace(state){
  const found=[]
  state.updateWorldMatrix(true,true)
  state.traverse(m=>{
    if(!m.isMesh||m.material.name!=='Panel')return
    const p=m.geometry.attributes.position,index=m.geometry.index.array,root=new Map()
    const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join()
    const find=k=>{while(root.has(k)&&root.get(k)!==k)k=root.get(k);return k}
    for(let i=0;i<index.length;i+=3){
      const [a,b,c]=[0,1,2].map(j=>{const k=key(index[i+j]);if(!root.has(k))root.set(k,k);return find(k)})
      root.set(b,a);root.set(find(c),find(a))
    }
    const pieces=new Map()
    for(const k of root.keys()){const g=find(k);pieces.set(g,[...pieces.get(g)??[],new T.Vector3(...k.split(',').map(v=>v/1e5))])}
    for(const q of pieces.values())if(q.length===8&&Math.abs(new T.Box3().setFromPoints(q).getSize(new T.Vector3()).x-.132)<.001)
      found.push(q.map(v=>v.applyMatrix4(m.matrixWorld)))
  })
  assert.equal(found.length,1,state.name+' has one button')
  // The back of the slab is 1.2 mm behind the face, along the tilted glass.
  const q=found[0],n=glassNormal(q)
  return {normal:n,corners:q.sort((a,b)=>b.dot(n)-a.dot(n)).slice(0,4)}
}
function glassNormal(q){
  // The shortest edge of the slab is its thickness.
  let best
  for(const a of q)for(const b of q)if(a!==b){const d=b.clone().sub(a);if(!best||d.length()<best.length())best=d}
  const n=best.normalize();return n.y<0?n.negate():n
}
const middle=q=>q.reduce((s,v)=>s.add(v),new T.Vector3()).divideScalar(q.length)

test('Every button is within the assumed seated reach of the real counter edge',async t=>{
  const {scene}=await parse(),room=mesh(interior(where('LIB'),2))
  // Edge of the slab on the unit's own axis, hit from the aisle.
  const edge=yaw=>{
    const far=porterDesk(yaw,1.5),near=porterDesk(yaw,-.3)
    return cast(room,[far.x,1.121,far.z],[near.x,1.121,near.z])[0].point
  }
  const radius=p=>Math.hypot(p.x+10.966,p.z-3.817)
  const reach=(yaw,name)=>{
    const {x,z}=porterDesk(yaw,.125)
    scene.position.set(x,selfCheck.y,z);scene.rotation.y=yaw
    // Assumed seated shoulder: 1.04 m up and 206 mm out from that edge.
    const e=edge(yaw),shoulder=new T.Vector3(e.x+.206*Math.sin(yaw),1.04,e.z+.206*Math.cos(yaw))
    return shoulder.distanceTo(middle(buttonFace(scene.getObjectByName(name)).corners))
  }
  const joint=edge(selfCheck.yaw)
  near(joint.x,-5.86126,.0005);near(joint.z,5.18481,.0005)
  const names=['State0','State1','State2']
  const at=names.map(n=>reach(selfCheck.yaw,n))
  // A shared corner sticks out 11 mm past the middle of the flat section next
  // to it, so no single radius gives the edge at both.
  const flat=selfCheck.yaw-Math.PI/48,e=edge(flat)
  near(radius(e),5.2735,.0005);near(radius(joint)-radius(e),.0113,.0005)
  const beside=names.map(n=>reach(flat,n))
  t.diagnostic('reach mm, joint then flat section: '+[...at,...beside].map(v=>(v*1000).toFixed(1)).join(' '))
  for(const v of [...at,...beside])assert.ok(v<.65,'reach '+v)
  for(const i of [0,1,2])assert.ok(at[i]-beside[i]>.004,'the corner must cost reach')
})

test('Each button and its word sit inside the bezel, clear of the prompt and proud of the glass',async()=>{
  const {scene}=await parse()
  scene.updateMatrixWorld(true)
  const n=buttonFace(scene.getObjectByName('State0')).normal,up=new T.Vector3(0,n.z,-n.y)
  const span=(q,d)=>{const v=q.map(p=>p.dot(d));return [Math.min(...v),Math.max(...v)]}
  const glass=vertices(scene.getObjectByName('BreakGlass')).filter(p=>Math.abs(p.x)>.16)
  const [bottom]=span(glass,up),surface=span(glass,n)[1]
  for(const name of ['State0','State1','State2']){
    const state=scene.getObjectByName(name),face=buttonFace(state).corners
    const [low,high]=span(face,up),[left,right]=span(face,new T.Vector3(1,0,0))
    assert.ok(low-bottom>.004&&low-bottom<.02,name+' leaves '+(low-bottom)+' above the bezel')
    near(left,-.066,.0005);near(right,.066,.0005)
    const text=[],prompt=[]
    state.traverse(m=>{
      if(!m.isMesh)return
      const q=vertices(m)
      if(m.material.name==='Text')text.push(...q)
      else prompt.push(...q.filter(p=>p.dot(up)>high+.0005))
    })
    const [a,b]=span(text,up),[c,d]=span(text,new T.Vector3(1,0,0))
    assert.ok(a>low+.004&&b<high-.004&&c>left&&d<right,name+' word fits its button')
    assert.ok(Math.abs((a+b)/2-(low+high)/2)<.005,name+' word is centred')
    assert.ok(span(prompt,up)[0]-high>.02,name+' prompt is clear')
    assert.ok(span(face,n)[0]>surface&&span(text,n)[0]>span(face,n)[0],name+' is not buried')
  }
})

test('The level 2 lifts have one sign, like the other floors, and the desk keeps its own',t=>{
  const sign=t.mock.method(labels.poster,'sign',()=>{})
  for(const n of [1,2,3,6]){
    sign.mock.resetCalls()
    const r=interior(where('LIB'),n),titles=sign.mock.calls.map(c=>c.arguments[1])
    assert.equal(titles.filter(s=>/^elevators$/i.test(s)).length,1,'floor '+n)
    if(n!==2)continue
    // One on the counter and both faces of the board above it.
    assert.equal(titles.filter(s=>s==='Ask us').length,3)
    // Nothing hangs between the lift lettering and the lobby or the desk.
    const room=mesh(r)
    for(const eye of [[-1.6,1.65,8.6],[-2.51,1.65,11.2],[-3.6,1.65,6.4],[-2.6,1.65,-1.5]])
      for(const z of [.5,1.435,2.4])assert.equal(cast(room,eye,[-5.28,2.936,z]).length,0,[eye,z].join())
  }
})

test('The warning label lies on the arm and the scanner is fixed behind the monitor',async()=>{
  const {scene}=await parse()
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide})
  const [stand,label,scanner,monitor]=['Stand','Label','MoveScanner','MoveMonitor'].map(n=>scene.getObjectByName(n))
  const gaps=vertices(label).map(p=>p.z-cast(stand,[p.x,p.y,.3],[p.x,p.y,-.3])[0].point.z)
  assert.ok(Math.max(...gaps)<.001,'label stands '+Math.max(...gaps)+' off the arm')
  assert.ok(Math.min(...gaps)<0&&Math.min(...gaps)>-.001)
  // The housing runs into the back of the monitor, never short of it.
  const back=size(scanner)
  for(const x of [-.09,-.04,.04,.09])for(const t of [.35,.5,.65]){
    const y=back.min.y+t*(back.max.y-back.min.y)
    const z=o=>cast(o,[x,y,-.4],[x,y,.4]).map(h=>h.point.z)
    const join=Math.max(...z(scanner))-Math.min(...z(monitor))
    assert.ok(join>0&&join<.012,[x,y,join].join())
  }
  assert.ok(back.max.z<size(monitor).max.z-.03)
  // Nothing on the stand may stand between its window and the pad.
  const eye=size(scanner),pad=size(scene.getObjectByName('Pad')).getCenter(new T.Vector3())
  const window=cast(scanner,[0,.1,(eye.min.z+eye.max.z)/2],[0,.5,(eye.min.z+eye.max.z)/2])[0].point
  for(const o of [stand,monitor,label])assert.equal(cast(o,[0,window.y-.001,window.z],pad.toArray()).length,0)
})

test('The straight and curved counters share one top, front and edge',()=>{
  const r=interior(where('LIB'),2),room=mesh(r)
  const top=1.121+.033,ends=porterDesk(0,.0105)
  const down=(x,z)=>cast(room,[x,1.25,z],[x,0,z])[0].point.y
  for(let x=-17.18;x<ends.x+.1;x+=.02)for(const v of [-.37,0,.37])near(down(x,ends.z+v),top,.0005)
  for(let a=.01;a<Math.PI/2;a+=.02)for(const v of [-.3,0,.3]){const {x,z}=porterDesk(a,v);near(down(x,z),top,.0005)}
  // Both fronts meet on the same plane at the joint.
  const front=x=>cast(room,[x,.3,10],[x,.3,8])[0].point.z
  near(front(ends.x-.05),front(ends.x+.02),.002)
  // The run stops inside the wall and leaves the room behind it clear.
  assert.ok(cast(room,[-17.6,1.13,9.06],[-17.195,1.13,9.06]).length===0)
  assert.ok(cast(room,[-17.6,.6,8.96],[-17.25,.6,8.96]).length===0)
})
