import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from './index.ts'

export type Owner=Pick<Context,'onCleanup'|'signal'>
type Place=(parent:T.Object3D,clone:T.Object3D)=>void
type Attach=(room:T.Object3D,place:Place)=>void

// Only resources from the private GLB belong to this installer.
function release(model:T.Object3D){
  const resources=new Set<T.BufferGeometry|T.Material|T.Texture>()
  model.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    resources.add(o.geometry)
    for(const material of [o.material].flat()){
      resources.add(material)
      for(const value of Object.values(material))if(value instanceof T.Texture)resources.add(value)
    }
  })
  for(const resource of resources)resource.dispose()
}

export function fitting(url:string,immediate=false){
  const installed=new WeakMap<T.Object3D,Promise<void>>()
  return (key:T.Object3D,rooms:T.Object3D|undefined,prepare:(model:T.Group)=>Attach,owner?:Owner)=>{
    const existing=installed.get(key)
    if(existing)return existing
    const observers=new Map<T.Object3D,()=>void>()
    const owned=new Map<T.Object3D,T.Object3D[]>()
    let model:T.Group|undefined
    const current=()=>installed.get(key)===pending&&!owner?.signal.aborted
    function detach(room:T.Object3D){
      const roots=owned.get(room)
      owned.delete(room)
      for(const root of roots??[])root.removeFromParent()
    }
    function dispose(){
      if(installed.get(key)!==pending)return
      installed.delete(key)
      for(const remove of observers.values())remove()
      observers.clear()
      for(const room of owned.keys())detach(room)
      if(model)release(model)
    }
    function listen(group:T.Object3D,add:()=>void,remove:(event:T.Object3DEventMap['childremoved'])=>void){
      group.addEventListener('childadded',add)
      group.addEventListener('childremoved',remove)
      observers.set(group,()=>{
        group.removeEventListener('childadded',add)
        group.removeEventListener('childremoved',remove)
      })
    }
    async function load(){
      const {scene}=await new GLTFLoader().loadAsync(url)
      if(!current()){release(scene);return}
      model=scene
      const attach=prepare(scene)
      function prune(){
        for(const room of owned.keys()){
          if(!room.parent||(rooms?room.parent!==rooms:room.parent.parent!==key))detach(room)
        }
      }
      function observe(group:T.Object3D){
        const checked=new Set<T.Object3D>()
        let queued=false
        const scan=()=>{
          queued=false
          if(!current()||!observers.has(group))return
          // Three appends children, so the rooms already checked form a prefix after removals.
          for(let i=checked.size;i<group.children.length;i++){
            const room=group.children[i]
            checked.add(room)
            if(owned.has(room))continue
            attach(room,(parent,clone)=>{
              const roots=owned.get(room)??[]
              owned.set(room,roots)
              roots.push(clone)
              parent.add(clone)
            })
          }
        }
        // Let sibling listeners finish adding mounts. Nested events can clear Three's reused child field.
        listen(group,immediate?scan:()=>{
          if(queued)return
          queued=true
          queueMicrotask(scan)
        },({child})=>{
          if(child)checked.delete(child)
          else for(const room of checked)if(room.parent!==group)checked.delete(room)
          prune()
        })
        scan()
      }
      if(rooms)observe(rooms)
      else{
        const sync=()=>{
          for(const [group,remove] of observers)if(group!==key&&group.parent!==key){
            remove()
            observers.delete(group)
          }
          prune()
          for(const group of key.children)if(!observers.has(group))observe(group)
        }
        listen(key,sync,sync)
        sync()
      }
    }
    const pending=load().catch(error=>{dispose();throw error})
    installed.set(key,pending)
    owner?.onCleanup(dispose)
    return pending
  }
}
