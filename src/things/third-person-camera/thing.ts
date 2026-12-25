import type {Thing} from '../feature-modules/index.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import type {Ui} from '../ui-framework/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {chases} from '../../camera.ts'
import {Look} from './look.ts'

let generation=0
export default {
  id:'third-person-camera',requires:['player-controller','ui-framework'],
  setup(ctx){
    const chase=chases.get(ctx.camera)
    const ui=ctx.get<Ui>('ui-framework'),body=ctx.get<PlayerController>('player-controller')
    if(!chase||!body||!ui)throw Error('Missing follow services')
    const look=new Look(),id=++generation
    look.reset(chase.yaw,chase.pitch)
    look.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    let serial=0,owner=ui.read().owner
    const listeners=new Set<(name:string,state:unknown)=>void>()
    let state:unknown=null
    const emit=(name:string)=>{
      for(const listener of listeners)try{listener(name,state)}catch{/* Isolate observers. */}
    }
    const off=ui.subscribe(e=>{owner=e.snapshot.owner})
    ctx.onCleanup(off)
    const binding={look,emit,present(){
      const c=ctx.camera,ray=c.getWorldDirection(c.position.clone()),motion=body.readMotion()
      state=Object.freeze({generation:id,serial:++serial,owner,target:'player',mode:chase.ordinary?'follow':'activity',
        yaw:chase.yaw,pitch:chase.pitch,displayYaw:chase.bearing,displayPitch:-Math.asin(ray.y),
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
          look.reduced=!!(params as {reduced?:boolean}).reduced
          return {id}
        },
        async ready(){if(!state)throw Error('No presented camera')},
        observe:()=>state,dispose(){listeners.clear()}
      }))
    }
    ctx.onCleanup(()=>{
      listeners.clear()
      if(chase.follow===binding){ctx.controls.clear();chase.follow=undefined}
    })
    chase.follow=binding
    return {service:{readFollow:()=>state,subscribeFollow(fn:(name:string,state:unknown)=>void){
      listeners.add(fn);return ()=>{listeners.delete(fn)}
    }}}
  }
} satisfies Thing
