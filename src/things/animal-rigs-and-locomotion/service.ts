import {plan,corridor,rad,ease,turn,type Path} from './flight.ts'
import {terrain} from './terrain.ts'
import {Quaternion as Q,Matrix4,Vector3 as V,type Scene} from 'three'
import {dt,freeze,type Handle} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {gauge,up} from './pose.ts'

type Vec=[number,number,number]
type Water={height:number,depth:number,current?:Vec,frozen?:boolean}
type Grip={body:Handle,part:string,normal:Vec,tangent:Vec}
type Rig={roost?:Handle,terrain?:boolean,water?:(at:Vec)=>Water|undefined,swim?:boolean,grip?:Grip,asset:string,position:Vec,yaw:number,support?:Vec,platform?:Handle,gate?:Promise<void>,atGate?:()=>void,duplicate?:boolean,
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
    let live=false,serial=0,time=0,phase=0,gait='rest',yaw=rig.yaw,goal=yaw,lead='right',mix=0,run=0,blocked=false
    const support=new V(...(rig.support??[0,0,0])),velocity=support.clone(),position=new V(...rig.position)
    let mode='ground',hop=false,grip=rig.grip
    let action=0,cancelAt=-1,buffer:{v:V,yaw:number}|undefined
    let startFlight:(path:Path)=>{status:string,serial:number,reason?:string}=refuse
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
        physics.ray(point.clone().addScaledVector(up,.01).toArray(),point.clone().addScaledVector(up,-.01).toArray())[0]:undefined
      const event=freeze({kind,id,generation:token,serial:action||serial,time:at,part,point:point?.toArray(),
        normal:grip?.normal.slice()??face?.normal??[0,1,0],material:face?.material??'hard',supportVelocity:support.toArray()})
      if(kind==='failed'||state&&state.time===time)publish(event)
      else staged.push(event)
    }
    function readState(locks:Record<string,Vec>,sockets:Record<string,{position:Vec,orientation:number[],velocity:Vec}>){
      return freeze({id,generation:token,owner:id,mass,position:position.toArray(),velocity:velocity.toArray(),yaw,time,phase,gait,lead,mode,locks,sockets})
    }
    async function load(){
      const skin=rig.skin??await gauge(rig.asset,abort.signal,rig.duplicate)
      try{rig.atGate?.();await rig.gate;abort.signal.throwIfAborted()}catch(e){skin.release();throw e}
      const {root,p,legs,body,sample}=skin
      stop();time=0
      dispose=()=>{root.removeFromParent();skin.release()}
      const base=rig.platform&&physics.read(rig.platform)?.position
      if(rig.platform&&!base){skin.release();throw Error('Missing platform')}
      const carried=new V(),feet=legs.map(leg=>({...leg,lock:true,normal:up.clone(),at:new V(),start:new V(),progress:0,liftAt:Infinity}))
      const {H,B}=p,{probe,fit}=terrain(physics,H)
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
        const hit=physics.sweep({kind:'box',half:[p.W/2,H*.24,B/2]},centre(position),centre(next))[0]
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
        const solid=physics.sweep({kind:'box',half:[p.W/2,H*.24,B/2]},centre(position),centre(next))[0]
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
        if(physics.sweep({kind:'box',half:[p.W/2,H*.25,B/2]},torso(position),torso(next))[0]){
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
          const hit=physics.ray(point.clone().addScaledVector(normal,.4*H).toArray(),point.clone().addScaledVector(normal,-.4*H).toArray())[0]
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
      const clear=corridor(physics,H,p.W,B,skin.span,rig.roost)
      let inverted=!!rig.roost,started=0,missed=-1,touch=-1,beat=0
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
          const hit=physics.ray(at.clone().addScaledVector(up,-.02).toArray(),at.clone().addScaledVector(up,.02).toArray())[0]
          return hit&&hit.body===rig.roost&&hit.normal[1]<-.99&&Math.abs(hit.point[1]-at.y)<=.003
        })
        const blocked=physics.overlap({kind:'box',half:[p.W,.31,.46]},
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
        planNow=next;started=time;missed=touch=-1;beat=0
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
        const below=physics.sweep({kind:'box',half:[skin.span,.005,.14]},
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
      function commit(){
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
      commit()
      active.get(id)?.();pending.delete(id);active.set(id,release);scene.add(root);live=true
      stop=physics.afterStep(()=>{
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
          const hit=physics.sweep({kind:'box',half},at(position),at(proposed))[0]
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
      if(!live||![...v,y].every(Number.isFinite)||Math.hypot(...v)>100)return refuse()
      if(action){
        buffer={v:new V(...v),yaw:y}
        return {status:'buffered',serial:++serial}
      }
      if(!Math.hypot(...v))hop=false
      velocity.set(...v);goal=y
      return {status:'accepted',serial:++serial}
    }
    return {ready,release,read:()=>state,snapshot:()=>state,move,socket:(key:string)=>state?.sockets[key]??null,
      cancel(n:number){
        if(action&&n===action){if(cancelAt<0)cancelAt=time;return {status:'accepted',serial:n}}
        if(n!==serial)return refuse()
        if(grip)grip=undefined
        return move(support.toArray(),yaw)
      },
      subscribe(cb:(e:unknown)=>void){if(!abort.signal.aborted)listeners.add(cb);return ()=>listeners.delete(cb)},
      look:refuse,
      play(clip:string){
        if(!live||action||clip!=='hop'||!['small','bird'].includes(rig.asset)||mode!=='ground'||grip)return refuse()
        hop=true;return {status:'accepted',serial:++serial}
      },
      climb(path:Grip){
        if(!live||action||!path?.body||!path.normal||!path.tangent||mode!=='ground'||hop||!['small','cat'].includes(rig.asset)||!physics.read(path.body)?.parts.includes(path.part))return refuse()
        const normal=new V(...path.normal),along=new V(...path.tangent)
        if(![normal.length(),along.length()].every(n=>Math.abs(n-1)<1e-6)||Math.abs(normal.dot(along))>1e-6)return refuse()
        grip=path;return {status:'accepted',serial:++serial}
      },fly:(path:Path={})=>startFlight(path),knockDown:refuse,recover:refuse,claim:refuse}
  }
  return {bind,count:()=>active.size,pending:()=>pending.size,dispose(){for(const close of [...pending.values(),...active.values()])close()}}
}
