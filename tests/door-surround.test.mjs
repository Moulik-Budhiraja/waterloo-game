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
const survey=JSON.parse(readFileSync(new URL('../tools/world/findings/sector--1_-1/plan.json',import.meta.url),'utf8'))
const opening=survey.entrance.openingM
// Triangles of one level of detail in the model's own axes, chosen by finish
const HINGE='Powder coat'
const parts=(name,keep=()=>true)=>{
  const out=[]
  asset.scene.getObjectByName(name).traverse(o=>{
    if(!(o instanceof Mesh)||!keep(o.material.name))return
    const p=o.geometry.attributes.position,ix=o.geometry.index
    for(let i=0;i<ix.count;i+=3)out.push([0,1,2].map(k=>{const j=ix.getX(i+k);return [p.getX(j),p.getY(j),p.getZ(j)]}))
  })
  return out
}
// First fixed surface straight above a point of the threshold
const above=(tris,x,z,from=.3)=>{
  let best=Infinity
  for(const [a,b,c] of tris){
    const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
    if(Math.abs(d)<1e-12)continue
    const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,w=1-u-v
    if(u<0||v<0||w<0)continue
    const y=u*a[1]+v*b[1]+w*c[1]
    if(y>from&&y<best)best=y
  }
  return best
}
// Distance in plan from a point to a triangle
const reach=(px,pz,t)=>{
  const side=(a,b)=>(b[0]-a[0])*(pz-a[2])-(b[2]-a[2])*(px-a[0])
  const s=[side(t[0],t[1]),side(t[1],t[2]),side(t[2],t[0])]
  if(s.every(f=>f>=0)||s.every(f=>f<=0))return 0
  return Math.min(...[0,1,2].map(i=>{
    const a=t[i],b=t[(i+1)%3],dx=b[0]-a[0],dz=b[2]-a[2],l=dx*dx+dz*dz
    const f=l?Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[2])*dz)/l)):0
    return Math.hypot(px-a[0]-f*dx,pz-a[2]-f*dz)
  }))
}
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
  // The hinges stand in the seam inside the jamb line. They have their own test below.
  const solid=parts('Surround',n=>n!==HINGE).flat()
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
    for(let x=-1.0123;x<1.02;x+=.0037)for(const y of [opening[1]+.005,2.77,2.9])assert.ok(hit(x,y),name+' open head '+[x,y])
  }
})

test('both levels of detail leave the surveyed 2.740 m clear on both sides of the head',()=>{
  const [wide,high]=opening
  assert.deepEqual(opening,[surround.opening,2.74])
  for(const name of ['Surround','Surround_far']){
    const tris=parts(name)
    // 0.50 m either side of centre, 50 mm outside the glass and 100 mm inside it
    for(const x of [-.5,.5])for(const z of [.05,-.1]){
      const head=above(tris,x,z)
      assert.ok(head>high-1e-4&&head<high+.01,name+' head at '+head.toFixed(4)+' over '+[x,z])
    }
    let lowest=Infinity
    for(let i=0;i<=80;i++)for(const z of [-.144,-.1,-.05,0,.012,.05,.121,.3,.6,.89])lowest=Math.min(lowest,above(tris,-wide/2+wide*i/80,z))
    assert.ok(lowest>high-1e-4,name+' leaves '+lowest.toFixed(4)+' over the opening')
    // The fixed frames either side stop at the same line.
    const frames=tris.flat().filter(q=>Math.abs(q[0])>1.03&&Math.abs(q[0])<1.53&&q[2]<.14&&q[1]>2.6&&q[1]<2.8)
    assert.ok(Math.abs(Math.max(...frames.map(q=>q[1]))-high)<.003,name+' frame head')
  }
  // A box as tall as the opening passes through the doorway on both sides of the glass line.
  for(const u of [.05,.3,.6]){const [x,z]=green(u,at.v);assert.ok(!phys.outdoor.blocked(x,at.y,z,.25,high),'blocked at '+u)}
})

