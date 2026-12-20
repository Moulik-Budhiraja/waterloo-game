import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {Person} from '../../people.ts'
import {Walker} from '../../physics.ts'
import {stepWalk} from '../../arts-steps.ts'
import {sole,sides} from '../character-animation/rig.ts'
import {SoleSupport,stoneAt} from './feet.ts'
import {smooth} from '../../geo.ts'

test('M2: actual student heel, ball and toe on all three flights in both directions',async()=>{
  const original=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const bytes=readFileSync('public/assets/student.glb')
    const model=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    const actor=new Person(model.scene)
    actor.body=await actor.bindings.bindBody('student',1,actor.model,37,new AbortController().signal)
    const soles=new SoleSupport(actor)
    const y=(x,z)=>stepWalk(x,z)??(x< -10?4.3:5.275)
    const phys={plan:{terrain:{}},height:y},service={ray:()=>[]}
    for(const [sign,stop] of [[1,4],[-1,4],[1,.65]]){
      const p=new Walker()
      let min=Infinity,drift=0,swing=Infinity,n=0,both=0
      for(let i=0;i<=60*(stop+.5);i++){
        const t=i/60,k=Math.max(0,Math.min(.2,t-stop))
        const distance=1.93*(t<.3?t*t/.6:Math.min(stop,t)-.15+k-k*k/.4)
        const x=(sign===1?-13.25:-5.65)+sign*distance,z=105
        Object.assign(p,{x,y:y(x,z),z,heading:-sign*Math.PI/2,elapsed:t,phase:distance*2*Math.PI/1.62,
          moving:smooth(.04,1.28,1.93*Math.min(1,t/.3)*(1-k/.2))})
        const stone=stepWalk(x,z)
        soles.prepare(p,phys,service,{flight:true,stone,normal:[0,1,0]})
        actor.pose(p,y)
        actor.group.updateWorldMatrix(true,true)
        if(stone===undefined)continue
        for(const [j,s] of sides.entries()){
          const points=sole.map(v=>new Vector3(j?.004:-.004,-.094,v).applyMatrix4(actor.bones['Foot'+s].matrixWorld))
          const gap=Math.min(...points.map(v=>v.y-(stoneAt(v.x,v.z)??y(v.x,v.z))))
          if(!p.moving&&stop===.65)
            assert(points.every(v=>Math.abs(v.y-stoneAt(v.x,v.z))<=.002),'Entire stopped sole fits')
          const lock=actor.feet.locks[s]
          min=Math.min(min,gap)
          if(lock){
            drift=Math.max(drift,points[lock.pivot].distanceTo(lock.point))
            n++
          }else swing=Math.min(swing,gap)
        }
        if(!p.moving&&actor.feet.locks.L&&actor.feet.locks.R)both++
      }
      console.log({sign,stop,min,drift,swing,n,both})
      assert(min>=-.002&&drift<=.005&&swing>=.015-1e-6&&n>20)
      if(stop===.65)assert(both>10)
      soles.clear()
    }
    // A mesh vertex can clear the capsule by more than 100 mm. Check
    // the skinned crown and both original plants at the exact opening.
    const p=Object.assign(new Walker(),{x:0,y:0,z:0,phase:7.11,elapsed:1.2})
    soles.prepare(p,{plan:{terrain:{}},height:()=>0,roof:()=>1.74},service,{normal:[0,1,0]})
    actor.pose(p,()=>0)
    actor.group.updateWorldMatrix(true,true)
    let top=-Infinity
    const point=new Vector3()
    actor.model.traverse(mesh=>{
      if(!mesh.isMesh)return
      mesh.skeleton?.update()
      for(let i=0;i<mesh.geometry.attributes.position.count;i++){
        mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld)
        top=Math.max(top,point.y)
      }
    })
    assert(top>1.6&&top<=1.74&&actor.bones.Hips.position.y>=.948-.13)
    for(const [i,s] of sides.entries())for(const z of sole){
      point.set(i?.004:-.004,-.094,z).applyMatrix4(actor.bones['Foot'+s].matrixWorld)
      assert(Math.abs(point.y)<=.002)
    }
    soles.clear()
  }finally{globalThis.document=original}
})
