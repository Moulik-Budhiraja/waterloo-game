import {available,sanitary,wash,waiting,stains} from './water.ts'
import {fixed,type StaticKey} from '../localized-text-system/screen.ts'
import type {Residents} from '../resident-model/index.ts'
import type {FoodItems} from '../food-and-drink-items/index.ts'
import {appliance} from './appliances.ts'
import {resetHands} from '../character-animation/hands.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {project,type Handle,type InteractionArbitration,type View} from '../interaction-arbitration/index.ts'
import {action,adapter,space,type Action} from '../interaction-arbitration/live.ts'
import type {Walker,Input} from '../../physics.ts'
import type {Person} from '../../people.ts'
import type {Life} from '../../life.ts'
import {initial,grip,point,stations,type Station,type State} from './fronts.ts'
import {approach,pose,smooth} from './motion.ts'
import {bindSupport,reserve} from './support.ts'
import {bodySweep,barrier,obstructed,reach} from './reach.ts'
import {kitchen} from './food.ts'


export function accepts(data:unknown){
  return Array.isArray(data)&&new Set(data.map(row=>row?.[0])).size===data.length&&data.every(row=>Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&row[0].length&&
    row[1]&&typeof row[1].fraction==='number'&&row[1].fraction>=0&&row[1].fraction<=1&&
    ['on','closing','power'].every(k=>typeof row[1][k]==='boolean')&&[0,1,2].includes(row[1].channel)&&
    (row[1].refill===undefined||Number.isFinite(row[1].refill)&&row[1].refill>=0&&row[1].refill<=3000)&&
    (row[1].dirt===undefined||Number.isInteger(row[1].dirt)&&row[1].dirt>=0&&row[1].dirt<=15)&&
    ['soiled','drain'].every(k=>row[1][k]===undefined||typeof row[1][k]==='boolean')&&
    Number.isSafeInteger(row[1].revision)&&row[1].revision>0)
}
const storage=(s:Station)=>!sanitary(s)&&!['switch','tv','stove'].includes(s.kind)
const preferred=(s:Station)=>point(s,s.kind==='cooler'?(.454-.23*s.state.fraction)*s.side:s.kind==='drawer'?.12:storage(s)?.305*s.side:0,0,
  s.kind==='sink'?(s.bowl?.42:.68):s.kind==='shower'?.45:s.kind==='toilet'?.76:s.kind==='tv'?.639:s.kind==='switch'?.46:s.kind==='stove'?.347:s.kind==='drawer'?.63:s.height>1.6?.644:s.kind==='cooler'?.715+.21*s.state.fraction:.61)
