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
import {grip,point,stations,type Station,type State} from './fronts.ts'
import {approach,smooth} from './motion.ts'
import {bindSupport,reserve} from './support.ts'
import {barrier,obstructed,reach} from './reach.ts'
import {kitchen} from './food.ts'


export function accepts(data:unknown){
  return Array.isArray(data)&&data.every(row=>Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&row[0].length&&
    row[1]&&typeof row[1].fraction==='number'&&row[1].fraction>=0&&row[1].fraction<=1&&
    ['on','closing','power'].every(k=>typeof row[1][k]==='boolean')&&[0,1,2].includes(row[1].channel)&&
    Number.isSafeInteger(row[1].revision)&&row[1].revision>0)
}
const storage=(s:Station)=>!['switch','tv','stove'].includes(s.kind)
export const stance=(s:Station)=>point(s,s.kind==='cooler'?(.454-.23*s.state.fraction)*s.side:s.kind==='drawer'?.12:storage(s)?.305*s.side:0,0,
  s.kind==='tv'?.639:s.kind==='switch'?.46:s.kind==='stove'?.347:s.kind==='drawer'?.63:s.height>1.6?.644:s.kind==='cooler'?.715+.21*s.state.fraction:.61)
export function operations(ctx:Context,api:Furniture,activity:PlayerActivity,arbitration:InteractionArbitration){
  const {rooms,physics,city,sound}=ctx,inv=ctx.get<Inventory>('inventory-and-ownership'),stock=kitchen(inv)
  const meals=ctx.get<FoodItems>('food-and-drink-items'),producer='furniture-interactions'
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
  const bindings=new Map<string,ReturnType<typeof bindSupport>>()
  const listeners=new Set<(e:{event:string,time:number,actor:string,serial:number,target:string,detail?:unknown})=>void>()
  let serial=0,clock=0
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
      if(current||life.seat||life.motion||!p.grounded||s.disposed||s.room!==rooms.active||!body.body)return false
      const dest=stance(s),d=Math.hypot(p.x-dest.x,p.z-dest.z),state=s.state
      if(Math.abs(p.y-s.y)>.79||d>(s.point?.radius??1.77)||physics.blocked(dest.x,s.y+.11,dest.z))return false
      const food=stock.food(s),held=stock.held(id)
      const cook=s.kind==='stove'&&food?.def.kind==='ingredient'&&(verb==='cook'||!state.on&&verb==='toggle')
      if((cook||verb==='pickup')&&(held||life.product||a?.read().hands))return false
      if(verb==='pickup'&&(!food||storage(s)&&state.fraction!==1)||verb==='place'&&(!held||food||storage(s)&&state.fraction!==1))return false
      const evidence={profile:'adult',minute:Math.floor(ctx.clock.current().minute),level:true,clear:true,stance:true,reach:true}
      let b=bindings.get(s.key)
      if(!b){
        b=bindSupport(api,'chair',s.key,{...s,seat:s.a,label:'',radius:1.77},String(s.room.l.b.id),s.room.level,()=>{},true)
        bindings.set(s.key,b)
      }
      const ticket=reserve(api,b.id,'operate',id,'use-'+ ++serial,evidence)
      if(!ticket)return false
      const token=a?.begin('use',{owner:'life',target,hands:cook?2:1,movement:'cancel-on-move'})
      if(a&&!token){api.release(ticket,'busy');return false}
      resetHands(body.body)
      current=session(s,verb,cook,token,ticket,evidence,h)
      current.emit('begin')
      return 'pending' as const
    }
    function session(s:Station,verb:string,cook:boolean,token:string|undefined,ticket:NonNullable<ReturnType<typeof reserve>>,
      evidence:Parameters<typeof reserve>[5],h?:Handle){
      const state=s.state,original={x:p.x,y:p.y,z:p.z,a:p.heading},dest=stance(s)
      const A=approach(Math.hypot(dest.x-p.x,dest.z-p.z)),H=A+150,op=h?.serial??serial,start=clock
      const move=verb==='open'||verb==='close',from=state.fraction,to=verb==='close'?0:1
      const duration=move?400*Math.abs(to-from):0,end=H+(move?duration+300:cook?4470:150)
      const selected=(verb==='place'?stock.held(id):stock.food(s))?.id
      const delta=Math.atan2(Math.sin(s.a-p.heading),Math.cos(s.a-p.heading))
      let elapsed=0,hit=false,committed=false,done=false,meal=false,revision=state.revision
      function emit(event:string,detail?:unknown){
        const e=Object.freeze({event,time:start+elapsed,actor:id,serial:op,target:s.key,detail})
        for(const fn of listeners)try{fn(e)}catch{/* isolate observers */}
      }
      function stop(reason:string){
        if(done)return
        done=true;current=undefined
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
        }else if(move){state.closing=to===1;note(to?209:124)}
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
        if(!weight)return
        const low=s.kind==='cupboard'&&s.height<1
        const bend=s.kind==='cooler'?.36:low?.8:verb==='pickup'&&s.kind!=='stove'?.48:s.kind==='tv'?.62:s.kind==='stove'?.32:s.height>1.6?.17:.24
        if(low){
          const squat=.58*weight
          body.bones.Hips.position.y-=.16*weight
          for(const side of ['L','R']){
            body.bones['Thigh'+side].rotation.x+=squat
            body.bones['Shin'+side].rotation.x-=2*squat
            body.bones['Foot'+side].rotation.x+=squat
          }
        }
        body.bones.Spine.rotation.x-=bend*weight
        const transfer=verb==='pickup'||verb==='place'||verb==='cook'
        const target=transfer?point(s,0,1.15,s.kind==='drawer'?.26:-.035):grip(s)
        if(cook&&t>0){
          const lift=smooth(t,480)-smooth(t-480,960)
          const stir=t>1440?Math.sin(t*Math.PI/720)*.075:0
          const y=1.145+.23*lift
          reach(body,physics,s,point(s,-.108,y,.025),weight,'L')
          return reach(body,physics,s,point(s,.108+stir,y,.025),weight,'R')
        }
        return reach(body,physics,s,target,weight,s.kind==='stove'||s.kind==='drawer'?'R':s.side>0?'L':'R')
      }
      function advance(){
        const u=Math.min(1,elapsed/A),t=elapsed-H
        const x=original.x+(dest.x-original.x)*u,z=original.z+(dest.z-original.z)*u
        if(physics.blocked(x,p.y+.11,z)){stop('cancel');return}
        p.phase+=Math.hypot(x-p.x,z-p.z)*Math.PI*2/1.62
        p.x=x;p.z=z;p.heading=original.a+delta*u;p.moving=elapsed<A?1:0;p.speed=p.moving*1.28
        if(t<0)return
        if(!hit){
          body.pose(p,()=>p.y,true,'walk')
          const fit=draw()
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
        if(revoked.has(ticket.operation)||s.disposed||rooms.active!==s.room||state.revision!==revision||h?.signal.aborted||token&&a?.read().action?.token!==token||
          !p.grounded||input.jump||Math.hypot(input.forward,input.right)>.1||body.body?.controlled){stop('cancel');return false}
        const until=elapsed+dt*1000
        p.elapsed+=dt
        while(!done&&elapsed<until-1e-7){
          elapsed=Math.min(until,elapsed+10,...[A,H,H+duration,H+4320,end].filter(t=>t>elapsed))
          advance()
        }
        return true
      }
      return {step,draw,stop,emit,s}
    }
    return {begin,step:(dt:number,input:Input)=>current?.step(dt,input),draw:()=>{
        if(carried&&!current){
          body.bones.ArmR.rotation.x=.39
          body.bones.ForeR.rotation.x=1.1
        }
        current?.draw()
      },
      cancel:()=>current?.stop('cancel'),dropVisual,busy:()=>current?.s}
  }
  const player=actor('player',ctx.player,city.life,ctx.avatar)
  function query(v:View){
    const list:Action[]=[],r=rooms.active
    if(!r||!city.life.permits()||city.life.seat||city.life.motion||player.busy())return list
    for(const s of stations.get(r)??[]){
      if(s.point||s.disposed||Math.hypot(s.x-v.feet.x,s.z-v.feet.z)>2.6)continue
      const state=s.state,base=stance(s),food=s.kind==='stove'||state.fraction===1?stock.food(s):undefined
      function add(verb:string,label:string,aim=grip(s),primary=false){
        const offer=action(s.key,verb,label,160,h=>player.begin(s,verb,h),{intent:'use',context:{owner:'life',target:s.key,hands:1},
          revision:state.revision,directOnly:verb==='pickup',space:{...space(base,1.77,.79,0,(verb==='pickup'||primary)?.105:.092,aim),terminal:s.wall},
          ...(primary?{slot:'primary',item:v.item}:{})})
        // A spatial primary is a target for equipment. A held bowl owns the
        // primary itself, once its pan has passed the same projection tests.
        if(primary){
          if(!project(v,offer))return
          delete offer.space
        }
        list.push(offer)
      }
      if(storage(s))add(state.closing?'close':'open',state.closing?'Close':'Open')
      else add('toggle',state.on?'Turn off':'Turn on')
      if(s.kind==='stove'||state.fraction===1){
        const centre=point(s,0,1.15,s.kind==='drawer'?.26:-.035)
        if(food){
          if(s.kind==='stove'&&state.on&&food.def.kind==='ingredient')add('cook','Cook',centre)
          else if(food.def.kind==='meal'||s.kind!=='stove')add('pickup',food.def.kind==='meal'?'Take meal':'Take bowl',centre)
        }else if(stock.held('player'))add('place','Place bowl',centre,true)
      }
    }
    return list
  }
  ctx.onCleanup(arbitration.register(adapter('furniture-interactions',query,()=>{})))
  ctx.onCleanup(()=>{player.cancel();for(const b of bindings.values())b.release()})
  async function install(room:Station['room'],kind:Parameters<typeof appliance>[1],x:number,z:number,yaw:number){
    const local=new AbortController()
    room.cleanup.push(()=>local.abort())
    const model=await appliance(room,kind,x,z,yaw,AbortSignal.any([ctx.signal,local.signal]),ctx.get('night-light-rendering'))
    const s=model.s
    if(kind==='fridge')stock.stock(s)
    const state=states.get(s.key)
    if(state)s.state=state
    s.paint?.(s.state,0,stock.food(s)?.def.kind);barrier(s)
    return model
  }
  return {actor,player,stock,supply,restore,query,install,save:()=>[...states],tick:(dt:number)=>{clock+=dt*1000},
    subscribe(fn:Parameters<typeof listeners.add>[0]){listeners.add(fn);return ()=>listeners.delete(fn)}}
}
