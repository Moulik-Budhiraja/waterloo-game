import {Mesh,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {readSocket} from '../character-animation/rig.ts'
import type {FoodItems} from '../food-and-drink-items/index.ts'
import {foodSpace,motionOwners} from '../food-and-drink-items/live.ts'
import {itemId,key,type Inventory} from '../inventory-and-ownership/index.ts'
import {fit,launch,products,project,validRecord,type Saved,type ThrowRecord} from './product.ts'
import type {Definition,Event,Handle,PhysicsService,State,Vec} from './service.ts'
import {rotation,vec} from './shapes.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import {Targets} from './targets.ts'

type Flight={handle:Handle,mesh:Mesh,record:ThrowRecord}
type Aim={velocity:Vec,spin:Vec}
const owner='throws',residue=(id:string)=>itemId('city-property',key('residue',id),1)
const anchor=(r:ThrowRecord)=>key(owner,r.id,r.serial)
// The city ledger is authoritative for ownership. Include a recovery sample
// in its existing receipt in case the motion checkpoint cannot be written.
const place=(r:ThrowRecord)=>({anchor:anchor(r),room:r.room,city:r.city,level:r.level,
  xyz:r.position,q:r.orientation,solver:structuredClone(r)})
const definition=(r:ThrowRecord,mesh:Mesh):Definition=>({
  owner,id:r.id,level:r.level,mode:r.mode,group:'thrown',material:'paper',mass:products[r.product],
  // The launch or restored storey can unload before Regions first samples the body.
  initialRoom:/^\["building",(-?\d+)\]$/.exec(r.room)?.[1],
  position:r.position,orientation:r.orientation,velocity:r.velocity,spin:r.spin,
  parts:[{id:r.product,shape:r.shape}],instigator:'player',persistenceOwner:'inventory-and-ownership',
  writePose:pose=>project(mesh,r.center,pose)
})
function capture(f:Flight,state:State){
  const r=f.record
  r.position=state.position;r.orientation=state.orientation!
  r.velocity=state.velocity;r.spin=state.spin;r.mode=state.mode==='sleeping'?'sleeping':'awake'
  // The solver rebuilds contacts on its first step after loading. A flush
  // before that step must retain the saved resting support.
  if(state.support)r.support=key(state.support.body.owner,state.support.body.id,state.support.part)
  else if(r.mode==='awake')r.support=null
}

export class Throws {
  private service:PhysicsService
  private ctx:Context
  private inventory:Inventory
  private food:FoodItems
  private flights=new Map<string,Flight>()
  private serial=0
  private previous?:{id:string,pose:NonNullable<ReturnType<typeof fit>>,time:number}
  private closed=false
  private dirty=false
  private token=0
  private retry=new Map<string,ThrowRecord>()
  readonly targets=new Targets()
  constructor(ctx:Context,service:PhysicsService,saved?:Saved){
    this.ctx=ctx;this.service=service
    this.inventory=ctx.get('inventory-and-ownership')
    this.food=ctx.get('food-and-drink-items')
    service.on('impact',e=>this.impact(e))
    service.on('sleep',e=>{
      const f=this.flights.get(e.a.id)
      if(f?.handle===e.a){f.record.consumed=true;this.dirty=true}
    })
    service.on('wake',e=>{
      const f=this.flights.get(e.a.id)
      if(f?.handle===e.a){f.record.settled=false;this.dirty=true}
    })
    if(saved)this.restore(saved)
  }
  mesh(id:string){return this.flights.get(id)?.mesh}
  private unit(r:ThrowRecord){
    const u=this.inventory.get(r.id)??this.inventory.get(residue(r.id))
    if(!u||u.holder!==null||!('anchor' in u.place))return
    if(u.place.anchor===anchor(r)||u.id===r.id&&u.place.anchor==='food-projectile')return u
  }
  private visual(r:ThrowRecord,held=this.ctx.city.life.hands.model(r.product)){
    const mesh=new Mesh(held.geometry,held.material).copy(held,false)
    mesh.name='Thrown '+r.product
    mesh.userData.servingOffset=vec(r.offset)
    mesh.visible=true
    mesh.scale.fromArray(r.scale)
    project(mesh,r.center,r)
    return mesh
  }
  private restore(saved:Saved){
    this.serial=saved.serial
    for(const r of saved.objects)if(this.unit(r))this.retry.set(r.id,r)
    for(const u of motionOwners.get(this.ctx.city)?.active()??[]){
      const where=this.inventory.get(u.id)?.place
      const source=where&&'solver' in where?where:u.flight??u.landing
      if(!source||!('solver' in source))continue
      const r=source.solver as ThrowRecord
      if(!validRecord(r)||r.id!==(u.from??u.id)||!this.unit(r))continue
      const prior=this.retry.get(r.id)
      if(prior?prior.consumed||!r.consumed:r.serial<=saved.serial)continue
      this.serial=Math.max(this.serial,r.serial)
      this.retry.set(r.id,structuredClone(r))
    }
    this.resume()
  }
  private resume(){
    for(const [id,r] of this.retry){
      const u=this.unit(r)
      if(!u){this.retry.delete(id);continue}
      // A remote saved pose may be above an unloaded floor. Reconcile the
      // inventory first, and wait for that floor before creating the mesh.
      if(this.service.regions&&!this.service.regions.canRestore(r.position,r.room,r.level))continue
      const mesh=this.visual(r)
      const body=this.service.registerBody(definition(r,mesh),true)
      if(!body.ok)continue
      this.retry.delete(id)
      this.ctx.scene.add(mesh)
      this.flights.set(id,{record:r,handle:body.handle,mesh})
    }
  }
  private sample(){
    const {city,avatar,player:p,people}=this.ctx,{state,life}=city
    const item=state.data.item,id=state.data.property?.food,held=life.hands.held
    if(this.closed||!id||!item||!held?.visible||!held.parent?.visible||!avatar.model.visible||
      !avatar.body||avatar.body.controlled||avatar.body.released||city.out||city.exchange||
      state.data.custody||city.drive.car||life.seat||life.motion||life.reading||p.mantle||p.swimming||
      people.encounters.carrying!==undefined||!city.allows('throw','life')||
      life.product!==item.type||life.portions!==item.left||!item.left)return
    const u=this.inventory.get(id)
    if(!u?.grip||u.holder!=='player'||u.sealedBy||u.def.kind!==item.type||u.def.portions!==item.left)return
    const serving=this.food.current(id)?.value.root
    if(serving?serving.parent!==held||!serving.visible:!item.exchange&&!!state.food)return
    if(!serving&&held!==life.hands.models.get(item.type))return
    return {item,id,held,serving,revision:u.revision,body:avatar.body,room:this.ctx.rooms.active}
  }
  // No input is queued. Callers with an animation marker own this one-use
  // ticket. Both aim and the final hand frame are sampled at that marker.
  reserve(){
    const source=this.sample()
    if(!source)return
    const token=++this.token
    const stamp=source.item.left
    return {
      cancel:()=>{if(token===this.token)this.token++},
      release:(aim?:Aim)=>{
        if(token!==this.token)return false
        this.token++
        const now=this.sample()
        if(!now||now.item!==source.item||now.id!==source.id||now.revision!==source.revision||
          now.body!==source.body||now.room!==source.room||now.held!==source.held||now.item.left!==stamp)return false
        return this.release(now,aim)
      }
    }
  }
  private release(s:NonNullable<ReturnType<Throws['sample']>>,aim?:Aim){
    const {ctx,service}=this,{city,player:p}=ctx,{state,cam}=city
    const {id,item,held,serving}=s,product=item.type
    const pose=fit(held,serving)
    if(!pose||!this.clear(id,pose))return false
    const prior=this.previous?.id===id?this.previous:undefined
    const socket=readSocket(s.body,'gripR')
    const inherited=prior?.pose&&p.elapsed>prior.time?
      vec(pose.position).sub(vec(prior.pose.position)).divideScalar(p.elapsed-prior.time):
      s.body.history.length>1&&socket.velocity?socket.velocity:new V(p.vx,p.vy,p.vz)
    const motion=aim??launch(product,cam.yaw,cam.pitch,rotation(pose.orientation),inherited)
    const r:ThrowRecord={id,product,...pose,velocity:motion.velocity,spin:motion.spin,...foodSpace(ctx),
      mode:'awake',serial:this.serial+1,
      consumed:false,settled:false,support:null}
    if(!validRecord(r)||this.flights.has(id))return false
    const player=this.targets.sync(service,ctx,0,[...this.paths(),r])
    const mesh=this.visual(r,held)
    const reaction=vec(r.velocity).sub(inherited).multiplyScalar(-products[product]).toArray()
    const result=service.launch({...definition(r,mesh),thrower:player},anchor(r),handle=>{
      const book=state.data.property!,journal=motionOwners.get(city)
      const remove=()=>{
        delete book.food;delete state.data.item
        state.save()
        return true
      }
      const flight={id,city:r.city,room:r.room,level:r.level,xyz:r.position,q:r.orientation,
        velocity:r.velocity,remaining:3,solver:structuredClone(r)}
      const ok=journal&&!item.exchange?journal.launch(flight,remove):
        state.property?.settle('city-property',[{id,kind:'throw',holder:'player',place:place(r)}],'player',undefined,remove)
      if(!ok)return false
      if(item.exchange)state.emptyExchange(item)
      this.serial=r.serial
      this.flights.set(id,{handle,record:r,mesh})
      if(serving)mesh.add(serving)
      held.visible=false;ctx.scene.add(mesh)
      city.remove();city.strike=p.elapsed;p.heading=cam.yaw
      this.previous=undefined
      return true
    },reaction)
    if(result.ok)ctx.checkpoint()
    else if(!this.flights.size)this.targets.clear()
    return result.ok
  }
  private impact(e:Event){
    if(!e.b||!e.point)return
    for(const [h,other] of [[e.a,e.b],[e.b,e.a]]){
      const f=this.flights.get(h.id)
      if(!f||h!==f.handle||f.record.consumed)continue
      f.record.consumed=true
      this.dirty=true
      const resident=this.service.falls?.resident(other)??this.targets.hit(other)
      if(resident)this.ctx.city.hit(resident,vec(e.point))
    }
  }
  private clear(id:string,pose:NonNullable<ReturnType<typeof fit>>){
    const p=this.ctx.player
    const start=this.previous?.id===id?this.previous.pose:
      {position:[p.x,pose.position[1],p.z] as Vec,orientation:pose.orientation}
    return !this.service.sweep(pose.shape,start,pose,{group:'thrown',sensors:false,
      test:h=>h.id!=='player'||h.owner!=='throw-target'&&!h.owner.startsWith('rig/')}).length
  }
  private paths(){
    return [...this.flights.values()].flatMap(f=>f.record.mode==='awake'&&!this.service.location(f.handle)?.suspended?[f.record]:[])
  }
  reconcile(){
    this.resume()
    for(const [id,f] of this.flights)if(!this.unit(f.record)||!this.service.read(f.handle)){
      this.flights.delete(id);f.mesh.removeFromParent();this.service.remove(f.handle)
      this.dirty=true
    }else f.mesh.visible=!this.service.location(f.handle)?.suspended
  }
  prepare(seconds:number){
    this.reconcile()
    const sample=this.sample()
    if(sample){
      const pose=fit(sample.held,sample.serving)
      // After a blocked sweep, recheck from the player rather than sweeping
      // or inheriting velocity from a grip left behind the obstruction.
      this.previous=pose&&this.clear(sample.id,pose)?{id:sample.id,pose,time:this.ctx.player.elapsed}:undefined
    }else{this.previous=undefined;this.token++}
    this.targets.sync(this.service,this.ctx,seconds,this.paths())
  }
  finish(){
    const {city}=this.ctx
    for(const f of this.flights.values()){
      const state=this.service.read(f.handle)
      if(!state)continue
      const area=this.service.location(f.handle)
      f.mesh.visible=!area?.suspended
      if(area?.suspended)continue
      capture(f,state)
      const r=f.record
      if(area){
        r.level=area.level
        r.room=area.room?key('building',Number(area.room)):'exterior'
        r.city=municipality(state.position[0],state.position[2])
      }
      if(!r.consumed||r.settled)continue
      const u=this.unit(r)
      if(!u||!('anchor' in u.place))continue
      // Convert a spent serving once. The physical identity remains the
      // original release, even when Inventory links a new packaging ID.
      if(u.place.anchor==='food-projectile'){
        if(motionOwners.get(city)?.impact(r.id,place(r)))this.dirty=true
      }else if(r.mode==='sleeping'){
        r.settled=!!city.state.property?.settle('city-property',
          [{kind:'settle',id:u.id,holder:null,place:place({...r,settled:true})}],'player',undefined,()=>{city.state.save();return true})
        if(r.settled)this.dirty=true
      }
    }
    if(this.dirty){this.dirty=false;this.ctx.checkpoint()}
  }
  save():Saved{
    const objects=[...this.retry.values()]
    for(const f of this.flights.values()){
      const state=this.service.read(f.handle)
      if(state&&this.unit(f.record)){capture(f,state);objects.push(f.record)}
    }
    return {serial:this.serial,objects}
  }
  dispose(){
    this.closed=true;this.token++;this.previous=undefined
    for(const f of this.flights.values())f.mesh.removeFromParent()
    this.targets.clear()
    this.flights.clear();this.retry.clear()
  }
}
