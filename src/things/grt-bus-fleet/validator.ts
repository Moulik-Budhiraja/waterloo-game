import type {Context} from '../feature-modules/index.ts'
import type {ActionPoint} from '../../actions.ts'
import {action,adapter} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {occupied} from '../door-handling/hand.ts'
import {masks,playLayer,stopLayer} from '../character-animation/layers.ts'
import {resetHands} from '../character-animation/hands.ts'
import {parts,skin,target,valid} from '../reach-and-press/fit.ts'

// The moving bus deck is not a controller navigation surface. Plant on
// the current footprint and fit directly, without a canStand relocation.
export function validator(ctx:Context,q:ActionPoint|undefined,active:()=>boolean){
  const {player:p,avatar,controls,city,physics}=ctx
  const a=controls.activity!,resolver=controls.arbitration?.service
  let step:(()=>void)|undefined
  if(q&&resolver)ctx.onCleanup(resolver.register(adapter('coach-reader',v=>{
    const shift=city.life.commute,pad=parts.get(q),body=avatar.body
    if(!active()||!shift?.offer(p)||!body||!pad||v.item!=='fists'||city.life.seat||!p.grounded||step)return []
    const to=pad.center.clone()
    to.x+=.00002*Math.sin(pad.yaw);to.z+=.00002*Math.cos(pad.yaw)
    if(!v.clear(v.lens,to)||!v.clear({...v.feet,y:v.feet.y+1.374},to))return []
    const side=(['R','L'] as const).filter(s=>!occupied(ctx,s)).sort((s,t)=>
      body.bones['Arm'+s].getWorldPosition(to.clone()).distanceTo(to)-body.bones['Arm'+t].getWorldPosition(to.clone()).distanceTo(to))[0]
    if(!side)return []
    return [action('coach-easygo','validate',q.label,159,h=>{
      const token=a.begin('use',{owner:'life',target:'coach-easygo',subtype:'reach',movement:'cancel-on-move'})
      if(!token)return false
      const start=p.elapsed
      resetHands(body)
      const goal=target(pad,side,.3,(from,to)=>clear(physics,from,to)?undefined:0)
      const play=playLayer(body,{token,kind:'gesture',start,rate:1,mask:masks[side],targets:[goal],
        clip:{duration:.5,sample:()=>({})},envelope:t=>Math.max(0,Math.min(1,t/.15,(.5-t)/.15))})
      if(!play.accepted){a.cancel(token,'refused');return false}
      const layer=play.layer
      function end(){
        step=undefined
        stopLayer(layer,'finished',p.elapsed)
        if(a.read().action?.token===token)a.cancel(token!,'interrupted')
      }
      h.signal.addEventListener('abort',end,{once:true})
      step=()=>{
        const age=p.elapsed-start
        if(layer.ended||!active()||!shift.offer(p)||!pad.guard()||a.read().action?.token!==token||occupied(ctx,side)){
          h.report('cancel');return
        }
        if(age<.2-1e-9)return
        const hit=skin(body,side,pad)
        const fit=hit?.inside&&hit.clear&&valid(hit.position,hit.angle,hit.gap)&&layer.results[0]?.status==='fit'
        if(fit&&h.report('contact')&&a.commit(token,{effect:()=>shift.act(p)})){
          pad.effect((f,g,d,t)=>ctx.sound.engine?.tone(f,g,d,t,1,pad.center,'effects',undefined,{category:'validation'}))
          h.report('commit');a.finish(token)
        }else h.report('miss')
        h.report('finish')
      }
      return 'pending'
    },{text:q.text,intent:'use',context:{owner:'life',target:'coach-easygo'}})]
  },()=>{})))
  return ()=>step?.()
}
