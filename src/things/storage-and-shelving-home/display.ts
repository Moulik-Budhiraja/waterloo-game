import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {loadLevel} from '../asset-pipeline/index.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'
import {family,type Recipe} from './catalogue.ts'
import type {station} from './station.ts'

type State=ReturnType<ReturnType<typeof station>['inspect']>
export async function display(level:Awaited<ReturnType<typeof loadLevel>>,recipe:Recipe,state:State,tub:Definition,signal:AbortSignal){
 const group=new T.Group(),resources=new Set<{dispose:()=>void}>()
 const sync:((s:State)=>void)[]=[]
 function release(){group.removeFromParent();for(const r of resources)r.dispose()}
 try{
  const response=await fetch('/assets/things/'+family+'/goods.glb',{signal})
  if(!response.ok)throw Error('Missing stock')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  scene.traverse(o=>{if(o instanceof T.Mesh){resources.add(o.geometry);for(const m of [o.material].flat())resources.add(m);o.castShadow=o.receiveShadow=true}})
  signal.throwIfAborted()
  for(const obj of level.parts.values()){
   if(!(obj instanceof T.Mesh))continue
   const geom=obj.geometry,rest=geom.toNonIndexed()
   const next=rest.clone()
   obj.geometry=next;resources.add(geom);resources.add(rest)
   const costs=recipe.files['square-l0.glb'][2]
   for(const [id,,,mat,,parent] of recipe.parts){
    if(mat!==obj.material.name)continue
    const part=parent??id,slot=recipe.bays.findIndex(b=>b[0]===id)
    if(!state.parts[part]&&slot<0)continue
    const [start,count]=costs[id]
    sync.push(s=>{
     const pose=s.parts[part],rotation=new T.Quaternion().fromArray(pose?.rotation??[0,0,0,1])
     const translation=new T.Vector3(...pose?.center??[0,0,0])
     const v=new T.Vector3()
     for(let i=start*3;i<(start+count)*3;i++){
      v.fromBufferAttribute(rest.attributes.position,i).applyQuaternion(rotation).add(translation)
      if(slot>=0&&s.cp[slot]===0)v.setScalar(0)
      next.attributes.position.setXYZ(i,v.x,v.y,v.z)
      v.fromBufferAttribute(rest.attributes.normal,i).applyQuaternion(rotation)
      next.attributes.normal.setXYZ(i,v.x,v.y,v.z)
     }
     next.attributes.position.needsUpdate=next.attributes.normal.needsUpdate=true
     next.boundingSphere=null
    })
   }
  }
  const copy=(key:string)=>scene.getObjectByName(key)!.clone()
  for(const [i,g] of state.goods.entries()){
   let node:T.Object3D
   if(g.kind==='tub'){
    const bin=await loadLevel(tub.asset,'square',0,signal)
    resources.add({dispose:bin.release});signal.throwIfAborted()
    node=bin.scene
    node.traverse(o=>{if(o instanceof T.Mesh){o.material.transparent=true;o.material.opacity=.35;o.material.depthWrite=false}})
    if(g.children.length){const kit=copy('hobby0');kit.position.y=.055;node.add(kit)}
   }else node=copy(g.kind+(g.kind==='saucer'?0:g.pattern))
   if(g.kind==='book')node.scale.set(g.size[0]/25,g.size[1]/180,g.size[2]/110)
   group.add(node)
   sync.push(s=>{
    const item=s.goods[i],place=item.place
    node.visible=item.stored||'xyz' in place
    node.position.fromArray(item.center)
    if('xyz' in place)node.position.fromArray(place.xyz).y+=item.size[1]/2000
    if(item.kind==='tub')node.position.y-=.14
   })
  }
  const books=state.goods.filter(g=>g.kind==='book')
  if(books.length)for(const sign of [-1,1]){
   const b=sign<0?books[0]:books.at(-1)!,stop=copy('stop')
   stop.position.set(b.center[0]+sign*(b.size[0]/2000+.0065),b.center[1]-b.size[1]/2000,b.center[2])
   group.add(stop)
  }
  level.scene.add(group)
  return {update:(s:State)=>sync.forEach(fn=>fn(s)),release}
 }catch(e){release();throw e}
}
