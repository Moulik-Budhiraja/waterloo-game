import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {validateFamily,decode} from '../../../src/things/everyday-motion-library/index.ts'
import {loadLevel} from '../../../src/things/asset-pipeline/index.ts'
import assert from 'node:assert/strict'

export const sha=b=>createHash('sha256').update(b).digest('hex')
export const read=p=>JSON.parse(fs.readFileSync(p))
export const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v)+'\n')
export const base='tools/things/everyday-motion-library'
export function manifest(path,dir){
  const r=read(path+'/recipe.json')
  const inputs=['build.py','recipe.json'].map(name=>({path:path+'/'+name,sha256:sha(fs.readFileSync(path+'/'+name))}))
  const roles=r.roles??[r.role]
  if(r.effort)inputs.push({path:base+'/bake.py',sha256:sha(fs.readFileSync(base+'/bake.py'))})
  const source=sha(JSON.stringify(inputs))
  const files={},index=[]
  const variants=r.variants.map(({id})=>{
    const outputs=[0,1,2].map(l=>id+'-l'+l+'.glb')
    let binary
    for(const name of outputs){
      const b=fs.readFileSync(dir+'/'+name)
      const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
      assert(!g.meshes&&!g.skins&&!g.images&&!g.materials&&!g.extensionsUsed)
      const payload=sha(b.subarray(28+b.readUInt32LE(12)))
      binary??=payload
      assert.equal(binary,payload)
      files[name]={bytes:b.length,sha256:sha(b),textureBytes:0,parts:{rig:{triangles:0,colourDraws:0,shadowDraws:0}}}
    }
    const glb=outputs[0],{bytes,sha256}=files[glb]
    for(const role of roles)index.push({key:[r.owner,r.family,id,role].join('/'),revision:r.revision,variant:id,role,recipe:inputs[1].path,
      source,glb,clip:r.family+'-'+role,bytes,sha256,duration:r.keys.at(-1),rig:r.rig,seed:r.seed,
      review:{approved:false,reference:'student',digest:sha(source+sha256)}})
    return {id,tint:{},outputs}
  })
  return {version:1,item:r.owner,model:r.family,reference:'student',origin:'root',seed:r.seed,budget:'body',inputs,
    sources:r.observations.map(o=>({url:o.url,date:o.accessed,dimensions:r.effort?[0,1,2].map(i=>Math.max(...r.targets.map(t=>Math.abs(t[i])))):[.22,.018,.015]})),variants,files,
    levels:[0,1,2].map(()=>({bounds:[.0005,.0005,.0005],maxInstances:100,eligible:true})),
    parts:[{id:'rig',parent:null,slots:['motion'],pivot:[0,0,0],mass:0,anchor:'rigid',status:'decorative',
      reason:'animation data only',shapes:[],intact:'rig',replacement:null}],slots:[{id:'motion'}],sockets:[],
    clips:roles.map(role=>({id:r.family+'-'+role,joint:'root'})),joints:r.bind.map(b=>({id:b.name.replace(/([LR])$/,'-$1').toLowerCase()})),
    motion:{version:1,recipe:r,index}}
}
export async function checked(asset,dir){
  const entries=validateFamily(asset)
  const original=globalThis.fetch
  globalThis.fetch=url=>Promise.resolve(new Response(fs.readFileSync(dir+'/'+url.split('/').at(-1))))
  try{
    for(const e of entries)for(let i=0;i<3;i++){
      const level=await loadLevel(e.asset,e.variant.id,i,new AbortController().signal)
      try{
        const compile=decode(e,level)
        if(!i)e.compile=compile
      }finally{level.release()}
    }
    return entries
  }finally{globalThis.fetch=original}
}
