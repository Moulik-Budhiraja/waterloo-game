import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,DoubleSide,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Architecture} from '../src/buildings.ts'
import {lampGeometry} from '../src/campus-lamps.ts'
import {DoorSurrounds,surround,surrounded,surroundAsset,surrounds} from '../src/door-surround.ts'
import {Physics} from '../src/physics.ts'
import {green,east} from '../src/union-plan.ts'
import {ground,phys,plan,where} from './world.mjs'
import {walk} from './routes.mjs'

const raw=readFileSync(new URL('../public/assets/'+surroundAsset,import.meta.url))
const asset=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'')
const shape=name=>lampGeometry(asset.scene.getObjectByName(name))
const size=g=>new Box3().setFromBufferAttribute(g.attributes.position)
const slc=where('SLC'),[at]=surrounds
const material=new MeshLambertMaterial({side:DoubleSide})
const architecture=()=>new Architecture(plan,{walls:material,poster:{sign(){}}})
// Triangles of a mesh in the portal's own axes
const faces=(g,matrix)=>{
  const c=Math.cos(at.yaw),s=Math.sin(at.yaw),p=g.attributes.position,out=[],v=new Vector3()
  const point=i=>{
    v.fromBufferAttribute(p,i);if(matrix)v.applyMatrix4(matrix)
    const x=v.x-at.x,z=v.z-at.z
    return [x*c-z*s,v.y-at.y,x*s+z*c]
  }
  for(let i=0;i<g.index.count;i+=3)out.push([0,1,2].map(k=>point(g.index.getX(i+k))))
  return out
}

test('both levels of detail keep the surveyed size and reach the paving',()=>{
  for(const [name,budget] of [['Surround',1400],['Surround_far',120]]){
    const g=shape(name),b=size(g)
    assert.ok(Math.abs(b.max.x-b.min.x-3.35)<.002&&Math.abs(b.max.y-3.1)<.005,name)
    assert.ok(b.max.z>=.899&&b.max.z<.915&&b.min.z>-.146,name)
    assert.ok(g.index.count/3<budget,name)
    for(const s of [-1,1])for(const u of [.02,.45,.88]){
      const foot=ground.at(...green(u,at.v+s*1.605))-at.y
      assert.ok(b.min.y<foot&&-.066-foot<.02&&-.066>foot,'foot '+[s,u,foot])
    }
  }
})

test('the portal stands on the live door and no shared cap or jamb is left beneath it',()=>{
  const d=slc.doors.find(d=>d.edge===at.edge)
  assert.ok(Math.hypot(d.x-at.x,d.z-at.z)<.002&&Math.abs(d.w-surround.opening)<1e-6)
  assert.ok(Math.abs(Math.cos(d.yaw-at.yaw)-1)<1e-6)
  assert.ok(Math.abs(slc.b.base+d.rise-at.y)<1e-6)
  const {group}=architecture().make(slc,true),wall=group.children.filter(o=>o instanceof Mesh&&o.material===material)
  // Anything but the sill standing forward of the facade here would be a second trim.
  const spare=wall.flatMap(o=>faces(o.geometry)).filter(t=>t.every(([x,y,z])=>Math.abs(x)<1.53&&y>.1&&y<3.3&&z>.11&&z<1))
  assert.equal(spare.length,0)
  // The bridge entrance one bay along is not part of this change.
  const next=slc.doors.find(d=>d.edge===21)
  assert.ok(next&&!surrounded('SLC',21)&&!surrounded('PAC',23))
})

