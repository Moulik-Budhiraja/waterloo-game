import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {readAsset,partsFor,socketsFor,shapesFor,costFor,loadLevel} from '../asset-pipeline/index.ts'
import {bind,openMaterials} from '../material-library/index.ts'
import type {Placement} from './plan.ts'

export const owner='teaching-lab-kit'
const root='/assets/things/'+owner+'/'
async function request(path:string,signal:AbortSignal){
 const response=await fetch(root+path,{signal})
 if(!response.ok)throw Error(path+' '+response.status)
 return response
}
async function atlas(renderer:T.WebGLRenderer,signal:AbortSignal,release:VoidFunction[]){
 const maps:T.Texture[]=[]
 for(const name of ['base','normal','orm']){
  const data=await (await request(name+'.ktx2.bin',signal)).arrayBuffer()
  const view=new DataView(data)
  const levels=Array.from({length:10},(_,i)=>{
   const width=512>>i
   return {width,height:width,data:new Uint8Array(data,Number(view.getBigUint64(80+i*24,true)),Math.ceil(width/4)**2*16)}
  })
  let map:T.Texture
  if(renderer.extensions.has('EXT_texture_compression_bptc')){
   map=new T.CompressedTexture(levels,512,512,T.RGBA_BPTC_Format)
  }else{
   const {decode}=await import('./unpack.ts')
   map=new T.DataTexture(decode(levels[0].data,512),512,512)
   map.generateMipmaps=true
  }
  map.minFilter=T.LinearMipMapLinearFilter
  map.magFilter=T.LinearFilter
  map.colorSpace=name==='base'?T.SRGBColorSpace:T.NoColorSpace
  map.needsUpdate=true
  maps.push(map);release.push(()=>map.dispose())
 }
 return maps
}
export type Options={power?:boolean,removed?:string[],stall?:boolean}
export async function prepareLab(plan:readonly Placement[],signal:AbortSignal,renderer:T.WebGLRenderer,camera:T.Camera,scene:T.Scene,options:Options={}){
 const group=new T.Group(),free:VoidFunction[]=[]
 group.name=owner
 const release=()=>{group.removeFromParent();for(const f of free.splice(0).reverse())f()}
 try{
  if(options.stall)await new Promise<void>((_,reject)=>{
   signal.throwIfAborted()
   signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
  })
  const library=openMaterials(renderer)
  free.push(()=>library.release())
  const [map,normalMap,orm]=await atlas(renderer,signal,free)
  await library.ready
  const stations=[]
  for(const p of plan){
   const asset=readAsset(await (await request(p.model+'/manifest.json',signal)).json())
   if(asset.model!==p.model||asset.item!==owner)throw Error('Unexpected lab recipe')
   const state={instance:p.id,removed:options.removed}
   const model=await loadLevel(asset,p.variant,0,signal)
   free.push(model.release)
   const assembly=new T.Group()
   assembly.position.set(p.x,p.y,p.z);assembly.rotation.y=p.yaw;assembly.name=p.id
   const buckets=new Map<string,T.BufferGeometry[]>()
   for(const part of partsFor(asset,state)){
    
    const mesh=model.parts.get(part.id) as T.Mesh
    const g=mesh.geometry
    const tile=part.id==='plate'?['sign-eye','sign-restricted','sign-electrical','sign-machine'].indexOf(p.model):
     part.id==='display'?p.model==='microscopy'?5:4:-1
    if(p.model==='cabinet'&&/[26]$/.test(p.id)&&part.id==='housing'){
     const c=g.getAttribute('color')
     for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.47,c.getY(i)*.53,c.getZ(i)*.53)
    }
    const key=tile>=0?'print':part.id==='pilot'?'pilot':part.slots[0]
    if(tile>=0){
     const uv=g.getAttribute('uv'),pos=g.getAttribute('position'),colour=g.getAttribute('color')
     g.computeBoundingBox()
     const lo=g.boundingBox!.min,size=g.boundingBox!.getSize(new T.Vector3())
     for(let i=0;i<uv.count;i++){
      const x=(pos.getX(i)-lo.x)/size.x,y=(pos.getY(i)-lo.y)/size.y
      uv.setXY(i,(128*(tile%4)+4+120*x)/512,(128*Math.floor(tile/4)+124-120*y)/512)
      colour.setXYZ(i,1,1,1)
     }
    }
    const pieces=buckets.get(key)??[]
    g.name=part.id;pieces.push(g);buckets.set(key,pieces)
   }
   for(const [key,pieces] of buckets){
    const printed=key==='print',glass=key==='glass'
    const geometry=mergeGeometries(pieces)
    const film=glass&&p.model==='pane'
    const material=new T.MeshStandardMaterial({color:film?0xec4c0d:0xffffff,vertexColors:true,transparent:glass,depthWrite:!glass,opacity:film?.38:glass?.18:1,
     ...(printed?{map,normalMap,roughnessMap:orm,metalnessMap:orm}:{}),emissive:key==='pilot'?0x48ab83:printed&&!p.y?0x333333:0,
     emissiveMap:printed?map:null})
    const mesh=new T.Mesh(geometry,material)
    let start=0
    mesh.userData.parts=pieces.map(g=>{
     const count=g.index!.count,range={part:g.name,start,count};start+=count;return range
    })
    mesh.castShadow=!glass;mesh.receiveShadow=true
    assembly.add(mesh)
    free.push(()=>{geometry.dispose();material.dispose()})
    const binding=bind(mesh,{owner,part:p.id+'/'+key,family:printed||key==='pilot'?'plastics':key,printed:+printed,
     opacity:film?.38:undefined,metalness:key==='metals'?.24:0,grain:[1,0],wear:'clean'},library)
    free.push(binding.release)
   }
   group.add(assembly)
   stations.push({...p,shapes:shapesFor(asset,state),sockets:socketsFor(asset,state),cost:costFor(asset,p.variant,0,state,1),
    power:options.power!==false,parts:partsFor(asset,state).map(part=>part.id)})
  }
  signal.throwIfAborted()
  await renderer.compileAsync(group,camera,scene)
  signal.throwIfAborted()
  return {group,stations,release}
 }catch(error){release();throw error}
}
