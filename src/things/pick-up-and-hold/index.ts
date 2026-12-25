import {Box3,Matrix4 as M,Object3D,Vector3 as V} from 'three'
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
  inventory?:Inventory,residual?:()=>number
}
type Event={type:string,time:number,id:string,sequence:number,token:string,reason:string,generation:number,pose:readonly number[]}
type Move={r:Source,start:number,heading:number,feet:V,token:string,layer:Layer,handle:Handle,
  source:M,goal:M,request:Request,key:string,done:boolean,finished:boolean,reverse?:number,miss?:boolean}
const load=(id:string)=>({owner,id,hands:1 as const,kind:'prop' as const})
export class Pickup {
  readonly version=1
  private index=new LocalIndex<Source>()
  private sources=new Map<string,Source>()
  private revisions=new Map<string,number>()
  private listeners=new Set<(e:Event)=>void>()
  private seq=0
  private move?:Move
  private activity:PlayerActivity
  private inventory:Inventory
  private world:ReturnType<typeof sceneSweep>
  lastFit?:{status:string,position:number,angle:number,gap:number,bend:number}
  constructor(private ctx:Context){
    this.inventory=ctx.get('inventory-and-ownership')
    this.activity=ctx.get('player-activity-state')
    this.world=sceneSweep(ctx)
    ctx.onCleanup(this.activity.register(owner,{pickup:1,use:1,throw:0,drop:0}))
    const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
    ctx.onCleanup(resolver.register({id:owner,query:v=>this.candidate(v),
      begin:(h,o)=>this.begin(o.id,h),cancel:(h,c)=>{if(this.move?.handle===h)this.cancel(this.move.token,c)}}))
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
    }
    return ()=>{
      for(const r of records)if(this.sources.get(r.id)===r){
        if(this.move?.r===r)this.reset()
        this.sources.delete(r.id);this.index.remove(r);this.emit('unavailable',r)
      }
    }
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
  held(who:string){if(who===actor&&this.move?.done)return Object.freeze(load(this.move.r.id))}
  inspect(who:string){if(who===actor)return Object.freeze({held:this.held(who),token:this.move?.token,side:this.move?'R':undefined})}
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
    const pick=hit(v,this.index.near(v.feet).filter(r=>this.local(r)))
    if(!pick)return []
    const {id,aim}=pick,r=this.sources.get(id)!,base=point(r.root.matrixWorld).setY(r.support.top)
    const ground=r.support.kind==='ground'
    if(range(base.y-v.feet.y,ground,Math.hypot(base.x-v.feet.x,base.z-v.feet.z))==='outside')return []
    // Only this matching operation may acknowledge the just-published hands.
    const service=this
    return [action(id,'pickup',r.promptText,190,h=>this.begin(id,h),{intent:'pickup',context:{owner,target:id,hands:1,get exchange(){return service.move?.r===r&&service.activity.read().action?.token===service.move.token&&service.activity.read().hands?.id===id}},
      directOnly:true,generation:r.generation,revision:this.key(r),space:{aim,base,reach:1.6,allowance:ground?.65:1.65,radius:0}})]
  }
  private path(r:Source,source:M,goal:M){
    const {player:p,physics,camera}=this.ctx,a=point(source),shoulder=new V(p.x,p.y+1.374,p.z)
    return clear(physics,camera.position,a)&&!r.arm(camera.position,a,0)&&clear(physics,shoulder,a)&&
      !r.arm(shoulder,a,.055)&&extraction(r.profile,source,goal,r.support.kind==='shelf',r.blocked)
  }
  plan(id:string){
    const r=this.sources.get(id),{player:p,avatar}=this.ctx,h=avatar.body
    if(!r||!h||h.controlled||this.move||!this.local(r)||this.activity.read().hands)return
    const graph=this.graph(r),unit=graph.get(id)!,source=r.root.matrixWorld.clone(),a=point(source)
    if(unit.gross>5000||unit.def.hands===2||r.profile.minimum!==1||Math.max(...unit.def.size)>600||
      range(r.support.top-p.y,r.support.kind==='ground',Math.hypot(a.x-p.x,a.z-p.z))!=='reach'||
      (p.x-a.x)*Math.sin(p.heading)+(p.z-a.z)*Math.cos(p.heading)<-1e-9)return
    // Preflight the end of the turn, not the actor's initial heading.
    const rotation=new M().makeRotationY(wrap(Math.atan2(p.x-a.x,p.z-a.z)-avatar.group.rotation.y))
    const goal=new M().makeTranslation(p.x,0,p.z).multiply(rotation).multiply(new M().makeTranslation(-p.x,0,-p.z))
      .multiply(transport(h,r.profile,'R'))
    if(!this.path(r,source,goal))return
    const request:Request={actor,producer:owner,serial:graph.serial(owner),minute:Math.floor(this.ctx.clock.current().minute),
      expected:{[id]:unit.revision},changes:[{kind:'hold',id,holder:null}]}
    const preview=graph.preview(request)
    if(preview.status!=='valid'||!('actor' in preview.after[id])||preview.after[id].slot!=='right')return
    request.expected=preview.expected
    return {source,goal,request,key:this.key(r)}
  }
  begin(id:string,handle:Handle){
    const r=this.sources.get(id),plan=this.plan(id),p=this.ctx.player
    if(!r)return false
    if(!plan&&handle.winner.distance>.94)this.ctx.city.notify(fixed('connections.notice.move-closer-and-try-again'))
    if(!plan||plan.key!==handle.winner.revision){this.emit('refusal',r,'unavailable');return false}
    const token=this.activity.begin('pickup',{owner,target:id,hands:1,movement:'cancel-on-move'})
    if(!token)return false
    const result=playLayer(this.ctx.avatar.body!,{kind:'held',token,start:p.elapsed,rate:1,loop:true,mask:masks.R,clip:{duration:1}})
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
      m.handle.report('miss',reason)
      this.activity.recover(token)
    }else{
      m.handle.report('cancel',reason)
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
    if(!m.finished&&(m.done||m.miss))m.handle.report('finish')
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
  draw(){
    const m=this.move
    if(!m)return
    const {avatar,player:p,city}=this.ctx,h=avatar.body,r=m.r,t=p.elapsed,age=t-m.start
    if(!h||h!==m.layer.body||h.controlled||h.released)return this.reset()
    r.root.updateWorldMatrix(true,true)
    if(!m.done&&m.reverse===undefined&&(m.layer.ended||!p.grounded||city.open||city.out||this.activity.read().action?.token!==m.token||
      m.feet.distanceTo(new V(p.x,p.y,p.z))>.06||!this.local(r)||m.key!==this.key(r)||!this.path(r,m.source,m.goal)))
      this.cancel(m.token,'interrupted')
    if(m.reverse!==undefined&&t-m.reverse>=.1-1e-9){
      if(m.miss){m.handle.report('finish');m.finished=true}
      this.emit('finish',r);return this.reset()
    }
    const a=point(m.source),weight=smoothWeight(((m.reverse??t)-m.start-.19)/.39)*
      (m.reverse===undefined?1:1-smoothWeight((t-m.reverse)/.1))
    if(!m.finished&&m.reverse===undefined)p.heading=avatar.group.rotation.y=m.heading+
      wrap(Math.atan2(p.x-a.x,p.z-a.z)-m.heading)*smoothWeight(age/.36)
    if(!weight)return
    const b=avatar.bones,profile=r.profile,goal=transport(h,profile,'R')
    const world=track(m.source,goal,age,r.support.kind==='shelf'),local=patchFrame(h,'R',profile.patches.R)
    const target=world.clone().multiply(local)
    // Search in chest space, retaining the planted ankle position.
    const hips=b.Hips.position.clone(),spine=b.Spine.rotation.x
    function bend(k:number){
      b.Hips.position.copy(hips);b.Hips.position.y-=.53*k;b.Hips.position.z-=.115*k
      b.Spine.rotation.x=spine-1.39*k
    }
    let k=0
    while(k<1&&!reachable(h,'R',target)){k=Math.min(1,k+.025);bend(k)}
    k*=weight;bend(k)
    const flex=Math.acos(Math.hypot(.834-.53*k,.115*k)/.837)-Math.acos(.834/.837)
    const tilt=Math.atan2(-.115*k,.834-.53*k)
    b.Head.rotation.x+=.44*k
    for(const s of ['L','R']){
      b['Thigh'+s].rotation.x+=flex+tilt;b['Shin'+s].rotation.x-=2*flex;b['Foot'+s].rotation.x+=flex-tilt
    }
    const level=String(space(this.ctx).level)
    const fit=fitContact(h,{side:'R',socket:'palm',object:r.id,part:profile.patches.R.part,revision:r.generation,
      level,frame:world,local,sweep:(u,v,radius)=>r.arm(u,v,radius)?0:this.world(u,v,radius,'hand',level)?.fraction},weight)
    avatar.group.updateMatrixWorld(true)
    const position=Math.max(fit.position??Infinity,r.residual?.()??0),angle=fit.angle??Infinity
    const gap=separation(h,'R',profile,world)
    this.lastFit={status:fit.status,position,angle,gap,bend:k}
    if(m.reverse!==undefined)return
    if(!m.done&&fit.status==='blocked')return this.cancel(m.token,'blocked')
    if(!m.done&&age>=.58-1e-9){
      if(fit.status!=='fit'||!withinFit(position,angle)||gap<-.002)return this.cancel(m.token,'miss')
      if(!this.path(r,m.source,goal))return this.cancel(m.token,'blocked')
      this.emit('fit',r)
      if(!m.handle.report('contact'))return this.cancel(m.token,'permission')
      this.emit('contact',r)
      if(!this.activity.commit(m.token,{hands:load(r.id),effect:()=>!this.activity.read().hands&&
        this.graph(r).commit(m.request).status==='committed'}))return this.cancel(m.token,'issuer')
      m.done=true
      m.handle.report('commit')
      this.emit('commit',r);this.emit('attach',r)
    }
    if(m.done){
      const pose=r.root.parent?r.root.parent.matrixWorld.clone().invert().multiply(world):world
      r.root.position.copy(point(pose));r.root.quaternion.copy(rotation(pose));r.root.updateMatrixWorld(true)
      if(!m.finished&&age>=1.12-1e-9){
        m.finished=true
        this.activity.recover(m.token);this.activity.finish(m.token);m.handle.report('finish');this.emit('finish',r)
      }
    }
  }
}
