import {Box3,DirectionalLight,Group,HemisphereLight,Mesh,MeshBasicMaterial,MeshStandardMaterial,
  OrthographicCamera,Scene,SRGBColorSpace,Vector3,WebGLRenderTarget,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

type Asset={file:string,parts?:string[]}
const models=new Map<string,Asset>([
  ['bike-tail-light',{file:'electronics-bench/instruments',parts:['case','light','switchcap']}],
  ['cable-clip',{file:'3d-printing/filament',parts:['clip']}],
  ['wooden-spoon',{file:'makerspace-equipment/bench/sedra-l0',parts:['part__spoon__workshop__l0']}]
])

// Only the knowledge gate can associate an anonymous row with one of these handles.
export function assets(){
  const handles=new Map<string,symbol>(),masks=new Map<symbol,Asset>()
  for(const [name,id] of [['bike-tail-light','01'],['cable-clip','02'],['wooden-spoon','03']]){
    const handle=Symbol()
    handles.set(name,handle)
    masks.set(handle,{file:'crafting-interface/'+id})
  }
  return {handles,get:(key:string|symbol)=>typeof key==='symbol'?masks.get(key):models.get(key)}
}

export async function load(asset:Asset,signal:AbortSignal){
  const response=await fetch('/assets/things/'+asset.file+'.glb',{signal})
  if(!response.ok)throw Error('Unavailable')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const model=new Group(),mask=!asset.parts
  try{
    signal.throwIfAborted()
    scene.traverse(node=>{
      if(!(node instanceof Mesh)||asset.parts&&!asset.parts.includes(node.name))return
      const part=node.clone(false)
      part.geometry=node.geometry.clone()
      if(mask)part.material=new MeshBasicMaterial({color:0x192123})
      else if(node.name==='clip')part.material=new MeshStandardMaterial({color:0x929aa1,roughness:.48})
      else part.material=node.material.clone()
      model.add(part)
    })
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

export function stage(renderer:WebGLRenderer,{model,size,mask}:Awaited<ReturnType<typeof load>>){
  const scene=new Scene(),pivot=new Group(),camera=new OrthographicCamera(-1,1,1,-1,.1,12)
  camera.position.set(0,1.4,4);camera.lookAt(0,0,0)
  const key=new DirectionalLight(0xffffff,2.3)
  key.position.set(3,4,5)
  scene.add(key,new HemisphereLight(0xffffff,0xaaaaaa,1.7),pivot)
  pivot.add(model);pivot.scale.setScalar(1.76/size.length())
  const canvas=document.createElement('canvas'),side=320
  canvas.width=canvas.height=side
  const context=canvas.getContext('2d')!,image=context.createImageData(side,side)
  const bytes=new Uint8Array(image.data.buffer)
  const target=new WebGLRenderTarget(side,side,{colorSpace:SRGBColorSpace,generateMipmaps:false})
  const clip=model.getObjectByName('clip') as Mesh|undefined
  let last=-1,finish:number|undefined,frames=0,calls=0,triangles=0
  function draw(angle:number,colour?:number){
    if(last===angle&&finish===colour)return
    if(clip?.material instanceof MeshStandardMaterial)clip.material.color.setHex(colour??0x929aa1)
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
      last=angle;frames++
    }finally{
      renderer.setRenderTarget(old)
      renderer.setClearColor(clear,alpha)
      renderer.shadowMap.enabled=shadows
      Object.assign(info.render,counts)
    }
  }
  return {draw,canvas,stats:()=>({frames,calls,triangles,size:size.toArray()}),
    dispose(){canvas.remove();target.dispose();release(model)}}
}
