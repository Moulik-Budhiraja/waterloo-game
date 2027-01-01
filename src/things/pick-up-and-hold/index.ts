import {custody,observe,type Prepare} from './custody.ts'
import type {Perception} from '../perception/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Bag} from '../../encounters.ts'
import {Box3,Matrix4 as M,Object3D,Vector3 as V} from 'three'
import {landing,lapRise,obstructed,required,type Ground} from './carry.ts'
import type {ActionPoint} from '../../actions.ts'
import {route as seatRoute} from '../sit-anywhere/bench.ts'
import {wrap} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory,Request} from '../inventory-and-ownership/index.ts'
import {LocalIndex,type Handle,type View,type createResolver} from '../interaction-arbitration/index.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {action} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {playLayer,masks,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import {fitContact,withinFit} from '../character-animation/hands.ts'
import {sceneSweep} from '../held-props-and-grips/thing.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {bounds,patchFrame,point,reachable,rigid,rotation,separation,transport,validate,type Profile} from '../held-props-and-grips/profiles.ts'
import {extraction,hit,range,track} from './geometry.ts'

const owner='pick-up-and-hold',actor='player'
export type Source={
  id:string,generation:number,root:Object3D,promptText:Parameters<typeof action>[2],profile:Profile,
  support:{top:number,kind:'ground'|'table'|'shelf'},revision:()=>number,available:()=>boolean,
  blocked:(box:Box3)=>boolean,arm:(a:V,b:V,r:number)=>boolean,
  issuer?:string,inventory?:Inventory,residual?:(side:"L"|"R")=>number,
  // Where the issuer lets it be left, whether only the player's own hand puts it down,
  // and whether standing beside it is enough, as the crosshair cannot reach a player's own feet.
  ground?:Ground,kept?:true,beside?:true
}
type Event={type:string,time:number,id:string,sequence:number,token:string,reason:string,generation:number,pose:readonly number[]}
type Move={offer?:{to:V,k:number},hands:1|2,offset:number,r:Source,start:number,heading:number,feet:V,token:string,layer:Layer,handle?:Handle,
  source:M,goal:M,request?:Request,key:string,done:boolean,finished:boolean,reverse?:number,miss?:boolean}
