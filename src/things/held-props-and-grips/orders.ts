import {Matrix4 as M,Vector3 as V} from 'three'
import type {Product} from '../../actions.ts'
import {chickenBox} from '../../lazeez-food.ts'
import {smooth} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {hand,type GripRequest,type Grips,type Sweep} from './index.ts'
import {blend,both,defaults,point,rotation,transport,type Profile} from './profiles.ts'
import {space} from './impact.ts'
import {usePose} from './families.ts'

// Bounds in Gestures.item's original mesh space. Wall, base and opening are
// different points. Never scale the bottle or use its cap as a hand patch.
const sizes:Record<Product,[number,number,number]>={
  coffee:[.057,-.072,.078],drink:[.041,-.107,.135],tea:[.056,-.092,.165],
  meal:[.051,-.084,.122],cone:[.063,-.102,.219],burger:[.078,-.051,.071],
  pizza:[.080,-.009,.023],snack:[.065,-.034,.030],bowl:[.095,-.065,.142],
  rocks:[.112,-.035,.056],half:[.112,-.035,.056],sticks:[.112,-.035,.056]
}
const cups=new Map<Product,V>([['drink',new V(0,.135,.022)],['coffee',new V(0,.078,.048)],['tea',new V(.011,.159,-.004)]])
export function orderProfile(kind:Product):Profile{
  const [radius,low,high]=sizes[kind],cup=defaults[1]
  return {...cup,kind,variant:'life',parts:[{part:'wall',cylinder:!chickenBox(kind)&&kind!=='pizza',
    centre:[0,(low+high)/2,kind==='pizza'?-.036:0],size:[2*radius,high-low,kind==='pizza'?.224:2*radius]}],
    patches:both(s=>({...cup.patches[s===1?'R':'L'],point:[s*radius,kind==='drink'?-.018:0,0]}))}
}
export function bindOrders(ctx:Context,inventory:Inventory,service:Grips,sweep:Sweep){
  const {city,avatar,player:p}=ctx,{life,state}=city,{hands}=life
  const binding=state.property,d=state.data
  const profiles=new Map((Object.keys(sizes) as Product[]).map(k=>[k,orderProfile(k)]))
  ctx.onCleanup(service.register('life',1,[...profiles.values()]))
  const current=()=>d.property?.food
  const token=(id:string)=>'life/'+id
  let active:string|undefined
  const request=(unit:string,revision:number):GripRequest=>{
    const body=avatar.body!
    return {unit,actor:'player',body,generation:body.generation,token:token(unit),revision,mode:'held',
      owner:'life',side:'R',variant:'life',partRevision:1,profileRevision:1,stance:life.seat?'seat':'walk',
      level:String(space(ctx).level),time:p.elapsed,sweep}
  }
  if(binding)binding.handling.fit=item=>!!avatar.body&&!city.out&&!city.drive.car&&
    !inventory.held('player').some(u=>u.grip)&&service.canIssue(request('counter',0),item.type)
  if(binding)binding.handling.returned=item=>{
    life.product=item.type;life.portions=item.left;life.hotLines=0
    city.activity?.sync('life',{hands:{kind:'food',id:item.type,owner:'life',hands:1}})
  }
  const held=()=>{
    const id=current(),u=id&&inventory.get(id)
    if(u&&hand(u,'player')==='R'&&u.def.use==='life'&&!service.flight(u.id))return u
  }
  // Restart after an interrupted save or host replacement. A packed child
  // shares its parent's holder but never has a hand placement of its own.
  if(held()&&d.item&&!life.product){
    life.product=d.item.type;life.portions=d.item.left;life.hotLines=0
  }
  const dropped=(id:string)=>d.property?.looseFood?.[id]
  const clear=()=>{
    if(life.motion==='eat'||life.motion==='collect'||life.motion==='season')life.motion=undefined
    life.finishPortion=undefined
    life.product=undefined;life.portions=life.hotLines=0
    city.exchange=undefined
    if(hands.held)hands.held.visible=false
    city.activity?.sync('life',{hands:null})
  }
  service.issuer=(id,place)=>{
    if(!binding||id!==current())return
    const ok=binding.dropOrder(id,place)
    clear()
    return ok
  }
  hands.prepareGrip=()=>{
    const u=life.product&&held(),h=avatar.body
    const kind=life.product,lip=kind&&cups.get(kind)
    // The box owns its fork, lid and seasoning. Gifts have two separate
    // wrist targets and keep their own exchange clock.
    const adopt=u&&kind&&h&&!h.controlled&&!city.exchange&&!chickenBox(kind)&&(!life.motion||
      life.motion==='collect'||life.motion==='eat'&&lip)&&!city.out&&!p.swimming&&!p.mantle
    if(active&&(!adopt||active!==u.id))service.cancel(token(active),'owner')
    if(!adopt)return
    if(!active){
      const result=service.begin({...request(u.id,u.revision),detach:()=>{active=undefined}})
      if(!result.ok)return
      active=u.id
    }
    const t=p.elapsed-life.started,profile=profiles.get(kind)!
    const sample={time:p.elapsed,partRevision:1,stance:life.seat?'seat':'walk'}
    if(life.motion==='eat'&&lip){
      const lift=smooth(.08,.57,t)*smooth(1.462,.994,t)
      const use={kind:'mouth' as const,lip}
      if(lift===1&&service.targets(token(u.id),{...sample,use}).ok)return
      const pose=blend(transport(h,profile,'R'),usePose(h,profile,'R',use)!,lift)
      service.targets(token(u.id),{...sample,pose})
    }else service.targets(token(u.id),sample)
  }
  hands.projectGrip=(person,kind)=>{
    if(person!==avatar||!active||kind!==life.product)return false
    service.finish(p.elapsed)
    if(!active)return false
    const sample=service.read(active)
    if(!sample||sample.time!==p.elapsed)return false
    if(!sample.available&&!service.confirm(token(active),'carry').ok)return false
    if(life.motion==='eat')service.confirm(token(active),'mouth')
    const obj=hands.grab(avatar,kind)
    const local=avatar.group.matrixWorld.clone().invert().multiply(new M().fromArray(sample.pose))
    obj.position.copy(point(local));obj.quaternion.copy(rotation(local));obj.scale.setScalar(1)
    return true
  }
  ctx.onCleanup(()=>{
    if(binding){delete binding.handling.fit;delete binding.handling.returned}
    delete hands.prepareGrip;delete hands.projectGrip;delete service.issuer
  })
  return {dropped,held,profiles,
    restore(id:string,revision:number){
      if(!binding?.recoverOrder(id,revision)||!d.item)return false
      life.product=d.item.type;life.portions=d.item.left;life.hotLines=0
      return true
    },
    interrupt(){
      const u=held(),obj=hands.held
      if(!u||!obj||!life.product)return
      obj.updateWorldMatrix(true,false)
      return {unit:u.id,pose:new M().makeRotationFromQuaternion(obj.getWorldQuaternion(obj.quaternion.clone()))
        .setPosition(obj.getWorldPosition(new V())),variant:'life'}
    }}
}
