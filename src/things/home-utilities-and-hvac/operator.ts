import type {Context} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {approach,smooth} from '../furniture-interactions/motion.ts'
import {initial,type Station} from '../furniture-interactions/fronts.ts'
import {bodySweep,reach} from '../furniture-interactions/reach.ts'
import {resetHands,withinFit} from '../character-animation/hands.ts'
import {action,adapter,space} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Handle,InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Input,Physics,Walker} from '../../physics.ts'
import type {Person} from '../../people.ts'
export type Unit={control:string,key:string,feet:number,aim:{x:number,y:number,z:number},width:number,height:number,
  t:{id:string,terminal?:Station['wall'],permitted:string[],level:number},allowed:(id:string)=>boolean,
  revision:()=>number,verb:()=>string|undefined,apply:(revision:number)=>boolean,paint:()=>void}

export type Actor={id:string,p:Walker,body:Person}
export type Event={event:string,time:number,actor:string,serial:number,detail?:unknown}
export function operator(ctx:Context,api:Furniture,resolver:InteractionArbitration,phys:Physics,
    player:Actor,time:()=>number,observe:(e:Event)=>void,error=()=>0){
  const activity=ctx.controls.activity!
  const units=new Set<Unit>(),history=new Map<string,{terms:string,result:string}>()
  let session:ReturnType<typeof start>,serial=0
  function target(u:Unit){
    const {x,y,z}=u.aim,feet=u.feet
    const s:Station={wall:u.t.terminal,x,y:feet,z,key:u.control+'/'+u.key,a:0,side:1,room:{level:u.t.level} as Station['room'],
      height:y-feet,width:u.width,kind:'switch',state:{...initial(),revision:u.revision()}}
    return {s,base:{x,y:feet,z:z+.46},aim:u.aim}
  }
  function valid(u:Unit,{p,body,id}:Actor){
    if(!units.has(u)||!p.grounded||!body.body||body.body.controlled||!u.t.permitted.includes(id)||!u.allowed(id))return false
    if(id==='player'&&(ctx.city.life.seat||ctx.city.life.motion||!session&&!ctx.city.life.permits()))return false
    const {base,aim}=target(u),d=Math.hypot(base.x-p.x,base.z-p.z)
    if(d>1.77||Math.abs(p.y-base.y)>.79||!clear(phys,{x:p.x,y:p.y+1.62,z:p.z},aim)||!clear(phys,{...base,y:base.y+1.374},aim))return false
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
    const point=api.points(u.control,id,'use',evidence).find(q=>q.id===u.key)
    if(!point||point.reason!=='ready')return
    const ticket=api.reserve({id:u.control,actor:id,target:u.key,operation:String(op),producer:'home-utilities-and-hvac',expected:point.expected},evidence).token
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
      if(weight&&s.height<1){
        const deep=s.height<.5,k=(deep?.94:.62)*weight
        body.bones.Hips.position.y-=(deep?.38:.17)*weight
        for(const side of ['L','R']){
          body.bones['Thigh'+side].rotation.x+=k
          body.bones['Shin'+side].rotation.x-=2*k
          body.bones['Foot'+side].rotation.x+=k
        }
        body.bones.Spine.rotation.x-=(deep?1.05:.8)*weight
      }
      if(weight)return reach(body,phys,s,aim,weight,'L')
    }
    function step(ms:number,input:Input,beforeContact?:()=>void){
      if(h?.signal.aborted||token&&a?.read().action?.token!==token||input.jump||Math.hypot(input.forward,input.right)>.1||
        !valid(u,actor)||!hit&&s.state.revision!==u.revision())return end('cancel')
      const until=elapsed+ms
      while(!done&&elapsed<until-1e-7){
        elapsed=Math.min(until,elapsed+10,hit?H+150:H)
        if(!hit&&elapsed===H){
          beforeContact?.()
          if(!valid(u,actor)||s.state.revision!==u.revision())return end('cancel')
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
            if(!api.contact(ticket!,{...evidence,actor:id,target:u.key,confirmed:true}).ok)return false
            if(!u.apply(s.state.revision))return false
            hit=true;u.paint()
            ctx.sound.engine?.piano(537,.033,.06,0,s,'effects');emit('sound',537)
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
  function request(actor:Actor,u:Unit,desired:string,revision:number,number:number,h?:Handle){
    if(!Number.isSafeInteger(number)||number<1)return 'stale'
    const k=JSON.stringify([actor.id,number]),terms=JSON.stringify([u.t.id,u.key,desired,revision]),past=history.get(k)
    if(past)return terms===past.terms?past.result:'stale'
    const result=session?'busy':revision!==u.revision()||desired!==u.verb()?'stale':
      !valid(u,actor)?'blocked':(session=start(u,actor,++serial,h))?'accepted':'denied'
    if(result!=='accepted')observe({event:'refused',time:time(),actor:actor.id,serial:number,detail:result})
    history.set(k,{terms,result});return result
  }
  let press=0
  const off=resolver.register(adapter('home-utilities-and-hvac',view=>session?[]:[...units].flatMap(u=>{
    const {aim,base}=target(u),verb=u.verb(),revision=u.revision()
    if(!verb||!valid(u,player)||view.ray.z>=0)return []
    const t=(aim.z-view.lens.z)/view.ray.z
    if(t<0||Math.abs(view.lens.x+t*view.ray.x-aim.x)>u.width/2||Math.abs(view.lens.y+t*view.ray.y-aim.y)>u.height/2)return []
    const id=u.control+'/'+u.key
    return [action(id,'breaker',verb,160,h=>request(player,u,verb,revision,++press,h)==='accepted'?'pending':false,
      {intent:'use',context:{owner:'life',target:id,hands:1},revision,space:space(base,1.77,.79,0,.019,aim)})]
  }),()=>{}))
  return {add:(unit:Unit)=>units.add(unit),remove(u:Unit){if(session?.u===u)session.cancel();units.delete(u)},
    request,draw:()=>session?.draw(),step:(ms:number,input:Input,beforeContact?:()=>void)=>session?.step(ms,input,beforeContact),cancel:()=>session?.cancel(),
    dispose(){session?.cancel();units.clear();off()}}
}
