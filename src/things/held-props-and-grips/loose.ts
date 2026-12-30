// Unmarked loose pickup. Issuers retain their own placements (in particular
// the library phone). Adopt only matching world drops and their hand holds.
import {Group,Mesh,Matrix4 as M,Quaternion as Q,Vector3 as V} from 'three'
import {bindPack} from './pack.ts'
import {wrap} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import {masks,playLayer,stopLayer,smoothWeight,type Layer} from '../character-animation/layers.ts'
import {fitContact} from '../character-animation/hands.ts'
import {action,space as target} from '../interaction-arbitration/live.ts'
import type {createResolver,Handle} from '../interaction-arbitration/index.ts'
import {fixed} from '../localized-text-system/screen.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {itemId,key,type Inventory,type Request} from '../inventory-and-ownership/index.ts'
import {decode,recipe} from '../food-and-drink-items/state.ts'
import {blend,bounds,defaults,frame,patchFrame,point,rotation,separation,transport} from './profiles.ts'
import {space} from './impact.ts'
import {hand,type Grips,type Sweep} from './index.ts'

const owner='loose-prop',actor='player'
type Orders=ReturnType<typeof import('./orders.ts').bindOrders>
type Move={id:string,profile:typeof defaults[number],start:number,heading:number,x:number,z:number,source:M,goal:M,token:string,
  request:Request,layer:Layer,handle:Handle,done:boolean,reverse?:number}