test('five hinges a side stand in the seam level with each leaf pivot and nothing moving touches fixed metal',t=>{
  const arch=architecture(),model=arch.make(slc,true)
  arch.live.set(slc,model)
  const [x,z]=green(1.2,at.v),near={x,y:at.y,z}
  const fixed=parts('Surround',n=>n!==HINGE),metal=parts('Surround',n=>n===HINGE)
  const jamb=Math.min(...fixed.flat().filter(q=>q[0]>.5&&q[1]<2.7&&q[2]>.01).map(q=>q[0]))
  const barrels=[]
  for(const s of [-1,1])for(const y0 of [.23,.79,1.35,1.91,2.46]){
    const all=metal.flat().filter(q=>q[0]*s>0&&q[1]>y0-.01&&q[1]<y0+.11)
    // The barrel's rings are its two ends. A mounting plate, if any, stops short of both.
    const ring=all.filter(q=>Math.abs(q[1]-y0)<.002||Math.abs(q[1]-y0-.1)<.002)
    assert.ok(ring.length>=16,'hinge '+[s,y0])
    const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[2])
    barrels.push({s,y0,x:(Math.min(...xs)+Math.max(...xs))/2,z:(Math.min(...zs)+Math.max(...zs))/2,r:(Math.max(...zs)-Math.min(...zs))/2,all})
  }
  assert.equal(barrels.length,10)
  // Points every 4 mm along each fixed edge within reach of a pivot. The shared leaves'
  // bottom rails already run inside the building's threshold, whose top is 60 mm up.
  const points=[]
  for(const tri of [...fixed,...metal])for(let i=0;i<3;i++){
    const a=tri[i],b=tri[(i+1)%3],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.004)
    for(let k=0;k<=n;k++){
      const q=a.map((v,j)=>v+(b[j]-v)*k/Math.max(1,n))
      if(Math.abs(Math.abs(q[0])-opening[0]/2)<.075&&q[2]>-.07&&q[2]<.2&&q[1]>.07&&q[1]<2.7&&Math.round(q[1]*1000)%20===0)points.push(q)
    }
  }
  assert.ok(points.length>200)
  const c=Math.cos(at.yaw),s=Math.sin(at.yaw)
  const pose=part=>({x:part.position.x,z:part.position.z,a:part.rotation.y})
  // The point of the leaf that two poses share is its pivot.
  const pivot=(p,q)=>{
    // world = pos + R(a)·local with Three's Y rotation, so local = R(-a)·(world − pos).
    const inv=a=>[[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]]
    const A=inv(p.a),B=inv(q.a),m=[[A[0][0]-B[0][0],A[0][1]-B[0][1]],[A[1][0]-B[1][0],A[1][1]-B[1][1]]]
    const r=[A[0][0]*p.x+A[0][1]*p.z-B[0][0]*q.x-B[0][1]*q.z,A[1][0]*p.x+A[1][1]*p.z-B[1][0]*q.x-B[1][1]*q.z]
    const det=m[0][0]*m[1][1]-m[0][1]*m[1][0],X=(r[0]*m[1][1]-m[0][1]*r[1])/det-at.x,Z=(m[0][0]*r[1]-r[0]*m[1][0])/det-at.z
    return [X*c-Z*s,X*s+Z*c]
  }
  let door,first,closest=Infinity,steps=0
  const pivots=[]
  for(let i=0;i<200&&!(door?.open===1&&steps>3);i++){
    arch.doors(near,1/240)
    door=model.panels.find(d=>Math.hypot(d.center[0]-at.x,d.center[1]-at.z)<.01)
    if(!first){first=door.parts.map(pose);assert.ok(door.open<.05)}
    steps++
    if(door.open>.3)door.parts.forEach((part,j)=>{
      const now=pivot(first[j],pose(part))
      if(pivots[j])assert.ok(Math.hypot(now[0]-pivots[j][0],now[1]-pivots[j][1])<1e-4,'the pivot moved')
      pivots[j]=now
    })
    for(const part of door.parts)part.traverse(o=>{
      if(!(o instanceof Mesh))return
      part.updateMatrixWorld(true)
      for(const tri of faces(o.geometry,o.matrixWorld)){
        const lo=Math.min(tri[0][1],tri[1][1],tri[2][1])-.002,hi=Math.max(tri[0][1],tri[1][1],tri[2][1])+.002
        if(Math.min(...tri.map(q=>Math.abs(Math.abs(q[0])-opening[0]/2)))>.2)continue
        for(const b of barrels)if(hi>b.y0&&lo<b.y0+.1&&tri[0][0]*b.s>0)closest=Math.min(closest,reach(b.x,b.z,tri)-b.r)
        for(const q of points)if(q[1]>lo&&q[1]<hi&&q[0]*tri[0][0]>0)closest=Math.min(closest,reach(q[0],q[2],tri))
      }
    })
  }
  assert.equal(door.open,1)
  assert.equal(pivots.length,2)
  for(const p of pivots)assert.ok(Math.abs(Math.abs(p[0])-opening[0]/2)<1e-3&&Math.abs(p[1]-.012)<1e-3,'pivot '+p)
  for(const b of barrels){
    const p=pivots.find(p=>p[0]*b.s>0),side=Math.abs(b.x)-Math.abs(p[0]),out=b.z-p[1]
    // Level with the pivot, and as near to its side as the open leaf's face allows.
    assert.ok(Math.abs(out)<.002,'hinge '+(out*1000).toFixed(1)+' mm out from its pivot')
    assert.ok(side>0&&side<.052,'hinge '+(side*1000).toFixed(1)+' mm to the side of its pivot')
    // Between the closed leaf's edge and the jamb, and tied to the jamb.
    assert.ok(Math.abs(b.x)+b.r<jamb+1e-6,'hinge overlaps the jamb')
    assert.ok(Math.max(...b.all.map(q=>Math.abs(q[0])))>=jamb-1e-6,'hinge floats in the seam')
    assert.ok(Math.abs(b.r-.009)<.001)
  }
  t.diagnostic('pivots '+pivots.map(p=>p.map(n=>n.toFixed(4)).join(' ')).join(' | ')+', jamb '+jamb.toFixed(4))
  t.diagnostic('nearest any leaf comes to fixed metal near the pivots: '+(closest*1000).toFixed(2)+' mm over '+steps+' steps')
  assert.ok(closest>.002,'a leaf comes within '+(closest*1000).toFixed(2)+' mm of fixed metal')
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
