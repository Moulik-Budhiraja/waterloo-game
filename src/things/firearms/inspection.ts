import {patches} from './patches.ts'
import * as T from 'three'
import type {Context} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import type {Materials} from '../material-library/resources.ts'
import {assembly,type Pose} from './assembly.ts'
import {compare,keys,Replacement} from './index.ts'

type Model=Awaited<ReturnType<typeof assembly>>
const centre=new T.Vector3(17.90101321,6.430500,66.20)
export function inspection(ctx:Context){
  const bridge=graphics.get(ctx.gfx)!
  const {renderer}=bridge
  const resource=ctx.get<{open():Materials}>('material-library')
  const table=new T.Mesh(new T.BoxGeometry(1.4,.03,.42),new T.MeshStandardMaterial({color:0x71878c}))
  table.position.copy(centre).add(new T.Vector3(0,-.015,-.06))
  table.receiveShadow=true
  let materials:Materials|undefined
  let current:Model|undefined
  let controller:AbortController|undefined
  const camera=ctx.camera.clone()
  const maskScene=new T.Scene(),white=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide})
  maskScene.overrideMaterial=white
  maskScene.background=new T.Color(0)
  const target=new T.WebGLRenderTarget(1440,900)
  const frames=new Map<string,{rgb:Uint8Array,mask:Uint8Array}>()
  async function stage(pose:Pose){
    controller?.abort()
    const {signal}=controller=new AbortController()
    materials??=resource.open()
    await materials.ready
    signal.throwIfAborted()
    if(!materials.pack)throw Error('Surface data unavailable')
    const model=await assembly(pose,materials,signal)
    if(signal.aborted){model.release();signal.throwIfAborted()}
    const {root}=model
    root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(
      new T.Vector3(0,-1,0),new T.Vector3(0,0,-1),new T.Vector3(1,0,0)))
    // Present the holster mouth rather than its flat back panel.
    if(pose.key==='holster')root.rotateZ(Math.PI)
    const [w,h,l]=model.details.bounds
    const grip=model.details.sockets.find(s=>s.id==='case')?.center
    const box=new T.Box3().setFromObject(root,true)
    const mid=box.getCenter(new T.Vector3())
    root.position.copy(centre).sub(mid)
    if(grip){
      root.position.x=centre.x-grip[2]
      root.position.z=centre.z+grip[1]
    }
    if(pose.key.endsWith('-case'))root.position.z=centre.z-.06
    root.position.y=centre.y+w/2
    root.updateMatrixWorld()
    let grips
    try{grips=patches(model,ctx.avatar.body!)}catch(e){model.release();throw e}
    current?.release()
    current=model
    ctx.scene.add(table,root)
    return {...model.details,grips,length:l,height:h,stats:materials.stats(),world:root.matrixWorld.toArray()}
  }
  function draw(view:string,render:()=>void,mode=''){
    if(!current)throw Error('Select an inspection first')
    const {root}=current
    const saved=bridge.camera
    camera.copy(ctx.camera)
    camera.fov=55
    if(view==='W'){
      camera.position.set(28,20.6905,55)
      camera.lookAt(19,6.1905,73)
    }else if(view==='F'){
      camera.position.set(17.65,77.6905,66.70)
      camera.rotation.set(-Math.PI/2,2.45,0,'YXZ')
    }else if(view==='close'){
      const bounds=new T.Box3().setFromObject(root,true),p=bounds.getCenter(new T.Vector3())
      const s=bounds.getSize(new T.Vector3())
      const d=Math.max(s.x*.80,s.z*1.52,s.y*1.8)
      camera.near=Math.min(.02,d*.15)
      camera.position.copy(p).addScaledVector(new T.Vector3(.01,1,.10),d)
      camera.lookAt(p)
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    bridge.camera=camera
    try{
      render()
      const canvas=renderer.domElement
      if(!mode)return canvas.toDataURL('image/png')
      const {width,height}=canvas
      const rgb=new Uint8Array(width*height*4),raw=new Uint8Array(rgb.length)
      const gl=renderer.getContext()
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgb)
      const previous=renderer.getRenderTarget()
      target.setSize(width,height)
      maskScene.add(root)
      try{
        renderer.setRenderTarget(target)
        renderer.clear()
        renderer.render(maskScene,camera)
        renderer.readRenderTargetPixels(target,0,0,width,height,raw)
      }finally{
        renderer.setRenderTarget(previous)
        ctx.scene.add(root)
      }
      const mask=new Uint8Array(width*height)
      for(let i=0;i<mask.length;i++)mask[i]=raw[4*i]
      if(mode==='base'){frames.set(view,{mask,rgb});return}
      const base=frames.get(view)!
      return compare(base.rgb,rgb,base.mask,mask)
    }finally{bridge.camera=saved}
  }
  async function stall(){
    if(!current||!materials)throw Error('Stage a valid model')
    const swap=new Replacement<Model>(),valid=materials
    const old=await assembly({key:'field',level:0},valid,ctx.signal)
    let late!:(model:Model)=>void
    swap.start(0,()=>new Promise(resolve=>{late=resolve}))
    for(const t of [8,10,18])swap.advanceTo(t)
    let ready!:Promise<Model>
    swap.start(19,signal=>ready=assembly({key:'field',level:1},valid,signal))
    await ready
    late(old)
    await Promise.resolve()
    const result={trace:swap.trace,current:swap.current?.details.level,stale:!!old.root.parent}
    swap.dispose()
    return result
  }
  function dispose(){
    controller?.abort()
    current?.release()
    current=undefined
    materials?.release()
    materials=undefined
    table.removeFromParent()
    table.geometry.dispose()
    table.material.dispose()
    white.dispose()
    target.dispose()
    frames.clear()
  }
  return {keys,stage,draw,stall,dispose}
}
