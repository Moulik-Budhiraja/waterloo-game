import type {Context} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {approach,smooth} from '../furniture-interactions/motion.ts'
import {grip,initial,type Station} from '../furniture-interactions/fronts.ts'
import {bodySweep,reach} from '../furniture-interactions/reach.ts'
import {resetHands,withinFit} from '../character-animation/hands.ts'
import {action,adapter,space} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {fixed} from '../localized-text-system/screen.ts'
import type {Handle,InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Input,Physics,Walker} from '../../physics.ts'
import type {Person} from '../../people.ts'
import type {Unit} from './service.ts'

export type Actor={id:string,p:Walker,body:Person}
export type Event={event:string,time:number,actor:string,serial:number,detail?:unknown}
export function operator(ctx:Context,api:Furniture,resolver:InteractionArbitration,phys:Physics,
    player:Actor,time:()=>number,observe:(e:Event)=>void,error=()=>0){
  const activity=ctx.controls.activity!
  const units=new Set<Unit>(),history=new Map<string,{terms:string,result:string}>()
  let session:ReturnType<typeof start>,serial=0
  function target(u:Unit){
    const floor=u.t.style==='floor',height=floor?.9:1.27
    const [x,y,z]=floor?u.origin:u.t.plate
    const s:Station={x,y:floor?y:y-height,z,key:u.t.id,a:0,side:1,room:{level:u.t.level} as Station['room'],
      height,width:floor?.032:.132,kind:'switch',state:{...initial(),...u.read()}}
    return {s,base:{x,y:s.y,z:z+.46},aim:floor?{x,y:y+height,z:z+.036}:grip(s)}
  }
  function valid(u:Unit,{p,body,id}:Actor){
    if(!units.has(u)||!p.grounded||!body.body||body.body.controlled||!u.permitted(id))return false
    if(id==='player'&&(ctx.city.life.seat||ctx.city.life.motion||!session&&!ctx.city.life.permits()))return false
    const {base,aim}=target(u),d=Math.hypot(base.x-p.x,base.z-p.z)
    if(d>1.77||Math.abs(p.y-base.y)>.79||!clear(phys,{...base,y:base.y+1.374},aim))return false
    const n=Math.max(1,Math.ceil(d/.05))
    for(let i=0;i<=n;i++){
      const x=p.x+(base.x-p.x)*i/n,z=p.z+(base.z-p.z)*i/n
      if(phys.blocked(x,base.y+.11,z))return false
    }
    return true
  }
  function start(u:Unit,actor:Actor,op:number,h?:Handle){
    const {p,body,id}=actor,{s,base,aim}=target(u)
    const evidence={profile:'adult',minute:Math.floor(ctx.clock.current().minute),clear:true,reach:true,stance:true,level:true}
    const point=api.points(u.control,id,'use',evidence).find(q=>q.id==='operate')
    if(!point||point.reason!=='ready')return
    const ticket=api.reserve({id:u.control,actor:id,target:'operate',operation:String(op),producer:'home-lighting-fixtures',expected:point.expected},evidence).token
    if(!ticket)return
    const a=id==='player'?activity:undefined
    const token=a?.begin('use',{owner:'life',target:s.key,hands:1,movement:'cancel-on-move'})
    if(a&&!token){api.release(ticket!,'busy');return}
    const from={x:p.x,z:p.z,yaw:p.heading},startTime=time()
    const A=approach(Math.hypot(base.x-p.x,base.z-p.z)),H=A+150
    const sweep=bodySweep(body,phys)
    let elapsed=0,hit=false,done=false
    resetHands(body.body!)
    function emit(event:string,detail?:unknown){observe({event,actor:id,time:startTime+elapsed,serial:op,detail})}
    function end(reason:'miss'|'finish'|'cancel'){
      if(done)return
      done=true;session=undefined
      api.release(ticket!,'exit')
      if(token&&a){if(reason==='finish')a.finish(token);else a.cancel(token,reason)}
      h?.report(reason);emit(reason)
    }
    function draw(){
      body.pose(p,()=>p.y,true,'walk')
      const weight=smooth(elapsed-A,150)*(1-smooth(elapsed-H,150))
      if(weight)return reach(body,phys,s,aim,weight,'L')
    }
    function step(ms:number,input:Input,beforeContact?:()=>void){
      if(h?.signal.aborted||token&&a?.read().action?.token!==token||input.jump||Math.hypot(input.forward,input.right)>.1||
        !valid(u,actor)||!hit&&s.state.revision!==u.read().revision)return end('cancel')
      const until=elapsed+ms
      while(!done&&elapsed<until-1e-7){
        elapsed=Math.min(until,elapsed+10,hit?H+150:H)
        if(!hit&&elapsed===H){
          beforeContact?.()
          if(!valid(u,actor)||s.state.revision!==u.read().revision)return end('cancel')
        }
        const t=Math.min(1,elapsed/A)
        p.x=from.x+(base.x-from.x)*t;p.z=from.z+(base.z-from.z)*t
        p.heading=from.yaw-Math.atan2(Math.sin(from.yaw),Math.cos(from.yaw))*t
        const fit=draw()
        if(!sweep(phys===ctx.physics?ctx.people.selected.filter(person=>person.actor?.person!==body):[]))return end('miss')
        if(!hit&&elapsed===H){
          const distance=(fit?.position??Infinity)+error()
          emit('fit',[fit?.status,distance,fit?.angle])
          if(fit?.status!=='fit'||!withinFit(distance,fit.angle??Infinity)||h&&!h.report('contact'))return end('miss')
          emit('contact')
          const effect=()=>{
            if(!api.contact(ticket!,{...evidence,actor:id,target:'operate',confirmed:true}).ok)return false
            hit=true;u.commit(id)
            ctx.sound.engine?.piano(537,.033,.061,0,s,'effects');emit('sound',537)
            h?.report('commit');return true
          }
          if(!(token&&a?a.commit(token,{effect}):effect()))return end('miss')
          emit('commit');if(token)a?.recover(token)
        }
        if(elapsed===H+150)end('finish')
      }
    }
    emit('begin')
    return {u,actor,step,draw,cancel:()=>end('cancel')}
  }
  function request(actor:Actor,u:Unit,desired:boolean,revision:number,number:number,h?:Handle){
    if(!Number.isSafeInteger(number)||number<1)return 'stale'
    const k=JSON.stringify([actor.id,number]),terms=JSON.stringify([u.t.id,desired,revision]),past=history.get(k)
    if(past)return terms===past.terms?past.result:'stale'
    const result=session?'busy':revision!==u.read().revision||desired===u.read().on?'stale':
      !valid(u,actor)?'blocked':(session=start(u,actor,++serial,h))?'accepted':'denied'
    history.set(k,{terms,result});return result
  }
  let press=0
  const off=resolver.register(adapter('home-lighting-fixtures',()=>session?[]:[...units].filter(u=>valid(u,player)).map(u=>{
    const {aim,base}=target(u),{on,revision,id}=u.read()
    return action(id,'toggle',fixed(on?'interaction.prompt.turn-off':'interaction.prompt.turn-on'),160,h=>request(player,u,!on,revision,++press,h)==='accepted'?'pending':false,
      {intent:'use',context:{owner:'life',target:id,hands:1},revision,space:space(base,1.77,.79,0,u.t.style==='floor'?.02721:.06342,aim)})
  }),()=>{}))
  return {add:(unit:Unit)=>units.add(unit),remove(u:Unit){if(session?.u===u)session.cancel();units.delete(u)},
    request,draw:()=>session?.draw(),step:(ms:number,input:Input,beforeContact?:()=>void)=>session?.step(ms,input,beforeContact),cancel:()=>session?.cancel(),
    dispose(){session?.cancel();units.clear();off()}}
}
