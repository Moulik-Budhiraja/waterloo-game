import type {Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {InstancedBufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, type WebGLRenderer} from 'three'

type Meter = {
  attach(id:string,signal:AbortSignal,fixture:(renderer:WebGLRenderer)=>void):()=>void
  ready():void
}
export default {
  id:'performance-budget',
  setup(ctx){
    if(!['127.0.0.1','localhost'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa')||!('__take' in window))return {}
    const meter=(window as Window & {budgetMeter?:Meter}).budgetMeter
    if(!meter)return {}
    const remove=registerCapture(ctx.id,{ready:async()=>meter.ready()})
    ctx.onCleanup(remove)
    ctx.onCleanup(meter.attach(ctx.id,ctx.signal,renderer=>{
      const geometry=new InstancedBufferGeometry()
      geometry.instanceCount=4
      geometry.setAttribute('position',new Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
      geometry.setIndex([0,1,2,0,2,3])
      const material=new MeshBasicMaterial({colorWrite:false,depthWrite:false})
      const mesh=new Mesh(geometry,material)
      mesh.frustumCulled=false
      const clear=renderer.autoClear
      try{
        renderer.autoClear=false
        renderer.render(mesh,ctx.camera)
        renderer.render(mesh,ctx.camera)
      }finally{
        renderer.autoClear=clear
        material.dispose()
        geometry.dispose()
      }
    }))
    return {}
  }
} satisfies Thing