test('both leaves swing through their full arc without touching the portal',()=>{
  const arch=architecture(),model=arch.make(slc,true)
  arch.live.set(slc,model)
  const [x,z]=green(1.2,at.v),near={x,y:at.y,z}
  const g=shape('Surround'),p=g.attributes.position,n=g.attributes.normal
  const solid=[];for(let i=0;i<p.count;i++)solid.push([p.getX(i),p.getY(i),p.getZ(i),n.getX(i)])
  // Nearest fixed metal either side of the opening, by height and depth
  const jamb=Math.min(...solid.filter(q=>q[0]>.5&&q[1]<2.7&&q[2]>.01).map(q=>q[0]))
  const head=Math.min(...solid.filter(q=>Math.abs(q[0])<1).map(q=>q[1]))
  let widest=0,open=0
  for(let i=0;i<40;i++){
    arch.doors(near,1/60)
    const d=model.panels.find(d=>Math.hypot(d.center[0]-at.x,d.center[1]-at.z)<.01)
    open=d.open
    for(const part of d.parts)part.traverse(o=>{
      if(!(o instanceof Mesh))return
      part.updateMatrixWorld(true)
      for(const t of faces(o.geometry,o.matrixWorld))for(const [u,y,w] of t){
        assert.ok(y<head,'leaf reaches the head at '+y)
        if(w>.0&&w<.14)widest=Math.max(widest,Math.abs(u))
        assert.ok(Math.abs(u)<surround.half-surround.cheek-.3,'leaf reaches a return')
      }
    })
  }
  assert.equal(open,1)
  assert.ok(widest<jamb,'leaf '+widest+' jamb '+jamb)
})

test('the doors are reached from Alumni Lane and along the colonnade, and the returns are solid',()=>{
  const fresh=new Physics(plan);fresh.outdoor=phys.outdoor
  const middle=[[4.382,1.611],[3.505,1.538],[1.2,1.247],[-1.6,1.247]]
  for(const path of [[[49,1.59],[36.58,1.88],...middle],[[3.505,30.689],...middle.slice(1)],[[3.505,-16],...middle.slice(1)],
    [[1.5,-3.5],[1.5,6.2]],[[3.505,1.538],[3.505,30.689],[1.2,30.688],[-1.6,30.688]]]){
    const route=path.map(([u,v])=>[...east(u,v),...(u<0?['SLC',1]:[])])
    for(const way of [route,route.slice().reverse()])walk(way,1,w=>{w.outdoor=phys.outdoor})
  }
  const blocked=(u,v,y=at.y+.1,h=1.7,r=.25)=>{const [x,z]=green(u,v);return phys.outdoor.blocked(x,y,z,r,h)}
  for(const s of [-1,1]){
    for(const u of [.2,.5,.85])assert.ok(blocked(u,at.v+s*1.605),'open return')
    assert.ok(!blocked(1.2,at.v+s*1.605),'the walk in front is clear')
  }
  for(let v=-1.25;v<=1.25;v+=.05)for(const u of [.3,.6,.9])assert.ok(!blocked(u,at.v+v),'clear opening '+[u,v])
  // Head height under the fascia, and solid above it
  assert.ok(!blocked(.5,at.v,at.y,2.78)&&blocked(.5,at.v,at.y+2.9,.1))
})

test('nothing of the room shows under the threshold or through the head joint',()=>{
  for(const name of ['Surround','Surround_far']){
    const t=faces(shape(name)),c=Math.cos(at.yaw),s=Math.sin(at.yaw)
    // Put the model's own axes back, since faces() measures from the live door.
    const local=t.map(q=>q.map(([x,y,z])=>{
      const X=x*c+z*s+at.x,Z=-x*s+z*c+at.z
      return [X,y+at.y,Z]
    }))
    const hit=(x,y)=>local.some(([a,b,d])=>{
      const side=(p,q)=>(q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0])
      const v=[side(a,b),side(b,d),side(d,a)]
      return v.every(f=>f>1e-9)||v.every(f=>f<-1e-9)
    })
    for(let x=-1.053;x<1.06;x+=.0817)for(const y of [-.071,-.041,-.013])assert.ok(hit(x,y),name+' open under sill '+[x,y])
    for(let x=-1.0123;x<1.02;x+=.0037)for(const y of [2.712,2.77,2.9])assert.ok(hit(x,y),name+' open head '+[x,y])
  }
})

test('one copy shows at a time and it changes to the light mesh with distance',()=>{
  const set=new DoorSurrounds(new Physics(plan),material)
  set.update(at.x,at.z);assert.equal(set.group.children.length,0)
  set.adopt(asset.scene)
  for(const [d,want] of [[5,[1,0]],[60,[0,1]],[300,[0,0]],[10,[1,0]]]){
    set.update(...green(d,at.v))
    assert.deepEqual(set.group.children.map(m=>m.visible?m.count:0),want,'at '+d)
  }
})
