import {caption,original} from '../localized-text-system/controls.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Mesh,type Scene} from 'three'
import type {Room} from '../../room.ts'
import type {ActionPoint} from '../../actions.ts'
import type {setup} from './thing.ts'

export async function install(world:ReturnType<typeof setup>,scene:Scene,r:Room,kind:'sofa'|'bed',x:number,z:number,yaw:number,signal:AbortSignal){
  const {scene:model}=await new GLTFLoader().loadAsync('/assets/things/furniture-interactions/'+kind+'.glb')
  const parts:ActionPoint[]=[]
  const unregister:(()=>void)[]=[]
  let disposed=false
  function dispose(){
    if(disposed)return
    disposed=true
    for(const off of unregister)off()
    model.removeFromParent()
    for(const list of r.activity.points.cells.values())for(const p of parts){
      const i=list.indexOf(p)
      if(i>=0)list.splice(i,1)
    }
    model.traverse(m=>{if(m instanceof Mesh){
      m.geometry.dispose()
      for(const mat of [m.material].flat())mat.dispose()
    }})
  }
  if(signal.aborted){dispose();signal.throwIfAborted()}
  model.rotation.y=yaw;model.position.set(x,r.y,z)
  const centre={x,y:r.y,z,seat:yaw,label:'',radius:1.77}
  const quilt=model.getObjectByName('Quilt')
  if(quilt){quilt.scale.y=.17;quilt.position.y=.46661}
  function add(dx:number,target:string){
    const q=r.activity.seat(x+Math.cos(yaw)*dx,r.y,z-Math.sin(yaw)*dx,yaw)
    if(target==='lie')Object.assign(q,caption(original('Lie down')))
    parts.push(q)
    unregister.push(world.register(q,{kind,centre,target,quilt}))
    return q
  }
  if(kind==='bed')add(0,'lie')
  else{
    const left=add(.48,'right'),right=add(-.48,'left')
    left.right=right;right.left=left
    add(0,'lie')
  }
  scene.add(model)
  return {parts,dispose,quilt}
}
