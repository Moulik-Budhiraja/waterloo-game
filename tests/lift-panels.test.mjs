import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,MeshBasicMaterial,Sphere,Triangle,Vector3} from 'three'
import {plan,venues} from './world.mjs'
import {Room,storeys} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {POSTER,STEEL} from '../src/mesh.ts'
import {calls} from '../src/things/reach-and-press/surfaces.ts'
import {parts} from '../src/things/reach-and-press/fit.ts'

// Keep the opaque sign geometry even without an atlas or a renderer.
const labels={poster:{sign(m,title,x,y,z,w,h,a=0){m.face(x,y,z,w,h,0xffffff,POSTER,a)}}}
const epsilon=.0001

// Clip each triangle to the pyramid from the approach to the entire face.
// A few rays to the button centres miss a wall cutting through one edge.
function visibleOverlap(t,face,eye){
  let polygon=[t.a,t.b,t.c]
  const clip=distance=>{
    const next=[]
    for(let i=0;i<polygon.length;i++){
      const a=polygon[i],b=polygon[(i+1)%polygon.length],da=distance(a),db=distance(b)
      if(da>=0)next.push(a)
      if((da<0)!==(db<0))next.push(a.clone().lerp(b,da/(da-db)))
    }
    polygon=next
  }
  clip(p=>p.z-face.z-epsilon)
  clip(p=>eye.z-p.z-epsilon)
  for(const axis of ['x','y'])for(const sign of [-1,1]){
    const edge=face[axis]+sign*(axis==='x'?face.w:face.h)/2
    const slope=(eye[axis]-edge)/(eye.z-face.z)
    clip(p=>sign*(edge+(p.z-face.z)*slope-p[axis]))
  }
  return polygon.length>0
}

function survey(room,lift){
  const points=calls.get(lift),controls=points.map(p=>parts.get(p))
  const [x,z]=room.toRoom([lift.x,lift.z]),grade=points[0].y-room.y
  const frame=new Matrix4().makeRotationY(room.yaw-controls[0].yaw)
    .multiply(new Matrix4().makeTranslation(-x,0,-z))
  const buttons=controls.map(({center,width,height})=>{
    const [u,v]=room.toRoom([center.x,center.z])
    return {p:new Vector3(u,center.y-room.y,v).applyMatrix4(frame),width,height}
  })
  const triangles=[],faces=[],{m}=room
  function scan(positions,indices,matrix,fixture=false){
    const t=new Triangle(),{a,b,c}=t
    const count=indices?.length??positions.length/3
    for(let i=0;i<count;i+=3){
      const j=indices?.[i]??i
      a.fromArray(positions,3*j).applyMatrix4(matrix)
      b.fromArray(positions,3*(indices?.[i+1]??i+1)).applyMatrix4(matrix)
      c.fromArray(positions,3*(indices?.[i+2]??i+2)).applyMatrix4(matrix)
      if(Math.min(a.x,b.x,c.x)>3||Math.max(a.x,b.x,c.x)<-3||Math.min(a.y,b.y,c.y)>3||
        Math.max(a.z,b.z,c.z)<-2.6||Math.min(a.z,b.z,c.z)>2)continue
      triangles.push(t.clone())
      // Batch.face and the fronts of Batch.box are two indexed triangles.
      if(fixture||indices[i+1]!==j+1||indices[i+2]!==j+2||indices[i+3]!==j||indices[i+4]!==j+2||
        indices[i+5]!==j+3||Math.abs(a.z-b.z)>epsilon||Math.abs(c.z-a.z)>epsilon||
        Math.abs(a.y-b.y)>epsilon||b.x<=a.x||c.y<=b.y)continue
      faces.push({x:(a.x+c.x)/2,y:(a.y+c.y)/2,z:a.z,w:b.x-a.x,h:c.y-b.y,kind:m.kinds[j]})
    }
  }
  scan(m.coordinates('scan').positions,m.indices,frame)
  const instance=new Matrix4(),sphere=new Sphere(),at=new Vector3(0,1,0)
  // Include both standalone room props and repeated furniture instances.
  room.group.traverseVisible(item=>{
    if(!item.isMesh)return
    const g=item.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    for(let i=0;i<(item.isInstancedMesh?item.count:1);i++){
      if(item.isInstancedMesh)item.getMatrixAt(i,instance)
      else instance.identity()
      instance.premultiply(item.matrixWorld).premultiply(frame)
      sphere.copy(g.boundingSphere).applyMatrix4(instance)
      if(sphere.center.distanceTo(at)<sphere.radius+3.5)scan(g.attributes.position.array,g.index?.array,instance,true)
    }
  })
  function blocked(face,eyeX=0){
    const {x,y,z,w,h}=face
    // The Museum front panel faces away from the car's centre into the hall.
    const eye=new Vector3(eyeX,grade+1.61,z>=0?z+.42:0)
    const front=new Box3(new Vector3(x-w/2+epsilon,y-h/2+epsilon,z+epsilon),
      new Vector3(x+w/2-epsilon,y+h/2-epsilon,eye.z))
    const bounds=front.clone().expandByPoint(eye)
    return triangles.some(t=>{
      if(!bounds.intersectsTriangle(t))return false
      // Only the raised buttons themselves may protrude from the housing.
      if(buttons.some(({p,width,height})=>[t.a,t.b,t.c].every(v=>
        Math.abs(v.x-p.x)<width/2+.002&&Math.abs(v.y-p.y)<height/2+.002&&v.z<p.z+.002)))return false
      return front.intersectsTriangle(t)||visibleOverlap(t,face,eye)
    })
  }
  const panels=new Set(buttons.map(({p})=>faces.find(q=>Math.abs(q.x-p.x)<.004&&q.z<p.z&&q.z>p.z-.05&&
    q.w>.08&&q.w<.22&&q.h>.22&&q.h<.51&&Math.abs(q.y-p.y)<q.h/2)))
  const id=[room.l.b.ref,room.level,lift.name].join(' ')
  assert.ok(!panels.has(undefined),id+' missing button housing')
  const covered=[...panels].flatMap((p,i)=>blocked(p)?[id+' panel '+(i+1)]:[])
  if(lift.name==='English Language Institute'||lift.name==='Environment 3'&&room.level===2){
    const leaves=faces.filter(q=>q.kind===STEEL&&Math.abs(q.w-.776)<epsilon&&Math.abs(q.h-2.298)<epsilon)
    assert.equal(leaves.length,panels.size*2,id+' missing door leaves')
    for(const [i,q] of leaves.entries()){
      // Look straight at the door. The inner jamb masks an edge from the other car.
      if(blocked({...q,w:q.w-.02,y:1.135,h:1.99},q.x))covered.push(id+' door leaf '+(i+1))
    }
  }
  return covered
}

test('all lift housings are exposed from the approach, including both sides of twin banks',()=>{
  const covered=[],material=new MeshBasicMaterial()
  for(const layout of venues)for(const level of storeys(layout)){
    const room=new Room(layout,plan,labels,level)
    buildInterior(room)
    if(room.elevators.length){
      room.items.populate(room.group,material)
      room.group.updateMatrixWorld(true)
      for(const lift of room.elevators)covered.push(...survey(room,lift))
      for(const mesh of room.group.children)if(mesh.isInstancedMesh)mesh.dispose()
    }
    for(const release of room.cleanup.splice(0))release()
  }
  material.dispose()
  assert.deepEqual(covered,[])
})
