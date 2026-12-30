import {SkinnedMesh,Vector3,type Mesh} from 'three'
import {TakeoutBox} from '../../lazeez-food.ts'
import {smooth} from '../../geo.ts'
import type {Product} from '../../actions.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {orderProfile} from '../held-props-and-grips/orders.ts'
import {foodSpace} from './live.ts'
import type {FoodItems} from './index.ts'
import type {Live} from './live.ts'
import {recipe,condition} from './state.ts'
import {physical} from './catalogue.ts'

// Keep the existing hand object for wrist, fork, stroke, gift and hit owners.
// Disable only its food passes, retaining all attachments and the model cache.
const handVertices=new WeakMap<SkinnedMesh,number[]>()
const supportHeight:NonNullable<TakeoutBox['supportHeight']>=(actor,x,z)=>{
 const model=actor.model
 actor.group.updateWorldMatrix(true,true)
 const inverse=actor.group.matrixWorld.clone().invert(),point=new Vector3()
 let top=-Infinity
 model.traverse(o=>{
  if(!(o instanceof SkinnedMesh))return
  let indices=handVertices.get(o)
  if(!indices){
   const hand=o.skeleton.bones.indexOf(actor.bones.HandL),index=o.geometry.attributes.skinIndex
   indices=[]
   for(let n=0;n<index.count;n++)if(index.getX(n)===hand)indices.push(n)
   handVertices.set(o,indices)
  }
  const local=inverse.clone().multiply(o.matrixWorld)
  for(const n of indices){
   o.getVertexPosition(n,point).applyMatrix4(local)
   if(Math.abs(point.x-x)<.1105&&Math.abs(point.z-z)<.0795)top=Math.max(top,point.y)
  }
 })
 return Number.isFinite(top)?top:undefined
}
// The existing stroke mesh runs from the rear row to the front. Only
// shorten the five lines in the row which lost its left quadrant.
const strokes=new WeakMap<TakeoutBox,{left:number,x:number[]}>()
function clip(box:TakeoutBox,left:number){
 const points=box.sauce.geometry.attributes.position
 let original=strokes.get(box)
 if(!original){
  original={left:4,x:Array.from({length:points.count},(_,i)=>points.getX(i))}
  strokes.set(box,original)
 }
 if(original.left===left)return
 for(let n=0;n<points.count;n++){
  const x=original.x[n],short=left===1||left===3&&n>=points.count/2
  points.setX(n,short?x*.5+.0415:x)
 }
 points.needsUpdate=true
 original.left=left
}
function replace(mesh:Mesh){
 const mask=mesh.layers.mask,box=mesh instanceof TakeoutBox?mesh:undefined
 mesh.layers.mask=0
 if(box){box.food.layers.mask=0;box.supportHeight=supportHeight}
 return ()=>{
  mesh.layers.mask=mask
  if(box){
   delete box.supportHeight
   clip(box,4);box.food.layers.mask=mask;box.sauce.position.setScalar(0)
  }
 }
}
type Slot={pending:Promise<unknown>,object?:Mesh,restore?:()=>void,last?:string}
export function drawings(ctx:Context,service:FoodItems,live:Live){
 const {city,player:p}=ctx,{life,state}=city
 const i=ctx.get<Inventory>('inventory-and-ownership')
 const slots=new Map<string,Slot>()
 const trays=new Set<typeof life.hands>()
 const release=(id:string,s:Slot)=>{s.restore?.();service.release(id);slots.delete(id)}
 ctx.onCleanup(()=>{for(const [id,s] of slots)release(id,s);for(const hands of trays)hands.plate=false})
 function draw(){
  const book=state.data.property!,keep=new Set<string>(),where=foodSpace(ctx)
  for(const hands of trays)hands.plate=false
  trays.clear()
  for(const row of live.journal.active()){
   const id=row.id,unit=i.get(id)!,place=unit.place
   const player=book.food===id&&life.product&&unit.grip
   if(player&&life.hotLines!==row.lines)life.hotLines=row.lines
   const hands=player?life.hands:row.recipient===undefined?undefined:city.meals.get(row.recipient)?.hands
   const ground='xyz' in place&&place.room===where.room&&place.city===where.city&&place.level===where.level&&
    (place.anchor===JSON.stringify(['waste',row.from??row.id])||place.support)?place:undefined
   const moving=ctx.physics.bodies?.throws?.mesh(row.from??id)
   const flying=moving||!!row.flight&&!('solver' in row.flight)&&city.projectile?.mesh
   const plate=recipe(row.key).form==='plate'
   const mesh=flying||hands?.held
   if(!flying&&!(mesh&&unit.grip&&(mesh===hands?.models.get(unit.def.kind as Product)||plate&&mesh===hands?.models.get('half')))&&!ground)continue
   // Retain the borrowed serving across the spent -> shell ID change.
   const visual=moving?row.from??id:id
   keep.add(visual)
   let slot=slots.get(visual)
   if(!slot){
    slot={pending:service.ready(visual,1).catch(error=>{
     if(error.name!=='AbortError')console.warn('Unavailable serving',id,error)
    })}
    slots.set(visual,slot)
   }
   const model=service.current(visual)?.value
   if(!model)continue
   if(plate&&hands&&unit.grip){hands.plate=true;trays.add(hands)}
   const u=live.journal.readUnit(id)!,r=recipe(u.key),left=Math.ceil(r.count*u.left/u.count)
   const root=model.root
   const t=p.elapsed-life.started,lift=player&&life.motion==='eat'?smooth(.08,.57,t)*smooth(1.462,.994,t):0
   if(mesh){
    if(mesh!==slot.object||root.parent!==mesh){
     slot.restore?.();slot.restore=replace(mesh);slot.object=mesh
     mesh.add(root)
    }
    if(moving)root.position.copy(moving.userData.servingOffset)
    else if(flying&&(r.form==='takeout'||plate))root.position.set(0,-.035,0)
    else if(mesh instanceof TakeoutBox){
     root.position.set(0,-.035,0)
     mesh.food.scale.setScalar(1)
     clip(mesh,left)
     mesh.sauce.position.set(0,.002,0)
     if(left<=2)mesh.sauce.geometry.setDrawRange(0,mesh.perLine*Math.min(5,u.lines))
    }else{
     const grip=physical(r,left).grip
     const patch=orderProfile(unit.def.kind as Product).patches.R.point
     root.position.set(patch[0]-grip[0]/1000,patch[1]-grip[1]/1000,patch[2]-grip[2]/1000)
     if(r.drink&&lift){
      const lip=model.sockets.find(s=>s.id==='lip')?.center
      if(lip){
       const target=unit.def.kind==='drink'?[0,.135,.022]:unit.def.kind==='tea'?[.011,.159,-.004]:[0,.078,.048]
       root.position.lerp(new Vector3(...target).sub(new Vector3(...lip)),lift)
      }
     }
    }
   }else if(ground){
    if(root.parent!==ctx.scene){
     slot.restore?.();slot.restore=slot.object=undefined
     ctx.scene.add(root)
    }
    root.position.set(...ground.xyz);root.quaternion.fromArray(ground.q)
   }
   const opening=!!lift||u.opened,fading=condition(u)!=='fresh'
   const next=[left,opening,fading].join('/')
   if(next!==slot.last||r.drink&&lift){
    model.pose(left,opening,fading);slot.last=lift?undefined:next
   }
  }
  for(const [id,s] of slots)if(!keep.has(id))release(id,s)
 }
 return {draw,async wait(){
  draw()
  await Promise.all([...slots.values()].map(s=>s.pending))
  ctx.signal.throwIfAborted();draw()
  return [...slots.keys()].map(id=>({id,generation:service.current(id)?.generation,model:service.current(id)?.value.root.name}))
 }}
}
