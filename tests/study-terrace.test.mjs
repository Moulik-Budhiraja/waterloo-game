import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {createCanvas} from '@napi-rs/canvas'
import {terrace} from '../src/gathering.ts'
import {getModels,Person} from '../src/people.ts'
import {terraceSeats,terraceActivity,tabletop} from '../src/study-terrace.ts'

test('seeded terrace study, lunch breaks and evening departures',()=>{
  const at=h=>terraceSeats.map((_,i)=>terraceActivity(i,h))
  assert.deepEqual(at(10),at(15))
  assert.deepEqual(at(10).slice(0,2),['typing','reading'])
  assert.ok(at(12.6).filter(a=>a==='dining').length>=4)
  for(const hour of [0,7,20,23])assert.ok(at(hour).every(a=>!a))
  for(const {center:[cx,cz],x,z,a} of terraceSeats){
    assert.ok(Math.abs((x-cx)*Math.sin(a)+(z-cz)*Math.cos(a)-.686)<1e-6)
  }
})

// Bound the exported page ink, keys and tilted display with planes in prop
// space. Include sleeves and cuffs, which can clip even with clear palms.
function clearance(actor,typing){
  const prop=actor.desk,points=prop.geometry.attributes.position
  const slope=typing?0:Math.tan(.09),tilt=Math.tan(.22)
  let top=-Infinity,screen=-Infinity
  for(let i=0;i<points.count;i++){
    const y=points.getY(i),z=points.getZ(i)
    if(typing&&y>.02)screen=Math.max(screen,z+y*tilt)
    else top=Math.max(top,y-slope*Math.abs(points.getX(i)))
  }
  const hands=[],arms=[]
  actor.model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return
    const index=mesh.geometry.attributes.skinIndex
    for(let i=0;i<index.count;i++){
      const bone=mesh.skeleton.bones[index.getX(i)].name
      if(/^Fore[LR]$/.test(bone))arms.push([mesh,i])
      if(/^Hand[LR]$/.test(bone))hands.push([mesh,i])
    }
  })
  assert.ok(hands.length&&arms.length)
  // Nearest slat edge in prop coordinates. Bound the gaps as solid too.
  const edge=-prop.position.z*actor.group.scale.z-(.686-.429)
  const bounds=new Box3().setFromBufferAttribute(points)
  const v=new Vector3(),inverse=prop.matrixWorld.clone()
  return ()=>{
    actor.group.updateMatrixWorld(true)
    inverse.copy(prop.matrixWorld).invert()
    let gap=Infinity
    for(const [mesh,i] of hands){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse)
      gap=Math.min(gap,v.y-top-slope*Math.abs(v.x),v.z+v.y*tilt-screen)
    }
    let table=Infinity,cuff=Infinity
    for(const [mesh,i] of arms){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse)
      table=Math.min(table,Math.max(v.y,v.z-edge))
      // Either outside the prop footprint or above the page / keyboard.
      cuff=Math.min(cuff,Math.max(bounds.min.x-v.x,v.x-bounds.max.x,
        bounds.min.z-v.z,v.z-bounds.max.z,v.y-top-slope*Math.abs(v.x)),v.z+v.y*tilt-screen)
    }
    return {gap,table,cuff}
  }
}

test('real seated rigs reach both props and release them when pooled',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(path){
    const data=await readFile(new URL('../public'+path,import.meta.url))
    return this.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  })
  globalThis.document={createElement:()=>createCanvas(96,96)}
  t.after(()=>delete globalThis.document)
  const {street}=await getModels()
  const p={x:0,y:0,z:0,heading:0,moving:0,land:0,grounded:true,phase:0,running:0,vy:0,elapsed:0}
  for(const role of [1,3,4]){
    const actor=new Person(street[role],1)
    for(const scale of [role===1?.866:.913,role===1?.981:1.028])for(const width of [.9388,1.0588]){
      actor.group.scale.set(scale*width,scale,scale)
      for(const action of ['typing','reading']){
        const motion=[]
        let gap
        for(let i=0;i<200;i++){
          p.elapsed=i*.05
          actor.pose(p,()=>0,true,action,true)
          const prop=actor.desk
          assert.ok(prop.visible&&prop.isMesh&&prop.geometry.attributes.color)
          gap??=clearance(actor,action==='typing')
          const {gap:distance,table,cuff}=gap()
          assert.ok(distance>=0&&distance<.04&&table>0&&cuff>0,
            JSON.stringify({role,scale,width,action,i,distance,table,cuff}))
          assert.ok(Math.abs(prop.material.roughness-(action==='reading'?.92:.58))<1e-6)
          assert.equal(prop.material.metalness,0)
          const bounds=new Box3().setFromObject(prop)
          assert.ok(Math.abs(bounds.min.y-tabletop)<.002)
          for(const side of ['L','R']){
            const hand=actor.bones['Hand'+side]
            const tip=hand.localToWorld(new Vector3(0,-.133,-.013))
            if(side==='R')motion.push(action==='typing'?tip.y:tip.z)
            assert.ok(tip.y>tabletop&&tip.y<tabletop+.135&&Math.abs(tip.x)<.2&&tip.z<-.35&&tip.z>-.63,JSON.stringify({role,action,scale,tip}))
          }
        }
        assert.ok(Math.max(...motion)-Math.min(...motion)>.019)
      }
    }
    for(const action of ['walk','talk','seated','study','dining']){
      actor.pose(p,()=>0,true,action)
      assert.equal(actor.desk.visible,false)
    }
  }
})

test('each frame stands on four grounded legs without a shared runner',()=>{
  const boxes=[],ground=(x,z)=>.04*x-.032*z
  terrace({box(x,y,z,w,h,d,colour){
    boxes.push({x,z,w,d,colour,base:y-h/2,top:y+h/2})
  }},true,ground)
  const supports=boxes.filter(b=>b.base<.15)
  assert.equal(supports.length,12)
  for(const leg of supports){
    assert.ok(leg.base<=ground(leg.x,leg.z)&&leg.d<.06)
    const rail=boxes.find(b=>Math.abs(b.base-leg.top)<1e-6&&b.x===leg.x&&Math.abs(b.z-leg.z)<b.d/2)
    assert.ok(rail)
    const boards=boxes.filter(b=>Math.abs(b.base-rail.top)<1e-6&&Math.abs(b.z-rail.z)<rail.d/2)
    assert.ok(boards.length>=5&&boards.every(b=>b.colour===0x424a53))
  }
})
