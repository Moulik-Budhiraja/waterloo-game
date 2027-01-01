import {local,clamp} from '../../geo.ts'
import type {Handle,Offer,View} from '../interaction-arbitration/index.ts'
import {action} from '../localized-text-system/controls.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {stopLayer,type Layer} from '../character-animation/layers.ts'
import type {Access,Credential} from './lane.ts'
import type {DoorWorld} from './world.ts'
import type {Pad} from './desk.ts'
import {cardArm,cardFit,clearCard,inRange,reachCard,withdraw,type Reach,type Visitor} from './card.ts'
import {owner} from './hinge.ts'
import {occupied} from './hand.ts'

const refusals={'Offline':'interaction.prompt.offline','No WatCard':'interaction.prompt.no-card','Access denied':'interaction.prompt.denied'} as const

type Tap=Reach&{start:number,serial:number,handle?:Handle,result?:'granted'|'refused'|'miss',returning?:Layer}
export class Admissions {
  private world:DoorWorld
  private policy?:Access
  private serial=0
  active=new Map<string,Tap>()
  constructor(world:DoorWorld){this.world=world}
  authorize(policy:Access){
    this.policy=policy
    return ()=>{if(this.policy===policy)this.policy=undefined}
  }
  access=(actor:string,key:string):Credential=>{
    const {ctx}=this.world
    if(!ctx.city.life.watcard)return 'missing'
    if(this.policy)return this.policy(actor,key)
    // No simulated PAC enrolment service yet. Only the playable student's
    // own Life card has the fallback entitlement, scoped to these two pads.
    return actor==='player'?'valid':'missing'
  }
  player():Visitor|undefined{
    const {ctx}=this.world,{player:p,avatar:{body}}=ctx
    if(!body||!p.grounded)return
    return {id:'player',x:p.x,y:p.y,z:p.z,heading:p.heading,body,time:p.elapsed,free:arm=>!occupied(ctx,arm)}
  }
  busy(pad:Pad){return [...this.active.values()].some(a=>a.pad===pad)}
  offers(v:View){
    const result:Offer[]=[],w=this.world,p=this.player()
    if(!p||!w.desk||!w.room)return result
    for(const pad of w.desk.pads){
      const a=this.active.get('player')
      if(a?(a.pad!==pad||a.result):this.busy(pad))continue
      const arm=a?.arm??cardArm(w.ctx,p,pad)
      if(!arm)continue
      const {aim,key}=pad,words=action('interaction.prompt.tap-card')
      // Fit the 45 mm direct-hit circle along the 109 mm lamp. The
      // camera can settle sideways but the physical tap stays centred.
      const point={x:aim.x,y:aim.y+.00054,z:aim.z}
      const t=(point.y-v.lens.y)/v.ray.y
      const [u]=local(0,0,-pad.at.yaw,v.lens.x+t*v.ray.x-aim.x,v.lens.z+t*v.ray.z-aim.z)
      const lateral=Number.isFinite(u)&&t>0?clamp(u,-.0095,.0095):0
      const [x,z]=local(aim.x,aim.z,pad.at.yaw,lateral,0)
      result.push({id:key+'/reader',slot:'interact',kind:'reader',generation:w.generation,revision:w.generation,
        verb:words.label,...words,intent:'interact',priority:160,
        layer:w.room.l.b.name,directOnly:true,context:{owner,target:key,hands:1,movement:'free'},
        space:{aim:{x,y:point.y,z},contact:point,base:{...point,y:pad.at.y},reach:1.2,allowance:.30,radius:.045},
        metadata:{key,part:'reader',actor:p.id,arm,side:1,normal:[0,1,0],stance:[p.x,p.y,p.z],availability:w.generation}})
    }
    return result
  }
  begin(handle:Handle,offer:Offer){
    const w=this.world,p=this.player(),pad=w.desk?.pads.find(p=>p.key===handle.metadata?.key)
    if(!p||!pad||!w.activity.can('interact',offer.context).allowed)return false
    const token=w.activity.begin('interact',offer.context)
    if(!token)return false
    if(this.start(p,pad,token,handle))return 'pending' as const
    w.activity.cancel(token,'arm unavailable')
    return false
  }
  start(p:Visitor,pad:Pad,token:string,handle?:Handle){
    const w=this.world
    if(this.active.has(p.id)||this.busy(pad))return false
    const arm=cardArm(w.ctx,p,pad)
    if(!arm||handle&&arm!==handle.metadata?.arm)return false
    const model=this.access(p.id,pad.key)==='missing'?undefined:w.ctx.city.life.watcard
    const reach=reachCard(w.ctx,p,pad,arm,token,model)
    if(!reach)return false
    const serial=handle?.serial??++this.serial
    this.active.set(p.id,{...reach,serial,start:w.ctx.player.elapsed,handle})
    w.emit('begin',pad,{actor:p.id,serial,arm,part:'reader'})
    return true
  }
  revoked(token?:string){
    const a=this.active.get('player')
    if(a&&!a.result&&a.token!==token)this.cancel(a,'revoked')
  }
  cancel(a:Tap,reason:string){
    const w=this.world
    this.active.delete(a.actor)
    a.card?.removeFromParent()
    stopLayer(a.layer,'release')
    if(a.returning)stopLayer(a.returning,'release')
    if(a.handle){
      if(!a.handle.signal.aborted)a.handle.report('cancel',reason)
      w.activity.cancel(a.token,reason)
    }
    if(a.result!=='refused')w.emit('cancel',a.pad,{actor:a.actor,serial:a.serial,reason})
  }
  update(visitors:Map<string,Visitor>){
    const w=this.world,t=w.ctx.player.elapsed
    for(const a of this.active.values()){
      const {actor,arm,pad,handle:h,token,serial}=a,p=h?this.player():visitors.get(actor)
      const age=t-a.start,details={actor,serial}
      if(!p||p.body!==a.layer.body||p.body.controlled||p.body.released||!p.free(arm)||
        !a.result&&h&&(h.signal.aborted||!w.activity.can('interact',{owner,token,target:pad.key,hands:1}).allowed)){
        this.cancel(a,'ownership');continue
      }
      if(a.card)a.card.visible=age>=.05-1e-9&&age<.70-1e-9
      if(!a.result&&age>=.35-1e-9){
        const credential=this.access(actor,pad.key)
        const fit=cardFit(a),missing=!a.card||credential==='missing'
        if(!inRange(p,pad)||!clearCard(w.ctx,p,a)||!missing&&(a.layer.ended||!fit.fit)){
          a.result='miss';h?.report('miss','fit')
          w.emit('miss',pad,{...details,...fit,status:a.layer.results[0]?.status})
        }else{
          if(!missing){
            if(h&&!h.report('contact'))continue
            w.emit('contact',pad,{...details,...fit})
          }else w.emit('empty',pad,details)
          const valid=!missing&&credential==='valid'&&pad.power
          const apply=()=>pad.answer(actor,w.solver.time,missing?'missing':credential)
          if(valid){
            const grant=()=>apply()===undefined
            const committed=h?w.activity.commit(token,{effect:grant}):grant()
            if(!committed){this.cancel(a,'commit');continue}
            a.result='granted';h?.report('commit')
            w.emit('commit',pad,{...details,part:'reader',until:pad.grants.get(actor)})
          }else{
            const reason=apply()!
            a.result='refused'
            if(h){
              w.ctx.city.notify(fixed(refusals[reason]))
              w.ctx.city.until=t+1.5
              h.report('refusal',reason);w.activity.cancel(token,reason)
            }
            w.emit('refusal',pad,{...details,reason})
          }
          pad.display()
        }
        if(h&&a.result!=='refused')w.activity.recover(token)
        a.returning=withdraw(a.layer,p.time)
      }
      if(age>=.70-1e-9){
        this.active.delete(actor)
        a.card?.removeFromParent()
        if(a.returning)stopLayer(a.returning,'finished')
        if(h&&a.result!=='refused'){
          if(!h.signal.aborted)h.report('finish')
          w.activity.finish(token)
        }
        w.emit('recovered',pad,{...details,result:a.result})
      }
    }
  }
  dispose(){for(const a of this.active.values())this.cancel(a,'unload')}
}
