import {applyLayers,fitLayers,variation} from './layers.ts'
import * as T from 'three'
import {clamp,lerp,smooth} from '../../geo.ts'
import {seatLift} from '../../study-terrace.ts'
import type {Person,Pose} from '../../people.ts'
import type {Physics} from '../../physics.ts'
export const chestEffort=new WeakMap<Person,()=>number>()
const PI=Math.PI
export function evaluate(this:Person,p:Pose,floor:(x:number,z:number)=>number,detail:boolean,activity:string,terrace:boolean,flight?:ReturnType<Physics['flightAt']>){
    const fit=this.body&&!this.body.released&&activity==='walk'&&!terrace&&!flight?.stair.treads
    const b=this.bones, a=p.phase,m=p.moving,run=p.running,t=p.elapsed
    const gait=m*(p.grounded?1:.22)
    const body=this.body&&!this.body.released?this.body:undefined
    const style=activity==='walk'&&!terrace?(body?variation(body.seed):this.motionStyle):undefined
    const idleTime=body?.idleTime??t
    const breath=idleTime*(style?.rate??2.65)+(style?.phase??0)
    if(body)body.breath=breath
    const breathe=Math.sin(breath)
    const bob=-.03*gait-.021*Math.cos(a*2-.65)*gait+.065*Math.cos(a*2+1.6)*run-.085*p.land
    // Blend the player's arms into and out of a jump, including takeoff
    // immediately after releasing a grip.
    const air=p.grounded?0:1
    const dt=clamp(t-this.poseTime,0,.15)
    if(!this.npc){
      const delta=dt*7
      this.poseTime=t
      this.airWeight=clamp(this.airWeight+(air?delta:-delta),0,1)
    }
    const armAir=this.npc?air:this.airWeight
    const sit=terrace||activity==='seated'||activity==='study'||activity==='dining'
    const chat=activity==='counter'||activity==='talk'
    const study=activity==='study'||activity==='dining'
    const scale=this.group.scale.y
    this.group.position.set(p.x,p.y,p.z);this.group.rotation.y=p.heading
    // Each Euler write also updates the joint quaternion. Build the final
    // angles first, including seated and talking overrides.
    const ca=Math.cos(a),sa=Math.sin(a)
    b.Hips.position.y=sit?(.461+(terrace?seatLift:0))/scale+.098:.948+bob
    b.Hips.position.z=0
    b.Hips.position.x=Math.sin(a-.3)*gait*.028+Math.sin(idleTime*.93)*.005*(1-gait)
    b.Hips.rotation.set(sit?.012:-.03*run,.137*ca*gait,-.034*sa*gait)
    const spine=sit?(study?-.131:-.024):-.03-.18*run-.045*gait-.12*air+.01*breathe
    b.Spine.rotation.set(spine,-.118*ca*gait,.024*sa*gait)
    let turn=-(.12+.13*run)*ca*gait,head=.035+.14*run+Math.sin(t*1.25)*.017
    if(sit)head=study?-.071-.062*Math.cos(t*1.3):-.14+.04*breathe
    else if(chat){
      head-=.05+.043*Math.cos(t*2.031)
      turn+=.088*Math.cos(t*.94)
    }
    b.Chest.rotation.set(sit?-.042+.024*breathe:.016+.01*breathe,turn,.04*sa*gait+(style?.lean??0)*(1-gait))
    b.Chest.scale.y=1+.012*breathe
    b.Head.rotation.set(head,.084*ca*gait+.12*(1-gait)*Math.sin(t*.74),.019*Math.cos(t*.76))
    const gy=floor(p.x,p.z)
    // Only opted-in straight aisles use discrete support. Keep the walker
    // and chase camera on the continuous ramp. Ease the standing footprint
    // clear of the next riser using the student's toe, heel and stance span.
    let shift=this.stance
    if(flight?.stair.treads&&p.grounded&&!sit){
      shift=this.stance??=new T.Vector3()
      const {stair,t}=flight,n=flight.stair.treads
      const dx=stair.top[0]-stair.bottom[0],dz=stair.top[1]-stair.bottom[1]
      const length=Math.hypot(dx,dz),run=length/n
      const x=(dx*Math.cos(p.heading)-dz*Math.sin(p.heading))/length
      const z=(dx*Math.sin(p.heading)+dz*Math.cos(p.heading))/length
      const step=Math.min(n-1,Math.floor(t*n)),u=t*n-step
      const margin=.216*Math.abs(x)+.151*Math.abs(z)+.017
      const center=u*run-.033*z
      const along=(clamp(center,margin,run-margin)-center)*(1-gait)
      // During a stride round the rise over the approach to each nosing.
      const rise=stair.rise/n
      const moving=Math.min(n,step+1+smooth(.62,1,u))
      const height=stair.y+rise*lerp(step+1,moving,gait)+.005-p.y
      const blend=1-Math.exp(-dt*18)
      shift.x=lerp(shift.x,x*along,blend)
      shift.z=lerp(shift.z,z*along,blend)
      shift.y=lerp(shift.y,height,blend)
    }else if(shift){
      shift.multiplyScalar(Math.exp(-dt*18))
      if(sit||shift.lengthSq()<1e-8)shift=this.stance=undefined
    }
    this.footShade.position.set(0,gy-p.y+.025,0)
    if(shift){
      b.Hips.position.add(shift)
      this.footShade.position.add(shift)
    }
    for(let j=0;j<2;j++){
      const suffix=j?'R':'L',s=j?1:-1,angle=a+j*PI
      const phase=((angle/(2*PI))%1+1)%1
      const stance=lerp(.575,.318,run)
      const planted=phase<=stance
      const u=planted?phase/stance:(phase-stance)/(1-stance)
      const forward=planted?lerp(.407,-.466,u):lerp(-.466,.407,smooth(.065,.96,u))
      const step=planted?lerp(.45,-.58,u):lerp(-.58,.45,smooth(.16,.92,u))
      const z=-lerp(forward,step,run)*gait+.008
      const lift=planted?Math.max(0,(u-.76)*.31):.072*(1-u)+Math.sin(u*PI)*(.13+.32*run)
      const fx=s*.106
      let ground=0
      if(!fit&&detail&&p.grounded){
        const ch=Math.cos(p.heading),sh=Math.sin(p.heading)
        const dx=ch*fx+sh*z,dz=ch*z-sh*fx
        ground=clamp(floor(p.x+dx,p.z+dz)-p.y,-.13,.13)
      }
      const swingPhase=Math.cos(angle)
      b['Hand'+suffix].rotation.set(0,0,-s*(.083+.04*swingPhase))
      if(sit){
        const hip=.5*PI-.087-(scale-.96)*.43+s*.019
        const shin=-hip-.039-s*.086
        b['Thigh'+suffix].rotation.set(hip,-s*.094,s*.025)
        b['Shin'+suffix].rotation.set(shin,0,0)
        b['Foot'+suffix].rotation.set(-hip-shin,-s*.089,0)
        b['Arm'+suffix].rotation.set(study?.628:.29,s*.113,s*.026)
        b['Fore'+suffix].rotation.set(study?1.029+.074*breathe:.907,0,-s*.24)
        this.shadow[j].position.set(s*.149,.023/scale,-.501-s*.039)
      }else{
        let heel=planted?(1-smooth(0,.22,u))*.175-smooth(.74,1,u)*.43:-.42-.36*Math.sin(u*PI)+.59*smooth(.49,.95,u)
        heel*=gait
        const dy=.834+bob-ground-lift*gait-.04*p.land
        const length=clamp(Math.hypot(dy,z),.28,.836)
        const bend=Math.acos(clamp(length/.837,-1,1))
        const hip=lerp(Math.atan2(-z,dy)+bend-.057,s<0?.57:1.12,air)
        const knee=lerp(-bend*2+.074,s<0?-1.3:-1.03,air)
        b['Thigh'+suffix].rotation.set(hip+.022*run,-.10*ca*gait,-.031*sa*gait+s*.03*(1-m))
        b['Shin'+suffix].rotation.set(knee,0,0)
        b['Foot'+suffix].rotation.set(heel-hip-knee-air*.48,-s*.065,0)
        const spread=s*(.015+.063*run+.045*gait+.46*armAir+.007*breathe)
        if(chat){
          const talk=activity==='counter'?.33+.17*Math.sin(t*2.15+s):.77*Math.max(0,Math.sin(t*1.371+s*2.))
          b['Arm'+suffix].rotation.set(.016+talk*.219,0,spread+s*talk*.128)
          b['Fore'+suffix].rotation.set(.304+talk*1.044,0,0)
        }else{
          const swing=Math.cos(angle-.23)*(.37+.46*run)*gait*(style?.gain??1)
          b['Arm'+suffix].rotation.set(-swing-.10-.24*run-armAir*.79,0,spread)
          b['Fore'+suffix].rotation.set(.145+(.225+.77*run)*gait-.12*swingPhase*gait+.47*armAir,0,0)
        }
        this.shadow[j].position.set(fx,ground+.024,z-.034)
        if(shift)this.shadow[j].position.add(shift)
      }
      this.shadow[j].visible=detail&&p.grounded&&lift*gait<.15
    }
    if(this.feet)this.feet.plan=fit&&p.grounded?this.feet.gait?.():undefined
    if(!this.npc&&body&&!body.controlled){
      const weight=chestEffort.get(this)?.()??0
      b.Chest.rotation.x-=.035*weight
      b.Chest.scale.y+=.015*weight
    }
    if(body)applyLayers(body,t)
    if(fit)this.feet.fit(this,p,floor)
    else if(this.feet?.last)this.feet.reset()
    if(body)fitLayers(body,t)
}
