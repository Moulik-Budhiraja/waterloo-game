import {penetration} from './verify.ts'
import type {PerspectiveCamera,Vector3} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {Safety} from '../third-person-camera/safety.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {Resolver} from './resolve.ts'
import {radius,sweep} from './sweep.ts'

type Follow={registerResolver(fn:NonNullable<Safety['resolver']>):undefined|(()=>void)}
type State=ReturnType<Resolver['solve']>['state']&{generation:number}
let serial=0
export default {
  id:'camera-collision-indoors',requires:['third-person-camera'],
  setup(ctx){
    const owner=ctx.get<Follow>('third-person-camera'),generation=++serial
    const solver=new Resolver(ctx.plan),listeners=new Set<(event:string,state?:State)=>void>()
    let current:State|undefined
    function emit(event:string){
      for(const fn of listeners)try{fn(event,current)}catch{/* keep observers independent */}
    }
    function reset(){solver.reset();current=undefined;emit('viewReset')}
    const off=owner?.registerResolver((q,max)=>{
      if(q.snap)reset()
      // The Head joint is at the neck (1.537 m). Centre the probes on the
      // animated 1.67 m section of the authored head in tools/models.py.
      const head=ctx.avatar.bones?.Head?.localToWorld(q.head.clone().set(0,.133,-.014))
        ??q.anchor.clone().setY(q.anchor.y+.22)
      const {result,state}=solver.solve({...q,head},max,ctx.physics,ctx.rooms.active,q.head)
      current=Object.freeze({...state,generation})
      emit('viewResolved')
      return result
    })
    if(!off)throw Error('Follow resolver unavailable')
    ctx.onCleanup(()=>{off();listeners.clear();reset()})
    if('__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)){
      const adapter={
        prepare(){reset();return {generation}},
        async ready(name:string){if(name!=='indexed'||!current)throw Error('No indexed view')},
        observe(tick:number){return {tick,view:current??null,penetration:current?penetration(ctx):null}},reset,dispose:reset
      }
      ctx.onCleanup(registerCapture(ctx.id,adapter))
      // Individual replays need no other fixture's preparation or observations.
      Object.assign(window,{indoorCameraQA:adapter})
      ctx.onCleanup(()=>{Reflect.deleteProperty(window,'indoorCameraQA')})
    }
    return {service:{
      readView:(observer='player')=>observer==='player'?current:undefined,
      sweepView:(from:Vector3,to:Vector3,projection:PerspectiveCamera,ignoreSelf=true)=>
        sweep(ctx.physics,ctx.rooms.active,from,to,radius(projection),ctx.plan,ignoreSelf),
      subscribe(fn:(event:string,state?:State)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
    }}
  }
} satisfies Thing
