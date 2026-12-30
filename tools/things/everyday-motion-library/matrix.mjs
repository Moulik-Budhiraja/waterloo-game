import {paired} from './pair.mjs'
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
export function reviewTimes(d){
  return [...Array.from({length:Math.ceil(d*30)},(_,i)=>i/30),d]
}
export function poses(e,h,scale=1,full=false){
  const duration=e.row.duration,times=reviewTimes(duration)
  const r=e.asset.motion.recipe
  const {targets}=station(h,r,e.variant.pole,scale,0)
  const sample=e.compile(h)
  const request={token:'review',mask:masks.upper,rate:1,start:0,kind:r.family==='typing'?'gesture':'held',loop:true,clip:{duration,sample},targets:targets(0)}
  const first=previewPose(h,request,0,37)
  const {layer}=playLayer(h,request)
  const bounds=new Box3(),frames=[]
  let error=0,angle=0
  try{
    const samples=full?[...new Set([...times,...r.markers.map(m=>m.time),e.variant.peak,...Array.from({length:Math.round(duration*100)+1},(_,i)=>i/100)])].sort((a,b)=>a-b):times
    for(const elapsed of full?[...samples,...samples.slice(1).map(t=>t+duration)]:samples){
      const t=elapsed>duration?elapsed-duration:elapsed
      layer.targets=targets(t)
      applyLayers(h,elapsed);fitLayers(h,elapsed)
      if(layer.ended)throw Error([e.row.key,h.id,t,layer.results.map(a=>a.status)].join(' '))
      h.model.updateMatrixWorld(true)
      const pose={}
      for(const [n,b] of Object.entries(h.bones)){
        if(elapsed<=duration)bounds.expandByPoint(new V().setFromMatrixPosition(b.matrixWorld))
        pose[n]=b.matrixWorld.toArray()
        if(t===0||t===duration)assert(first[n].elements.every((x,i)=>Math.abs(x-pose[n][i])<1e-5))
      }
      for(const c of layer.results){
        assert(c.status==='fit')
        assert(c.position<=.005&&c.angle<=.05236)
        if(elapsed>duration)continue
        error=Math.max(error,c.position);angle=Math.max(angle,c.angle)
      }
      assert(h.bones.ForeL.matrixWorld.elements[12]<h.bones.ForeR.matrixWorld.elements[12])
      assert(h.bones.HandL.matrixWorld.elements[12]<h.bones.HandR.matrixWorld.elements[12])
      if(elapsed<=duration&&times.includes(t))frames.push({t,pose,contacts:layer.results.map(c=>[c.side,c.status,c.position,c.angle])})
    }
    const effort=sample(r.effort??.2),prep=sample(e.variant.peak)
    const near=(a,b)=>assert(Math.abs(a-b)<.00001)
    near(2*Math.atan2(effort.Head.y,effort.Head.w),e.variant.yaw)
    near(2*Math.atan2(effort.Chest.x,effort.Chest.w),-e.variant.pitch-(r.push??0))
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
  const twins=new Map()
  if(entries[0].row.role==='lead'){
    for(const f of files)twins.set(f.name,await skin(f.path))
    for(const build of ['regular','narrow','broad'])twins.set(build,await skin(undefined,build))
  }
  for(const [index,e] of entries.entries()){
    if(e.row.role==='reply')continue
    const replies=[]
    const chosen=e.variant.id.split('-')[1]
    const rows=[]
    for(const [name,h] of bodies){
      if(['regular','narrow','broad'].includes(name)&&name!==chosen)continue
      if(twins.size){
        const args=[entries.slice(index,index+2),[h,twins.get(name)]]
        const pair=paired(...args)
        let wrap
        try{wrap=paired(...args,false,true).map(({frames,...result})=>result)}
        catch(err){
          if(!err.message.includes('unreachable'))throw err
          wrap=[err.message,err.message]
        }
        pair.forEach(({frames,...result},i)=>(i?replies:rows).push({name,...result,wrap:wrap[i]}))
        continue
      }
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
    if(replies.length)table.push({key:entries[index+1].row.key,rows:replies})
  }
  assert.equal(new Set(table.map(t=>t.rows.find(a=>a.name==='student').digest)).size,entries.length)
  return {files,table}
}
