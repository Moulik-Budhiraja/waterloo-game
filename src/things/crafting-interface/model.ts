import {Box3,DirectionalLight,Group,HemisphereLight,Mesh,MeshBasicMaterial,MeshStandardMaterial,
  OrthographicCamera,Scene,SRGBColorSpace,Vector3,WebGLRenderTarget,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

import {bind,openMaterials} from '../material-library/index.ts'
import {solids} from './solids.ts'

type Asset={file:string,parts?:string[],stock?:boolean,outline?:boolean}
const frame=['frame','rim','needle','trigger']
const instruments='electronics-bench/instruments'
const models=new Map<string,Asset>([
  ['range-beacon',{file:instruments,parts:[...frame,'motor']}],
  ['range-beacon/servo',{file:instruments,parts:[...frame,'servo']}],
  ['bike-tail-light',{file:'electronics-bench/instruments',parts:['case','light','switchcap']}],
  ['cable-clip',{file:'3d-printing/filament',parts:['clip']}],
  ['wooden-spoon',{file:'makerspace-equipment/bench/sedra-l0',parts:['part__spoon__workshop__l0']}]
])

for(const [name,id] of Object.entries(solids))models.set(name,{file:'crafting-interface/'+id,stock:true})

export function modelKey(product:string,route:string){
  return product==='range-beacon'&&JSON.parse(route)[1]==='servo'?product+'/servo':product
}

// Only the knowledge gate can associate an anonymous row with one of these handles.
export function assets(){
  const handles=new Map<string,symbol>(),masks=new Map<symbol,Asset>()
  for(const [name,id] of Object.entries({...solids,'bike-tail-light':'01','cable-clip':'02','wooden-spoon':'03','range-beacon':'04'})){
    const handle=Symbol()
    handles.set(name,handle)
    masks.set(handle,{file:'crafting-interface/'+id,outline:true})
  }
  return {handles,get(key:string|symbol):Asset|undefined{
    if(typeof key==='symbol')return masks.get(key)
    const installed=models.get(key)
    if(installed)return installed
    // Result owners may supply a relative GLB key inside their own asset
    // directory. A bare product id must never turn into a guessed request.
    if(/^[a-z0-9-]+(?:\/[a-zA-Z0-9_-]+)+$/.test(key))return {file:key}
  }}
}

export async function load(asset:Asset,signal:AbortSignal){
  const response=await fetch('/assets/things/'+asset.file+'.glb',{signal})
  if(!response.ok)throw Error('Unavailable')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const model=new Group(),mask=!!asset.outline
  try{
    signal.throwIfAborted()
    scene.traverse(node=>{
      if(!(node instanceof Mesh)||asset.parts&&!asset.parts.includes(node.name))return
      const part=node.clone(false)
      part.geometry=node.geometry.clone()
      if(mask)part.material=new MeshBasicMaterial({color:0x192123})
      else if(asset.stock){
        const surface=Number(node.name.slice(1))
        const colours=[0xb47747,0xabb6bd,0x263538,0xe88439,0xf9e6bf,0x528e88]
        part.material=new MeshStandardMaterial({color:colours[surface],roughness:surface===1?.32:.58,metalness:surface===1?.65:0})
      }
      else if(node.name==='clip')part.material=new MeshStandardMaterial({color:0x929aa1,roughness:.48})
      else part.material=node.material.clone()
      model.add(part)
    })
    const triangles=model.children.reduce((sum,part)=>{
      const geometry=(part as Mesh).geometry
      return sum+(geometry.index?.count??geometry.attributes.position.count)/3
    },0)
    if(model.children.length>8||!(triangles>0&&triangles<=12000))throw Error('Invalid preview size')
    const box=new Box3().setFromObject(model),size=box.getSize(new Vector3())
    if(!size.toArray().every(n=>n>0&&Number.isFinite(n))||asset.parts&&asset.parts.length!==model.children.length)
      throw Error('Invalid model')
    model.position.sub(box.getCenter(new Vector3()))
    return {model,size,mask}
  }catch(error){release(model);throw error}
  finally{release(scene)}
}
export function release(group:Group){
  group.traverse(node=>{
    if(!(node instanceof Mesh))return
    node.geometry.dispose()
    for(const material of [node.material].flat())material.dispose()
  })
}

export function stage(renderer:WebGLRenderer,{model,size,mask}:Awaited<ReturnType<typeof load>>,shared=true){
  const scene=new Scene(),pivot=new Group(),camera=new OrthographicCamera(-1,1,1,-1,.1,12)
  camera.position.set(0,1.4,4);camera.lookAt(0,0,0)
  const key=new DirectionalLight(0xffffff,2.3)
  key.position.set(3,4,5)
  scene.add(key,new HemisphereLight(0xffffff,0xaaaaaa,1.7),pivot)
  // Bind in physical coordinates before fitting the pivot. This is a lease
  // on the renderer's shared arrays, never a private texture per product.
  const stock=model.getObjectByName('p0') as Mesh|undefined
  const surfaces=!mask&&shared&&stock?openMaterials(renderer):undefined
  let finishBinding:ReturnType<typeof bind>|undefined
  if(surfaces)for(const part of model.children){
    if(!(part instanceof Mesh)||!['p0','p1','p2','p5'].includes(part.name))continue
    try{
      const binding=bind(part,{owner:'crafting-interface',part:part.name,wear:'clean',
        family:part.name==='p1'?'metals':part.name==='p0'?'wood':'plastics'},surfaces)
      if(part===stock)finishBinding=binding
    }catch(error){console.warn('Workbench surface',error)}
  }
  pivot.add(model);pivot.scale.setScalar(1.76/size.length())
  const canvas=document.createElement('canvas'),side=320
  canvas.width=canvas.height=side
  const context=canvas.getContext('2d')!,image=context.createImageData(side,side)
  const bytes=new Uint8Array(image.data.buffer)
  const target=new WebGLRenderTarget(side,side,{colorSpace:SRGBColorSpace,generateMipmaps:false})
  const clip=model.getObjectByName('clip') as Mesh|undefined
  let last=-1,finish:number|undefined,textured=false,frames=0,calls=0,triangles=0
  function draw(angle:number,colour?:number){
    const ready=!!surfaces?.pack
    if(last===angle&&finish===colour&&textured===ready)return
    if(clip?.material instanceof MeshStandardMaterial)clip.material.color.setHex(colour??0x929aa1)
    if(!mask&&stock?.material instanceof MeshStandardMaterial){
      stock.material.color.setHex(colour??0xb47747)
      const family=colour===0xadb9bd||colour===0xcbd2d7?'metals':
        [0x437793,0x9f4541,0xb97687,0x46748e].includes(colour??0)?'fabric':
        [0xbd8050,0xe4b77d,0xd7a773,0xf1ce96,0xad6740,0xd3ae79,0xcbaa78].includes(colour??0)?'wood':'plastics'
      stock.material.metalness=family==='metals'?.62:0
      if(finish!==colour)finishBinding?.update({family})
    }
    finish=colour
    pivot.rotation.y=angle*Math.PI/180
    const old=renderer.getRenderTarget(),info=renderer.info,counts={...info.render}
    const clear=renderer.getClearColor(key.color.clone()),alpha=renderer.getClearAlpha()
    const shadows=renderer.shadowMap.enabled
    try{
      renderer.shadowMap.enabled=false
      renderer.setRenderTarget(target)
      renderer.setClearColor(mask?0xedf1ed:0x172222,1)
      renderer.clear()
      info.reset()
      renderer.render(scene,camera)
      calls=info.render.calls;triangles=info.render.triangles
      renderer.readRenderTargetPixels(target,0,0,side,side,bytes)
      context.putImageData(image,0,0)
      last=angle;textured=ready;frames++
    }finally{
      renderer.setRenderTarget(old)
      renderer.setClearColor(clear,alpha)
      renderer.shadowMap.enabled=shadows
      Object.assign(info.render,counts)
    }
  }
  return {draw,canvas,needsRefresh:()=>!textured&&!!surfaces?.pack,
    stats:()=>({frames,calls,triangles,size:size.toArray()}),
    dispose(){canvas.remove();target.dispose();surfaces?.release();release(model)}}
}
