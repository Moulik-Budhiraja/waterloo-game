// Node 24. Pass the same external directory as build.py.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
const out=process.argv[2],dir='public/assets/things/waiting-room-furniture/'
const data=JSON.parse(readFileSync(out+'/shapes.json')),index={}
for(let level=0;level<3;level++){
 const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(out+'/waiting'+level+'.glb')).buffer,'')
 scene.updateMatrixWorld(true)
 for(const model of Object.keys(data)){
  const node=scene.getObjectByName(model),paper=model==='magazine',folder=dir+model+'/'
  mkdirSync(folder,{recursive:true})
  const item=index[model]??={recipe:data[model],levels:[],files:{}}
  const output=new T.Group(),parts={},slots=new Map()
  output.name=paper?'part__paper__paper__l'+level:'batch__body__l'+level
  for(const o of node.children){
   const [part,hex]=o.name.split('_'),profile=item.recipe[part].profile
   const slot=paper?'paper':level===2?'base':level===1?profile==='steel'?'steel':'base':profile
   if(!slots.has(slot))slots.set(slot,{count:0,list:[]})
   const group=slots.get(slot)
   const geo=o.geometry.toNonIndexed().applyMatrix4(o.matrixWorld)
   const pos=geo.attributes.position,n=pos.count,colors=[],uv=[]
   const color=new T.Color('#'+hex)
   for(let i=0;i<n;i++){
    colors.push(...color.toArray())
    const x=pos.getX(i),z=pos.getZ(i)
    if(paper)uv.push(.5+x/.2,.5-z/.27)
    else if(Math.abs(geo.attributes.normal.getY(i))>.8)uv.push(x,z)
    else uv.push(Math.atan2(z,x)*Math.hypot(x,z),pos.getY(i))
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   group.list.push(geo)
   const c=parts[part]??={triangles:0,colourDraws:+paper,shadowDraws:+paper,ranges:[]}
   c.triangles+=n/3
   c.ranges.push({slot,first:group.count,count:n})
   group.count+=n
  }
  const body={}
  for(const [name,{list}] of slots){
   const roughness=({paper:.67,steel:.32,plastic:.43,upholstery:.86,wood:.56})[name]??.56
   output.add(new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({name,vertexColors:true,roughness})))
   body[name]={colourDraws:1,shadowDraws:1}
  }
  const bytes=Buffer.from(await new GLTFExporter().parseAsync(output,{binary:true,includeCustomExtensions:false}))
  const name='stock-l'+level+'.glb'
  writeFileSync(folder+name,bytes)
  item.files[name]={bytes:bytes.length,textureBytes:0,sha256:createHash('sha256').update(bytes).digest('hex'),parts,...paper?{}:{batches:{body}}}
  item.levels.push({bounds:new T.Box3().setFromObject(output,true).getSize(new T.Vector3()).toArray(),maxInstances:1,eligible:level===0})
  console.log(model,level,Object.values(parts).reduce((n,p)=>n+p.triangles,0),slots.size)
 }
}
writeFileSync(dir+'manifest.json',JSON.stringify(index))
