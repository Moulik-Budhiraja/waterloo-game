import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {loadLevel} from '../asset-pipeline/index.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'
import type {station,Site} from './station.ts'
import {item} from './catalogue.ts'

type State=ReturnType<ReturnType<typeof station>['state']>
type Level=Awaited<ReturnType<typeof loadLevel>>
export async function animate(model:Level,asset:Definition['asset'],release:(()=>void)[]){
 const updates:((a:State)=>void)[]=[]
 const gas=asset.model.startsWith('gas-')
 if(gas||asset.model.startsWith('kettle-')){
   const accessory=(await new GLTFLoader().loadAsync('/assets/things/'+item+'/cook.glb')).scene
   const pan=new T.Group(),bottle=new T.Group(),flame=new T.Group(),children:T.Mesh[]=[]
   accessory.traverse(o=>{if(o instanceof T.Mesh)children.push(o)})
   for(const mesh of children){
     if(/^(cylinder|base|shoulder|collar|valve)/.test(mesh.name))bottle.add(mesh)
     else if(mesh.name.startsWith('jet'))flame.add(mesh)
     else pan.add(mesh)
     release.push(()=>{mesh.geometry.dispose();for(const m of [mesh.material].flat())m.dispose()})
   }
   bottle.position.set(0,.09,-.08);model.scene.add(bottle)
   updates.push(a=>{bottle.visible=gas&&!!a.source})
   for(const i of gas?[0,2]:[1]){
     const slot='cook-'+i,food=pan.clone(),jets=flame.clone()
     food.position.set((i-1)*.13,gas?.904:.764,0);jets.position.set((i-1)*.13,.85,0)
     model.scene.add(food,jets)
     updates.push(a=>{
       const cooked=a.cooked.includes(slot)
       food.visible=cooked||a.portions.includes(slot)
       for(const m of food.children)m.visible=m.name==='raw'?!cooked:/^(meal|sear)/.test(m.name)?cooked:true
       jets.visible=gas&&a.active.includes('knob-'+i)
     })
   }
 }
 for(const [key,obj] of model.parts){
   if(key==='runner')updates.push(a=>{obj.position.y=-.22*(1-a.fraction)})
   if(key.startsWith('rib-'))updates.push(a=>{
     const start=5*Math.PI/180,angle=start+(Math.atan2(1350,340)-start)*a.fraction
     const r=Math.sin(angle)*Math.hypot(1350,340)/1350,h=Math.cos(angle)*Math.hypot(1350,340)/340
     obj.scale.set(r,h,r);obj.position.y=2.39*(1-h)
   })
   if(key.startsWith('pad-'))updates.push(a=>{
     const weight=a.jobs.find(j=>key==='pad-'+j.point.at(-1))?.weight??0
     obj.scale.y=1-.015*weight/.08;obj.position.y=.31*(1-obj.scale.y)
   })
   const hinge=['lid','handle','disc'].includes(key)
   const center=hinge?asset.parts.find(p=>p.id==='lid')?.pivot:/^(knob|vent)/.test(key)?asset.sockets.find(s=>s.id===key+'-touch')?.center:undefined
   if(center){
     const pivot=new T.Vector3(...center),offset=pivot.clone()
     updates.push(a=>{
       if(hinge)obj.rotation.x=-Math.PI/2*a.fraction
       else obj.rotation.z=a.active.includes(key)||key==='vent'&&a.vent?-Math.PI/3:0
       obj.position.copy(pivot).sub(offset.copy(pivot).applyQuaternion(obj.quaternion))
     })
   }
   if(/^(emitter|bed|burner-)/.test(key))obj.traverse(o=>{
     if(!(o instanceof T.Mesh))return
     const m=o.material=o.material.clone();m.name=key+'-lit'
     m.emissive.set(key==='bed'?0xec6434:key==='emitter'?0xf49139:0x579bd4)
     release.push(()=>m.dispose())
     updates.push(a=>{m.emissiveIntensity=2*(a.glow[key==='bed'?'vent':key==='emitter'?'knob':key.replace('burner-','knob-')]??0)})
   })
 }
 return (a:State)=>{for(const fn of updates)fn(a)}
}

export async function prepare(site:Site,signal:AbortSignal){
 const {asset,data}=site.definition,model=await loadLevel(asset,data.variant,0,signal)
 const cleanup=[model.release]
 function dispose(){model.scene.removeFromParent();while(cleanup.length)cleanup.pop()!()}
 try{
   signal.throwIfAborted()
   const update=await animate(model,asset,cleanup)
   signal.throwIfAborted()
   model.scene.position.fromArray(site.placement.place.xyz);model.scene.quaternion.fromArray(site.placement.place.q)
   return {root:model.scene,update,dispose}
 }catch(e){dispose();throw e}
}
