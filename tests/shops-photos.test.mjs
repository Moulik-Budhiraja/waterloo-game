import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {align} from '../tools/survey/bundle.mjs'
import {project} from '../tools/survey/pose.mjs'
import {archive} from '../tools/survey/registration-3d.mjs'
import {northPass} from '../tools/survey/photos/university-shops.mjs'
import {northHeight} from '../tools/shops-verify.mjs'
import {Batch} from '../src/mesh.ts'
import {local} from '../src/geo.ts'
import {plaza,plazaYaw} from '../src/plaza.ts'
import {northFacade} from '../src/storefront.ts'
import {Architecture} from '../src/buildings.ts'
import {Walker} from '../src/physics.ts'
import {Vector3,MeshLambertMaterial} from 'three'
import {ground,where,phys,site,plan} from './world.mjs'

const [X,Y,Z]=northPass.origin
const toPlaza=(x,z)=>local(0,0,-plazaYaw,x-X,z-Z)
const rig=JSON.parse(readFileSync(archive))[northPass.tag]
const {poses}=align(rig,northPass)

// Read the graphic quads in the same edge frame as the built façade.
// Entry positions must also match the collision layout in the baked map.
function render(id){
  const l=where(id),d=l.doors[0],e=l.edges[d.edge]
  const m=new Batch(),windows=new Batch(),panels={}
  const signs={sign(m,title,x,y,z,w,h){
    const [a,b,c]=m.world(x,y,z),[u,v]=toPlaza(a,c)
    panels[title]={x:u,y:b-Y,z:v,w,h}
  }}
  m.frame(e.x,l.b.base,e.z,e.yaw,()=>northFacade(m,windows,l,e,signs))
  const [x,z]=toPlaza(d.x,d.z)
  return {panels,door:{x,y:l.b.base-Y+1.154,z,w:d.w,h:2.26}}
}
function edges({x,y,z,w,h},labels){
  return Object.fromEntries(labels.map((key,i)=>[key,[x+(i%2-.5)*w,y+(i<2?.5:-.5)*h,z]]))
}

test('University Shops · reserved views of the red panels, iPotato and the operable entrance',()=>{
  const a=render(39606058),b=render(39606056)
  const marks={
    ...edges(a.panels.Lazeez,[...'abcd']),
    ...edges(a.panels['FALAFEL  ·  WRAPS  ·  SALADS'],[...'efgh']),
    ...edges(b.panels['i POTATO'],[...'pqrs']),
    ...edges(a.door,['doorL','doorR','doorBL','doorBR'])
  }
  // Frame 311167 is absent from the camera and storefront fits.
  // The second view is oblique and much closer to the ledge.
  for(const [i,count,limit]of [[northPass.test,16,4.4],[318717,6,14.2]]){
    const errors=[]
    for(const [key,mark]of Object.entries(marks)){
      const measured=northPass.obs[i][key]
      if(!measured)continue
      const [u,v]=project(poses[i],mark)
      errors.push(Math.hypot(u-measured[0],v-measured[1]))
    }
    assert.equal(errors.length,count)
    const rms=Math.sqrt(errors.reduce((t,v)=>t+v*v,0)/count)
    assert.ok(rms<limit,i+' error '+rms+' px')
  }
})

test('University Shops · walk between the parked cars along the surveyed camera route',()=>{
  let n=0
  for(const {eye:[u,,v]}of Object.values(poses)){
    const [x,z]=plaza(u,v)
    assert.ok(!phys.blocked(x,ground.at(x,z)+.081,z,.305),'blocked at '+[x,z])
    n++
  }
  assert.ok(n>=8)
})

