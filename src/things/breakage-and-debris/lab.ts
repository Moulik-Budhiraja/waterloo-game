import {Box3,Group,Mesh,MeshStandardMaterial,Vector3,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bind,registerCost,scope} from '../performance-budget/index.ts'
import {field,type Options,type Command} from './field.ts'

export const breakageLabs=new WeakMap<object,ReturnType<typeof lab>>()
export function lab(ctx:Context){
 const group=new Group(),objects=new Map<string,Mesh>()
 const {scene,player,camera,id}=ctx
 let trial:ReturnType<typeof field>|undefined,token=0,control=false,replay:unknown
 const origin=new Vector3()
 function clear(){
  token++;trial?.dispose();trial=undefined
  for(const m of objects.values()){
   m.geometry.dispose()
   ;(m.material as MeshStandardMaterial).dispose()
  }
  objects.clear();group.clear();group.removeFromParent()
 }
 async function reset(options:Options={}){
  clear()
  const generation=token
  const asset=await new GLTFLoader().loadAsync('/assets/campus-bench.glb')
  const source=asset.scene.getObjectByName('TableTimber') as Mesh
  try{
   ctx.signal.throwIfAborted()
   if(generation!==token)throw Error('stale field')
   origin.set(player.x,player.y,player.z)
   group.position.copy(origin)
   const sizes:Record<string,number[]>={plate:[10,.1,10],anchor:[1.2,.2,.5],board:[1.2,.2,.5],cube:[.2,.2,.2]}
   const size=new Box3().setFromBufferAttribute(source.geometry.attributes.position as import('three').BufferAttribute).getSize(new Vector3())
   const original=(source.material as MeshStandardMaterial).color.clone()
   for(const [name,dims] of Object.entries(sizes)){
    const mesh=new Mesh(source.geometry.clone().center(),(source.material as MeshStandardMaterial).clone())
    mesh.scale.fromArray(dims).divide(size)
    mesh.visible=false;mesh.castShadow=mesh.receiveShadow=true
    bind(id,mesh.geometry,'timber');bind(id,mesh.material,'finish')
    objects.set(name,mesh);group.add(mesh)
   }
   trial=field(options,(name,state,finish)=>{
    const m=objects.get(name)!
    m.visible=!!state
    if(!state)return
    m.position.fromArray(state.position);m.quaternion.fromArray(state.orientation!)
    ;(m.material as MeshStandardMaterial).color.copy(original).multiplyScalar(finish)
   })
   scene.add(group);trial.present()
   return trial.snapshot()
  }catch(error){if(generation===token)clear();throw error}
  finally{
   asset.scene.traverse(o=>{
    if(o instanceof Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}
   })
  }
 }
 function advance(tick:number){return scope(id,'field',()=>trial!.advance(tick))}
 const api={get ready(){return !!trial},reset,fixture:reset,advance,
  schedule:(c:Command)=>trial!.schedule(c),snapshot:()=>trial!.snapshot(),trace:()=>trial!.trace(),
  fault:(kind:'missing'|'duplicate')=>trial!.fault(kind),dispose:clear}
 function attach(render:()=>void,renderer:WebGLRenderer){
  return {...api,get ready(){return !!trial},record(wide=false){
   const save=camera.clone(),tick=trial!.snapshot().tick
   try{
    camera.fov=wide?70:55
    if(wide){
     camera.position.set(8+Math.min(1,tick/120),8,7).add(origin)
     camera.lookAt(origin.clone().add(new Vector3(0,1,-5)))
    }
    camera.updateProjectionMatrix();render()
    return renderer.domElement.toDataURL('image/jpeg',.92)
   }finally{camera.copy(save)}
  }}
 }
 ctx.onCleanup(clear)
 ctx.onCleanup(registerCapture(id,{
  prepare:async params=>{await reset((params??{}) as Options);return params??{}},
  async ready(){if(!trial)throw Error('field not ready')},
  observe:()=>control?replay:trial?JSON.parse(JSON.stringify(trial.snapshot())):null,dispose:clear
 }))
 ctx.onCleanup(registerCost(id,{cases:['field'],peak:64,resources:['timber','finish'],batches:['field'],
  active:()=>[...objects].filter(([,m])=>m.visible).map(([name])=>name),
  control(){control=true;group.visible=false;return ()=>{control=false;group.visible=true;replay=undefined}},
  replay(_,data){replay=data}
 }))
 return {attach}
}
