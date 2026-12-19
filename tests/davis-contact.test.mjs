import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Life} from '../src/life.ts'
import {local} from '../src/geo.ts'
import {Person} from '../src/people.ts'
import {hallX,hallZ} from '../src/davis-plan.ts'
import {where} from './world.mjs'
import {floor,walk} from './routes.mjs'

const room=floor(where('DC'),1)
// Each horizontal box face spans the full shoe width across the aisle.
// Recover its two triangles from the room batch, including the steel strip.
function surfaces(s){
  const {positions:p,indices}=room.m,faces=[],landing=[]
  for(let i=0;i+5<indices.length;i+=3){
    const a=indices[i]*3
    if(Math.abs(p[a+2]-hallZ)>1||hallX(p[a],s)<46||hallX(p[a],s)>62)continue
    const ids=indices.slice(i,i+6).map(j=>3*j)
    const [u,v,w,b,c]=ids
    if(p[v+1]!==p[a+1]||p[w+1]!==p[a+1])continue
    if((p[v+2]-p[u+2])*(p[w]-p[u])<=(p[v]-p[u])*(p[w+2]-p[u+2]))continue
    if(hallX(p[a],s)>59.8&&hallX(p[a],s)<61.1&&p[a+1]<-1.7){
      landing.push([u,v,w].map(j=>({x:hallX(p[j],s),z:p[j+2],y:room.y+p[j+1]})))
      continue
    }
    if(u!==b||w!==c||ids.some(j=>p[j+1]!==p[a+1]))continue
    const xs=ids.map(j=>hallX(p[j],s)),zs=ids.map(j=>p[j+2]-hallZ)
    if(Math.min(...zs)>-.5||Math.max(...zs)<.5||new Set(xs.map(x=>x.toFixed(6))).size!==2)continue
    faces.push({lo:Math.min(...xs),hi:Math.max(...xs),y:room.y+p[a+1]})
  }
  return {faces,landing}
}
async function student(){
  const raw=readFileSync(new URL('../public/assets/student.glb',import.meta.url))
  const model=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{return new Person(model.scene)}finally{delete globalThis.document}
}
function gaps(actor,s,{faces,landing}){
  actor.group.updateMatrixWorld(true)
  const gaps={FootL:Infinity,FootR:Infinity}
  actor.model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return
    const g=mesh.geometry,points=[]
    for(let i=0;i<g.attributes.position.count;i++){
      const name=mesh.skeleton.bones[g.attributes.skinIndex.getX(i)].name
      if(!(name in gaps))continue
      const v=mesh.localToWorld(mesh.getVertexPosition(i,new Vector3()))
      const [x,z]=room.toRoom([v.x,v.z])
      assert.ok(Math.abs(z-hallZ)<.5)
      const point=points[i]={x:hallX(x,s),z,y:v.y,name}
      if(point.x>60)for(const triangle of landing){
        const side=triangle.map((a,j)=>{
          const b=triangle[(j+1)%3]
          return (b.x-a.x)*(z-a.z)-(b.z-a.z)*(point.x-a.x)
        })
        if(Math.min(...side)>=0||Math.max(...side)<=0)
          gaps[name]=Math.min(gaps[name],point.y-triangle[0].y)
      }
    }
    // A triangle's minimum over a horizontal strip is at a vertex
    // or an edge crossing, even for a nosing narrower than the sole.
    const ids=g.index?.array
    for(let i=0;i<(ids?.length??points.length);i+=3){
      for(let j=0;j<3;j++){
        const a=i+j,b=i+(j+1)%3,u=points[ids?.[a]??a],v=points[ids?.[b]??b]
        if(!u||!v)continue
        for(const f of faces){
          if(u.x>=f.lo&&u.x<=f.hi)gaps[u.name]=Math.min(gaps[u.name],u.y-f.y)
          if(Math.max(u.x,v.x)<f.lo||Math.min(u.x,v.x)>f.hi)continue
          for(const x of [f.lo,f.hi])if((x-u.x)*(x-v.x)<0)
            gaps[u.name]=Math.min(gaps[u.name],u.y+(v.y-u.y)*(x-u.x)/(v.x-u.x)-f.y)
        }
      }
    }
  })
  return Object.values(gaps).map(y=>+(1000*y).toFixed(2))
}
test('both planted shoes meet the drawn Davis centre steps from either direction',async()=>{
  const actor=await student(),life=new Life(),old=await student()
  for(const s of [-1,1]){
    const faces=surfaces(s)
    for(const offset of [0,-.25,.25])for(const target of [53.05,49.64,52.29,55.67,57.83,60.5]){
      for(const from of target===60.5?[59.5]:[46.281,60.477]){
        const {world,scene,p,cam}=walk([from,target].map(x=>[hallX(x,s),hallZ+offset,'DC',1]),1)
        assert.equal(scene.active,room)
        for(let i=0;i<90;i++){
          p.tick(1/90,{right:0,forward:0,jump:false,run:false},p.heading,world)
          scene.scan(p)
          cam.tick(1/90,p,world)
          life.pose(p,actor,world,cam)
        }
        const mm=gaps(actor,s,faces)
        const result={s,offset,from,target,x:p.x,z:p.z,mm}
        if(process.env.DC_TRACE)console.log(JSON.stringify(result))
        assert.ok(mm.every(y=>y>=0&&y<=20),JSON.stringify(result))
        if(offset===0&&target===53.05){
          old.pose(p,(x,z)=>world.height(x,z))
          assert.ok(gaps(old,s,faces).every(y=>y< -95))
          actor.bones.FootL.position.y+=.06
          assert.ok(gaps(actor,s,faces)[0]>50)
          actor.bones.FootL.position.y-=.06
        }
      }
    }
  }
})

