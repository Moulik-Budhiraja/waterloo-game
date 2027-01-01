import {Matrix4,Mesh,MeshStandardMaterial,type Object3D} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {hand,type Grips} from '../held-props-and-grips/index.ts'
import {sceneSweep} from '../held-props-and-grips/thing.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {kind,owner} from './press.ts'
import {asset} from './asset.ts'
import {finish} from '../makerspace-equipment/finish.ts'

// The project shop has no reflections, so a fully metallic face draws black.
// Keep enough diffuse light for the plate and its two holes to be read.
export function polish(scene:Object3D){
  const undo=finish(scene)
  scene.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial)o.material.metalness=.3})
  return undo
}

// Hand ownership survives room unload. Use a private draw of the same drilled
// mesh, never a second inventory unit or an independent use handler.
export function carry(ctx:Context,inv:Inventory,grips:Grips,seated:()=>string|undefined){
  let token:string|undefined,serial=0,model:Awaited<ReturnType<typeof loadLevel>>|undefined
  let loading=false
  let removeFinish:(()=>void)|undefined
  const sweep=sceneSweep(ctx)
  ctx.onCleanup(()=>{
    if(token)grips.cancel(token,'release')
    if(model)model.scene.add(model.parts.get('plate')!)
    removeFinish?.()
    model?.release()
  })
  return (time:number)=>{
    const body=ctx.avatar.body,item=inv.held('player').find(v=>v.def.kind===kind&&v.grip)
    if(!item||item.id===seated()||!body||body.controlled||body.released){
      if(token)grips.cancel(token,'release')
      return
    }
    if(!model){
      if(!loading){
        loading=true
        loadLevel(readAsset(asset),'pse',0,ctx.signal).then(result=>{
          if(ctx.signal.aborted){result.release();return}
          model=result;removeFinish=polish(result.scene)
        }).catch(error=>{if(!ctx.signal.aborted)console.warn(error)})
      }
      return
    }
    const mesh=model.parts.get('plate')!
    if(token){
      // Walking poses the body after the items update, so the newest solved
      // hand is the one from the previous frame.
      const last=body.history.at(-1)
      if(last)grips.finish(last.time)
      grips.finish(time)
      if(grips.read(item.id)?.phase==='fitted')grips.confirm(token,'carry')
      return
    }
    const handle=owner+'-'+ ++serial,palm=body.bones['Hand'+hand(item,'player')]
    const request={actor:'player',owner,body,unit:item.id,revision:item.revision,generation:body.generation,
      partRevision:1,profileRevision:1,token:handle,time,mode:'held' as const,kept:true as const,level:String(ctx.rooms.active?.level??0),
      stance:'walk',sweep,project:(pose:Matrix4)=>{
        // Ride the hand, which still moves this frame.
        if(mesh.parent!==palm)palm.add(mesh)
        pose.premultiply(palm.matrixWorld.clone().invert()).decompose(mesh.position,mesh.quaternion,mesh.scale)
      },detach:()=>{
        if(token===handle){mesh.removeFromParent();model?.scene.add(mesh);token=undefined}
      }}
    if(grips.begin(request).ok)token=handle
  }
}
