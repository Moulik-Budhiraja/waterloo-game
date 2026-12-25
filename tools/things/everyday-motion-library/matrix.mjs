import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Matrix4,Vector3 as V,Quaternion as Q} from 'three'
import {inventory} from '../character-animation/inventory.mjs'
import {Bindings,sides} from '../../../src/things/character-animation/rig.ts'
import {masks,previewPose,applyLayers,fitLayers,playLayer,resetLayers} from '../../../src/things/character-animation/layers.ts'
import {station} from '../../../src/things/everyday-motion-library/fixture.ts'
import {sha} from './manifest.mjs'

export const times=Array.from({length:13},(_,i)=>i/30)
const reach=h=>sides.reduce((v,s)=>v+h.description.lengths['Hand'+s]+h.description.lengths['Fore'+s],0)/2
export async function skin(path='assets/student.glb',build){
  const b=fs.readFileSync('public/'+path)
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
  scene.updateMatrixWorld(true)
  if(build){
    const height=new Box3().setFromObject(scene,true).getSize(new V()).y
    const width=height*({narrow:.19,regular:.22,broad:.25})[build]
    for(const s of sides)scene.getObjectByName('Arm'+s).position.x=width*(s==='L'?-.5:.5)
    scene.updateMatrixWorld(true)
    scene.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.calculateInverses()})
  }
  return new Bindings().attach(build??path,1,scene,37)
}
export function poses(e,h,scale=1,full=false){
  const r=e.asset.motion.recipe
  const {targets}=station(h,r,e.variant.pole,scale,0)
  const sample=e.compile(h)
  const request={token:'review',mask:masks.upper,rate:1,start:0,kind:'gesture',loop:true,clip:{duration:.4,sample},targets:targets(0)}
  const first=previewPose(h,request,0,37)
  const {layer}=playLayer(h,request)
  const bounds=new Box3(),frames=[]
  let error=0,angle=0
  try{
    for(const t of full?[...new Set([...times,...Array.from({length:41},(_,i)=>i/100)])].sort((a,b)=>a-b):times){
      layer.targets=targets(t)
      applyLayers(h,t);fitLayers(h,t)
      if(layer.ended)throw Error([e.row.key,h.id,t,layer.results.map(a=>a.status)].join(' '))
      h.model.updateMatrixWorld(true)
      const pose={}
      for(const [n,b] of Object.entries(h.bones)){
        bounds.expandByPoint(new V().setFromMatrixPosition(b.matrixWorld))
        pose[n]=b.matrixWorld.toArray()
        if(t===0||t===.4)assert(first[n].elements.every((x,i)=>Math.abs(x-pose[n][i])<1e-5))
      }
      for(const c of layer.results){
        assert(c.status==='fit')
        error=Math.max(error,c.position);angle=Math.max(angle,c.angle)
      }
      assert(h.bones.ForeL.matrixWorld.elements[12]<h.bones.ForeR.matrixWorld.elements[12])
      assert(h.bones.HandL.matrixWorld.elements[12]<h.bones.HandR.matrixWorld.elements[12])
      if(times.includes(t))frames.push({t,pose,contacts:layer.results.map(c=>[c.side,c.status,c.position,c.angle])})
    }
    const effort=sample(.2),prep=sample(e.variant.peak)
    const near=(a,b)=>assert(Math.abs(a-b)<.00001)
    near(2*Math.asin(effort.Head.y),e.variant.yaw)
    near(2*Math.asin(effort.Chest.x),-e.variant.pitch)
    near(Math.abs(2*Math.atan2(prep.Chest.y,prep.Chest.w)),.05)
    return {frames,bounds,error,angle,digest:sha(JSON.stringify(frames))}
  }finally{
    resetLayers(h)
    for(const b of Object.values(h.bones))b.quaternion.identity()
    h.model.updateMatrixWorld(true)
  }
}
export async function matrix(entries){
  const files=inventory(),student=await skin(),table=[]
  const bodies=new Map()
  for(const f of files)bodies.set(f.name,await skin(f.path))
  for(const build of ['regular','narrow','broad'])bodies.set(build,await skin(undefined,build))
  for(const e of entries){
    const chosen=e.variant.id.split('-')[1]
    const rows=[]
    for(const [name,h] of bodies){
      if(['regular','narrow','broad'].includes(name)&&name!==chosen)continue
      let scale=1,result,refusal
      try{result=poses(e,h,scale,true)}catch(err){
        if(!err.message.includes('unreachable'))throw err
        refusal=err.message;scale=reach(h)/reach(student)
        result=poses(e,h,scale,true)
      }
      const {frames,...summary}=result
      rows.push({name,scale,refusal,...summary})
    }
    table.push({key:e.row.key,rows})
  }
  assert.equal(new Set(table.map(t=>t.rows.find(a=>a.name==='student').digest)).size,entries.length)
  return {files,table}
}