test('all five Davis doors cross in both directions and Coutts keeps its original stair support',()=>{
  assert.equal(room.l.doors.length,5)
  for(const d of room.l.doors){
    const at=k=>room.toRoom(local(d.x,d.z,d.yaw,0,k))
    const route=[[...at(-1.34),'DC',1],at(1.34)]
    walk(route,1)
    walk(route.reverse(),1)
  }
  const other=floor(where('RCH'),1)
  assert.ok(other.stairs.length&&other.stairs.every(stair=>!stair.treads))
  assert.equal(room.stairs.filter(stair=>stair.treads).length,2)
})

test('crossing each aisle preserves walker and chase paths with a smooth pose',async()=>{
  const actor=await student(),life=new Life()
  for(const s of [-1,1])for(const from of [46.281,60.477]){
    const start=[hallX(from,s),hallZ,'DC',1]
    const [x,z]=room.world(hallX(from===46.281?60.477:46.281,s),hallZ)
    const trial=enabled=>{
      const {world,p,scene,cam}=walk([start],1)
      const yaw=Math.atan2(p.x-x,p.z-z)
      cam.place(yaw,.15)
      cam.tick(0,p,world,true)
      const path=[]
      let last=p.y+.948,peak=0
      for(let i=0;i<1100&&Math.hypot(p.x-x,p.z-z)>.045;i++){
        const y=p.y,base=cam.base
        p.tick(1/90,{right:0,forward:1,run:false,jump:false},yaw,world)
        scene.scan(p)
        cam.tick(1/90,p,world)
        if(enabled)life.pose(p,actor,world,cam)
        else actor.pose(p,(x,z)=>world.height(x,z))
        const hips=p.y+actor.bones.Hips.position.y
        peak=Math.max(peak,Math.abs(hips-last))
        last=hips
        assert.ok(Math.abs(p.y-y)<.012&&Math.abs(cam.base-base)<.012)
        path.push([p.x,p.y,p.z,...cam.camera.position.toArray()])
      }
      assert.ok(Math.hypot(p.x-x,p.z-z)<.045)
      assert.ok(peak<.045,'Hip jump '+peak)
      return path
    }
    assert.deepEqual(trial(true),trial(false))
  }
})
