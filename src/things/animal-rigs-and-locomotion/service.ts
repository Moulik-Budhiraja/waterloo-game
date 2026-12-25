import {island,type Frame} from './island.ts'
import {plan,corridor,rad,ease,turn,type Path} from './flight.ts'
import {terrain} from './terrain.ts'
import {Quaternion as Q,Matrix4,Vector3 as V,type Scene} from 'three'
import {dt,freeze,type Handle} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {gauge,up} from './pose.ts'

type Vec=[number,number,number]
type Water={height:number,depth:number,current?:Vec,frozen?:boolean}
type Grip={body:Handle,part:string,normal:Vec,tangent:Vec}
type Hands={sternum:Vec,pelvis:Vec}
type Snapshot={version:1,id:string,asset:string,revision:string,mass:number,position:Vec,yaw:number,phase:number,lead:string,
  time:number,serial:number,mode:string,gait:string,velocity:Vec,carrier?:string,frames:Frame[],locks:Record<string,Vec>,
  path?:Path,elapsed:number,action:number,dead:boolean,platform?:string,touch:number,missed:number,root:[number,number,number,number]}
type Hit={id:string,impulse?:Vec,point?:Vec,part?:number,death?:boolean}
type Reaction={impulse:Vec,point:Vec,part:number}
type Reply={status:string,serial:number,reason?:string,release?:()=>void}
type Rig={detail?:number,level?:number,revision?:string,snapshot?:Snapshot,confirm?:(owner:string)=>Hands|undefined,clearance?:()=>boolean,
  actions?:Record<string,{duration:number,marker:number,yaw:number}>,restrained?:()=>boolean,
  roost?:Handle,terrain?:boolean,water?:(at:Vec)=>Water|undefined,swim?:boolean,grip?:Grip,asset:string,position:Vec,yaw:number,support?:Vec,platform?:Handle,gate?:Promise<void>,atGate?:()=>void,duplicate?:boolean,
  skin?:Awaited<ReturnType<typeof gauge>>,accept?:(from:Vec,to:Vec)=>number}
