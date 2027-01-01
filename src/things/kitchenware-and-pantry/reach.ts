import {Vector3,Box3,Ray,type Object3D} from 'three'
import {createInventory,itemId,type Batch} from '../inventory-and-ownership/index.ts'
import {pickups} from '../pick-up-and-hold/thing.ts'
import {space} from '../held-props-and-grips/impact.ts'
import type {Context} from '../feature-modules/index.ts'
import type {transfers} from './transfer.ts'
import {unit} from './index.ts'
import {fixed} from '../localized-text-system/screen.ts'

export function reach(ctx:Context,api:ReturnType<typeof transfers>,root:Object3D,mode:string,generation:number){
 const pickup=pickups.get(ctx.city)!,issuer='pantry-lab',key='tin-1',id=itemId(issuer,key)
 const {player:p,controls}=ctx,start=p.elapsed,r=unit(key)
 const where=space(ctx),pos=root.getWorldPosition(new Vector3())
 const pane=new Box3().setFromCenterAndSize(pos.clone().lerp(new Vector3(p.x,p.y+1.374,p.z),.5),new Vector3(1,1,.004))
 const owner=['borrow','deny','take'].includes(mode)?'home':'player'
 const def={kind:r.form,size:r.size,mass:r.mass,hands:1 as const,use:issuer}
 const units:Batch['units']=[{key,owner,def,permitted:mode==='borrow'?['player']:[],
  place:{...where,level:where.level+Number(mode==='level'),anchor:'shelf',xyz:pos.toArray(),q:root.getWorldQuaternion(root.quaternion.clone()).toArray()}}]
 if(mode==='occupied')for(const slot of ['left','right'] as const)units.push({key:slot,owner,def,place:{actor:'player',slot}})
 let graph=createInventory(),fault=0
 graph.register(issuer,1,{units})
 const events:unknown[]=[]
 const off=pickup.subscribe({id},e=>events.push({...e,time:Math.round((e.time-start)*1000)}))
 const bind=()=>api.bind(pickup,{issuer,id,key,root,generation,inventory:graph,promptText:fixed('interaction.prompt.pick-up-tin'),
  minute:()=>720,mayTake:()=>mode==='take',available:()=>!ctx.signal.aborted&&mode!=='pane',
  support:{kind:'shelf',top:pos.y},revision:()=>1,residual:()=>fault,
  blocked:box=>mode==='pane'&&box.intersectsBox(pane),
  arm:(a,b,radius)=>{
   if(mode!=='pane')return false
   const box=pane.clone().expandByScalar(radius)
   const hit=new Ray(a,b.clone().sub(a).normalize()).intersectBox(box,new Vector3())
   return box.containsPoint(a)||!!hit&&hit.distanceTo(a)<=a.distanceTo(b)
  }})
 let remove=bind()
 function sample(){
  const u=graph.get(id)!
  return {id,owner:u.owner,holder:u.holder,place:u.place,thefts:u.thefts,held:graph.held('player').map(v=>v.id),
   events,fit:pickup.lastFit,position:root.getWorldPosition(new Vector3()).toArray(),offer:api.preview('player',id),
   winner:controls.arbitration?.service.current().interact?.key}
 }
 return {sample,touch(){controls.arbitration!.service.tap(0,0,'touch','pantry')?.(0,0)},
  fault(){fault=.02},reload(){
   const data=JSON.parse(JSON.stringify(graph.save()))
   remove();graph=createInventory(data);remove=bind()
   return sample()
  },dispose(){remove();off()}}
}
