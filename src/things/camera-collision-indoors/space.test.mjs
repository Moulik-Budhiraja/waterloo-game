import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {local} from '../../geo.ts'
import {layovers} from '../../terminal-plan.ts'
import {Batch,STEEL} from '../../mesh.ts'
import {Space} from './space.ts'
import {Resolver} from './resolve.ts'
import {Fade,eligible} from './mask.ts'

const near=(x,y)=>assert(Math.abs(x-y)<.001,x+' vs '+y)
test('rim, release, re-entry and mixed batch eligibility',()=>{
  const a=new Fade()
  a.step(true,0);near(a.retained(0),0)
  a.step(true,.025);near(a.retained(.04),.75)
  a.step(true,.025);near(a.retained(.04),.5)
  a.step(false,.1);near(a.retained(.04),.5)
  a.step(false,.1);near(a.retained(.04),.75)
  a.step(false,.1);near(a.retained(.04),1)
  a.step(true,.05);a.step(false,.15)
  const before=a.retained(.04)
  a.step(true,0);near(a.retained(.04),before)
  assert(before<1)
  assert(eligible('pole',.12,.12)&&!eligible('pole',.12,.121)&&!eligible('glass',.01,.01))
  const m=new Batch()
  for(const r of [.06,.0605])m.rail([0,0,0],[0,1,0],r,r,0,7,STEEL)
  m.box(0,1,0,.05,.05,.05,0,STEEL)
  const tags=m.geometry().attributes.surface.array
  assert(tags.slice(0,16).every(t=>t===256+STEEL))
  assert(tags.slice(16).every(t=>t===STEEL))
})

const bus=layovers.find(t=>t.stop===1260)
const physics={cameraLimit:(...a)=>a[6]}
function run(moving,occupied,turn){
  const solver=new Resolver(),rows=[]
  const c=new PerspectiveCamera(68,16/9,.052,1250)
  for(let i=0;i<=100;i++){
    const shift=moving?i*3/60:0,t={...bus,x:bus.x+shift}
    const yaw=2.059103+(turn?Math.max(0,Math.min(17,i,51-i))*.036:0),pitch=.131
    const x=56.0311463+shift,z=-427.9235505
    const a=new Vector3(x,6.601934+1.6,z),head=a.clone().setY(a.y+.07)
    const direction=new Vector3(0,0,-1).applyAxisAngle(new Vector3(1,0,0),-pitch).applyAxisAngle(new Vector3(0,1,0),yaw)
    const right=new Vector3(Math.cos(yaw),0,-Math.sin(yaw))
    const pivot=a.clone().addScaledVector(right.clone().cross(direction),.18*3.35*Math.tan(34*Math.PI/180))
    const eye=pivot.clone().addScaledVector(direction,-3.35).addScaledVector(right,.42)
    const bodies=occupied&&i<=32?[-1.15,-1.92,2.25].map((u,j)=>{
      const [x,z]=local(t.x,t.z,t.angle,u,0)
      return {x,z,r:.30,base:t.y+.259,top:t.y+.259+1.74,id:'fixture/'+j}
    }):[]
    const q={anchor:a,head,pivot,eye,direction,side:.42,distance:3.35,aspect:16/9,field:68,near:.052,dt:1/60,snap:!i}
    const {result,state}=solver.solve(q,3.35,physics,undefined,undefined,new Space(bodies,t))
    assert(result.visible,'lost view at '+i)
    c.position.copy(result.eye);c.rotation.set(-pitch,yaw,0,'YXZ');c.updateMatrixWorld()
    for(const p of [result.eye,...[-1,1].flatMap(x=>[-1,1].map(y=>new Vector3(x,y,-1).unproject(c)))]){
      const [u,v]=local(0,0,-t.angle,p.x-t.x,p.z-t.z)
      assert(Math.abs(v)<=1.261&&Math.abs(u)<=t.w-.138&&p.y<=t.y+2.933)
    }
    rows.push({x:result.eye.x-shift,y:result.eye.y,z:result.eye.z,arm:state.arm,ids:state.blockers})
  }
  return rows
}
test('open door and translated passenger fixture keep the near hull on deck',()=>{
  run(false,false,true)
  const a=run(false,true,false),b=run(true,true,false)
  for(let i=0;i<a.length;i++){
    for(const k of ['x','y','z','arm'])near(a[i][k],b[i][k])
    assert.deepEqual(a[i].ids,b[i].ids)
  }
  assert(a[0].arm<2)
  near(a.at(-1).arm,3.35)
})

test('a rotating rail carriage carries the previous eye and keeps the aisle view on deck',()=>{
  const solver=new Resolver()
  let first
  for(let i=0;i<80;i++){
    const angle=i*.015,frame={x:i*.07,z:10,y:5,angle,code:'ion/0/1',w:13.221,rail:{offset:-5.161,grade:0}}
    const a=new Vector3(frame.x,6.91,frame.z),head=a.clone().setY(a.y+.07)
    const yaw=angle+Math.PI/2,f=new Vector3(-Math.sin(yaw),0,-Math.cos(yaw))
    const pivot=a.clone().setY(a.y+.35)
    const eye=pivot.clone().addScaledVector(f,-3.35).addScaledVector(new Vector3(Math.cos(yaw),0,-Math.sin(yaw)),.42)
    const q={anchor:a,head,pivot,eye,direction:f,side:.42,distance:3.35,aspect:16/9,field:68,near:.052,dt:1/60,snap:!i}
    const {result}=solver.solve(q,3.35,physics,undefined,undefined,new Space([],frame))
    assert(result.visible)
    const [x,z]=local(0,0,-angle,result.eye.x-frame.x,result.eye.z-frame.z)
    first??=[x,z]
    near(x,first[0]);near(z,first[1]);near(result.distance,3.35)
  }
})

test('an exterior vehicle view exempts only the path inside the tracked hull',()=>{
  const space=new Space()
  space.vehicle={x:0,y:0,z:0,a:Math.PI/2,body:0}
  const mid=new Vector3(0,1,0)
  near(space.exit(mid,new Vector3(5,1,0),.1),2.468/5)
  near(space.exit(mid,new Vector3(0,1,5),.1),1.007/5)
  near(space.exit(mid,new Vector3(0,2,0),.1),.593)
  near(space.exit(new Vector3(0,1,5),mid,.1),0)
})

test('rejected span builds keep the resident geometry and late completions cannot cross a restart',async()=>{
  const {SpanIndex}=await import('./space.ts')
  const first=new SpanIndex(),space=new Space([],bus)
  const current=first.read(space)
  assert.equal(current.length,8)
  assert.equal(current[2].r,.023)
  const reject=first.stage()
  assert.equal(reject(undefined),false)
  assert.equal(first.read(space),current)
  const late=first.stage()
  first.stop()
  const second=new SpanIndex()
  assert.deepEqual(second.read(new Space()),[])
  assert.equal(late(current),false)
  assert.deepEqual(first.read(space),[])
  assert.deepEqual(second.read(new Space()),[])
})
