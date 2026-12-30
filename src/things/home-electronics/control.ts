import type {Context} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Handle,InteractionArbitration} from '../interaction-arbitration/index.ts'
import {action,adapter,space} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {label} from '../localized-text-system/city.ts'
import {initial,type Station} from '../furniture-interactions/fronts.ts'
import {reach,bodySweep} from '../furniture-interactions/reach.ts'
import {approach,smooth} from '../furniture-interactions/motion.ts'
import {resetHands} from '../character-animation/hands.ts'
import {stock,passive,hands,type SetHandle} from './index.ts'

function reserve(api:Furniture,id:string,operation:string,proof:import('../furniture-asset-contract/index.ts').Evidence){
  const point=api.points(id,'player','use',proof).find(q=>q.id==='operate')
  if(point?.reason!=='ready')return
  return api.reserve({id,actor:'player',operation,producer:'home-electronics',expected:point.expected,target:'operate'},proof).token
}

const labels=['west-tv.action.turn-on-the-tv','west-tv.action.change-the-channel','west-tv.action.turn-off-the-tv'] as const
export function controller(ctx:Context,api:Furniture,activity:PlayerActivity,arb:InteractionArbitration){
  const {player:p,avatar,physics,city,rooms}=ctx
  let current:ReturnType<typeof session>|undefined,serial=0
  const devices=new Set<ReturnType<typeof station>>()
  function station(tv:SetHandle,log:(event:string,detail?:unknown)=>void,options?:Lift){
    const lift=!!options
    const [x,y,z]=tv.socket(lift?'right':'handle'),[u,v,w]=tv.socket('stance')
    const aim={x,y,z},base=lift?{x,y:v,z:z+.50}:{x:u,y:v,z:w},a=lift?0:Math.atan2(u-x,w-z)
    const s:Station={kind:lift?'drawer':'tv',key:tv.id,room:rooms.active!,x,y:v,z,a,height:y-v,side:1,width:.04,state:initial()}
    function clearPath(){
      if((lift?!tv.loose()||!options.allowed():!tv.available()||passive(tv.model))||rooms.active!==s.room||!p.grounded||Math.abs(p.y-v)>.79||city.life.seat||city.life.product||!avatar.body||avatar.body.controlled)return false
      if(lift&&Math.hypot(p.x-x,p.z-z)>.94)return false
      const distance=Math.hypot(p.x-base.x,p.z-base.z)
      if(distance>1.77||!clear(physics,{x:p.x,y:p.y+1.18,z:p.z},aim))return false
      const steps=Math.ceil(distance/.06)||1
      for(let i=0;i<=steps;i++)if(physics.blocked(p.x+(base.x-p.x)*i/steps,v+.11,p.z+(base.z-p.z)*i/steps,.30,1.8))return false
      return true
    }
    return {tv,base,aim,s,clearPath,log,lift,options}
  }
  type Lift={allowed:()=>boolean,theft?:{case:string,location:string},move:(t:number)=>void}
  type Device=ReturnType<typeof station>
  const evidence=()=>({profile:'adult',minute:Math.floor(ctx.clock.current().minute),level:true,clear:true,stance:true,reach:true})
  function begin(d:Device,h:Handle){
    if(current||!d.clearPath()||!d.lift&&!d.tv.canCycle())return false
    const row=api.read(d.tv.id,'player')
    if(!('revision' in row))return false
    const ticket=d.lift?api.reserve({id:d.tv.id,actor:'player',producer:'home-electronics',operation:'lift-'+ ++serial,
      target:'lift',grip:true,expected:row.revision,...(d.options?.theft?{theft:d.options.theft}:{})},evidence()).token:
      reserve(api,d.tv.id,'tv-'+ ++serial,evidence())
    if(!ticket)return false
    const token=activity.begin('use',{owner:'life',target:d.tv.id,hands:1,movement:'cancel-on-move'})
    if(!token){api.release(ticket,'busy');return false}
    if(avatar.body)resetHands(avatar.body)
    current=session(d,ticket,h,token);d.log('begin')
    return 'pending' as const
  }
  function session(d:Device,ticket:NonNullable<ReturnType<typeof reserve>>,h:Handle,token:string){
    const {base,aim,tv,s,log}=d
    const {x,z,heading}=p,distance=Math.hypot(x-base.x,z-base.z)
    const A=d.lift?360:approach(distance),H=d.lift?580:A+150,end=d.lift?1120:H+150,revision=tv.snapshot().revision
    const turn=Math.atan2(Math.sin(s.a-heading),Math.cos(s.a-heading))
    const sweep=bodySweep(avatar,physics)
    let time=0,committed=false
    function stop(reason:string){
      current=undefined
      api.release(ticket,reason)
      if(reason==='finish'){activity.finish(token);h.report('finish')}
      else{activity.cancel(token,reason);if(reason==='miss')h.report('miss');else h.report('cancel',reason)}
      if(avatar.body)resetHands(avatar.body);log(reason)
    }
    function draw(){
      const weight=d.lift?smooth(time-190,390):smooth(time-A,150)*(1-smooth(time-H,150))
      if(!weight)return
      avatar.bones.Spine.rotation.x-=(d.lift?.74:.62)*weight
      return reach(avatar,physics,s,d.lift?{...aim,y:aim.y+.02*smooth(time-640,120)+.33*smooth(time-760,360),z:aim.z+.24*smooth(time-760,360)}:aim,weight,d.lift?'R':'L')
    }
    function step(dt:number){
      const input=ctx.controls.input
      if(h.signal.aborted||activity.read().action?.token!==token||input.jump||Math.hypot(input.forward,input.right)>.1||
        !(committed&&d.lift)&&!d.clearPath()||!committed&&tv.snapshot().revision!==revision){stop('cancel');return}
      const until=time+dt*1000
      while(time<until-1e-7){
        time=Math.min(until,time+10,time<A?A:time<H?H:end)
        const t=Math.min(1,time/A)
        p.x=x+(base.x-x)*t;p.z=z+(base.z-z)*t;p.heading=heading+turn*t
        p.speed=t<1?distance*1000/A:0;p.moving=p.speed/1.28
        avatar.pose(p,()=>p.y,true,'walk')
        const fit=draw()
        if(!sweep(ctx.people.selected)){stop('miss');return}
        if(time===H){
          log('fit',[fit?.status,fit?.position,fit?.angle])
          if(fit?.status!=='fit'||!d.clearPath()||!d.lift&&!tv.canCycle()||!h.report('contact')){stop('miss');return}
          log('contact')
          if(!activity.commit(token,{effect:()=>api.contact(ticket,{...evidence(),actor:'player',target:d.lift?'lift':'operate',confirmed:true}).ok})){stop('miss');return}
          committed=true;h.report('commit');log('commit')
        }
        if(committed&&d.lift)d.options!.move(time)
        if(time>=end){stop('finish');return}
      }
    }
    return {step,draw,stop,d}
  }
  const off=arb.register(adapter('home-electronics',view=>{
    if(current||!city.life.permits()||city.life.seat||city.life.motion)return []
    return [...devices].filter(d=>{
      if(!d.clearPath())return false
      if(!d.tv.loose())return !d.lift
      const [x,y,z]=d.tv.socket('handle'),{lens,ray}=view
      const t=(y-lens.y)/ray.y
      const button=t>0&&Math.hypot(lens.x+ray.x*t-x,lens.z+ray.z*t-z)<=.006
      return button!==d.lift
    }).map(d=>{
      const state=d.tv.snapshot()
      return action(d.tv.id,d.lift?'lift':'toggle',label(d.lift?'interaction.electronics.lift':d.tv.model in stock?labels[state.channel]:
        state.channel?'interaction.electronics.off':'interaction.electronics.on'),d.lift?190:160,h=>begin(d,h),{
        revision:state.revision,intent:'use',context:{owner:'life',target:d.tv.id,hands:1},space:space(d.base,1.77,.79,0,.02,d.aim)})
    })
  },()=>{}))
  return {attach(tv:SetHandle,log:Device['log'],lift?:Lift){
    const d=station(tv,log)
    const grip=lift&&hands(tv.model)===1?station(tv,log,lift):undefined
    if(grip)devices.add(grip)
    devices.add(d)
    return ()=>{if(current&&(current.d===d||current.d===grip))current.stop('cancel');devices.delete(d);if(grip)devices.delete(grip)}
  },step(dt:number){current?.step(dt)},busy:()=>!!current,dispose(){current?.stop('cancel');off();devices.clear()}}
}