export function stance(s:Station){
  const p=preferred(s)
  if(s.kind!=='cupboard'&&s.kind!=='cooler'||!s.room.barriers)return p
  const clear=(v:typeof p)=>!s.room.barriers.blocked(v.x,v.y+.11,v.z,.29,1.74)
  if(clear(p))return p
  const high=s.height>1.6
  for(const d of high?[.64,.69,.74,.62]:[.56,.61,.51,.68,.46,.42,.38,.36,.34]){
    for(const u of [.23,.32,.16,.39,.085,.47,0,-.09,.51,.55,.63,-.21,-.23]){
      const q=point(s,u*s.side,0,d)
      if(clear(q)&&Math.hypot(q.x-grip(s).x,q.z-grip(s).z)<.71)return q
    }
  }
  return p
}
export function operations(ctx:Context,api:Furniture,activity:PlayerActivity,arbitration:InteractionArbitration){
  const {rooms,physics,city,sound}=ctx,inv=ctx.get<Inventory>('inventory-and-ownership'),stock=kitchen(inv)
  const meals=ctx.get<FoodItems>('food-and-drink-items'),producer='furniture-interactions'
  const residents=ctx.get<Residents>('resident-model')
  function relief(body:Person,need:'bladder'|'hygiene'){
    const source=body.residentSource
    if(!source)return
    const key=residents.resolve(source[0],source[1])
    const resident=key&&residents.get(key)
    if(!resident)return
    residents.commit(producer,residents.serial(producer)+1,{[resident.id]:resident.revision},[{kind:'relief',need,id:resident.id}])
  }
  let serving:string|undefined
  const detach=meals.attach(producer,{allows:q=>q.actor==='player'&&q.verb==='issue'&&q.batch===serving&&!!serving})
  if(detach)ctx.onCleanup(detach)
  function serve(id:string){
    const serial=meals.serial(producer),next=meals.next()
    if(!serial||!next)return false
    serving=id
    try{
      const ticket=meals.preview({actor:'player',producer,serial,id:next,revision:0,batch:id,key:'plate-3',
        verb:'issue',count:4,to:{actor:'player',slot:'right'}})
      return !!ticket&&!!meals.contact(ticket,{clear:true,level:true,confirmed:true})?.ok
    }finally{serving=undefined}
  }
  const states=new Map<string,State>(ctx.saved as [string,State][]|undefined)
  const queue=waiting(),busy=new Set<Station>()
  const dirt=(id:string)=>states.get('@dirt/'+id)?.dirt??0
  const masks=new Map<string,ReturnType<typeof stains>>()
  function dirty(id:string,mask:number){
    if(!Number.isInteger(mask)||mask<0||mask>15)throw Error('Invalid dirt mask')
    states.set('@dirt/'+id,{...initial(),dirt:mask})
    masks.get(id)?.(mask)
  }
  const filling=new Set([...states.values()].filter(s=>s.refill))
  let dishes:Station|undefined
  let dishTicket:ReturnType<typeof reserve>
  function support(s:Station){
    let b=bindings.get(s.key)
    if(!b){
      b=bindSupport(api,'chair',s.key,{...s,seat:s.a,label:'',radius:1.77},String(s.room.l.b.id),s.room.level,()=>{},true)
      bindings.set(s.key,b)
    }
    return b
  }
  function kitchenUse(active:boolean){
    const r=rooms.active
    const s=active&&r?(stations.get(r)??[]).find(x=>x.kind==='sink'&&x.dishes):undefined
    if(dishes&&dishes!==s){
      const old=dishes
      if(dishTicket)api.release(dishTicket,'exit')
      dishTicket=undefined
      busy.delete(old);dishes=undefined
      old.state.on=false;changed(old)
    }
    if(!s)return false
    if(dishes===s)return available(s)
    if(busy.has(s)||!available(s))return false
    const q=stance(s)
    if(Math.hypot(ctx.player.x-q.x,ctx.player.z-q.z)<.49||physics.blocked(q.x,q.y+.11,q.z))return false
    dishTicket=reserve(api,support(s).id,'operate','resident','use-'+ ++serial,
      {profile:'adult',minute:Math.floor(ctx.clock.current().minute),level:true,clear:true,stance:true,reach:true})
    if(!dishTicket)return false
    dishes=s;busy.add(s);s.state.on=true;changed(s)
    return true
  }
  // The scheduled washer occupies both the approach and the working
  // space over the basin. A nearby cabinet must not draw a hand through it.
  function overlapsWasher(s:Station){
    if(!dishes||s.room!==dishes.room)return false
    const q=stance(dishes),dest=stance(s)
    return Math.hypot(dest.x-q.x,dest.z-q.z)<.5||Math.hypot(s.x-dishes.x,s.z-dishes.z)<.71
  }
  function tick(dt:number){
    clock+=dt*1000
    if(dishes&&(dishes.room!==rooms.active||!available(dishes)||dishTicket&&revoked.has(dishTicket.operation)))kitchenUse(false)
    for(const state of filling){
      if(!state.power)continue
      state.refill=Math.max(0,state.refill!-dt*1000)
      if(state.refill<1e-6){state.refill=0;filling.delete(state);ctx.checkpoint()}
      for(const s of rooms.active&&stations.get(rooms.active)||[])if(s.state===state)s.paint?.(state,0)
    }
    queue.tick(clock,s=>busy.has(s))
  }
  const bindings=new Map<string,ReturnType<typeof bindSupport>>()
  const listeners=new Set<(e:{event:string,time:number,actor:string,serial:number,target:string,detail?:unknown})=>void>()
  let serial=states.get('@serial')?.revision??0,clock=0
  const revoked=new Set<string>()
  ctx.onCleanup(api.subscribe({},event=>{
    for(const t of event.invalidated)if(t.operation.startsWith('use-'))revoked.add(t.operation)
  }))
  function restore(r:Station['room']){
    for(const s of stations.get(r)??[]){
      const state=states.get(s.key)
      if(!state)continue
      s.state=state;s.channel?.(state.channel);s.paint?.(state,0,stock.food(s)?.def.kind);barrier(s)
    }
  }
  rooms.rendered.add(restore)
  ctx.onCleanup(()=>rooms.rendered.delete(restore))
  function changed(s:Station){
    if(serial)states.set('@serial',{...initial(),revision:serial})
    s.state.revision++
    states.set(s.key,s.state)
    s.paint?.(s.state,0,stock.food(s)?.def.kind)
    ctx.checkpoint()
  }
  function supply(s:Station,power:boolean){
    if(s.state.power===power)return
    s.state.power=power
    if(!power){
      if(s.kind==='tv')s.channel?.(0)
      if(s.kind==='stove')s.state.on=false
    }
    changed(s)
  }
  function actor(id:string,p:Walker,life:Life,body:Person){
    const a=id==='player'?activity:undefined
    masks.get(id)?.(0)
    const paint=stains(body)
    masks.set(id,paint);paint(dirt(id))
    ctx.onCleanup(()=>paint(0))
    let current:ReturnType<typeof session>|undefined
    let carried:Station['bowl']
    function dropVisual(){carried?.removeFromParent();carried=undefined}
    function carry(s:Station){
      dropVisual()
      if(!s.bowl)return
      carried=s.bowl.clone()
      carried.visible=true
      body.group.add(carried)
      carried.position.set(.205,1.075,-.325)
      carried.rotation.set(0,0,0)
    }
    ctx.onCleanup(dropVisual)
    function begin(s:Station,verb:string,h?:Handle,target=s.key){
      if(s.allowed&&!s.allowed(id,verb))return false
      if((s.kind==='switch'||s.kind==='tv')&&verb!=='toggle')return false
      if(s.kind==='stove'&&!['cook','toggle','pickup','place'].includes(verb))return false
      if(sanitary(s)&&verb!=='use'||storage(s)&&!['open','close','pickup','place'].includes(verb))return false
      if(current||life.seat||life.motion||!p.grounded||s.disposed||s.room!==rooms.active||!body.body)return false
      if(busy.has(s)||overlapsWasher(s)||queue.blocked(s,id)||sanitary(s)&&!available(s))return false
      if(wash(s)&&(life.product||a?.read().hands))return false
      const dest=stance(s),d=Math.hypot(p.x-dest.x,p.z-dest.z),state=s.state
      if(Math.abs(p.y-s.y)>.79||d>(s.point?.radius??1.77)||physics.blocked(dest.x,s.y+.11,dest.z))return false
      for(let i=1;i<d/.08;i++){
        const t=i*.08/d
        if(physics.blocked(p.x+(dest.x-p.x)*t,p.y+.11,p.z+(dest.z-p.z)*t))return false
      }
      const food=stock.food(s),held=stock.held(id)
      const cook=s.kind==='stove'&&food?.def.kind==='ingredient'&&(verb==='cook'||!state.on&&verb==='toggle')
      if(verb==='cook'&&(!cook||!state.on))return false
      if((cook||verb==='pickup')&&(held||life.product||a?.read().hands))return false
      if(verb==='pickup'&&(!food||storage(s)&&state.fraction!==1)||verb==='place'&&(!held||food||storage(s)&&state.fraction!==1))return false
      const evidence={profile:'adult',minute:Math.floor(ctx.clock.current().minute),level:true,clear:true,stance:true,reach:true}
      const b=support(s)
      const ticket=reserve(api,b.id,'operate',id,'use-'+ ++serial,evidence)
      if(!ticket)return false
      const token=a?.begin('use',{owner:'life',target,hands:cook||wash(s)?2:1,movement:'cancel-on-move'})
      if(a&&!token){api.release(ticket,'busy');return false}
      busy.add(s);queue.leave(s,id)
      resetHands(body.body)
      current=session(s,verb,cook,token,ticket,evidence,h)
      current.emit('begin')
      return 'pending' as const
    }
    function session(s:Station,verb:string,cook:boolean,token:string|undefined,ticket:NonNullable<ReturnType<typeof reserve>>,
      evidence:Parameters<typeof reserve>[5],h?:Handle){
      const state=s.state,original={x:p.x,y:p.y,z:p.z,a:p.heading},dest=stance(s)
      const A=approach(Math.hypot(dest.x-p.x,dest.z-p.z)),H=A+(s.kind==='toilet'?2450:150),op=h?.serial??serial,start=clock
      const move=verb==='open'||verb==='close',from=state.fraction,to=verb==='close'?0:1
      const washing=wash(s)&&!state.on,toilet=s.kind==='toilet'
      const sweep=bodySweep(body,physics)
      let passes=0,closeAt=washing?(s.kind==='sink'?2150:4150):0
      const duration=move?400*Math.abs(to-from):0
      let end=H+(move?duration+300:cook?4470:closeAt+150)
      const selected=(verb==='place'?stock.held(id):stock.food(s))?.id
      const delta=Math.atan2(Math.sin(s.a-p.heading),Math.cos(s.a-p.heading))
      let elapsed=0,hit=false,committed=false,done=false,meal=false,revision=state.revision
      function emit(event:string,detail?:unknown){
        const e=Object.freeze({event,time:start+elapsed,actor:id,serial:op,target:s.key,detail})
        for(const fn of listeners)try{fn(e)}catch{/* isolate observers */}
      }
      function stop(reason:string){
        if(done)return
        done=true;current=undefined;busy.delete(s)
        api.release(ticket,'exit')
        revoked.delete(ticket.operation)
        if(move&&state.fraction!==from){barrier(s);if(!committed)changed(s)}
        s.paint?.(state,0,stock.food(s)?.def.kind)
        if(reason==='finish'){if(token)a?.finish(token);h?.report('finish')}
        else{
          if(token)a?.cancel(token,reason)
          if(reason==='miss')h?.report('miss')
          h?.report('cancel',reason)
        }
        emit(reason)
      }
      function note(f:number,v=.033,d=.061,t=0){
        sound.engine?.piano(f,v,d,t,s,'effects');emit('sound',f)
      }
      const confirm=()=>api.contact(ticket,{...evidence,actor:id,target:'operate',confirmed:true}).ok
      function effect(){
        // The contract consumes a use token. Keep the pan reserved until
        // the inventory exchange, including when heat was already on.
        if(!cook&&!confirm())return false
        if(verb==='pickup'||verb==='place'){
          if(!selected)return false
          const hot=verb==='pickup'&&stock.food(s)?.def.kind==='meal'
          if(hot&&id==='player'&&!serve(selected))return false
          if(!stock.change(id,s,verb,selected))return false
          if(verb==='place')dropVisual()
          else if(!hot)carry(s)
          if(hot&&id!=='player'){
            life.product='meal';life.portions=4;life.hotLines=0
          }
          note(464)
        }else if(toilet){
          state.refill=3000;state.soiled=false;filling.add(state);note(118,.05,.63)
        }else if(wash(s)){state.on=washing;note(washing?732:335)}
        else if(move){state.closing=to===1;note(to?209:124)}
        else if(s.kind==='switch'){state.on=!state.on;note(537)}
        else if(!state.power)return false
        else if(s.kind==='tv')s.point!.run!(note)
        else if(verb==='toggle'){state.on=!state.on;note(state.on?185:126)}
        changed(s);revision=state.revision
        h?.report('commit')
        return true
      }
      function draw(){
        const t=elapsed-H,weight=smooth(t+150,150)*(1-smooth(t-(move?duration:cook?4320:0),move?300:150))
        if(toilet&&elapsed>A&&elapsed<A+2300){
          const t=elapsed-A
          const descent=Math.min(250,t,(2300-t)*250/350)
          pose(body,descent,false)
          if(descent===250)for(const side of ['L','R']){
            body.bones['Thigh'+side].rotation.x=1.48
            body.bones['Shin'+side].rotation.x=-1.53
            body.bones['Foot'+side].rotation.x=.05
          }
          body.bones.Hips.rotation.y+=Math.PI*smooth(t,250)*smooth(2300-t,350)
          return
        }
        if(washing&&t>0&&t<=closeAt-150){
          const u=.5-.5*Math.cos(t*Math.PI/500)
          const sink=s.kind==='sink',y=sink?1.005+.082*u:1.28+.41*u-.12*passes
          body.bones.Spine.rotation.x-=sink?.48:.22*(1-u)
          for(const side of ['L','R'] as const)reach(body,physics,s,point(s,(side==='L'?-1:1)*(.06+.035*u),y,sink?(s.bowl?-.07:.14):.29),1,side)
          return
        }
        if(!weight&&(!washing||t<=0))return
        const low=s.kind==='cupboard'&&s.height<1
        const bend=toilet?.32:s.kind==='sink'?.37:s.kind==='cooler'?.36:low?.8:verb==='pickup'&&s.kind!=='stove'?.48:s.kind==='tv'?.62:s.kind==='stove'?.32:s.height>1.6?.17:.24
        if(low){
          const squat=.58*weight
          body.bones.Hips.position.y-=.16*weight
          for(const side of ['L','R']){
            body.bones['Thigh'+side].rotation.x+=squat
            body.bones['Shin'+side].rotation.x-=2*squat
            body.bones['Foot'+side].rotation.x+=squat
          }
        }
        body.bones.Spine.rotation.x-=bend*(washing&&t>0?smooth(closeAt+150-t,150):weight)
        const transfer=verb==='pickup'||verb==='place'||verb==='cook'
        const target=transfer?point(s,0,1.15,s.kind==='drawer'?.26:-.035):grip(s)
        if(cook&&t>0){
          const lift=smooth(t,480)-smooth(t-480,960)
          const stir=t>1440?Math.sin(t*Math.PI/720)*.075:0
          const y=1.145+.23*lift
          reach(body,physics,s,point(s,-.108,y,.025),weight,'L')
          return reach(body,physics,s,point(s,.108+stir,y,.025),weight,'R')
        }
        if(washing&&s.kind==='sink'){
          const u=smooth(t+150,150)*smooth(closeAt+150-t,150)
          reach(body,physics,s,point(s,-.145,1.135,s.bowl?.32:.55),u,'L')
        }
        if(washing&&(t<0||t>closeAt)){
          const lift=Math.sin(Math.PI*(t<0?-t:t-closeAt)/150)
          target.y+=.17*lift
          target.x+=.31*lift*Math.sin(s.a)
          target.z+=.31*lift*Math.cos(s.a)
        }
        return reach(body,physics,s,target,washing&&t>0?smooth(closeAt+150-t,150):weight,sanitary(s)||s.kind==='stove'||s.kind==='drawer'?'R':s.side>0?'L':'R')
      }
      function advance(){
        const u=Math.min(1,elapsed/A),t=elapsed-H
        const seated=toilet?smooth(elapsed-A,250)*smooth(A+2300-elapsed,350):0
        const x=original.x+(dest.x-original.x)*u-.485*seated*Math.sin(s.a)
        const z=original.z+(dest.z-original.z)*u-.485*seated*Math.cos(s.a)
        if(physics.blocked(x,p.y+.11,z)){stop('cancel');return}
        p.phase+=Math.hypot(x-p.x,z-p.z)*Math.PI*2/1.62
        p.x=x;p.z=z;p.heading=original.a+delta*u;p.speed=elapsed<A?Math.hypot(dest.x-original.x,dest.z-original.z)*1000/A:0
        p.moving=Math.min(1,p.speed/1.28)*(sanitary(s)?.46*Math.sin(Math.PI*u):1)
        let fitted:ReturnType<typeof draw>=undefined
        if(sanitary(s)){
          body.pose(p,()=>p.y,true,'walk')
          fitted=draw()
          if(!sweep(ctx.people.selected)){emit('blocked');stop('miss');return}
        }
        if(toilet&&elapsed===A+250)emit('occupied')
        if(toilet&&elapsed===A+2300)emit('vacated')
        if(t<0)return
        if(!hit){
          if(!sanitary(s))body.pose(p,()=>p.y,true,'walk')
          const fit=sanitary(s)?fitted:draw()
          emit('fit',[fit?.status,fit?.position,fit?.angle])
          if(!fit||fit.status!=='fit'||h&&!h.report('contact')){stop('miss');return}
          hit=true;emit('contact')
          if(move){state.closing=to===0;note(283,.019,.045)}
        }
        if(move&&!committed){
          const f=from+(to-from)*smooth(t,duration)
          if(obstructed(s,f,[p,...ctx.people.selected])||s.blocked?.(f)){stop('miss');return}
          state.fraction=f
          s.paint?.(state,t,stock.food(s)?.def.kind)
          if(t>0)barrier(s)
        }
        if(!committed&&t>=duration){
          if(!(token&&a?a.commit(token,{effect}):effect())){stop('miss');return}
          committed=true;emit('commit')
          if(toilet){emit('flushed');if(!a)relief(body,'bladder')}
        }
        if(washing&&state.on){
          if(t>=(passes+1)*1000&&t<=closeAt-150){
            dirty(id,dirt(id)&~(1<<passes))
            emit('cleaned',passes++);ctx.checkpoint()
            if(!a&&passes===4)relief(body,'hygiene')
          }
          if(t>=closeAt){
            state.on=false;changed(s);revision=state.revision;note(335);emit('closed')
          }
        }
        if(cook){
          if(!state.on||!state.power){stop('cancel');return}
          if(t>=4320&&!meal){
            if(!selected||!confirm()||!stock.change(id,s,'cook',selected)){stop('cancel');return}
            meal=true;note(871,.042,.36);emit('mealReady',stock.food(s)?.id)
          }
          s.paint?.(state,t,stock.food(s)?.def.kind)
        }
        if(elapsed>=end)stop('finish')
      }
      function step(dt:number,input:Input){
        if(s.allowed&&!s.allowed(id,verb)||revoked.has(ticket.operation)||s.disposed||rooms.active!==s.room||state.revision!==revision||h?.signal.aborted||token&&a?.read().action?.token!==token||
          !p.grounded||input.jump||Math.hypot(input.forward,input.right)>.1||body.body?.controlled){stop('cancel');return false}
        const until=elapsed+dt*1000
        p.elapsed+=dt
        while(!done&&elapsed<until-1e-7){
          elapsed=Math.min(until,elapsed+10,...[A,A+250,A+2300,H,H+duration,H+1000,H+2000,H+3000,H+4000,H+closeAt,H+4320,end].filter(t=>t>elapsed))
          advance()
        }
        return true
      }
      return {step,draw,stop,emit,s,close(){
        if(!washing||!state.on||elapsed>=H+closeAt-150)return false
        closeAt=elapsed-H+150;end=H+closeAt+150;return true
      }}
    }
    return {begin,step:(dt:number,input:Input)=>current?.step(dt,input),draw:()=>{
        if(carried&&!current){
          body.bones.ArmR.rotation.x=.39
          body.bones.ForeR.rotation.x=1.1
        }
        current?.draw()
      },
      close:()=>current?.close(),cancel:()=>current?.stop('cancel'),dropVisual,busy:()=>current?.s}
  }
  const player=actor('player',ctx.player,city.life,ctx.avatar)
  const anchors=new WeakMap<Station,{fraction:number,base:ReturnType<typeof stance>}>()
  function query(v:View){
    const list:Action[]=[],r=rooms.active
    const active=player.busy()
    if(active&&wash(active)&&active.state.on)return [action(active.key,'stop',fixed('interaction.prompt.turn-off-water'),240,()=>player.close(),{intent:'cancel',context:{owner:'life',token:activity.read().action?.token}})]
    if(!r||!city.life.permits()||city.life.seat||city.life.motion||player.busy())return list
    for(const s of stations.get(r)??[]){
      if(s.point||s.disposed||Math.hypot(s.x-v.feet.x,s.z-v.feet.z)>2.6)continue
      if(busy.has(s)||overlapsWasher(s)||queue.blocked(s,'player'))continue
      const state=s.state
      let anchor=anchors.get(s)
      if(!anchor||anchor.fraction!==state.fraction){
        anchor={fraction:state.fraction,base:stance(s)}
        anchors.set(s,anchor)
      }
      const {base}=anchor
      if((base.x-v.feet.x)**2+(base.z-v.feet.z)**2>1.77**2||Math.abs(base.y-v.feet.y)>.79)continue
      const food=s.kind==='stove'||state.fraction===1?stock.food(s):undefined
      function add(verb:string,label:StaticKey,aim=grip(s),primary=false){
        if(s.allowed&&!s.allowed('player',verb))return
        const offer=action(s.key,verb,fixed(label),160,h=>player.begin(s,verb,h),{intent:'use',context:{owner:'life',target:s.key,hands:wash(s)?2:1},
          revision:state.revision,directOnly:verb==='pickup'||!!dishes&&s.kind==='cupboard',space:{...space(base,1.77,.79,0,(verb==='pickup'||primary)?.105:.092,aim),terminal:s.wall},
          ...(primary?{slot:'primary',item:v.item}:{})})
        // A spatial primary is a target for equipment. A held bowl owns the
        // primary itself, once its pan has passed the same projection tests.
        if(primary){
          if(!project(v,offer))return
          delete offer.space
        }
        list.push(offer)
      }
      if(sanitary(s)){
        if(available(s))add('use',s.kind==='toilet'?'interaction.prompt.toilet':state.on?'interaction.prompt.turn-off-water':
          s.kind==='sink'?'interaction.prompt.wash':'interaction.prompt.shower')
      }else if(storage(s))add(state.closing?'close':'open',state.closing?'interaction.prompt.close':'interaction.prompt.open')
      else add('toggle',state.on?'interaction.prompt.turn-off':'interaction.prompt.turn-on')
      if(s.kind==='stove'||state.fraction===1){
        const centre=point(s,0,1.15,s.kind==='drawer'?.26:-.035)
        if(food){
          if(s.kind==='stove'&&state.on&&food.def.kind==='ingredient')add('cook','interaction.prompt.cook',centre)
          else if(food.def.kind==='meal'||s.kind!=='stove')add('pickup',food.def.kind==='meal'?'interaction.prompt.take-meal':'interaction.prompt.take-bowl',centre)
        }else if(stock.held('player'))add('place','interaction.prompt.place-bowl',centre,true)
      }
    }
    return list
  }
  ctx.onCleanup(arbitration.register(adapter('furniture-interactions',query,()=>{})))
  ctx.onCleanup(()=>{kitchenUse(false);player.cancel();for(const b of bindings.values())b.release()})
  async function install(room:Station['room'],kind:Parameters<typeof appliance>[1],x:number,z:number,yaw:number,abort=ctx.signal){
    const local=new AbortController()
    room.cleanup.push(()=>local.abort())
    const model=await appliance(room,kind,x,z,yaw,AbortSignal.any([ctx.signal,local.signal,abort]),ctx.get('night-light-rendering'))
    const s=model.s
    if(kind==='fridge')stock.stock(s)
    const state=states.get(s.key)
    if(state)s.state=state
    s.paint?.(s.state,0,stock.food(s)?.def.kind);barrier(s)
    return model
  }
  return {actor,player,stock,supply,restore,query,install,save:()=>[...states].map(([k,state])=>[k,{...state}]),tick,dirt,dirty,kitchenUse,queue,busy,
    subscribe(fn:Parameters<typeof listeners.add>[0]){listeners.add(fn);return ()=>listeners.delete(fn)}}
}
