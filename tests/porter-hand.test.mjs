import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createCanvas} from '@napi-rs/canvas'
import {where,labels,plan} from './world.mjs'
import {floor,SimulatedRooms} from './routes.mjs'
import {Walker,Physics} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {Person,getModels} from '../src/people.ts'
import {Chase} from '../src/camera.ts'
import {selfCheck} from '../src/self-check.ts'
import {porterYaw,porterDesk} from '../src/porter-plan.ts'

const V=T.Vector3
// Cast from outside even when the hand has already passed through the front.
// Keep only nearby triangles from the rendered room, including the slab edge.
function surface(geometry,pivot,out){
  const triangles=[],p=geometry.attributes.position,index=geometry.index
  const vertex=i=>new V().fromBufferAttribute(p,index.getX(i))
  for(let i=0;i<index.count;i+=3){
    const t=[vertex(i),vertex(i+1),vertex(i+2)]
    if(t.some(v=>Math.hypot(v.x-pivot.x,v.z-pivot.z)<1.6&&v.y>0&&v.y<1.3))triangles.push(t)
  }
  const ray=new T.Ray(new V(),out.clone().negate()),hit=new V()
  return v=>{
    ray.origin.copy(v).addScaledVector(out,2)
    let gap=Infinity
    for(const [a,b,c] of triangles){
      if(ray.intersectTriangle(a,b,c,false,hit))gap=Math.min(gap,hit.sub(v).dot(ray.direction))
    }
    return gap
  }
}

test('both hands clear the Porter desk through stopping and reversing',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(url){
    const b=readFileSync('public'+url)
    return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  })
  globalThis.document={createElement:()=>createCanvas(96,96)}
  t.after(()=>delete globalThis.document)
  const phys=new Physics(plan),rooms=new SimulatedRooms(phys,labels),r=floor(where('LIB'),2)
  rooms.live.set(r.l,r);rooms.enter(r)
  const model=(await getModels()).student,room=new T.Group(),geometry=r.m.geometry()
  const [ox,oz]=r.world(0,0)
  room.position.set(ox,r.y,oz);room.rotation.y=porterYaw
  room.updateMatrixWorld()
  const inverse=room.matrixWorld.clone().invert()
  const failures=[]
  t.diagnostic('panel Hz side | approach stop retreat (mm) | closest frame hand height (mm)')
  for(const [key,a] of [['joint',selfCheck.yaw],['flat',selfCheck.yaw-Math.PI/48],['next',selfCheck.yaw+Math.PI/48]]){
    const out=new V(Math.sin(a),0,Math.cos(a)),right=new V(out.z,0,-out.x)
    const pivot=porterDesk(a),gap=surface(geometry,pivot,out)
    const point=new V(pivot.x,1.121,pivot.z).add(out)
    const edge=point.addScaledVector(out,-gap(point)).setY(0)
    const world=(x,z)=>room.localToWorld(edge.clone().addScaledVector(out,z).addScaledVector(right,x))
    let lo=0,hi=.5
    for(let i=0;i<30;i++){
      const mid=(lo+hi)/2,v=world(0,mid)
      if(phys.blocked(v.x,v.y+.14,v.z,.30,1.56))lo=mid
      else hi=mid
    }
    assert.ok(lo>.236&&lo<.239)
    for(const hz of [60,30])for(const side of [1,-1,0]){
      const p=new Walker(),life=new Life(),actor=new Person(model),free=new Person(model),cam=new Chase()
      if(key==='next')p.phase=Math.PI
      const yaw=a+porterYaw+side*.47,start=world(side*1.2*Math.tan(.47),lo+1.2)
      p.teleport(start.x,start.y,start.z,yaw)
      cam.place(yaw,.145);cam.tick(0,p,phys,true)
      const hands=[]
      actor.model.traverse(o=>{
        if(!o.isSkinnedMesh)return
        const {skinIndex}=o.geometry.attributes
        for(let j=0;j<skinIndex.count;j++){
          const name=o.skeleton.bones[skinIndex.getX(j)].name
          if(/^Hand[LR]$/.test(name))hands.push([o,j,name])
        }
      })
      assert.deepEqual(new Set(hands.map(h=>h[2])),new Set(['HandL','HandR']))
      const minima=[Infinity,Infinity,Infinity],v=new V()
      let worst,freeFrames=0
      for(let i=1;i<=hz*2.5;i++){
        const stage=i<=hz*.8?0:i<=hz*1.8?1:2
        for(let j=0;j<120/hz;j++)life.step(1/120,p,{forward:[1,0,-1][stage],right:0,jump:false,run:false},cam,phys)
        rooms.scan(p);assert.equal(rooms.active,r)
        cam.tick(1/hz,p,phys)
        life.pose(p,actor,phys,cam)
        actor.group.updateMatrixWorld(true)
        let min=Infinity
        for(const [o,j,name] of hands){
          o.getVertexPosition(j,v).applyMatrix4(o.matrixWorld).applyMatrix4(inverse)
          const d=gap(v)
          if(stage===1)assert.ok(Number.isFinite(d),'missing desk surface at rest')
          if(d<min){
            min=d
            if(d<Math.min(...minima))worst=[i,name,Math.round(v.y*1000)]
          }
        }
        if(hz===60&&side===1&&((key==='joint'&&i===50)||(key==='flat'&&i===49)))
          t.diagnostic(key+' former worst frame '+i+' now '+(min*1000).toFixed(2)+' mm')
        assert.ok(Number.isFinite(min))
        minima[stage]=Math.min(minima[stage],min)
        const distance=new V(p.x,p.y,p.z).applyMatrix4(inverse).sub(edge).dot(out)
        if(i===hz*1.8)assert.ok(distance<.25)
        if(i===hz*2.5)assert.ok(distance>1)
        if(distance>1){
          free.pose(p,(x,z)=>phys.height(x,z))
          for(const s of ['L','R'])assert.deepEqual(actor.bones['Arm'+s].quaternion.toArray(),free.bones['Arm'+s].quaternion.toArray())
          freeFrames++
        }
      }
      assert.ok(freeFrames>hz*.2)
      const summary=[key,hz,side,...minima.map(d=>(d*1000).toFixed(2)),...worst].join(' ')
      t.diagnostic(summary)
      if(Math.min(...minima)<=0)failures.push(summary)
    }
  }
  assert.deepEqual(failures,[])
})
