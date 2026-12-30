import type * as T from 'three'
import type {Materials} from '../material-library/resources.ts'
import {loadLevel} from '../asset-pipeline/index.ts'
import {upholster,type Cover} from './fabric.ts'
import type {Frame,Seating} from './index.ts'
import {chosen} from './visibility.ts'

type Model=ReturnType<typeof upholster>
type Attachment={
 id:string,frame:Frame,cover:Cover,width:number,scene:T.Scene,clear():boolean,
 prepare(model:Model):void,installed(model:Model):void,
 afterDecode?:()=>Promise<void>,refresh?:()=>Promise<boolean>
}
// The binding survives a visual refresh. Geometry and material loans are
// owned by the individual generation, including after cancellation.
export function stageView(owner:Seating,materials:Materials,q:Attachment){
 const def=owner.definition(q.frame),level=chosen(q.width)
 let model:Model
 return owner.stream.stage(q.id,{
  clear:q.clear,materials:q.refresh??(async()=> (await materials.ready).event==='materialsReady'),
  async decode(signal){
   const asset=await loadLevel(def.asset,'home',level,signal)
   try{
    await q.afterDecode?.()
    signal.throwIfAborted()
    model=upholster(asset,materials,q.cover)
    return {release(){model.mesh.removeFromParent();model.release()}}
   }finally{asset.release()}
  },
  commit(){
   q.prepare(model)
   q.scene.add(model.mesh)
   q.installed(model)
  }
 })
}
