import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,MeshLambertMaterial,PerspectiveCamera,Vector3} from 'three'
import {Woods,specimen} from '../src/trees.ts'
import {distSq} from '../src/geo.ts'
import {data,plan} from './world.mjs'

const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
function treeAt(x,z){
  woods.update(x,z,new PerspectiveCamera())
  const matrix=new Matrix4()
  for(const {bark} of woods.layers[0])for(let i=0;i<bark.count;i++){
    bark.getMatrixAt(i,matrix)
    const e=matrix.elements
    if(Math.hypot(e[12]-x,e[14]-z)<.001)return {matrix,geometry:bark.geometry}
  }
  assert.fail('Missing tree at '+[x,z])
}

test('All exposed Hazel house roots end on the lawn side of the approach',()=>{
  const {matrix,geometry}=treeAt(1074,-643.57)
  const path=data.streets.find(s=>s.type==='approach'&&s.p[0][0]===1069.32&&s.p[0][1]===-642.1)
  const vertex=i=>new Vector3().fromBufferAttribute(geometry.attributes.position,i).applyMatrix4(matrix)
  // Five seven-sided tubes, each with eight paired vertices across the UV wrap.
  const start=specimen(1,1,0).stemCount
  for(let i=start;i<start+5*16;i+=2){
    const a=vertex(i),b=vertex(i+1)
    for(let step=0;step<=200;step++){
      const {x,y,z}=a.clone().lerp(b,step/200)
      if(y<plan.terrain.at(x,z))continue
      assert.ok(distSq(x,z,path.p[0],path.p[1])>(path.w/2)**2,'Root crosses paving at '+[x,z])
    }
  }
})

test('Hazel camera fade targets the conifer branches and spares the stem and neighbouring pine',()=>{
  const {geometry}=treeAt(1066.89,-658.98)
  const mask=geometry.attributes.bough.array
  const branches=specimen(2,0,0).stemCount+5*16
  assert.ok(mask.length>branches)
  assert.ok(mask.slice(0,branches).every(v=>v===0))
  assert.ok(mask.slice(branches).every(v=>v===1))
  assert.ok(treeAt(1080,-644).geometry.attributes.bough.array.every(v=>v===0))
})