export function planLoosePickup(inventory:Inventory,id:string,revision:number,minute:number){
  const don=id===itemId('city-property','pack')
  const request:Request={actor,producer:owner,serial:inventory.serial(owner),minute,
    expected:{[id]:revision},changes:[don?{id,kind:'move',holder:null,place:{actor,slot:'back'}}:{id,kind:'hold',holder:null}]}
  // Without a worn pack the last serving leaves its container in hand.
  // Stow it in the same transaction, but never make room a condition of recovery.
  if(don){
    const container=inventory.held(actor).find(v=>{
      if(!v.grip||v.sealedBy||v.owner!==actor||!(v.def.kind==='meal'||v.def.kind.startsWith('empty-')))return false
      try{
        const record=decode(v.def.condition),u=record?.unit
        if(!u||u.left||u.id!==v.id)return false
        if(u.outcome==='shell')return !!u.from&&v.id===itemId('city-property',key('residue',u.from),1)&&
          v.def.kind==='empty-'+recipe(u.key).form
        // A reusable plate keeps its original sale ID. Require both the player's
        // final bite and a direct counter sale, not a kitchen or exchange item.
        return u.outcome==='dirty'&&u.recipient===undefined&&v.def.kind==='meal'&&recipe(u.key).form==='plate'&&
          record?.dose?.actor===actor&&record.dose.index===u.count&&inventory.history(v.id).some(({terms})=>
            terms.producer==='city-property'&&terms.sale?.seller==='food-counter'&&terms.sale.buyer===actor&&
            terms.changes.some(c=>c.id===v.id&&c.kind==='sell'&&c.place&&'actor' in c.place&&c.place.actor===actor&&c.place.slot==='right'))
      }catch{return false}
    })
    if(container){
      request.changes.push({id:container.id,kind:'stow',holder:actor,place:{parent:id,slot:'main'}})
      const combined=inventory.preview(request)
      if(combined.status==='valid'&&combined.expected[id]===revision&&combined.expected[container.id]===container.revision)
        return {...request,expected:combined.expected}
      request.changes.pop()
    }
  }
  const plan=inventory.preview(request)
  if(plan.status!=='valid'||plan.expected[id]!==revision||!('actor' in plan.after[id])||plan.after[id].slot!==(don?'back':'right'))return
  return {...request,expected:plan.expected}
}
export function bindLoose(ctx:Context,inventory:Inventory,grips:Grips,sweep:Sweep,orders:Orders){
  const {city,player:p,avatar,scene}=ctx
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
  const residents=ctx.get<Residents>('resident-model')
  const pack=bindPack(ctx,inventory,grips,sweep)
  const objects=new Map<string,Group>()
  let move:Move|undefined
  const profileFor=(id:string)=>{
    const item=orders.dropped(id)
    return id===pack.id?pack.haul:item?orders.profiles.get(item.type)!:defaults[0]
  }
  function sync(id:string){
    const u=inventory.get(id)
    if(u&&(orders.dropped(id)||u.def.kind==='phone'&&u.owner===actor&&
      ('xyz' in u.place&&u.place.anchor===JSON.stringify(['loose',id])||hand(u,actor)))){
      if(!objects.has(id))objects.set(id,new Group())
    }else{
      objects.get(id)?.removeFromParent()
      objects.delete(id)
    }
  }
  for(const u of inventory.owned(actor))sync(u.id)
  for(const id of Object.keys(city.state.data.property?.looseFood??{}))sync(id)
  ctx.onCleanup(inventory.subscribe({},e=>e.ids.forEach(sync)))
  ctx.onCleanup(activity.register(owner,{pickup:1,use:1,throw:0,drop:0}))
  function project(id:string,m:M){
    const group=objects.get(id)
    if(!group)return
    if(!group.children.length){
      const item=orders.dropped(id),model=item?city.life.hands.model(item.type):city.devices.mobile
      if(!model)return
      // Clone the existing projection, sharing its geometry and material.
      // A TakeoutBox constructor also builds children, so clone as a Mesh.
      const obj=item?new Mesh().copy(model,true):model.clone()
      if(!item){obj.rotation.set(Math.PI/2,0,0);obj.position.set(0,0,-.00625)}
      else{obj.rotation.set(0,0,0);obj.position.setScalar(0);obj.scale.setScalar(1)}
      obj.visible=true
      group.add(obj);scene.add(group)
    }
    group.position.copy(point(m));group.quaternion.copy(rotation(m))
    group.visible=true
  }
  function loose(id:string){
    const u=inventory.get(id),s=space(ctx)
    if(!u||!('xyz' in u.place)||u.place.anchor!==JSON.stringify(['loose',id])||grips.flight(id)||u.place.room!==s.room||u.place.level!==s.level||
      u.place.city!==s.city||Math.abs(u.place.xyz[1]-p.y)>=.65)return
    const m=frame(new V(...u.place.xyz),new Q(...u.place.q))
    const v=point(m),floor=ctx.physics.height(v.x,v.z)
    // A handset lands face up. Use the rotated hull for every profile.
    if(Math.abs(bounds(profileFor(id),m).min.y-floor)>.015||ctx.physics.wet(v.x,v.z))return
    return {m,v,revision:u.revision}
  }
  const load=(id:string)=>({id,kind:'prop' as const,hands:1 as const,owner})
  function finish(cause:string){
    if(!move)return
    const m=move
    move=undefined
    stopLayer(m.layer,cause,p.elapsed)
    m.handle.report(m.done?'finish':'cancel',cause)
    if(m.done)activity.finish(m.token)
    else activity.cancel(m.token,cause)
  }
  function begin(id:string,handle:Handle){
    const h=avatar.body,source=loose(id)
    if(!h||h.controlled||move||!source||source.revision!==handle.winner.revision)return false
    if(Math.hypot(source.v.x-p.x,source.v.z-p.z)>.94){
      city.notify(fixed('connections.notice.move-closer-and-try-again'))
      return false
    }
    const profile=profileFor(id)
    if(profile.variant==='life'&&city.state.data.item)return false
    const request=planLoosePickup(inventory,id,source.revision,residents.minute())
    if(!request)return false
    const token=activity.begin('pickup',{owner,target:id,movement:'cancel-on-move'})
    if(!token)return false
    const result=playLayer(h,{kind:'held',token,start:p.elapsed,rate:1,loop:true,mask:masks.R,clip:{duration:1}})
    if(!result.accepted){activity.cancel(token,'busy');return false}
    move={id,profile,start:p.elapsed,x:p.x,z:p.z,heading:p.heading,token,request,layer:result.layer,
      source:source.m,goal:transport(h,profile,'R'),handle,done:false}
    return 'pending' as const
  }
  ctx.onCleanup(resolver.register({id:owner,query(view){
    if(move||ctx.controls.arbitration?.qa?.isolated)return []
    return [...objects.keys(),...pack.ready()?[pack.id]:[]].flatMap(id=>{
      const hit=loose(id)
      if(!hit)return []
      const order=orders.dropped(id)
      if(order?!!city.state.data.item:id!==pack.id&&!city.devices.mobile)return []
      const aim=city.looseAim?.(view,id,id===pack.id?pack.root():objects.get(id))
      if(aim===null)return []
      const label=id===pack.id?fixed('interaction.pack.pickup'):order?
        fixed('interaction.food.pickup'):fixed('device-services.choice.pick-up-phone')
      return [action(id,'pickup',label,190,h=>begin(id,h),{
        revision:hit.revision,intent:'pickup',context:{owner,target:id},directOnly:!!aim,space:target(hit.v,order?1.20:1.60,.65,.22,aim?0:.484,aim)})]
    })
  },begin:(handle,o)=>begin(o.id,handle),cancel:(_h,cause)=>finish(cause)}))
  city.propHands=()=>{
    const food=orders.held()
    if(food&&city.life.product)return {owner:'life',kind:'food',id:city.life.product,hands:food.grip===2?2:1}
    for(const id of objects.keys())if(hand(inventory.get(id),actor))return load(id)
  }
  city.reversePropReach=()=>{
    if(!move||move.done)return
    move.reverse??=p.elapsed
    activity.cancel(move.token,'phone')
  }
  city.propMotion=input=>{
    if(!move)return input
    if(!move.done&&(input.jump||Math.hypot(input.forward,input.right)>.075))move.reverse??=p.elapsed
    return {forward:0,right:0,run:false,jump:false}
  }
  // As in the household squat, plant both feet and shorten the hip-to-ankle
  // distance. Use the post-squat shoulder, never an extended arm from idle.
  function reach(m:Move){
    const h=avatar.body,t=p.elapsed
    if(!h||h!==m.layer.body||h.controlled||h.released||!p.grounded||city.out||city.drive.car||
      ctx.people.encounters.hurt>=m.start||m.reverse===undefined&&activity.read().action?.token!==m.token)return finish('interrupted')
    if(!m.done&&(city.open||Math.hypot(p.x-m.x,p.z-m.z)>.06))m.reverse??=t
    const age=(m.reverse===undefined?t:2*m.reverse-t)-m.start
    if(age<0||age>1.12)return finish('finished')
    const a=point(m.source),level=String(space(ctx).level)
    if(!m.done&&(loose(m.id)?.revision!==m.request.expected[m.id]||sweep(ctx.camera.position,a,0,'lens',level)))return finish('stale')
    const turn=smoothWeight(age/.36),lift=smoothWeight((age-.64)/.48)
    const weight=smoothWeight((age-.19)/.39)*(1-lift)
    p.heading=avatar.group.rotation.y=m.heading+wrap(Math.atan2(p.x-a.x,p.z-a.z)-m.heading)*turn
    const b=avatar.bones,dy=.834-.53*weight,forward=.115*weight
    const bend=Math.acos(Math.hypot(dy,forward)/.837),tilt=Math.atan2(-forward,dy)
    b.Hips.position.y-=.53*weight;b.Hips.position.z-=forward
    b.Spine.rotation.x-=1.39*weight;b.Head.rotation.x+=.44*weight
    for(const side of ['L','R']){
      b['Thigh'+side].rotation.x+=bend+tilt-.085
      b['Shin'+side].rotation.x-=2*(bend-.085)
      b['Foot'+side].rotation.x+=bend-tilt-.085
    }
    if(!weight&&!m.done)return
    // On the ground enter from above the exposed edge. Roll the palm to
    // the normal pinch as the handset comes upright.
    const profile=m.profile,food=profile.variant==='life',don=m.id===pack.id
    const patch=food||don?profile.patches.R:{...profile.patches.R,point:[.0375,-.044,0] as [number,number,number],
      pad:[-.036,-.108,-.012] as [number,number,number],rotation:[Math.SQRT1_2,0,0,Math.SQRT1_2] as [number,number,number,number]}
    const local=blend(patchFrame(h,'R',patch),patchFrame(h,'R',profile.patches.R),(age-.64)/.48)
    const world=blend(m.source,m.goal,(age-.64)/.48)
    const fit=fitContact(h,{side:'R',socket:'palm',object:m.id,part:patch.part,revision:1,level,frame:world,local,
      sweep:(u,v,r)=>sweep(u,v,r,'hand',level)?.fraction},m.done?1:weight)
    if(fit.status==='blocked')return finish('blocked')
    if(!m.done&&m.reverse===undefined&&age>=.58-1e-9){
      avatar.group.updateMatrixWorld(true)
      if(fit.status!=='fit'||separation(h,'R',profile,world)<-.002)return finish('unreachable')
      if(!m.handle.report('contact')||!activity.commit(m.token,{hands:don?null:load(m.id),effect:()=>{
        if(food?!orders.restore(m.id,m.request.expected[m.id]):inventory.commit(m.request).status!=='committed')return false
        m.done=true;m.handle.report('commit')
        return true
      }}))return finish('stale')
    }
    if(don&&m.done)return finish('worn')
    if(m.done){
      if(food){
        const obj=city.life.hands.grab(avatar,profile.kind as import('../../actions.ts').Product)
        const local=avatar.group.matrixWorld.clone().invert().multiply(world)
        obj.position.copy(point(local));obj.quaternion.copy(rotation(local));obj.scale.setScalar(1)
      }else project(m.id,world)
    }
  }
  ctx.onCleanup(()=>{
    finish('unload')
    for(const group of objects.values())group.removeFromParent()
    delete city.propHands;delete city.propMotion;delete city.reversePropReach
  })
  function interrupt(){
    const food=orders.interrupt()
    const unit=move?.done?move.id:city.propHands?.()?.id
    const group=unit&&objects.get(unit)
    finish('hit')
    if(food)return food
    if(unit&&group)return {unit,pose:frame(group.position,group.quaternion)}
  }
  function draw(){
    if(move)reach(move)
    pack.draw()
    for(const [id,group] of objects){
      if(move?.id===id&&move.done)continue
      const u=inventory.get(id),flight=grips.flight(id)
      if(flight)project(id,new M().fromArray(flight.pose))
      else if(u&&'xyz' in u.place){
        const m=loose(id)?.m
        if(m)project(id,m)
        else group.visible=false
      }else if(u&&hand(u,actor)&&avatar.body){
        const h=avatar.body,time=p.elapsed,token='loose/'+id
        if(!grips.read(id))grips.begin({actor,unit:id,token,body:h,generation:h.generation,revision:u.revision,owner,
          stance:'walk',mode:'held',partRevision:1,profileRevision:1,time,sweep,level:String(space(ctx).level),project:m=>project(id,m)})
        grips.finish(time)
        if(grips.read(id)?.phase==='fitted')grips.confirm(token,'carry')
      }
    }
  }
  return {draw,interrupt,pack}
}
