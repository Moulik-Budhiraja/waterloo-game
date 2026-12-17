import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,Mesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {control,domtarDoors,installDoorControl,landing,pier,timing} from '../src/eng-earth-door.ts'
import {where} from './world.mjs'
import {approaches,actions} from './activity.mjs'
import {floor,walk} from './routes.mjs'

const l=where('EIT')
const raw=readFileSync(new URL('../public/assets/door-control.glb',import.meta.url))
const asset=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'')
const size=o=>new Box3().setFromObject(o)
const room=()=>floor(l,1)
const far={x:1e5,y:0,z:1e5,heading:0}
const visitor=(r,u,v)=>{const [x,z]=r.world(u,v);return {x,y:r.y+landing,z,heading:r.yaw}}
const leaves=r=>r.group.children.filter(o=>o.name.startsWith('Domtar inner door'))
const angle=r=>Math.max(...leaves(r).map(o=>Math.abs(o.rotation.y)))
const settle=(r,p,seconds,each)=>{for(let i=0;i<seconds*60;i++){r.activity.tick(1/60,p);each?.(i/60)}}
const button=r=>actions(r).find(q=>q.label==='Press door control')

test('the round control is six inches across and seats on the pier without entering it',()=>{
  const face=size(asset.scene.getObjectByName('ControlFace')),base=size(asset.scene.getObjectByName('ControlBase'))
  const red=size(asset.scene.getObjectByName('Station'))
  assert.ok(Math.abs(face.max.x-face.min.x-.152)<.001&&Math.abs(face.max.y-face.min.y-.152)<.001)
  assert.ok(Math.abs(face.max.z-control.projection)<.0005)
  for(const b of [base,red])assert.ok(Math.abs(b.min.z)<1e-5,'wall contact')
  // Pressed in by its full travel, the turned rim still clears the wall.
  assert.ok(face.min.z-control.travel>.01)
  // The old square plate carried lettering nobody can read in the photograph.
  asset.scene.traverse(o=>{if(o instanceof Mesh)assert.equal(o.material.map,null)})
  // Both pieces sit inside the pier's width with concrete either side.
  for(const [x,half] of [[control.x,control.r],[control.x+.006,.042]]){
    assert.ok(x-half>pier.x-pier.w/2+.02&&x+half<pier.x+pier.w/2-.02)
  }
})

test('the installed model hangs once on each new EIT room and nowhere else',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>asset)
  const rooms=new Group(),first=room().group.clone()
  rooms.add(first)
  // Another feature that also adds to rooms as they arrive must still see them.
  const seen=[]
  rooms.addEventListener('childadded',e=>{seen.push(e.child);e.child.add(new Group())})
  await Promise.all([installDoorControl(rooms),installDoorControl(rooms)])
  const later=room().group.clone(),other=new Group()
  rooms.add(later);rooms.add(other)
  await Promise.resolve()
  assert.deepEqual(seen,[later,other])
  for(const g of [first,later]){
    let n=0;g.traverse(o=>{if(o.name==='ControlFace')n++})
    assert.equal(n,1)
  }
  assert.equal(other.getObjectByName('ControlFace'),undefined)
})

test('Engineering 3 gets no control, because none has been seen there',()=>{
  const e=where('E3')
  for(const n of [1,2]){
    const r=floor(e,n)
    assert.equal(r.group.getObjectByName('EIT door control'),undefined)
    assert.ok(!actions(r).some(q=>/door control/i.test(q.label)))
  }
})

test('the control can be reached from the landing but not through the door or pier',()=>{
  const r=room(),[found]=approaches(r,[button(r)])
  assert.ok(found.positions.length>=6)
  // The open landing runs past the pier on its west side. The vestibule is
  // behind glass, and nobody inside it should be offered this face.
  for(const [u,v] of found.positions)assert.ok(v>pier.front||u<pier.x-pier.w/2,'offered from the vestibule')
  // Standing to press it leaves the body clear of the pier and both leaves.
  const [u,v]=found.centre
  assert.ok(v-pier.front>.32&&v-pier.front<.6)
  assert.ok(domtarDoors.x-domtarDoors.w/2-u>.3)
})

test('a press opens both leaves away from the visitor, holds, then closes them',()=>{
  const r=room(),p=visitor(r,...r.toRoom([button(r).x,button(r).z]))
  const face=r.group.getObjectByName('EIT door control face')
  settle(r,p,3)
  assert.equal(angle(r),0,'standing at the pier must not open the doors')
  button(r).run(()=>{},0)
  settle(r,p,timing.contact-.05)
  assert.equal(angle(r),0,'doors moved before the hand arrived')
  let deepest=0
  settle(r,p,.4,()=>{deepest=Math.min(deepest,face.position.z)})
  assert.ok(Math.abs(deepest+control.travel)<1e-6)
  assert.ok(Math.abs(face.position.z)<1e-9)
  settle(r,p,timing.open)
  assert.ok(angle(r)>1.45)
  for(const o of leaves(r)){
    o.updateMatrix()
    const tip=new Vector3(o.name.endsWith('left')?domtarDoors.leaf:-domtarDoors.leaf,1,0).applyMatrix4(o.matrix)
    assert.ok(tip.z<domtarDoors.z-.8,'leaf swung toward the landing')
  }
  settle(r,p,timing.hold-1)
  assert.ok(angle(r)>1.45,'closed before the hold ended')
  settle(r,p,timing.close+2)
  assert.equal(angle(r),0)
})

test('pressing again while the doors are open restarts the hold',()=>{
  const r=room(),p=visitor(r,...r.toRoom([button(r).x,button(r).z]))
  button(r).run(()=>{},0);settle(r,p,timing.open+3)
  button(r).run(()=>{},0);settle(r,p,timing.hold+timing.contact-.4)
  assert.ok(angle(r)>1.45)
  settle(r,p,timing.open+timing.close+3)
  assert.equal(angle(r),0)
})

test('without the control both doors can be walked through by hand, either way',()=>{
  for(const way of [1,-1]){
    const r=room()
    for(let v=2.8;v>-2.8;v-=.05){
      const at=v*way,p=visitor(r,domtarDoors.x+.3,domtarDoors.z+at)
      r.activity.tick(1/60,p)
      // A 280 mm body never overlaps either leaf.
      for(const o of leaves(r)){
        o.updateMatrix()
        const s=o.name.endsWith('left')?1:-1
        for(let d=.05;d<=domtarDoors.leaf;d+=.05){
          const q=new Vector3(s*d,1,0).applyMatrix4(o.matrix)
          assert.ok(Math.hypot(q.x-domtarDoors.x-.3,q.z-domtarDoors.z-at)>.28,way+' '+at)
        }
      }
    }
    settle(r,far,timing.close+1)
    assert.equal(angle(r),0)
  }
  const line=[[-20.079,56.15],[-20.611,61.744],[-20.621,67.584]].map(p=>[...p,'EIT',1])
  walk(line,1);walk(line.slice().reverse(),1)
})

test('open leaves stay inside the vestibule and clear the outer doors',()=>{
  const r=room(),gate=l.doors[0],[,outer]=r.toRoom([gate.x,gate.z])
  button(r).run(()=>{},0)
  const p=visitor(r,...r.toRoom([button(r).x,button(r).z]))
  settle(r,p,timing.open+1)
  r.group.updateMatrixWorld(true)
  for(const o of leaves(r)){
    o.updateMatrix()
    const box=new Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrix)
    assert.ok(box.min.z>outer+1.5)
    assert.ok(box.min.x>-21.8&&box.max.x<-19.8)
  }
})
