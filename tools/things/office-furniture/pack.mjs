// Run after build.py. Retain only qualified detail levels in play.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
const dir='public/assets/things/office-furniture/'
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(dir+'stations.glb')).buffer,'')
scene.updateMatrixWorld(true)
const index={}
for(const root of scene.children){
 if(['Wall','Parcel','Monitor','Platform','Plug'].includes(root.name)||/Drive|Upper|Lower|Pane/.test(root.name))continue
 const model=root.name.toLowerCase(),folder=dir+model+'/'
 mkdirSync(folder,{recursive:true})
 const files={},levels=[],parts=[['frame',root]]
 if(model.endsWith('chair')){
  const caster=new T.Group()
  for(const o of [...root.children]){
   const b=new T.Box3().setFromObject(o,true)
   if(b.max.y<.08&&b.max.z<-.28)caster.add(o)
  }
  parts.push(['caster',caster])
 }
 if(model.endsWith('file'))for(const name of ['Upper','Lower'])parts.push([name.toLowerCase(),scene.getObjectByName(root.name.replace('File',name))])
 if(model.endsWith('reception'))parts.push(['pane',scene.getObjectByName(root.name.replace('Reception','Pane'))])
 if(model.endsWith('lift'))parts.push(['drive',scene.getObjectByName(root.name.replace('Lift','Drive'))])
 for(let level=0;level<3;level++){
  const output=new T.Group(),cost={}
  for(const [key,node] of parts){
   const group=new T.Group()
   group.name='part__'+key+'__graphite__l'+level
   output.add(group)
   const groups=new Map()
   const flat=level&&(model.endsWith('file')||model.endsWith('reception')||model.endsWith('chair'))
   const children=(flat?key==='frame'?parts.flatMap(([,o])=>o.children):[]:node.children).map(o=>({o,box:new T.Box3().setFromObject(o,true)}))
   if(level)children.sort((a,b)=>b.box.getSize(new T.Vector3()).length()-a.box.getSize(new T.Vector3()).length())
   for(const {o,box} of children.slice(0,[100,Math.floor(80/parts.length),Math.floor(20/parts.length)][level])){
    const material=o.material.name
    let geo=level?new T.BoxGeometry(...box.getSize(new T.Vector3()).toArray()).translate(...box.getCenter(new T.Vector3()).toArray()):o.geometry.clone().applyMatrix4(o.matrixWorld)
    if(geo.index)geo=geo.toNonIndexed()
    for(const name of Object.keys(geo.attributes))if(!['position','normal'].includes(name))geo.deleteAttribute(name)
    const slot=flat||key==='caster'?'graphite':material==='glass'?'glass':model.endsWith('file')||level===2?'graphite':['wood','cloth'].includes(material)?material:level===0&&material==='steel'?'steel':'graphite'
    const base=slot==='graphite'||slot==='glass'?o.material.color:new T.Color(1,1,1)
    const n=geo.attributes.position.count
    geo.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n},()=>base.toArray()).flat(),3))
    if(!groups.has(slot))groups.set(slot,[])
    groups.get(slot).push(geo)
   }
   let triangles=0
   for(const [name,geos] of groups){
    const geometry=mergeGeometries(geos)
    triangles+=geometry.attributes.position.count/3
    group.add(new T.Mesh(geometry,new T.MeshStandardMaterial({name,transparent:name==='glass',opacity:name==='glass'?.18:1,vertexColors:true,roughness:({glass:.08,cloth:.89,wood:.57,steel:.36})[name]??.41,color:name==='steel'?0x989b9c:0xffffff})))
   }
   cost[key]={triangles,colourDraws:groups.size,shadowDraws:groups.size}
  }
  const bytes=Buffer.from(await new GLTFExporter().parseAsync(output,{binary:true}))
  const name='stock-l'+level+'.glb'
  writeFileSync(folder+name,bytes)
  files[name]={bytes:bytes.length,textureBytes:0,sha256:createHash('sha256').update(bytes).digest('hex'),parts:cost}
  levels.push({bounds:new T.Box3().setFromObject(output,true).getSize(new T.Vector3()).toArray(),maxInstances:1,eligible:level===0})
  console.log(model,level,Object.values(cost).map(x=>[x.triangles,x.colourDraws]))
 }
 index[model]={files,levels}
}
writeFileSync(dir+'manifest.json',JSON.stringify(index))