test('University Shops · six roof planes and a continuous canopy in both detail levels',()=>{
  for(const near of [false,true]){
    const height=northHeight(where(39606058).b.base,near)
    for(let x=-22.15;x<21.62;x+=.18)for(let z=-19.287;z<2.016;z+=.153){
      if(x< -19.42&&z>x+21.37||x< -19.85&&z< -39.12-x)continue
      assert.ok(height(x,z)>Y+3.41,'roof gap at '+[x,z])
    }
    // Classified 2018 points in the middle of each slope, away from the vents.
    for(const [x,z,h]of [[-7.825,1.058,4.07],[-1.956,-18.195,4.04],[-20.796,-8.968,4.24],
      [19.323,-8.713,4.51],[9.04,1.85,4.06],[20,1.958,4.16]]){
      assert.ok(Math.abs(height(x,z)-Y-h)<.077,[x,z,height(x,z)-Y])
    }
  }
})

test('Williams · the front gate reaches both seats at every patio table',()=>{
  const seats=[...new Set(site.points.around(...plaza(25,-7),11))].filter(a=>{
    const [x,z]=toPlaza(a.x,a.z)
    return x>21.4&&x<28.35&&z<-.913&&z>-16&&a.seat!==undefined
  })
  assert.equal(seats.length,16)
  const step=.141,width=48,height=127,seen=new Uint8Array(width*height),queue=[]
  const distance=seats.map(()=>Infinity)
  function visit(i,j){
    if(i<0||i>=width||j<0||j>=height)return
    const idx=j*width+i
    if(seen[idx])return
    seen[idx]=1
    const [x,z]=plaza(21.46+step*i,2.234-step*j)
    if(phys.blocked(x,ground.at(x,z)+.081,z,.305)||ground.surface(x,z)===1)return
    for(const [k,a]of seats.entries())distance[k]=Math.min(distance[k],Math.hypot(x-a.x,z-a.z))
    queue.push([i,j])
  }
  visit(6,0)
  for(let n=0;n<queue.length;n++){
    const [i,j]=queue[n]
    visit(i-1,j);visit(i+1,j);visit(i,j-1);visit(i,j+1)
  }
  assert.ok(distance.every(d=>d<.93),distance)
})

for(const [name,id,door,label,side] of [
  ['Lazeez',39606058,0,'Lazeez notice',1],
  ['Aunty’s',39606010,0,'Kitchen leaf',-1],
  ['Cluck Clucks',39606010,1,'Catering leaf',-1],
  ['Nuri',39606026,0,'Nuri takeout',-1]
])test(name+' · the notice follows the glass with a fixed hinge through the door swing',()=>{
  const l=where(id),p=new Walker(),printed=[]
  const marks={sign(m,title,x,y,z){
    if(title===label)printed.push(new Vector3(...m.world(x,y,z)))
  }}
  const arch=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:marks})
  const model=arch.make(l,true),d=model.panels[door]
  arch.live.set(l,model)
  const [x,z]=d.center
  p.teleport(x+43,d.y,z,d.yaw)
  arch.doors(p,.02,()=>false)
  assert.equal(printed.length,1)
  p.teleport(x+7,d.y,z,d.yaw)
  arch.doors(p,.02,()=>true)
  assert.equal(printed.length,2)
  const leaf=d.parts[0]
  const position=()=>leaf.localToWorld(printed[1].clone())
  const closed=position()
  assert.ok(closed.distanceTo(printed[0])<.014)
  const jamb=leaf.localToWorld(new Vector3(side*d.width*.5,0,0))
  p.teleport(x,d.y,z,d.yaw)
  for(let i=0;i<16;i++){
    arch.doors(p,.018,()=>true)
    const at=leaf.localToWorld(new Vector3(side*d.width*.5,0,0))
    assert.ok(jamb.distanceTo(at)<.001)
    assert.ok(Math.abs(position().y-closed.y)<.001)
  }
  assert.ok(position().distanceTo(closed)>.52)
  p.teleport(x+7,d.y,z,d.yaw)
  arch.doors(p,.35,()=>true)
  assert.ok(position().distanceTo(closed)<.001)
})
