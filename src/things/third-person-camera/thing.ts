import {reduced,onMotion} from '../../motion.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import type {Ui} from '../ui-framework/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {chases} from '../../camera.ts'
import {Look} from './look.ts'

import type {Eye,Pose} from './views.ts'
import type {Safety} from './safety.ts'

let generation=0
export default {
  id:'third-person-camera',requires:['player-controller','ui-framework'],
  setup(ctx){
    const chase=chases.get(ctx.camera)
    const ui=ctx.get<Ui>('ui-framework'),body=ctx.get<PlayerController>('player-controller')
    if(!chase||!body||!ui)throw Error('Missing follow services')
    const look=new Look(),id=++generation
    look.reset(chase.yaw,chase.pitch)
    look.reduced=reduced()
    ctx.onCleanup(onMotion(()=>{
      look.reduced=reduced()
      if(look.reduced)look.reset(chase.yaw,chase.pitch)
    }))
    let serial=0,owner=ui.read().owner
    const listeners=new Set<(name:string,state:unknown)=>void>()
    let state:unknown=null
    const dot=document.getElementById('crosshair'),display=dot?.style.display??''
    const emit=(name:string)=>{
      if(name==='inputAccepted')chase.views.cancelPassive()
      for(const listener of listeners)try{listener(name,state)}catch{/* Isolate observers. */}
    }
    const off=ui.subscribe(e=>{owner=e.snapshot.owner})
    ctx.onCleanup(off)
    const binding={look,emit,read:()=>state,present(){
      const c=ctx.camera,ray=c.getWorldDirection(c.position.clone()),motion=body.readMotion()
      // The solved gait and hand pose are now available before the lens.
      if(chase.ordinary&&ctx.avatar.model.visible!==chase.visible)ctx.avatar.visibility(chase.visible?4.85:0)
      const desired=chase.views.active?'none':display
      if(dot&&dot.style.display!==desired)dot.style.display=desired
      state=Object.freeze({generation:id,serial:++serial,owner,target:'player',mode:chase.views.active?.mode??(chase.ordinary?'follow':'activity'),
        yaw:chase.yaw,pitch:chase.pitch,displayYaw:chase.bearing,displayPitch:-Math.asin(ray.y),
        side:chase.framing.side.target,zoomProgress:chase.framing.zoom.elapsed/.2,sideProgress:chase.framing.side.elapsed/.2,
        requested:chase.requested?Object.freeze(chase.requested.eye.toArray()):null,reason:chase.reason,
        distance:chase.distance,arm:chase.arm,shoulder:chase.shoulder,heading:motion.heading,
        eye:Object.freeze(c.position.toArray()),ray:Object.freeze(ray.toArray()),visible:ctx.avatar.model.visible,
        lock:ctx.controls.pointerState()})
      emit('followPresented')
    }}
    if('__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)){
      ctx.onCleanup(registerCapture(ctx.id,{
        prepare(params){
          const p=ctx.player
          p.heading=chase.yaw;p.easeTurnUntil=0;p.vx=p.vy=p.vz=0
          chase.distance=4.85
          chase.framing.side.select(.42)
          chase.framing.credit=0
          look.reduced=!!(params as {reduced?:boolean}).reduced
          return {id}
        },
        async ready(){if(!state)throw Error('No presented camera')},
        observe:()=>state,dispose(){listeners.clear()}
      }))
    }
    ctx.onCleanup(()=>{
      listeners.clear()
      if(chase.follow!==binding)return
      ctx.controls.clear()
      chase.follow=undefined
      chase.head=undefined
      chase.views.reset()
      chase.safety.resolver=undefined
      chase.safety.previous=undefined
      if(dot?.style.display==='none')dot.style.display=display
      if(chase.ordinary&&!chase.visible)ctx.avatar.visibility(4.85)
    })
    chase.head=()=>ctx.avatar.bones?.Head?.getWorldPosition(ctx.camera.position.clone())
    chase.follow=binding
    let revision=-1,lastPad=-1
    const live=()=>!ctx.signal.aborted&&chase.follow===binding
    const authorized=(name:string)=>{
      const a=ctx.controls.activity?.read()
      return !!name&&[a?.action?.owner,a?.support?.id,a?.focus?.owner].includes(name)
    }
    return {service:{
      readFollow:(observer='player')=>live()&&observer==='player'?state:undefined,
      registerResolver(fn:NonNullable<Safety['resolver']>){
        if(!live()||chase.safety.resolver||typeof fn!=='function')return
        chase.safety.resolver=fn
        return ()=>{if(live()&&chase.safety.resolver===fn)chase.safety.resolver=undefined}
      },
      requestView(name:string,mode:string,pose:Pose,generation:number,eye?:Eye){
        if(!live()||generation!==id||!authorized(name))return
        const a=ctx.controls.activity!.read()
        if(mode==='travel'&&(a.action?.owner!==name||a.action.kind!=='travel'))return
        return chase.views.request(name,mode,pose,a.revision,eye)
      },
      submitFrame(name:string,update:number,values:Partial<Pose>){
        return live()&&update===serial&&ctx.controls.permits('look')&&chase.views.submit(name,values)
      },
      setOptions(next:number,values:{gain:number,invert:boolean,field:number,reduced:boolean}){
        const {gain,invert,field,reduced}=values
        if(!live()||!Number.isFinite(gain+field)||!Number.isSafeInteger(next)||next<=revision||!(gain>=.25&&gain<=4&&field>=45&&field<=75)||
          typeof invert!=='boolean'||typeof reduced!=='boolean')return false
        revision=next;chase.options={...chase.options,gain,invert,field};look.reduced=reduced
        if(reduced)look.reset(chase.yaw,chase.pitch)
        return true
      },
      inputLook(device:string,time:number,axes:{x:number,y:number},phase:string){
        if(!live()||chase.views.active||device!=='gamepad'||!Number.isFinite(time+axes.x+axes.y)||time<=lastPad||!ctx.controls.permits('look'))return false
        const dt=lastPad<0?0:Math.min(.1,time-lastPad)
        lastPad=time
        if(phase==='swap')chase.preference(0)
        else chase.rotate(axes.x*dt,axes.y*dt)
        return true
      },
      subscribeFollow(fn:(name:string,state:unknown)=>void){
        if(live())listeners.add(fn)
        return ()=>{listeners.delete(fn)}
      }
    }}
  }
} satisfies Thing
