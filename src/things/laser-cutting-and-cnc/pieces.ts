import {Group,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {hand} from '../held-props-and-grips/index.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {sample} from './path.ts'
import {surface} from './surface.ts'
import {toolpath} from './router.ts'
import {product,jig,panel,stocks,type Design} from './stencil.ts'

// Bind to the current hand bone or the inventory's world transform. No
// second item, placement, authority or pickup path for a changed holder.
export function pieces(ctx:Context,inv:Inventory,issued:(id:string)=>Design|undefined,
  prepare:()=>Promise<void>,templates:()=>Parameters<typeof surface>[1]|undefined){
  const residents=ctx.get<Residents>('resident-model')
  const ids=new Set<string>(),models=new Map<string,{group:Group,model:ReturnType<typeof surface>}>()
  let pending=false
  const scale=new Vector3()
  function remove(id:string){
    const obj=models.get(id)
    if(obj){obj.model.dispose();obj.group.removeFromParent();models.delete(id)}
  }
  function sync(id:string){
    const unit=inv.get(id)
    if(unit&&[product,jig,panel].includes(unit.def.kind)&&('xyz' in unit.place||'actor' in unit.place&&unit.grip))ids.add(id)
    else if(ids.delete(id))remove(id)
  }
  for(const item of inv.byProvider('crafting-system'))if([product,jig,panel].includes(item.def.kind))sync(item.id)
  ctx.onCleanup(inv.subscribe({},event=>event.ids.forEach(sync)))
  ctx.onCleanup(()=>{for(const id of models.keys())remove(id);ids.clear()})
  return ()=>{
    if(!ids.size)return
    const data=templates()
    if(!data){
      if(!pending){
        pending=true
        prepare().catch(error=>{if(!ctx.signal.aborted)console.warn('Stencil profiles',error)})
      }
      return
    }
    for(const id of ids){
      const unit=inv.get(id)
      if(!unit)continue
      const {place}=unit
      let obj=models.get(id)
      if(!obj){
        const shape=issued(id)
        if(!shape)continue
        const group=new Group(),model=surface(group,data)
        if(shape.kerf===10)model.routed(toolpath(shape)(30,false),shape,false,false,true,true)
        else model.draw(sample(30,false,shape.opening,stocks.find(s=>s.material===shape.material)),false,false,true,true,true)
        obj={group,model};models.set(id,obj)
      }
      const {group}=obj
      group.visible=false
      if('actor' in place){
        const side=hand(unit,place.actor)
        if(!side)continue
        const person=place.actor==='player'?ctx.avatar:ctx.people.selected.find(r=>residents.resolve('city',r.id)===place.actor)?.actor?.person
        const bone=person?.body?.bones['Hand'+side]
        if(!bone){group.removeFromParent();continue}
        if(group.parent!==bone)bone.add(group)
        bone.getWorldScale(scale)
        group.scale.set(1,1,1).divide(scale)
        group.position.set(0,-.055/scale.y,0)
        group.quaternion.identity()
        group.visible=true
      }else if('xyz' in place){
        const where=space(ctx)
        if(place.room!==where.room||place.city!==where.city||place.level!==where.level)continue
        if(group.parent!==ctx.scene)ctx.scene.add(group)
        group.scale.setScalar(1)
        group.position.fromArray(place.xyz)
        group.quaternion.fromArray(place.q)
        group.visible=true
      }
    }
  }
}