const load=(id:string,hands:1|2)=>({owner,id,hands,kind:'prop' as const})
export class Pickup {
  readonly version=1
  private bagMesh?:Object3D
  private index=new LocalIndex<Source>()
  private sources=new Map<string,Source>()
  private revisions=new Map<string,number>()
  private listeners=new Set<(e:Event)=>void>()
  private seq=0
  toggle!:(enabled:boolean)=>void
  private move?:Move
  private flights=new Map<Source,{start:number,route:NonNullable<ReturnType<typeof landing>>}>()
  private refusal=''
  fits:{side:string,status:string,position:number,angle:number,gap:number,bend:number}[]=[]
  private activity:PlayerActivity
  private inventory:Inventory
  private world:ReturnType<typeof sceneSweep>
  lastFit?:{status:string,position:number,angle:number,gap:number,bend:number}
  prepare:Prepare
  private noticed=new Map<string,()=>boolean>()
  private minute:()=>number
  assisted=false
  bagAim(view:View,b:Bag){
    const model=this.ctx.city.satchels.model
    if(this.assisted)return
    if(!model)return null
    const root=this.bagMesh??=model.clone()
    root.position.set(b.x,b.y+.009,b.z);root.rotation.set(0,b.angle,0)
    return hit(view,[{id:String(b.id),root}])?.aim??null
  }
  private ctx:Context
  constructor(ctx:Context){
    this.ctx=ctx
    const perception=ctx.get<Perception>('perception'),people=ctx.get<Residents>('resident-model')
    this.minute=()=>people.minute()
    // Only an identified owner can object. Use the next ordinary conversation
    // so the reaction cannot interrupt medical care, combat or another speaker.
    ctx.city.propertyRequest=n=>{
      const who=people.resolve('city',n)
      if(!who)return
      const held=this.noticed.get(who)
      this.noticed.delete(who)
      if(held?.())return 'That’s mine. Can I have it back?'
    }
    ctx.onCleanup(()=>{delete ctx.city.propertyRequest})
    this.prepare=(sample,t)=>perception.prepare(sample,undefined,t)
    ctx.city.looseAim=(view,id,root)=>this.assisted?undefined:
      root?.visible?hit(view,[{id,root}])?.aim??null:null
    ctx.onCleanup(()=>{delete ctx.city.looseAim})
    const bags=ctx.city.satchels
    bags.observe=(b,hand)=>{
      const who=people.resolve('city',b.id)!
      return observe(ctx,this.prepare,hand,new V(b.x,b.y+.2,b.z),who,b.id,
        ()=>this.noticed.set(who,()=>ctx.people.encounters.carrying===b.id))
    }
    ctx.onCleanup(()=>{delete bags.observe})
    this.inventory=ctx.get('inventory-and-ownership')
    this.activity=ctx.get('player-activity-state')
    this.world=sceneSweep(ctx)
    ctx.onCleanup(this.activity.register(owner,{pickup:1,use:1,throw:0,drop:0}))
    const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
    let unregister:(()=>void)|undefined
    this.toggle=enabled=>{
      if(!enabled){unregister?.();unregister=undefined;return}
      unregister??=resolver.register({id:owner,query:v=>this.candidate(v),
      begin:(h,o)=>this.begin(o.id,h),cancel:(h,c)=>{if(this.move?.handle===h)this.cancel(this.move.token,c)}})
    }
    this.toggle(true)
    ctx.onCleanup(()=>this.toggle(false))
    ctx.onCleanup(()=>{this.reset();this.listeners.clear()})
  }
  private graph(r:Source){return r.inventory??this.inventory}
  register(source:string,revision:number,records:Source[]){
    if(!source||!Number.isSafeInteger(revision)||revision<=(this.revisions.get(source)??0)||
      new Set(records.map(r=>r.id)).size!==records.length)throw Error('Conflicting pickup source')
    for(const r of records){
      validate(r.profile)
      r.root.updateWorldMatrix(true,true)
      if(!r.id||this.sources.has(r.id)||!this.graph(r).get(r.id)||!rigid(r.root.matrixWorld)||
        !Number.isFinite(r.support.top)||!Number.isSafeInteger(r.generation))throw Error('Invalid pickup '+r.id)
    }
    this.revisions.set(source,revision)
    for(const r of records){
      this.sources.set(r.id,r)
      this.index.put(r,point(r.root.matrixWorld),1.6+bounds(r.profile,r.root.matrixWorld).getSize(new V()).length())
      this.emit('ready',r)
      this.restore(r)
    }
    return ()=>{
      for(const r of records)if(this.sources.get(r.id)===r){
        if(this.move?.r===r)this.reset()
        this.flights.delete(r);this.sources.delete(r.id);this.index.remove(r);this.emit('unavailable',r)
      }
    }
  }
  // The issuer restores the root. Rebuild just its animation layer without
  // entering Activity.commit or sending another observation on reload.
  private restore(r:Source){
    const unit=this.graph(r).get(r.id),{player:p,avatar}=this.ctx,h=avatar.body
    if(this.move||!h||h.controlled||!r.profile.minimum||!unit||unit.holder!==actor||unit.grip!==r.profile.minimum||
      !('actor' in unit.place)||unit.place.slot!=='right')return
    const hands=r.profile.minimum,token='restore/'+r.id+'/'+unit.revision
    const layer=playLayer(h,{kind:'held',token,start:p.elapsed,rate:1,loop:true,
      mask:hands===2?{...masks.R,...masks.L}:masks.R,clip:{duration:1}})
    if(!layer.accepted)return
    const source=r.root.matrixWorld.clone()
    this.move={hands,offset:0,r,start:p.elapsed-1.12,heading:p.heading,feet:new V(p.x,p.y,p.z),token,
      layer:layer.layer,source,goal:source,key:this.key(r),done:true,finished:true}
    this.activity.sync(owner,{hands:load(r.id,hands)})
    this.emit('attach',r,'restored')
  }
  /** Gives the hands a unit Inventory already has in them, once the body can carry it. */
  attach(id:string){
    const r=this.sources.get(id)
    if(r)this.restore(r)
    return this.held(actor)?.id===id
  }
  /** Holds a carried item out for one frame, with `to` on it just past the hand or between both hands.
   * Returns where that part of the item was last drawn. */
  offer(id:string,to:V,k:number){
    const m=this.move
    if(!m?.finished||m.r.id!==id)return
    m.offer={to:to.clone(),k}
    return this.handover(m,m.r.root.matrixWorld)
  }
  private handover({r,hands,offer}:Move,pose:M){
    const {player:p}=this.ctx,{R,L}=r.profile.patches,at=new V(...R.point).applyMatrix4(pose)
    return hands===2?at.lerp(new V(...L.point).applyMatrix4(pose),.5):
      at.add(offer!.to.clone().sub(new V(p.x,offer!.to.y,p.z)).setLength(.08))
  }
  ready(id:string){return this.sources.get(id)?.available()}
  subscribe(filter:Partial<Pick<Event,'id'|'type'|'token'>>,fn:(e:Event)=>void){
    const sub=(e:Event)=>{if(Object.entries(filter).every(([k,v])=>e[k as keyof Event]===v))fn(e)}
    this.listeners.add(sub)
    return ()=>this.listeners.delete(sub)
  }
  private emit(type:string,r:Source,reason=''){
    const e=Object.freeze({type,id:r.id,sequence:++this.seq,generation:r.generation,reason,time:this.ctx.player.elapsed,
      token:this.move?.token??'',pose:Object.freeze(r.root.matrixWorld.toArray())})
    for(const fn of this.listeners)try{fn(e)}catch(error){console.warn('Pickup observer',error)}
  }
  held(who:string){if(who===actor&&this.move?.done)return Object.freeze(load(this.move.r.id,this.move.hands))}
  inspect(who:string){if(who===actor)return Object.freeze({held:this.held(who),token:this.move?.token,sides:this.move?.hands===2?['R','L']:this.move?['R']:[]})}
  bounds(who:string){if(this.held(who)&&this.move)return bounds(this.move.r.profile,this.move.r.root.matrixWorld)}
  private key(r:Source){return JSON.stringify([r.generation,r.revision(),this.graph(r).get(r.id)?.revision,
    this.ctx.avatar.body?.generation,r.support.top,r.root.matrixWorld.elements])}
  private local(r:Source){
    const place=this.graph(r).get(r.id)?.place,s=space(this.ctx)
    const v=point(r.root.matrixWorld),{physics}=this.ctx
    if(r.support.kind==='ground'&&(physics.wet(v.x,v.z)||Math.abs(physics.height(v.x,v.z)-r.support.top)>.015))return false
    if(Math.abs(bounds(r.profile,r.root.matrixWorld).min.y-r.support.top)>.015)return false
    return place&&'xyz' in place&&place.level===s.level&&place.city===s.city&&place.room===s.room&&r.available()
  }
  candidate(v:View){
    if(this.move||this.ctx.controls.arbitration?.qa?.isolated)return []
    const local=this.index.near(v.feet)
    if(!local.length)return []
    const here=local.filter(r=>this.local(r)),pick=hit(v,here)
    if(pick)return this.offers(v,this.sources.get(pick.id)!,pick.aim)
    if(v.touch||this.activity.read().hands||this.inventory.held(actor).some(u=>u.grip))return []
    return here.flatMap(r=>r.beside?this.offers(v,r):[])
  }
  private offers(v:View,r:Source,aim?:V){
    const {id}=r,base=point(r.root.matrixWorld).setY(r.support.top),ground=r.support.kind==='ground'
    const {heading}=this.ctx.player,dx=v.feet.x-base.x,dz=v.feet.z-base.z,near=range(base.y-v.feet.y,ground,Math.hypot(dx,dz))
    if(near==='outside'||!aim&&(near!=='reach'||dx*Math.sin(heading)+dz*Math.cos(heading)<0))return []
    // Only this matching operation may acknowledge the just-published hands.
    const service=this
    return [action(id,'pickup',r.promptText,aim?190:60,h=>this.begin(id,h),{intent:'pickup',context:{owner,target:id,hands:r.profile.minimum,get exchange(){return service.move?.r===r&&service.activity.read().action?.token===service.move.token&&service.activity.read().hands?.id===id}},
      directOnly:!!aim,generation:r.generation,revision:this.key(r),space:{aim:aim??bounds(r.profile,r.root.matrixWorld).getCenter(new V()),base,reach:1.6,allowance:ground?.65:1.65,radius:0}})]
  }
  private path(r:Source,source:M,goal:M){
    const {player:p,physics,camera}=this.ctx,a=point(source),shoulder=new V(p.x,p.y+1.374,p.z)
    return clear(physics,camera.position,a)&&!r.arm(camera.position,a,0)&&clear(physics,shoulder,a)&&
      !r.arm(shoulder,a,.055)&&extraction(r.profile,source,goal,r.support.kind==='shelf',r.blocked)
  }
  plan(id:string){
    const r=this.sources.get(id),{player:p,avatar}=this.ctx,h=avatar.body
    this.refusal='No clear grip'
    if(!r||!h||h.controlled||this.move||!this.local(r))return
    const graph=this.graph(r),unit=graph.get(id)!,source=r.root.matrixWorld.clone(),a=point(source)
    if(range(r.support.top-p.y,r.support.kind==='ground',Math.hypot(a.x-p.x,a.z-p.z))!=='reach'){
      this.refusal='Move closer';return
    }
    const hands=required(graph,id)
    if(typeof hands==='string'){this.refusal=hands;return}
    if(this.activity.read().hands||graph.held(actor).some(v=>v.grip)){this.refusal='Hands occupied';return}
    if(hands!==r.profile.minimum||(p.x-a.x)*Math.sin(p.heading)+(p.z-a.z)*Math.cos(p.heading)<-1e-9)return
    // Preflight the end of the turn, not the actor's initial heading.
    const rotation=new M().makeRotationY(wrap(Math.atan2(p.x-a.x,p.z-a.z)-avatar.group.rotation.y))
    const goal=new M().makeTranslation(p.x,0,p.z).multiply(rotation).multiply(new M().makeTranslation(-p.x,0,-p.z))
      .multiply(transport(h,r.profile,'R'))
    if(!this.path(r,source,goal)){this.refusal='Blocked exit';return}
    const producer=r.issuer??owner
    const request=custody(unit,producer,graph.serial(producer),this.minute())
    if(!request)return
    const preview=graph.preview(request)
    if(preview.status!=='valid'||!('actor' in preview.after[id])||preview.after[id].slot!=='right')return
    request.expected=preview.expected
    return {hands:hands as 1|2,offset:0,source,goal,request,key:this.key(r)}
  }
  begin(id:string,handle:Handle){
    const r=this.sources.get(id),plan=this.plan(id),p=this.ctx.player
    if(!r)return false
    if(!plan)this.ctx.city.notify(this.refusal==='Move closer'?fixed('connections.notice.move-closer-and-try-again'):this.refusal)
    if(!plan||plan.key!==handle.winner.revision){this.emit('refusal',r,plan?'stale':this.refusal);return false}
    const token=this.activity.begin('pickup',{owner,target:id,hands:plan.hands,movement:'cancel-on-move'})
    if(!token)return false
    const result=playLayer(this.ctx.avatar.body!,{kind:'held',token,start:p.elapsed,rate:1,loop:true,mask:plan.hands===2?{...masks.R,...masks.L}:masks.R,clip:{duration:1}})
    if(!result.accepted){this.activity.cancel(token,'busy');return false}
    this.move={...plan,r,token,handle,layer:result.layer,start:p.elapsed,feet:new V(p.x,p.y,p.z),heading:p.heading,done:false,finished:false}
    this.emit('begin',r)
    return 'pending' as const
  }
  cancel(token:string,reason:string){
    const m=this.move
    if(!m||m.token!==token||m.done||m.reverse!==undefined)return
    m.reverse=this.ctx.player.elapsed
    m.miss=reason==='miss'
    if(m.miss){
      m.handle?.report('miss',reason)
      this.activity.recover(token)
    }else{
      m.handle?.report('cancel',reason)
      this.activity.cancel(token,reason)
    }
    this.emit(m.miss?'miss':'cancel',m.r,reason)
  }
  reset(){
    const m=this.move
    if(!m)return
    this.cancel(m.token,'reset')
    this.move=undefined
    stopLayer(m.layer,'reset',this.ctx.player.elapsed)
    if(m.miss)this.activity.finish(m.token)
    if(m.done){this.activity.finish(m.token);this.activity.sync(owner,{hands:null})}
    if(!m.finished&&(m.done||m.miss))m.handle?.report('finish')
  }
  slice(dt:number){
    const m=this.move
    if(!m||m.finished)return dt
    const time=this.ctx.player.elapsed
    const remaining=m.reverse!==undefined?m.reverse+.1-time:
      m.start+(!m.done?.58:time<m.start+.64-1e-9?.64:1.12)-time
    return remaining>1e-9?Math.min(dt,remaining):dt
  }
  input(moving:boolean){
    if(moving&&this.move)this.cancel(this.move.token,'movement')
  }
  use(){
    const m=this.move
    if(!m?.finished||!m.done)return false
    const graph=this.graph(m.r)
    if(graph.get(m.r.id)?.loss||graph.selection(actor)!==m.r.id)return false
    graph.dispatch(actor,()=>{})
    return true
  }
  canSit(seat:ActionPoint){
    const m=this.move,h=this.ctx.avatar.body
    if(!m?.done||!h)return true
    const p=this.ctx.player,plan=seatRoute(seat,p,this.ctx.physics)
    const hip=plan?.hip??{x:seat.x,y:seat.y+.461,z:seat.z}
    const turn=new M().makeRotationY((plan?.heading??(seat.seat??0)+Math.PI)-p.heading)
    for(let i=0;i<13;i++){
      const pose=transport(h,m.r.profile,'R',i)
      const centre=point(pose).sub(new V(p.x,p.y,p.z)).applyMatrix4(turn).add(new V(hip.x,hip.y-.88,hip.z))
      const box=bounds(m.r.profile,turn.clone().multiply(pose).setPosition(centre))
      // Seat tops and knee clearance are measured from the hip contact.
      box.translate(new V(0,Math.max(0,hip.y+.21-box.min.y),0)).expandByScalar(.004)
      if(!m.r.blocked(box)&&!obstructed(this.ctx,box))return true
    }
    this.ctx.city.notify(fixed('connections.notice.move-to-a-clear-spot'))
    return false
  }
  release(token=this.move?.token){
    const m=this.move,p=this.ctx.player
    if(!m?.done||!m.finished||token!==m.token||!this.activity.can('drop',{owner}).allowed||!p.grounded)return false
    const r=m.r,route=landing(this.ctx,r.profile,r.root.matrixWorld.clone(),r.blocked,r.ground)
    if(!route){
      this.ctx.city.notify(fixed('connections.notice.move-to-a-clear-spot'))
      this.emit('refusal',r,'blocked drop');return false
    }
    const graph=this.graph(r),id=r.id,producer=r.issuer??owner
    const req:Request={actor,producer,serial:graph.serial(producer),minute:this.minute(),
      expected:{[id]:graph.get(id)!.revision},changes:[{kind:'drop',id,holder:actor,place:{...space(this.ctx),
        anchor:id,xyz:point(route.end).toArray(),q:rotation(route.end).toArray()}}]}
    const preview=graph.preview(req)
    if(preview.status!=='valid'||graph.commit({...req,expected:preview.expected}).status!=='committed')return false
    this.index.remove(r);this.flights.set(r,{start:p.elapsed,route})
    this.emit('release',r);this.reset()
    return true
  }
  private place(r:Source,world:M){
    const pose=r.root.parent?r.root.parent.matrixWorld.clone().invert().multiply(world):world
    r.root.position.copy(point(pose));r.root.quaternion.copy(rotation(pose));r.root.updateMatrixWorld(true)
  }
  draw(){
    for(const [r,{start,route}] of this.flights){
      const t=Math.min(1,(this.ctx.player.elapsed-start)/.34)
      const pose=route.sample(t)
      const swept=bounds(r.profile,pose).union(bounds(r.profile,r.root.matrixWorld))
      if(r.blocked(swept)||obstructed(this.ctx,swept))continue
      this.place(r,pose)
      if(t>=1){
        this.flights.delete(r);r.support={top:route.y,kind:'ground'}
        this.index.put(r,point(pose),1.6+bounds(r.profile,pose).getSize(new V()).length())
        this.emit('settled',r)
      }
    }
    const m=this.move
    if(!m)return
    const {avatar,player:p,city}=this.ctx,h=avatar.body,r=m.r,t=p.elapsed,age=t-m.start
    if(m.done){
      const current=this.graph(r).get(r.id)
      if(current?.holder!==actor||current.grip!==m.hands)return this.reset()
      if(h&&!h.controlled&&!h.released&&(h!==m.layer.body||m.layer.ended)){
        this.reset();this.restore(r);return
      }
    }
    if(!h||h!==m.layer.body||h.controlled||h.released)return this.reset()
    r.root.updateWorldMatrix(true,true)
    if(!m.done&&m.reverse===undefined&&(m.layer.ended||!p.grounded||city.open||city.out||this.activity.read().action?.token!==m.token||
      m.feet.distanceTo(new V(p.x,p.y,p.z))>.06||!this.local(r)||m.key!==this.key(r)||!this.path(r,m.source,m.goal)))
      this.cancel(m.token,'interrupted')
    if(m.reverse!==undefined&&t-m.reverse>=.1-1e-9){
      if(m.miss){m.handle?.report('finish');m.finished=true}
      this.emit('finish',r);return this.reset()
    }
    const a=point(m.source),weight=smoothWeight(((m.reverse??t)-m.start-.19)/.39)*
      (m.reverse===undefined?1:1-smoothWeight((t-m.reverse)/.1))
    if(!m.finished&&m.reverse===undefined)p.heading=avatar.group.rotation.y=m.heading+
      wrap(Math.atan2(p.x-a.x,p.z-a.z)-m.heading)*smoothWeight(age/.36)
    if(!weight)return
    const b=avatar.bones,profile=r.profile
    const sides=m.hands===2?['R','L'] as const:['R'] as const
    const patches=sides.map(side=>({side,local:patchFrame(h,side,profile.patches[side])}))
    const carry=(offset:number)=>{
      const pose=transport(h,profile,'R',offset)
      pose.elements[13]+=lapRise(h,profile,pose)
      if(m.offer)pose.premultiply(new M().setPosition(m.offer.to.clone().sub(this.handover(m,pose)).multiplyScalar(m.offer.k)))
      return pose
    }
    let goal=carry(m.offset)
    if(m.finished){
      let found=false
      const search=()=>{
        for(const i of new Set([m.offset,...Array.from({length:13},(_,i)=>i)])){
          const candidate=carry(i),box=bounds(profile,candidate).expandByScalar(.004)
          if(r.blocked(box)||obstructed(this.ctx,box)||patches.some(q=>!reachable(h,q.side,candidate.clone().multiply(q.local))))continue
          goal=candidate;m.offset=i;found=true;break
        }
      }
      search()
      if(m.offer){
        m.offer=undefined
        if(!found){goal=carry(m.offset);search()}
      }
      if(!found&&!r.kept&&this.release(m.token))return
    }
    const world=track(m.source,goal,age,r.support.kind==='shelf')
    const targets=patches.map(q=>({...q,target:world.clone().multiply(q.local)}))
    // Search in chest space, retaining the planted ankle position.
    const hips=b.Hips.position.clone(),spine=b.Spine.rotation.x
    function bend(k:number){
      b.Hips.position.copy(hips);b.Hips.position.y-=.53*k;b.Hips.position.z-=.115*k
      b.Spine.rotation.x=spine-1.39*k
    }
    let k=0
    while(k<1&&targets.some(q=>!reachable(h,q.side,q.target))){k=Math.min(1,k+.025);bend(k)}
    k*=weight;bend(k)
    const flex=Math.acos(Math.hypot(.834-.53*k,.115*k)/.837)-Math.acos(.834/.837)
    const tilt=Math.atan2(-.115*k,.834-.53*k)
    b.Head.rotation.x+=.44*k
    for(const s of ['L','R']){
      b['Thigh'+s].rotation.x+=flex+tilt;b['Shin'+s].rotation.x-=2*flex;b['Foot'+s].rotation.x+=flex-tilt
    }
    const level=String(space(this.ctx).level)
    let attached=world
    this.fits=targets.map(({side,local})=>{
      const fit=fitContact(h,{side,socket:'palm',object:r.id,part:profile.patches[side].part,revision:r.generation,
        level,frame:world,local,sweep:(u,v,radius)=>r.arm(u,v,radius)?0:this.world(u,v,radius,'hand',level)?.fraction},weight)
      avatar.group.updateMatrixWorld(true)
      // During extraction the primary palm drives the one visible root.
      // Grade the other hand against that same pose as well as its IK goal.
      if(side==='R'&&age>.64+1e-9&&fit.status==='fit'&&fit.actual)
        attached=fit.actual.clone().multiply(local.clone().invert())
      const expected=attached.clone().multiply(local)
      const position=Math.max(fit.position??Infinity,r.residual?.(side)??0,
        fit.actual?point(fit.actual).distanceTo(point(expected)):Infinity)
      const angle=Math.max(fit.angle??Infinity,fit.actual?rotation(fit.actual).angleTo(rotation(expected)):Infinity)
      return {side,status:fit.status,position,angle,gap:separation(h,side,profile,attached),bend:k}
    })
    this.lastFit=this.fits[0]
    if(m.reverse!==undefined)return
    if(!m.done&&this.fits.some(f=>f.status==='blocked'))return this.cancel(m.token,'blocked')
    if(!m.done&&age>=.58-1e-9){
      if(this.fits.some(f=>f.status!=='fit'||!withinFit(f.position,f.angle)||f.gap<-.002))return this.cancel(m.token,'miss')
      if(!this.path(r,m.source,goal))return this.cancel(m.token,'blocked')
      const unit=this.graph(r).get(r.id)!,q=m.request!
      const current=custody(unit,q.producer,q.serial,this.minute())
      if(!current||current.changes[0].kind!==q.changes[0].kind)return this.cancel(m.token,'permission')
      q.minute=current.minute
      const publish=q.changes[0].kind==='take'?observe(this.ctx,this.prepare,point(targets[0].target),point(world),unit.owner,undefined,
        ()=>this.noticed.set(unit.owner,()=>this.held(actor)?.id===unit.id)):undefined
      this.emit('fit',r)
      if(!m.handle?.report('contact'))return this.cancel(m.token,'permission')
      this.emit('contact',r)
      if(!this.activity.commit(m.token,{hands:load(r.id,m.hands),effect:()=>!this.activity.read().hands&&
        this.graph(r).commit(q).status==='committed'}))return this.cancel(m.token,'issuer')
      m.done=true
      m.handle?.report('commit')
      this.emit('commit',r);this.emit('attach',r);publish?.()
    }
    if(m.done){
      this.place(r,attached)
      if(!m.finished&&age>=1.12-1e-9){
        m.finished=true
        this.activity.recover(m.token);this.activity.finish(m.token);m.handle?.report('finish');this.emit('finish',r)
      }
    }
  }
}
