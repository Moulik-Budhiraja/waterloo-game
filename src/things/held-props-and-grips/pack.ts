import {reflectedProps} from '../../vehicle-reflections.ts'
import {BufferAttribute,Group,Matrix4,Mesh,MeshStandardMaterial,SkinnedMesh,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Grips,Sweep} from './index.ts'
import {families,webbing} from './families.ts'
import {point,rotation} from './profiles.ts'
import {space} from './impact.ts'

// Suppress the exact triangles isolated by loads.py, including the non-slot-5
// trim. Never mutate shared geometry or the original skin's vertex ordering.
export function separatePack(avatar:Object3D,kit:Object3D,restore:(()=>void)[]){
  const keys=new Set<string>()
  const key=(a:BufferAttribute,i:number)=>[a.getX(i),a.getY(i),a.getZ(i)].map(n=>Math.round(n*1e6)).join(',')
  for(const name of ['Shell','WebL','WebR']){
    const a=(kit.getObjectByName(name) as Mesh).geometry.getAttribute('position') as BufferAttribute
    for(let i=0;i<a.count;i++)keys.add(key(a,i))
  }
  let removed=0
  avatar.traverse(obj=>{
    if(!(obj instanceof SkinnedMesh))return
    const original=obj.geometry,a=original.attributes.position,ix=original.index
    if(!ix)return
    const kept:number[]=[]
    for(let i=0;i<ix.count;i+=3){
      const tri=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)]
      if(tri.every(j=>keys.has(key(a,j))))removed++
      else kept.push(...tri)
    }
    if(kept.length===ix.count)return
    const copy=original.clone()
    obj.geometry=copy.setIndex(kept)
    restore.push(()=>{obj.geometry=original;copy.dispose()})
  })
  const count=['Shell','WebL','WebR'].reduce((n,name)=>n+(kit.getObjectByName(name) as Mesh).geometry.index!.count/3,0)
  if(!removed||removed!==count)throw Error('Pack triangles '+removed+' / '+count)
  return removed
}

// While worn normally, the exact two straps and shell already follow Chest.
// Suppress those triangles only while the detached projection owns the draw.
export function bindPack(ctx:Context,s:Inventory,grips:Grips,sweep:Sweep){
  const id=itemId('city-property','pack'),token='worn/'+id
  const profile=families.find(v=>v.kind==='pack'&&v.variant==='default')!
  const haul=families.find(v=>v.kind==='pack'&&v.variant==='haul')!
  const {avatar,scene,player}=ctx
  const restore:(()=>void)[]=[]
  let model:Group|undefined
  const worn=()=>{
    const u=s.get(id)
    return !!u&&'actor' in u.place&&u.place.actor==='player'&&u.place.slot==='back'
  }
  const unmask=()=>{for(const undo of restore.splice(0).reverse())undo()}
  function sync(){
    if(!model)return
    if(worn()){model.removeFromParent();unmask();return}
    if(!restore.length)separatePack(avatar.model,model,restore)
    if(!model.parent){model.visible=false;scene.add(model);reflectedProps.add(model)}
  }
  ctx.onCleanup(s.subscribe({},e=>{if(e.ids.includes(id))sync()}))
  const remove=grips.register('city-daypack',1,[{...profile,variant:'student'}],async signal=>{
    const response=await fetch('/assets/things/held-props-and-grips/pack-student.glb',{signal})
    signal.throwIfAborted()
    if(!response.ok)throw Error('pack '+response.status)
    const bytes=await response.arrayBuffer()
    signal.throwIfAborted()
    const {scene:parts}=await new GLTFLoader().parseAsync(bytes,'')
    const release=()=>{
      if(model===parts){unmask();model=undefined}
      parts.removeFromParent()
      parts.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}})
    }
    if(signal.aborted||ctx.signal.aborted){release();throw Error('unloaded')}
    try{
      separatePack(avatar.model,parts,restore);unmask()
      parts.traverse(o=>{
        if(!(o instanceof Mesh))return
        o.material.dispose();o.material=new MeshStandardMaterial({vertexColors:true,roughness:.81})
        o.position.y-=1.271;o.castShadow=o.receiveShadow=true
      })
      model=parts;sync()
      return {release}
    }catch(error){unmask();release();throw error}
  })
  ctx.onCleanup(remove)
  function draw(){
    if(!model)return
    const u=s.get(id),h=avatar.body,time=player.elapsed
    if(!u)return
    if(worn()&&h&&!h.controlled&&avatar.group.visible){
      if(!grips.read(id))grips.begin({actor:'player',unit:id,token,owner:'pack',body:h,generation:h.generation,
        revision:u.revision,partRevision:1,profileRevision:1,variant:'student',time,mode:'worn',
        stance:ctx.city.life.seat?'seat':'walk',level:String(space(ctx).level),sweep})
      grips.finish(time)
      if(grips.read(id)?.phase==='fitted')grips.confirm(token,'worn')
    }else if('xyz' in u.place){
      const here=space(ctx),f=grips.flight(id)
      model.visible=u.place.room===here.room&&u.place.level===here.level&&u.place.city===here.city
      if(!model.visible)return
      if(f){
        const m=new Matrix4().fromArray(f.pose)
        model.position.copy(point(m));model.quaternion.copy(rotation(m))
      }else{model.position.fromArray(u.place.xyz);model.quaternion.fromArray(u.place.q)}
    }
  }
  return {id,profile,haul,root:()=>model,ready:()=>!!model,draw,
    sample:()=>model&&avatar.body&&worn()?{unit:id,pose:webbing(avatar.body)}:undefined}
}
