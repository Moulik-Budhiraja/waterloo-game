import {atlas} from './atlas.ts'
import {Group,Mesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {listMotions,registerFamily,prepareMotion,type Lease} from '../everyday-motion-library/index.ts'
import {selectMotion} from '../everyday-motion-library/rhythm.ts'
import {batches} from './batch.ts'
import {owner} from './kit.ts'

const path='/assets/things/'+owner+'/'
export async function motion(action:string,id:string,months:number,signal:AbortSignal,slot?:number){
  const family='break-'+action
  if(!listMotions(r=>r.key.startsWith(owner+'/'+family+'/')).length){
    const data=await (await fetch(path+family+'/manifest.json',{signal})).json()
    signal.throwIfAborted();registerFamily(data)
  }
  const request=selectMotion({family,id,slot,locked:true,months,signal})
  if('refusal' in request)throw Error(request.refusal)
  const lease=await prepareMotion(request.key,request.revision,signal)
  if(signal.aborted)lease.release()
  signal.throwIfAborted()
  return lease
}
export function assets(ctx:Context){
  async function load(signal:AbortSignal){
    const resources=new Set<{dispose():void}>()
    const add=(resource:{dispose():void})=>signal.aborted?resource.dispose():resources.add(resource)
    signal.addEventListener('abort',()=>resources.forEach(r=>r.dispose()),{once:true})
    const [kit,ink]=await Promise.all([
      new GLTFLoader().loadAsync(path+'kit.glb').then(({scene})=>{
        scene.traverse(o=>{if(o instanceof Mesh){add(o.geometry);add(o.material)}})
        return scene
      }),
      atlas(ctx,signal).then(t=>{add(t);return t})])
    signal.throwIfAborted()
    const batch=batches(ink)
    add(batch);ctx.scene.add(batch.group)
    return {kit,ink,batch}
  }
  let pending:ReturnType<typeof load>|undefined,ctrl:AbortController|undefined
  let users=0
  async function acquire(signal:AbortSignal){
    signal.throwIfAborted()
    users++
    if(!pending){
      ctrl=new AbortController()
      pending=load(ctrl.signal)
    }
    signal.addEventListener('abort',()=>{
      if(!--users){ctrl?.abort();pending=undefined}
    },{once:true})
    const {kit,ink,batch}=await pending
    signal.throwIfAborted()
    const copy=kit.clone()
    // The ember is the only original material mutated by the performance.
    const coal=copy.getObjectByName('coal') as Mesh
    if(Array.isArray(coal.material))throw Error('Invalid ember material')
    const ember=coal.material=coal.material.clone()
    signal.addEventListener('abort',()=>ember.dispose(),{once:true})
    return {copy,ink,batch}
  }
  const visible=new Set<Group>()
  let current:ReturnType<typeof batches>|undefined
  function show(root:Group,batch:ReturnType<typeof batches>,signal:AbortSignal){
    current=batch
    visible.add(root)
    signal.addEventListener('abort',()=>{visible.delete(root);if(!visible.size)current=undefined},{once:true})
  }
  function draw(){
    if(!current)return
    current.reset()
    for(const group of visible)current.add(group)
    current.publish(ctx.camera)
  }
  return {acquire,show,draw}
}
export async function prepare(actions:string[],actor:string,months:number,signal:AbortSignal){
  const leases=new Map<string,Lease>()
  await Promise.all(actions.map(async action=>{
    const lease=await motion(action,actor,months,signal)
    signal.addEventListener('abort',()=>lease.release(),{once:true})
    leases.set(action,lease)
  }))
  return leases
}
