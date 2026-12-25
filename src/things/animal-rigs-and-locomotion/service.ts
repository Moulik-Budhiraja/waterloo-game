import {Vector3 as V,type Scene} from 'three'
import {dt,freeze,type Handle} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {gauge,up} from './pose.ts'

type Vec=[number,number,number]
type Rig={asset:string,position:Vec,yaw:number,support?:Vec,platform?:Handle,gate?:Promise<void>,atGate?:()=>void,duplicate?:boolean,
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
    function emit(kind:string,part:string,at:number,point?:V){
      const event=freeze({kind,id,generation:token,serial,time:at,part,point:point?.toArray(),normal:[0,1,0],material:'hard',supportVelocity:support.toArray()})
      for(const cb of listeners)cb(event)
    }
    function readState(locks:Record<string,Vec>,sockets:Record<string,{position:Vec,orientation:number[],velocity:Vec}>){
      return freeze({id,generation:token,owner:id,mass,position:position.toArray(),velocity:velocity.toArray(),yaw,time,phase,gait,lead,mode:'ground',locks,sockets})
    }
    async function load(){
      const skin=rig.skin??await gauge(rig.asset,abort.signal,rig.duplicate)
      try{rig.atGate?.();await rig.gate;abort.signal.throwIfAborted()}catch(e){skin.release();throw e}
      const {root,p,legs,body,sample}=skin
      stop();time=0
      dispose=()=>{root.removeFromParent();skin.release()}
      const base=rig.platform&&physics.read(rig.platform)?.position
      if(rig.platform&&!base){skin.release();throw Error('Missing platform')}
      const carried=new V(),feet=legs.map(leg=>({...leg,lock:true,at:new V(),start:new V(),progress:0,liftAt:Infinity}))
      function commit(){
        const locks:Record<string,Vec>={}
        for(const f of feet)if(f.lock)locks[f.id]=f.at.toArray()
        const sockets=Object.fromEntries(Object.entries(sample()).map(([k,v])=>{
          const last=state?.sockets[k]?.position??v.position
          return [k,{...v,velocity:new V(...v.position).sub(new V(...last)).divideScalar(dt).toArray()}]
        }))
        state=readState(locks,sockets)
      }
      root.position.copy(position);root.quaternion.setFromAxisAngle(up,yaw)
      body(0,0)
      for(const f of feet){
        f.at.copy(f.offset).applyQuaternion(root.quaternion).add(position)
        f.solve(f.at)
      }
      commit()
      active.get(id)?.();pending.delete(id);active.set(id,release);scene.add(root);live=true
      stop=physics.afterStep(()=>{
        if(rig.platform&&base){
          const deck=physics.read(rig.platform)
          if(!deck){if(!blocked)emit('routeRequired','support',time);blocked=true;return}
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
        root.position.copy(position);root.quaternion.setFromAxisAngle(up,yaw)
        mix=Math.max(0,Math.min(1,mix+(moving?10:-10)*dt))
        const target=gait==='gallop'?1:gait==='canter'?.7:gait==='trot'?.32:0
        run+=Math.max(-10*dt,Math.min(10*dt,target-run))
        body(phase,mix,run)
        const events:{kind:string,part:string,at:number,point:V}[]=[]
        for(const [i,f] of feet.entries()){
          const origin=f.offset.clone().applyQuaternion(root.quaternion).add(position).sub(carried)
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
                plant(time+dt-lag/fraction)
              }
              if(end>before+1e-10&&end<=before+stride+1e-10&&f.liftAt<=time+dt+1e-10)lift(time+(end-before)*period/fraction)
            }
            if(f.at.distanceTo(origin)>.61*p.H)lift(time+dt)
            if(!f.lock){
              const remaining=(1-age)*period
              f.progress+=Math.min(1,dt*fraction/(remaining+dt*fraction))*(1-f.progress)
              const t=f.progress
              f.at.lerpVectors(f.start,midway.addScaledVector(travel,period),smooth(t))
              f.at.y+=.1*p.H*16*t*t*(1-t)*(1-t)
            }
          }else{
            if(previous!=='rest'&&!f.lock){f.start.copy(f.at);f.progress=0}
            if(f.at.distanceTo(origin)>.15*p.H&&Math.abs(delta)>1e-10)lift(time+dt)
            if(!f.lock){
              f.progress=Math.min(1,f.progress+dt*10)
              f.at.lerpVectors(f.start,origin,smooth(f.progress))
              if(f.progress>=1-1e-9){f.at.copy(origin);plant(time+dt)}
            }
          }
          f.solve(f.at.clone().add(carried),f.lock?0:Math.sin(Math.PI*f.progress))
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
      velocity.set(...v);goal=y
      return {status:'accepted',serial:++serial}
    }
    return {ready,release,read:()=>state,snapshot:()=>state,move,socket:(key:string)=>state?.sockets[key]??null,
      cancel:(n:number)=>n===serial?move(support.toArray(),yaw):refuse(),
      subscribe(cb:(e:unknown)=>void){if(!abort.signal.aborted)listeners.add(cb);return ()=>listeners.delete(cb)},
      look:refuse,play:refuse,climb:refuse,fly:refuse,knockDown:refuse,recover:refuse,claim:refuse}
  }
  return {bind,count:()=>active.size,pending:()=>pending.size,dispose(){for(const close of [...pending.values(),...active.values()])close()}}
}