const wrap=(x:number)=>x-Math.floor(x+1e-10)
const smooth=(x:number)=>x*x*(3-2*x)
export function service(scene:Scene,physics:PhysicsService){
  let generation=0
  const active=new Map<string,()=>void>(),pending=new Map<string,()=>void>()
  function bind(id:string,rig:Rig,mass:number){
    if(!id||!Number.isFinite(mass)||mass<=0||![...rig.position,rig.yaw,...(rig.support??[])].every(Number.isFinite))throw Error('Invalid binding')
    pending.get(id)?.()
    const token=++generation,abort=new AbortController(),listeners=new Set<(e:unknown)=>void>()
    let releaseGrip=()=>{}
    let knock:(hit:Hit)=>Reply=refuse,claim:(owner:string,hands:Hands)=>Reply=refuse
    let playTrack:(clip:string)=>Reply=refuse,save:()=>Snapshot|null=()=>null
    let carrier:string|undefined,quiet=0,rising=0,dead=false,frames:Frame[]=[]
    let live=false,serial=0,time=0,phase=0,gait='rest',yaw=rig.yaw,goal=yaw,lead='right',mix=0,run=0,blocked=false
    const support=new V(...(rig.support??[0,0,0])),velocity=support.clone(),position=new V(...rig.position)
    let mode='ground',hop=false,grip=rig.grip
    let action=0,cancelAt=-1,buffer:{v:V,yaw:number}|undefined
    let startFlight:(path:Path)=>{status:string,serial:number,reason?:string}=refuse
    let ignore:()=>Handle[]=()=>[]
    const query:Pick<PhysicsService,'ray'|'sweep'|'overlap'>={
      ray:(a,b)=>physics.ray(a,b,{ignore:ignore(),level:rig.level}),
      sweep:(shape,a,b,filter)=>physics.sweep(shape,a,b,{ignore:[...ignore(),...filter?.ignore??[]],level:rig.level}),
      overlap:(shape,a)=>physics.overlap(shape,a,{ignore:ignore(),level:rig.level})
    }
    let state:ReturnType<typeof readState>|null=null
    let stop=physics.afterStep(()=>{if((time+=dt)>=30){emit('failed','timeout',time);release()}})
    let dispose=()=>{}
    function release(){
      if(abort.signal.aborted)return
      abort.abort();stop();dispose();listeners.clear();live=false;state=null
      if(pending.get(id)===release)pending.delete(id)
      if(active.get(id)===release)active.delete(id)
    }
    pending.set(id,release)
    const staged:unknown[]=[]
    function publish(event:unknown){for(const cb of listeners)cb(event)}
    function emit(kind:string,part:string,at:number,point?:V){
      const face=point&&!grip&&(kind==='contact'||kind==='support')?
        query.ray(point.clone().addScaledVector(up,.01).toArray(),point.clone().addScaledVector(up,-.01).toArray())[0]:undefined
      const event=freeze({kind,id,generation:token,serial:action||serial,time:at,part,point:point?.toArray(),
        normal:grip?.normal.slice()??face?.normal??[0,1,0],material:face?.material??'hard',supportVelocity:support.toArray()})
      if(kind==='failed'||state&&state.time===time)publish(event)
      else staged.push(event)
    }
    function readState(locks:Record<string,Vec>,sockets:Record<string,{position:Vec,orientation:number[],velocity:Vec}>){
      return freeze({id,generation:token,owner:carrier??id,quiet,rising,dead,mass,position:position.toArray(),velocity:velocity.toArray(),yaw,time,phase,gait,lead,mode,locks,sockets})
    }
    async function load(){
      const skin=rig.skin??await gauge(rig.asset,abort.signal,rig.duplicate,rig.detail)
      try{rig.atGate?.();await rig.gate;abort.signal.throwIfAborted()}catch(e){skin.release();throw e}
      const {root,p,legs,body,sample}=skin
      stop();time=0
      dispose=()=>{root.removeFromParent();skin.release()}
      const saved=rig.snapshot,revision=rig.revision??skin.revision??[p.version,p.H,p.B,p.W].join('/')
      if(saved){
        if(saved.version!==1||saved.asset!==rig.asset||saved.id!==id||saved.mass!==mass||saved.revision!==revision||
          ![...saved.position,...saved.velocity,saved.time,saved.yaw,saved.phase,saved.elapsed].every(Number.isFinite)||
          saved.position.length!==3||saved.velocity.length!==3||saved.root.length!==4||!saved.root.every(Number.isFinite)||
          Math.abs(Math.hypot(...saved.root)-1)>1e-5||!Number.isFinite(saved.touch)||!Number.isFinite(saved.missed)||
          saved.time<0||saved.phase<0||saved.phase>1||!Number.isSafeInteger(saved.serial)||saved.serial<0)throw Error('Invalid snapshot')
        position.set(...saved.position);yaw=goal=saved.yaw;time=saved.time;serial=saved.serial;lead=saved.lead;phase=saved.phase
        dead=saved.dead
      }
      const base=rig.platform&&physics.read(rig.platform)?.position
      if(rig.platform&&!base&&!saved)throw Error('Missing platform')
      const carried=new V(),feet=legs.map(leg=>({...leg,lock:true,normal:up.clone(),at:new V(),start:new V(),progress:0,liftAt:Infinity}))
      const {H,B}=p,{probe,fit}=terrain(query,H)
      const tracking=rig.terrain??(!rig.platform&&!!probe(position))
      let foreY=position.y,hindY=position.y
      let elapsed=0,launch=0,rise=0,head=0,turnTime=0,turnStart=yaw,turnAngle=0
      const flight=new V(),axis=new V(0,0,1)
      function unlock(at=time){
        for(const f of feet)if(f.lock){f.lock=false;emit('lift',f.id,at,f.at)}
      }
      function place(f:typeof feet[number],point:V,lock:boolean,frame=root.quaternion){
        if(lock!==f.lock){
          if(lock)emit('support',f.id,time,point)
          emit(lock?'contact':'lift',f.id,time,lock?point:f.at)
        }
        f.at.copy(point);f.lock=lock;f.solve(point,0,frame)
      }
      function basePose(){
        root.position.copy(position);root.quaternion.setFromAxisAngle(up,yaw)
        body(phase,0,0,head)
      }
      function settle(){
        foreY=hindY=position.y;mode='ground';gait='rest';phase=elapsed=head=0;grip=undefined;hop=false
        basePose()
        for(const f of feet){
          const point=f.offset.clone().applyQuaternion(root.quaternion).add(position)
          const face=probe(point)
          f.liftAt=Infinity;f.progress=0;f.start.copy(point)
          place(f,face?.point??point,!!face?.walkable)
        }
      }
      function fall(v:V){
        unlock();flight.copy(v);grip=undefined;hop=false;head=elapsed=phase=0
        mode=gait='fall';emit('miss','support',time,position)
      }
      function falling(){
        const old=position.y
        position.addScaledVector(flight,dt);position.y-=4.905*dt*dt;flight.y-=9.81*dt
        const floor=probe(position,Math.max(.4*H,Math.abs(position.y-old)+.001))
        if(floor?.walkable&&flight.y<=0&&floor.point.y>=position.y-1e-8&&floor.point.y<=old+1e-8){
          position.y=floor.point.y;velocity.set(0,0,0);settle();emit('landed','ground',time,position)
        }else{
          basePose()
          for(const f of feet)place(f,f.offset.clone().applyQuaternion(root.quaternion).add(position).addScaledVector(up,.08*H),false)
        }
      }
      function bound(){
        if(mode!=='hop'){mode=gait='hop';elapsed=0}
        if(!hop&&elapsed<.05-1e-8){settle();emit('cancelled','hop',time);return}
        elapsed+=dt;phase=elapsed/.3
        if(elapsed<=.05+1e-8){
          flight.copy(velocity).setY(0);launch=position.y
          const end=probe(position.clone().addScaledVector(flight,.25))
          rise=end?.walkable?end.point.y-launch:0
        }
        const t=Math.min(.2,Math.max(0,elapsed-.05))
        const next=position.clone().addScaledVector(flight,dt)
        next.y=launch+4.905*t*(.2-t)+rise*t/.2
        const centre=(v:V)=>({position:v.clone().addScaledVector(up,H).toArray(),orientation:root.quaternion.toArray()})
        const hit=query.sweep({kind:'box',half:[p.W/2,H*.24,B/2]},centre(position),centre(next))[0]
        if(hit){next.lerpVectors(position,next,hit.fraction);flight.x=flight.z=0;emit('blocked','hop',time,next)}
        position.copy(next)
        const catchNow=elapsed>=.25-1e-8
        if(catchNow&&elapsed<.25+dt/2){
          const face=probe(position)
          if(!face?.walkable||Math.abs(face.point.y-position.y)>.01*H){
            fall(flight.setY(-.981+rise/.2));return
          }
        }
        basePose()
        const tuck=Math.max(0,1-Math.min(elapsed,.3-elapsed)/.05)
        root.position.y-=H*.15*tuck
        for(const f of feet){
          const fore=f.offset.z>0||!!p.scores.waddle
          const lock=fore?catchNow:elapsed<.05-1e-8||elapsed>=.3-1e-8
          const point=f.offset.clone().applyQuaternion(root.quaternion).add(position)
          if(!lock){
            const stretch=Math.sin(Math.PI*Math.min(1,t/.2))
            point.addScaledVector(axis.clone().applyQuaternion(root.quaternion),(fore?1:-1)*H*.42*stretch)
            point.y+=H*.14*Math.sin(Math.PI*Math.min(1,elapsed/.3))
          }else if(f.lock)point.copy(f.at)
          else point.y=probe(point)?.point.y??point.y
          place(f,point,lock)
        }
        if(catchNow&&!hop){velocity.set(0,0,0);settle();return}
        if(elapsed>=.3-1e-8){elapsed=phase=0;emit('end','hop',time)}
      }
      function paddle(w:Water){
        if(mode!=='swim'){unlock();phase=turnTime=turnAngle=0;mode=gait='swim'}
        if(!turnAngle){
          turnStart=yaw
          turnAngle=Math.max(-Math.PI/2,Math.min(Math.PI/2,Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw))))
        }
        if(turnAngle){
          turnTime+=dt
          const follow=smooth(Math.max(0,Math.min(1,(turnTime-.27)/.45)))
          head=turnAngle*.5*smooth(Math.min(1,turnTime/.27))*(1-follow)
          yaw=turnStart+turnAngle*follow
          if(turnTime>=.72){turnAngle=turnTime=0}
        }
        const next=position.clone().addScaledVector(velocity,dt).addScaledVector(new V(...(w.current??[0,0,0])),dt)
        const water=rig.water!(next.toArray())
        const centre=(v:V)=>({position:v.clone().addScaledVector(up,H).toArray(),orientation:root.quaternion.toArray()})
        const solid=query.sweep({kind:'box',half:[p.W/2,H*.24,B/2]},centre(position),centre(next))[0]
        if(water&&!water.frozen&&!solid){position.copy(next);blocked=false}
        else if(!blocked){blocked=true;emit('blocked','bank',time,position)}
        position.y=(blocked?w.height:water?.height??w.height)-.88*H
        phase=wrap(phase+dt/.5);basePose()
        for(const [i,f] of feet.entries()){
          const a=2*Math.PI*phase+((p.scores.waddle?i:i===1||i===2)?Math.PI:0)
          const point=f.offset.clone().add(new V(0,H*(.39-.09*Math.sin(a)),.42*H*Math.cos(a)))
          place(f,point.applyQuaternion(root.quaternion).add(position),false)
        }
      }
      let lastGripVelocity=new V()
      function climbStep(g:Grip){
        const wall=physics.read(g.body)
        if(!wall||!wall.parts.includes(g.part)){fall(lastGripVelocity);return}
        lastGripVelocity.set(...wall.velocity)
        const normal=new V(...g.normal),along=new V(...g.tangent)
        const rotation=new Q().setFromRotationMatrix(new Matrix4().makeBasis(normal.clone().cross(along),normal,along))
        const speed=Math.max(0,velocity.dot(along)),period=Math.min(.35,.8*B/speed)
        const step=speed*period
        const shift=lastGripVelocity.clone().multiplyScalar(dt)
        if(mode!=='climb'){
          mode=gait='climb';elapsed=phase=0;unlock()
          for(const f of feet)f.at.copy(f.offset).applyQuaternion(rotation).add(position)
        }
        const next=position.clone().add(shift).addScaledVector(along,speed*dt)
        const torso=(point:V)=>({position:point.clone().addScaledVector(normal,H).toArray(),orientation:rotation.toArray()})
        if(query.sweep({kind:'box',half:[p.W/2,H*.25,B/2]},torso(position),torso(next))[0]){
          if(!blocked){emit('blocked','clearance',time);emit('routeRequired','clearance',time)}
          blocked=true;return
        }
        const progress=speed?wrap(phase+dt/period):phase
        const targets=feet.map(f=>{
          const front=f.offset.z>0
          const hold=!speed||(front?progress>=3/7:progress<3/7)
          const target=f.offset.clone().applyQuaternion(rotation).add(next)
          const point=f.at.clone().add(shift)
          if(!hold||!f.lock){
            const end=front?3/7:1
            const remain=hold?0:end-progress
            target.addScaledVector(along,step*(remain+(front?2/7:3/14)))
            point.lerp(target,dt/(dt+remain*period))
          }
          const hit=query.ray(point.clone().addScaledVector(normal,.4*H).toArray(),point.clone().addScaledVector(normal,-.4*H).toArray())[0]
          const valid=hit?.body===g.body&&hit.part===g.part&&normal.dot(new V(...hit.normal))>.99
          if(valid)point.set(...hit.point)
          if(!hold)point.addScaledVector(normal,.08*H*Math.sin(Math.PI*(front?progress*7/3:(progress-3/7)*7/4)))
          return {f,point,hold,valid}
        })
        if(targets.some(t=>t.hold&&!t.valid)){
          if(!targets.some(t=>t.valid&&t.f.lock))fall(lastGripVelocity)
          else if(!blocked){blocked=true;emit('blocked','grip',time);emit('routeRequired','grip',time)}
          return
        }
        blocked=false;position.copy(next);phase=progress
        root.position.copy(position);root.quaternion.copy(rotation);body(phase,0)
        for(const {f,point,hold} of targets)place(f,point,hold)
      }
      const clear=corridor(query,H,p.W,B,skin.span,rig.roost)
      let inverted=!!rig.roost,started=0,missed=-1,touch=-1,beat=0
      let routeData:Path|undefined
      let planNow:ReturnType<typeof plan>
      const incoming=new V()
      const perch=rig.roost&&physics.read(rig.roost)
      const roostOffset=perch&&position.clone().sub(new V(...perch.position))
      function restingRoost(){
        const frame=rig.roost&&physics.read(rig.roost)
        if(frame&&roostOffset){
          position.set(...frame.position).add(roostOffset)
          support.set(...frame.velocity);velocity.copy(support)
        }
        const q=new Q().setFromAxisAngle(up,yaw)
        const held=feet.every(f=>{
          const at=f.offset.clone().applyQuaternion(q).add(position)
          const hit=query.ray(at.clone().addScaledVector(up,-.02).toArray(),at.clone().addScaledVector(up,.02).toArray())[0]
          return hit&&hit.body===rig.roost&&hit.normal[1]<-.99&&Math.abs(hit.point[1]-at.y)<=.003
        })
        const blocked=query.overlap({kind:'box',half:[p.W,.31,.46]},
          {position:position.clone().addScaledVector(up,-.32).toArray(),orientation:q.toArray()})
        if(!held||blocked.length){
          inverted=false;fall(support);return
        }
        mode=gait='roost';basePose();root.rotateX(Math.PI)
        for(const f of feet)place(f,f.offset.clone().applyQuaternion(root.quaternion).add(position),true)
      }
      function landing(at:V,medium:string,angle:number){
        if(medium==='air')return true
        if(medium==='water'){
          const w=rig.water?.(at.toArray())
          return !!(rig.swim&&w&&!w.frozen&&w.depth>=.9*H&&Math.abs(w.height-at.y)<=.005+1e-8)
        }
        const q=new Q().setFromAxisAngle(up,angle)
        return feet.every(f=>{
          const target=f.offset.clone().applyQuaternion(q).add(at)
          const face=fit(target,target,q)
          return face&&Math.abs(face.point.y-target.y)<=.005+1e-8
        })
      }
      startFlight=path=>{
        const replacing=!!planNow&&(missed>=0||cancelAt>=started+planNow.load-1e-8&&touch<0)
        if(!live||!skin.span||grip||hop||
          !replacing&&(planNow||!['ground','swim','roost'].includes(mode)))return refuse()
        const next=plan(replacing?{...path,loaded:true}:path,position,yaw,inverted)
        if(replacing&&missed<0&&next&&started+planNow!.end<=time+next.end)return refuse()
        if(!next||!landing(next.target,next.medium,next.segments.at(-1)!.yaw)||
          next.segments.some(s=>!clear(s.a.p,s.b,s.yaw)))return {...refuse(),reason:'unsafe path'}
        routeData={...structuredClone(path),keys:[
          {time:next.load,position:position.toArray()},...next.segments.map(s=>({time:s.t,position:s.b.toArray()}))
        ]};planNow=next;started=time;missed=touch=-1;beat=0
        if(!replacing){action=++serial;buffer=undefined}
        cancelAt=-1
        return {status:'accepted',serial:action}
      }
      function finish(at:number){
        emit('end','fly',at)
        planNow=undefined;action=0;phase=0;missed=touch=-1
        velocity.copy(buffer?.v??support);goal=buffer?.yaw??yaw;buffer=undefined
      }
      function miss(at:number){
        missed=at;mode=gait='escape';unlock()
        if(planNow?.medium!=='air')emit('miss','fly',at,position)
        emit('routeRequired','fly',at,position)
        const speed=incoming.length()
        incoming.set(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(speed*Math.cos(35*rad)).setY(speed*Math.sin(35*rad))
      }
      function airStep(route:NonNullable<typeof planNow>){
        const t=time-started,launchAt=started+route.load
        const free=route.medium==='air'
        const flareAt=started+Math.max(route.load,route.end-.24)
        if(t<=dt+1e-8){
          if(route.load||!['flight','hover','glide','escape','descent','flare'].includes(mode))emit('accepted','fly',started)
          if(route.load)emit('load','fly',started)
        }
        if(cancelAt>=0&&cancelAt<launchAt-1e-8){
          emit('cancelled','fly',cancelAt);finish(cancelAt)
          const w=rig.water?.(position.toArray())
          if((mode==='kick'||mode==='swim')&&w&&!w.frozen)paddle(w)
          else settle()
          return
        }
        if(cancelAt>=launchAt-1e-8&&cancelAt<time&&cancelAt>=time-dt-1e-8&&touch<0&&missed<0){
          emit('routeRequired','early landing',cancelAt,position)
        }
        if(t<route.load-1e-8){
          const kick=mode==='swim'||mode==='kick'
          mode=gait=kick?'kick':'load'
          const u=t/route.load
          basePose();root.position.y-=.12*H*Math.sin(Math.PI*u)
          skin.spread(ease(u),60*rad,45*rad,0)
          for(const f of feet){
            if(kick)f.at.copy(f.offset).add(new V(0,.32*H,-u*.5*H)).applyQuaternion(root.quaternion).add(position)
            f.solve(f.at)
          }
          return
        }
        if(t-dt<route.load-1e-8||t<=dt+1e-8){
          unlock(launchAt);inverted=false;head=turnAngle=0
        }
        const elapsed=t-route.load
        let bank=0,flare=0,glide=false
        if(missed<0&&touch<0){
          const s=route.segments.find(s=>s.t>=t-1e-8)??route.segments.at(-1)!
          incoming.copy(s.v)
          const delta=turn(s.yaw-yaw)
          yaw+=Math.max(-dt*2*Math.PI,Math.min(dt*2*Math.PI,delta))
          bank=-Math.max(-35*rad,Math.min(35*rad,delta))*ease((route.end-t)/.24)
          const next=s.a.p.clone().addScaledVector(s.v,Math.min(t,s.t)-s.a.t)
          glide=route.glide.some(g=>t>=g.a-1e-8&&t<g.b-1e-8)
          mode=gait=glide?'glide':'flight'
          if(!free&&time>=flareAt-1e-8){
            if(time-dt<flareAt-1e-8)emit('flare','fly',flareAt)
            mode=gait='flare';flare=ease((time-flareAt)/.24)
          }
          if(!clear(position,next,yaw)||(!free&&time>=flareAt-1e-8&&
            (!clear(next,route.target,yaw)||!landing(route.target,route.medium,yaw)))){
            miss(time)
          }else{
            position.copy(next)
            if(t>=route.end-1e-8){
              if(free)miss(started+route.end)
              else touch=started+route.end
            }
          }
        }
        if(missed>=0){
          flare=bank=0
          const elapsed=time-missed
          if(elapsed>.5+1e-8){
            mode=gait='descent';incoming.set(0,Math.min(0,incoming.y)-9.81*dt,0)
          }
          const next=position.clone().addScaledVector(incoming,dt)
          const floor=probe(position,Math.abs(incoming.y*dt)+.006)
          if(mode==='descent'&&floor?.walkable&&next.y<=floor.point.y+1e-8&&landing(floor.point,'ground',yaw)){
            position.copy(floor.point);touch=time;missed=-1;route.medium='ground'
          }else if(elapsed<1e-8){/* retain the last clear sample on the miss tick */}
          else if(clear(position,next,yaw))position.copy(next)
          else{incoming.set(0,0,0);mode=gait='hover'}
        }
        velocity.copy(incoming)
        const folding=touch>=0,fold=folding?ease((time-touch)/.36):0
        const afloat=route.medium==='water'
        if(folding&&time-dt>=touch-1e-8&&(!clear(position,position,yaw)||
          !landing(afloat?route.target:position,route.medium,yaw))){
          touch=-1;miss(time);return
        }
        if(folding){
          mode=gait='fold';flare=1-fold
          velocity.copy(support)
          if(afloat)position.y=route.target.y-.88*H
          if(time-dt<touch-1e-8){
            // Use the velocity at the landed support, never the launch grip's.
            const hit=afloat?undefined:probe(position)?.hit
            const frame=hit&&physics.read(hit.body)
            if(frame)support.set(...frame.velocity).add(new V(...frame.spin).cross(position.clone().sub(new V(...frame.position))))
            else support.set(0,0,0)
            velocity.copy(support)
            if(afloat){
              emit('support','breast',touch,route.target);emit('contact','breast',touch,route.target)
            }else{
              for(const f of feet){
                const point=f.offset.clone().applyAxisAngle(up,yaw).add(position)
                f.at.copy(probe(point)!.point);f.lock=true;f.liftAt=Infinity;f.progress=0
                emit('support',f.id,touch,f.at)
              }
              for(const f of feet)emit('contact',f.id,touch,f.at)
            }
            emit('landed',afloat?'water':'ground',touch,position)
          }
        }
        if(!folding)beat=Math.max(0,elapsed-route.glide.reduce((sum,g)=>sum+Math.max(0,Math.min(t,g.b)-g.a),0))
        phase=wrap(beat/.2)
        basePose()
        const flip=route.inverted?1-ease(elapsed/.25):0
        // Pivot around the hip as the bird rolls out from under the roost.
        root.position.y+=H*(1-2*flip)
        if(afloat&&!folding)root.position.y-=.88*H*flare
        root.rotateX(Math.PI*flip-20*rad*flare*(afloat?(folding?0:1-flare):1));root.rotateZ(bank)
        root.position.addScaledVector(up.clone().applyQuaternion(root.quaternion),-H)
        if(folding)root.position.y-=.10*H*Math.sin(Math.PI*Math.min(1,(time-touch)/.36))
        const open=(1-fold)*(1-flip)
        // Probe the whole lower arc, including obstacles away from the midline.
        const wingPlane=position.clone().addScaledVector(up,H)
        const orientation=new Q().setFromAxisAngle(up,yaw).toArray()
        const below=query.sweep({kind:'box',half:[skin.span,.005,.14]},
          {position:wingPlane.toArray(),orientation},
          {position:wingPlane.addScaledVector(up,-skin.span).toArray(),orientation})[0]
        const clearance=below?below.fraction*skin.span-.075:skin.span
        const low=-Math.asin(Math.min(1,Math.max(0,clearance/skin.span)))+Math.abs(bank)
        // Ease the last upstroke into the glide, then resume on a downstroke.
        let flap=1
        if(missed<0&&!folding)for(const g of route.glide){
          flap=Math.min(flap,ease(Math.max(g.a-t,t-g.b)/.042))
        }
        const stroke=(lag:number)=>Math.max(low,(5+flap*(5+50*Math.cos(10*Math.PI*(beat-lag))))*rad)
        skin.spread(open,stroke(0),stroke(.025),40*rad*flare,folding?0:ease(elapsed/.15)*(1-flare))
        for(const f of feet){
          if(f.lock){f.solve(f.at,0,new Q().setFromAxisAngle(up,yaw));continue}
          const trail=ease(elapsed/.1)*(1-flare)
          const point=f.offset.clone().add(new V(0,H*.53*trail,-H*.82*trail))
          if(afloat)point.y+=.35*H*(folding?1:flare)
          point.applyQuaternion(root.quaternion).add(root.position)
          if(!afloat&&!folding&&flare)point.lerp(f.offset.clone().applyAxisAngle(up,yaw).add(position),flare)
          place(f,point,false)
        }
        if(folding&&time>=touch+.36-1e-8){
          finish(touch+.36)
          if(afloat)mode=gait='swim'
          else{mode='ground';gait='rest';foreY=hindY=position.y}
        }
      }
      function special(){
        if(planNow){airStep(planNow);return true}
        if(inverted){restingRoost();return true}
        const w=rig.water?.(position.toArray())
        if(mode==='fall'){falling();return true}
        if(mode==='climb'&&!grip){fall(lastGripVelocity);return true}
        if(grip){climbStep(grip);return true}
        if(hop||mode==='hop'){bound();return true}
        if(rig.swim&&w&&!w.frozen&&(w.depth>=.9*H-1e-9||mode==='swim'&&w.depth>.65*H+1e-9)){
          paddle(w);return true
        }
        if(mode==='swim'){
          const bank=probe(position,H)
          if(bank?.walkable){position.y=bank.point.y;settle()}
          else if(w&&!w.frozen)paddle(w)
          else fall(velocity)
          return true
        }
        return false
      }
      const puppet=island(physics,skin,'animal/'+id+'/'+token,mass,rig.level??0)
      ignore=puppet.handles
      const episodes=new Set<string>()
      const physical=()=>mode==='down'||mode==='dead'
      let hands:Hands|undefined,track:{name:string,start:number,duration:number,marker:number,yaw:number}|undefined
      const valid=(v:Vec)=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
      function interrupt(){
        if(action){emit('end','interrupted',time);action=0}
        track=undefined;buffer=undefined;planNow=undefined;hop=false;inverted=false;grip=undefined;carrier=hands=undefined
        unlock();carried.setScalar(0);support.setScalar(0);goal=yaw
      }
      knock=hit=>{
        const i=hit?.part??1
        if(!live||dead||!hit?.id||!puppet.frames()[i]||hit.point&&!valid(hit.point)||hit.impulse&&!valid(hit.impulse)||
          !hit.death&&episodes.has(hit.id))return refuse()
        if(hit.impulse&&!hit.death&&Math.hypot(...hit.impulse)<3*mass){episodes.add(hit.id);return refuse()}
        if(!physical()){
          try{puppet.install(true,puppet.frames())}catch(e){emit('fault',String(e),time);return refuse()}
        }else if(!hit.death)return refuse()
        episodes.add(hit.id)
        interrupt()
        dead=!!hit.death;quiet=rising=0;mode=gait=dead?'dead':'down'
        if(hit.impulse)puppet.impulse(i,hit.impulse,hit.point)
        ++serial;commit();emit('down',hit.id,time)
        return {status:'accepted',serial}
      }
      // Physics reports one episode per body pair. Coalesce simultaneous
      // contacts from one object and return only the driven side of each pair.
      const impacts=new Map<Handle,{id:string,total:number,parts:Reaction[]}>()
      const off=physics.on('impact',e=>{
        if(physical()||!e.episode||!e.reaction||!e.point||!e.impulse||!e.b)return
        const ids=puppet.handles(),a=ids.indexOf(e.a),b=ids.indexOf(e.b)
        if(a<0&&b<0)return
        const other=a>=0?e.b:e.a
        if(other===rig.platform)return
        const hit=impacts.get(other)??{id:e.episode,total:0,parts:[]}
        hit.total+=e.impulse
        hit.parts.push({part:Math.max(a,b),point:e.point,impulse:e.reaction[a>=0?0:1]})
        impacts.set(other,hit)
      })
      const prior=dispose
      dispose=()=>{off();puppet.dispose();prior()}
      const nodes=[root,...skin.bones.values()]
      const capture=()=>nodes.map(o=>({p:o.position.clone(),q:o.quaternion.clone()}))
      const neutral=capture()
      let from=capture(),target=position.clone(),soles:V[]=[]
      function open(at:V){
        if(rig.clearance?.()===false||rig.restrained?.())return false
        const frame=new Q().setFromAxisAngle(up,yaw)
        const end=at.clone().addScaledVector(up,1.9*H)
        const box={kind:'box' as const,half:[p.W*.6,.01,B/2+p.W] as Vec}
        return !query.sweep(box,{position:at.clone().addScaledVector(up,.025).toArray(),orientation:frame.toArray()},
          {position:end.toArray(),orientation:frame.toArray()}).length&&landing(at,'ground',yaw)
      }
      // Collision shapes end at joint centres. Keep the visible endpoints
      // clear of the supporting plane when the solver folds a chain tightly.
      function clearSkin(y:number){
        let lift=0
        for(const [id,s] of Object.entries(sample())){
          const margin=id==='eyes'?.25*p.W:id==='mouth'?.08*p.W:id==='sternum'?.19*H:0
          lift=Math.max(lift,y+margin-s.position[1])
        }
        root.position.y+=lift
      }
      function downStep(){
        const {quiet:still,ground}=puppet.solve()
        if(ground&&ground.normal[1]>.999)clearSkin(ground.point[1])
        position.copy(root.position);velocity.set(...puppet.frames()[0].velocity)
        quiet=still?quiet+dt:0
        if(dead||quiet<.4-1e-8||!ground)return
        const mid=new V(...puppet.frames()[0].position).lerp(new V(...puppet.frames()[1].position),.5)
        mid.y=ground.point[1]
        for(const side of [1,-1]){
          target=mid.clone().add(new V(side*p.W*.22,0,0).applyAxisAngle(up,yaw))
          if(!open(target))continue
          from=capture();soles=feet.map(f=>f.sole())
          try{puppet.install(false,puppet.frames())}catch{return}
          mode=gait='rise';rising=0;emit('brace','roll',time);return
        }
      }
      function riseStep(){
        if(!open(target)){knock({id:'obstructed/'+serial});return}
        rising+=dt
        const roll=ease(rising/.3),brace=ease((rising-.3)/.2),extend=ease((rising-.5)/.4)
        nodes.forEach((o,i)=>{o.position.copy(neutral[i].p);o.quaternion.copy(neutral[i].q)})
        position.copy(target);basePose()
        root.position.y-=.46*H*(1-extend)
        for(const f of feet)f.solve(f.offset.clone().applyQuaternion(root.quaternion).add(position))
        nodes.forEach((o,i)=>{
          const limb=partsForRise.get(o.name)
          const weight=limb===undefined?roll:limb?brace:extend
          o.position.lerp(from[i].p,1-weight);o.quaternion.slerp(from[i].q,1-weight)
        })
        const chest=skin.bone('chest').getWorldPosition(new V()),jaw=skin.bone('jaw').getWorldPosition(new V())
        root.position.y+=Math.max(0,target.y+.19*H-chest.y,target.y+.08*p.W-jaw.y)
        // A local rotation blend alone can swing the paw below the deck
        // while the pelvis rolls. Keep world targets above the support and
        // gather the hind pair a little later than the forefeet.
        for(const [i,f] of feet.entries()){
          const plant=f.offset.clone().applyAxisAngle(up,yaw).add(target)
          const t=ease(rising/(p.legs[i].pole<0?.5:.68))
          const goal=soles[i].clone().lerp(plant,t)
          goal.y=Math.max(target.y,goal.y)+.07*H*Math.sin(t*Math.PI)
          const current=f.sole(),weight=ease(rising/.1)
          current.lerp(goal,weight);current.y=Math.max(target.y,current.y)
          const start=f.anchor(),reach=current.clone().sub(start)
          if(reach.length()>f.reach){
            const dy=Math.max(-f.reach,Math.min(f.reach,reach.y))
            reach.setY(0).clampLength(0,Math.sqrt(Math.max(0,f.reach**2-dy**2)))
            current.copy(start).add(reach.setY(dy))
          }
          f.solve(current,0,new Q().setFromAxisAngle(up,yaw))
        }
        position.copy(root.position)
        if(rising>=.9-1e-8){
          quiet=rising=0;velocity.setScalar(0);position.copy(target);settle();emit('recovered','body',time)
        }
      }
      const partsForRise=new Map<string,boolean>()
      for(const l of p.legs)for(const key of l.chain)partsForRise.set(key,l.pole<0)
      function aligned(h:Hands){
        if(!h||!valid(h.sternum)||!valid(h.pelvis))return false
        const at=sample()
        return (['sternum','pelvis'] as const).every(k=>new V(...h[k]).distanceTo(new V(...at[k].position))<=.005)
      }
      function drop(){
        if(!carrier)return
        interrupt();fall(velocity);commit()
      }
      releaseGrip=drop
      claim=(owner,h)=>{
        if(!live||!owner||carrier||action||dead||!['ground','fall'].includes(mode)||!aligned(h))return refuse()
        interrupt();carrier=owner;hands=h;mode=gait='carried';velocity.setScalar(0);commit()
        const grip=h
        let released=false
        return {status:'accepted',serial:++serial,release(){if(!released&&live&&hands===grip)drop();released=true}}
      }
      playTrack=name=>{
        const clip=rig.actions?.[name]
        if(!live||!carrier||action||!clip||![clip.duration,clip.marker,clip.yaw].every(Number.isFinite)||
          clip.marker<=0||clip.duration<clip.marker)return refuse()
        action=++serial;track={...clip,name,start:time}
        return {status:'accepted',serial}
      }
      function hold(){
        if(!hands||!valid(hands.pelvis)||!valid(hands.sternum)){drop();return}
        const at=sample(),hip=new V(...at.pelvis.position),goalHip=new V(...hands.pelvis)
        const before=new V(...at.sternum.position).sub(hip),after=new V(...hands.sternum).sub(goalHip)
        const rotation=new Q().setFromUnitVectors(before.clone().normalize(),after.clone().normalize())
        const next=position.clone().sub(hip).applyQuaternion(rotation).add(goalHip)
        const pose=(v:V)=>({position:v.clone().addScaledVector(up,H).toArray(),orientation:root.quaternion.toArray()})
        if(Math.abs(before.length()-after.length())>.005||
          query.sweep({kind:'box',half:[p.W/2,H*.25,B/2]},pose(position),pose(next)).length){
          if(!blocked)emit('blocked','grip',time)
          blocked=true;velocity.setScalar(0);if(track)track.start+=dt;return
        }
        blocked=false;velocity.subVectors(next,position).divideScalar(dt);position.copy(next);root.position.copy(next)
        root.quaternion.premultiply(rotation).normalize()
        const heading=axis.clone().applyQuaternion(root.quaternion)
        yaw=goal=Math.atan2(heading.x,heading.z)
        if(track){
          const {start,marker,duration,name}=track,t=time-start
          body(0,0,0,track.yaw*Math.sin(Math.PI*Math.min(1,t/duration)))
          if(t>=marker-1e-8&&t-dt<marker-1e-8)emit('contact',name,start+marker)
          if(t>=duration-1e-8){emit('end',name,start+duration);track=undefined;action=0}
        }
      }
      save=()=>freeze({version:1 as const,id,asset:rig.asset,revision,mass,position:position.toArray(),yaw,phase,lead,time,serial,
        mode,gait,velocity:velocity.toArray(),carrier,frames,locks:state!.locks,path:planNow?routeData:undefined,
        elapsed:time-started,action,dead,platform:rig.platform?.id,touch,missed,root:root.quaternion.toArray()})
      function restore(){
        if(!saved){puppet.install(false);return}
        const down=['down','dead','rise'].includes(saved.mode)
        puppet.install(down,saved.frames)
        root.quaternion.set(...saved.root)
        puppet.fit(saved.frames)
        velocity.set(...saved.velocity)
        if(down){mode=gait=dead?'dead':'down';unlock();return}
        if(saved.carrier){
          unlock();carrier=saved.carrier;mode=gait='carried'
          hands=rig.confirm?.(carrier)
          if(!hands||!aligned(hands)){carrier=hands=undefined;fall(velocity)}
        }else if(saved.path){
          const first=saved.path.keys?.[0]
          const route=plan(saved.path,first?new V(...first.position):position,yaw,false)
          if(!route)throw Error('Invalid saved flight')
          planNow=route;routeData=saved.path;started=time-saved.elapsed;action=saved.action;unlock()
          mode=gait=saved.mode;incoming.copy(velocity);touch=saved.touch;missed=saved.missed
          if(touch>=0&&route.medium==='ground'){
            for(const f of feet)if(saved.locks[f.id]){f.at.set(...saved.locks[f.id]);f.lock=true}
          }
          if(missed<0&&(route.segments.some(s=>s.t>saved.elapsed&&!clear(s.a.t<saved.elapsed?position:s.a.p,s.b,s.yaw))||
            !landing(route.target,route.medium,route.segments.at(-1)!.yaw))){touch=-1;miss(time)}
        }else if(saved.mode==='fall')fall(velocity)
        else{
          for(const f of feet){
            const point=saved.locks[f.id]
            if(!point){f.lock=false;continue}
            if(!valid(point))throw Error('Invalid lock')
            f.at.set(...point);f.start.copy(f.at)
          }
          if((saved.platform&&!base||tracking)&&!probe(position)?.walkable)fall(velocity)
        }
      }

      function commit(){
        if(!physical())puppet.drive()
        if(mode==='ground'&&rig.platform&&feet.some(f=>f.lock)){
          const deck=physics.read(rig.platform)
          if(deck&&(deck.mode==='awake'||deck.mode==='sleeping')){
            const loaded=feet.filter(f=>f.lock)
            for(const f of loaded)physics.forceAt(rig.platform,f.at.clone().add(carried).toArray(),[0,-9.81*mass/loaded.length,0])
          }
        }
        frames=puppet.frames()
        const locks:Record<string,Vec>={}
        for(const f of feet)if(f.lock)locks[f.id]=f.at.toArray()
        const sockets=Object.fromEntries(Object.entries(sample()).map(([k,v])=>{
          const last=state?.sockets[k]?.position??v.position
          return [k,{...v,velocity:new V(...v.position).sub(new V(...last)).divideScalar(dt).toArray()}]
        }))
        state=readState(locks,sockets)
        for(const event of staged.splice(0))publish(event)
      }
      root.position.copy(position);root.quaternion.setFromAxisAngle(up,yaw)
      body(0,0)
      for(const f of feet){
        f.at.copy(f.offset).applyQuaternion(root.quaternion).add(position)
        f.solve(f.at)
      }
      if(inverted)restingRoost()
      if(grip)climbStep(grip)
      restore()
      commit()
      active.get(id)?.();pending.delete(id);active.set(id,release);scene.add(root);live=true
      stop=physics.afterStep(()=>{
        if(puppet.suspended())return
        if(impacts.size){
          const hits=[...impacts.values()]
          impacts.clear()
          const hard=hits.find(h=>h.total>=mass*3)
          if(hard&&knock({id:hard.id}).status==='accepted')
            for(const hit of hits)for(const r of hit.parts)puppet.impulse(r.part,r.impulse,r.point)
        }
        if(physical()||carrier||mode==='rise'){
          time+=dt
          if(carrier)hold()
          else if(mode==='rise')riseStep()
          else downStep()
          commit();return
        }
        if(planNow||mode!=='ground'||hop||grip||rig.water){
          time+=dt
          if(special()){commit();return}
          time-=dt
        }
        if(rig.platform&&base){
          const deck=physics.read(rig.platform)
          if(!deck){time+=dt;fall(support);commit();return}
          const displacement=new V(...deck.position).sub(new V(...base)).sub(carried)
          support.copy(displacement).divideScalar(dt)
        }
        const previous=gait,travel=velocity.clone().sub(support).setY(0)
        const turn=Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw))
        const delta=Math.max(-2*Math.PI*dt,Math.min(2*Math.PI*dt,turn))
        // Ignore roundoff in a driven transform at large world coordinates.
        if(Math.abs(travel.x)<1e-9)travel.x=0
        if(Math.abs(travel.z)<1e-9)travel.z=0
        const speed=travel.length()
        const proposed=position.clone().addScaledVector(travel,dt)
        let fraction=rig.accept?.(position.toArray(),proposed.toArray())??1
        if(!Number.isFinite(fraction))fraction=0
        if(speed>0){
          const half:[number,number,number]=[p.W/2+.005,p.H*.25,p.B/2+.005]
          const at=(point:V)=>({position:point.clone().addScaledVector(up,p.H).toArray(),orientation:root.quaternion.toArray()})
          const hit=query.sweep({kind:'box',half},at(position),at(proposed))[0]
          fraction=Math.max(0,Math.min(1,fraction,hit?.fraction??1))
        }
        const heading=new Q().setFromAxisAngle(up,yaw+delta)
        if(tracking){
          const floor=probe(proposed)
          if(!floor){time+=dt;fall(velocity);commit();return}
          if(!floor.walkable||Math.abs(floor.point.y-position.y)>.35*H+1e-7)fraction=0
          for(const f of feet){
            const limb=f.offset.clone().applyQuaternion(heading).add(proposed)
            const ahead=probe(limb.addScaledVector(travel.clone().normalize(),.065*H),.7*H)
            if(ahead&&(!ahead.walkable||Math.abs(ahead.point.y-position.y)>.35*H+1e-7&&ahead.normal.y>.999&&floor.normal.y>.999))fraction=0
          }
        }
        const moving=speed>1e-8&&fraction>0
        gait=!moving?'rest':p.scores.waddle?'waddle':speed<=p.walk?'walk':speed<=2*p.walk?'trot':
          rig.asset==='hoof'&&speed<=4*p.walk?'canter':'gallop'
        const [beats,duty,nominal]=p.scores[gait]??p.scores.walk??p.scores.waddle
        const period=moving?Math.min(nominal,p.H/(speed*duty)):Infinity
        const stride=dt*fraction/period
        if(previous!==gait&&previous!=='rest'&&moving){
          // Keep the next free foot's place in the score when changing beats.
          const old=p.scores[previous][0]
          const next=feet.map((f,i)=>({i,until:wrap(old[i]-phase),lock:f.lock}))
            .sort((a,b)=>Number(a.lock)-Number(b.lock)||a.until-b.until)[0]
          phase=wrap(beats[next.i]-next.until)
        }
        if(moving&&delta&&feet.every(f=>!f.lock))lead=delta>0?'left':'right'
        const before=phase
        phase=wrap(phase+stride)
        yaw+=delta
        carried.addScaledVector(support,dt)
        position.addScaledVector(support,dt).addScaledVector(travel,dt*fraction)
        if(tracking)position.y=probe(position)?.point.y??position.y
        root.position.copy(position);root.quaternion.setFromAxisAngle(up,yaw)
        mix=Math.max(0,Math.min(1,mix+(moving?10:-10)*dt))
        const target=gait==='gallop'?1:gait==='canter'?.7:gait==='trot'?.32:0
        run+=Math.max(-10*dt,Math.min(10*dt,target-run))
        body(phase,mix,run)
        const events:{kind:string,part:string,at:number,point:V}[]=[]
        for(const [i,f] of feet.entries()){
          const origin=f.offset.clone().applyQuaternion(root.quaternion).add(position).sub(carried)
          function fitted(point:V){
            if(tracking){
              const face=fit(point,origin,heading)
              if(face){point.copy(face.point);f.normal.copy(face.normal)}
              else{
                const fallback=fit(origin,origin.clone().addScaledVector(axis.clone().applyQuaternion(heading),-.2*H),heading)
                if(fallback){point.copy(fallback.point);f.normal.copy(fallback.normal)}
                else point.copy(f.start)
              }
            }
            return point
          }
          const beat=beats[lead==='left'?(i+feet.length/2)%feet.length:i]
          const age=wrap(phase-beat)
          const midway=origin.clone()
          if(moving)midway.addScaledVector(travel,period*(duty/2-age))
          const mark=(kind:string,at:number)=>events.push({kind,part:f.id,at,point:f.at.clone().add(carried).addScaledVector(support,at-time-dt)})
          const lift=(at:number)=>{
            if(f.lock){f.liftAt=Infinity;f.lock=false;f.start.copy(f.at);f.progress=0;mark('lift',at)}
          }
          const plant=(at:number)=>{
            f.lock=true;f.liftAt=at+duty*period/fraction;f.progress=0;mark('support',at);mark('contact',at)
          }
          if(moving){
            // A transition keeps the outgoing stance's scheduled lift. A
            // coincident beat in the new score cannot replant a locked foot.
            if(previous==='rest'&&f.lock){
              const startAge=wrap(before-beat)
              f.liftAt=time+Math.max(0,duty-startAge)*period/fraction
            }
            if(f.liftAt<=time+dt+1e-10)lift(Math.max(time,f.liftAt))
            // Enumerate marker crossings in (start,end], even for very short cycles.
            for(let cycle=Math.floor(before-beat);cycle+beat<=before+stride+1e-10;cycle++){
              const touch=cycle+beat,end=touch+duty
              if(touch>before+1e-10&&!f.lock){
                const lag=(before+stride-touch)*period
                f.at.copy(origin).addScaledVector(travel,period*duty/2-lag)
                fitted(f.at);plant(time+dt-lag/fraction)
              }
              if(end>before+1e-10&&end<=before+stride+1e-10&&f.liftAt<=time+dt+1e-10)lift(time+(end-before)*period/fraction)
            }
            if(f.at.distanceTo(origin)>.61*p.H)lift(time+dt)
            if(!f.lock){
              const remaining=(1-age)*period
              f.progress+=Math.min(1,dt*fraction/(remaining+dt*fraction))*(1-f.progress)
              const t=f.progress
              const end=fitted(midway.addScaledVector(travel,period))
              const height=end.y-f.start.y
              const edge=tracking&&Math.abs(height)>.12*H
              f.at.lerpVectors(f.start,end,smooth(edge?Math.max(0,Math.min(1,(t-.25)*2)):t))
              if(edge)f.at.y=f.start.y+height*smooth(height>0?Math.min(1,t*4):Math.max(0,t*4-3))
              f.at.y+=.1*p.H*16*t*t*(1-t)*(1-t)
            }
          }else{
            if(previous!=='rest'&&!f.lock){f.start.copy(f.at);f.progress=0}
            if(f.at.distanceTo(origin)>.15*p.H&&Math.abs(delta)>1e-10)lift(time+dt)
            if(!f.lock){
              fitted(origin)
              f.progress=Math.min(1,f.progress+dt*10)
              f.at.lerpVectors(f.start,origin,smooth(f.progress))
              if(f.progress>=1-1e-9){f.at.copy(origin);plant(time+dt)}
            }
          }
        }
        if(tracking){
          // Fit the trunk between the loaded girdles, rotating about shoulder height.
          const height=(front:boolean)=>{
            const pair=feet.filter(f=>(f.offset.z>0)===front)
            const locked=pair.filter(f=>f.lock)
            const group=locked.length?locked:pair
            return group.length?group.reduce((sum,f)=>sum+f.at.y-(f.lock?0:.05*H),0)/group.length:position.y
          }
          // A pair can straddle a riser. Limit the change when a loaded foot lifts.
          const follow=(y:number,target:number)=>y+Math.max(-H*dt*3,Math.min(H*dt*3,target-y))
          const fore=foreY=follow(foreY,height(true)),hind=hindY=follow(hindY,height(false))
          const pitch=Math.max(-Math.PI/6,Math.min(Math.PI/6,Math.atan2(fore-hind,B)))
          root.rotateX(-pitch)
          root.position.y=(fore+hind)/2+H
          root.position.addScaledVector(up.clone().applyQuaternion(root.quaternion),-H)
          let lower=0
          for(const f of feet){
            const d=f.anchor().sub(f.at)
            lower=Math.max(lower,d.y-Math.sqrt(Math.max(0,f.reach**2-d.x**2-d.z**2)))
          }
          root.position.y-=Math.min(.2*H,lower)
        }
        for(const f of feet){
          const frame=new Q().setFromUnitVectors(up,f.normal).multiply(heading)
          f.solve(f.at.clone().add(carried),f.lock?0:Math.sin(Math.PI*f.progress),frame)
        }
        time+=dt;commit()
        if(fraction<1&&!blocked){emit('blocked','body',time,position);emit('routeRequired','body',time,position)}
        blocked=fraction<1
        for(const e of events.sort((a,b)=>a.at-b.at))emit(e.kind,e.part,e.at,e.point)
      })
      return skin.cost
    }
    const ready=load().catch(e=>{if(!abort.signal.aborted)emit('failed',String(e),time);release();throw e})
    function refuse(){return {status:'refused',serial,reason:live?'unsupported':'unavailable'}}
    function move(v:Vec,y=goal){
      if(!live||carrier||['down','rise','dead'].includes(mode)||![...v,y].every(Number.isFinite)||Math.hypot(...v)>100)return refuse()
      if(action){
        buffer={v:new V(...v),yaw:y}
        return {status:'buffered',serial:++serial}
      }
      if(!Math.hypot(...v))hop=false
      velocity.set(...v);goal=y
      return {status:'accepted',serial:++serial}
    }
    return {ready,release,read:()=>state,snapshot:()=>live?save():null,parts:()=>live?freeze(frames):null,move,socket:(key:string)=>state?.sockets[key]??null,
      cancel(n:number){
        if(action&&n===action){if(cancelAt<0)cancelAt=time;return {status:'accepted',serial:n}}
        if(n!==serial)return refuse()
        if(grip)grip=undefined
        return move(support.toArray(),yaw)
      },
      subscribe(cb:(e:unknown)=>void){if(!abort.signal.aborted)listeners.add(cb);return ()=>listeners.delete(cb)},
      look:refuse,
      play(clip:string){
        if(clip!=='hop')return playTrack(clip)
        if(!live||action||clip!=='hop'||!['small','bird'].includes(rig.asset)||mode!=='ground'||grip)return refuse()
        hop=true;return {status:'accepted',serial:++serial}
      },
      climb(path:Grip){
        if(!live||action||!path?.body||!path.normal||!path.tangent||mode!=='ground'||hop||!['small','cat'].includes(rig.asset)||!physics.read(path.body)?.parts.includes(path.part))return refuse()
        const normal=new V(...path.normal),along=new V(...path.tangent)
        if(![normal.length(),along.length()].every(n=>Math.abs(n-1)<1e-6)||Math.abs(normal.dot(along))>1e-6)return refuse()
        grip=path;return {status:'accepted',serial:++serial}
      },fly:(path:Path={})=>startFlight(path),knockDown:(hit:Hit|string)=>knock(typeof hit==='string'?{id:hit}:hit),
      recover:()=>live&&mode==='down'&&quiet>=.4-1e-8&&rig.clearance?.()!==false?{status:'accepted',serial:++serial}:refuse(),
      drop:(owner:string)=>{if(live&&carrier===owner)releaseGrip()},claim:(owner:string,hands:Hands)=>claim(owner,hands)}
  }
  return {bind,count:()=>active.size,pending:()=>pending.size,dispose(){for(const close of [...pending.values(),...active.values()])close()}}
}
