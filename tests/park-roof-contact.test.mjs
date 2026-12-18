import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {createCanvas} from '@napi-rs/canvas'
import {phys} from './world.mjs'
import {local} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {getModels,Person} from '../src/people.ts'

// Measure the skinned hands against the coping box in greenRoof, independently
// of the grip target. These runs approach opposite local depth faces.
test('running jumps plant both hands on the park coping before lifting',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(path){
    const data=await readFile(new URL('../public'+path,import.meta.url))
    return this.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  })
  globalThis.document={createElement:()=>createCanvas(96,96)}
  t.after(()=>delete globalThis.document)
  const actor=new Person((await getModels()).student),life=new Life(),v=new Vector3()
  const hands=[[],[]]
  actor.model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return
    const index=mesh.geometry.attributes.skinIndex
    for(let i=0;i<index.count;i++){
      const name=mesh.skeleton.bones[index.getX(i)].name
      if(/^Hand[LR]$/.test(name))hands[Number(name==='HandR')].push([mesh,i])
    }
  })
  const starts=[[1066.5183,300.9884,.63166,.25],[1027.5332,393.7365,-.088405,.25],[1065.4,299.46,.63166,0]]
  for(const [x,z,yaw,runUp] of starts)for(const hz of [72,60])for(const hold of [true,false]){
    const p=new Walker()
    p.teleport(x,phys.height(x,z),z,yaw)
    let planted=false,lifted=false
    const steps=Math.ceil(72/hz)
    // main.update subdivides frames longer than 1/72 s.
    for(let i=-hz*runUp;i<hz;i++){
      const jump=i===0||!hold&&i===Math.round(.14*hz)
      for(let j=0;j<steps;j++)p.tick(1/hz/steps,{forward:1,right:0,run:true,jump:jump&&j===0,jumpHeld:hold&&i>=0},yaw,phys)
      const m=p.mantle
      if(!m)continue
      const progress=(p.elapsed-m.start)/.52
      if(progress>.41)break
      life.pose(p,actor,phys,{arm:4,detail:{blend:0}})
      actor.group.updateMatrixWorld(true)
      const q=m.ledge
      const gaps=hands.map(hand=>{
        let gap=Infinity
        for(const [mesh,index] of hand){
          mesh.getVertexPosition(index,v).applyMatrix4(mesh.matrixWorld)
          const [u,w]=local(0,0,-q.a,v.x-q.x,v.z-q.z)
          gap=Math.min(gap,Math.hypot(Math.max(0,Math.abs(u)-q.w/2-.0545),
            Math.max(0,Math.abs(w)-q.d/2-.0545,q.d/2-.135-Math.abs(w)),Math.abs(v.y-(q.top-.007))))
        }
        return gap
      })
      const touching=gaps.every(g=>g<.01)
      if(p.y>m.y){
        assert.ok(planted&&touching,JSON.stringify({x,hz,hold,progress,gaps}))
        lifted=true
      }else planted=touching
    }
    assert.ok(lifted)
  }
})
