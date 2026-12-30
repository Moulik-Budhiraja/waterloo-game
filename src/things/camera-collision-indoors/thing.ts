import {penetration,translated,cabinBounds} from './verify.ts'
import type {PerspectiveCamera,Vector3} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {Safety} from '../third-person-camera/safety.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {Fade} from './mask.ts'
import {Space,SpanIndex,cabinAt,occupants,cylinder,riderFrames} from './space.ts'
import type {Person} from '../../people.ts'
import {local} from '../../geo.ts'
import {Resolver} from './resolve.ts'
import {contact,radius,sweep} from './sweep.ts'

type Follow={registerResolver(fn:NonNullable<Safety['resolver']>):undefined|(()=>void)}
type State=Omit<ReturnType<Resolver['solve']>['state'],'fade'>&{generation:number,fade:readonly Readonly<{id:string,weight:number}>[]}
let serial=0
export default {
  id:'camera-collision-indoors',requires:['third-person-camera'],
  setup(ctx){
    const owner=ctx.get<Follow>('third-person-camera'),generation=++serial
    const solver=new Resolver(ctx.plan),listeners=new Set<(event:string,state?:State)=>void>()
    const spans=new SpanIndex()
    const fades=new Map<string,Fade>()
    let paired:ReturnType<typeof translated>|undefined,offset=0
    let comparison:ReturnType<ReturnType<typeof translated>>|undefined
    let lastSpace:Space|undefined
    const fixtures:Person[]=[]
    function remove(){
      for(const person of fixtures.splice(0))person.group.removeFromParent()
    }
    ctx.onCleanup(remove)
    let current:State|undefined
    function emit(event:string){
      for(const fn of listeners)try{fn(event,current)}catch{/* keep observers independent */}
    }
    function reset(){
      lastSpace=comparison=undefined
      spans.reset();solver.reset();fades.clear()
      ctx.gfx.followMask.clear()
      current=undefined
      emit('viewReset')
    }
    const off=owner?.registerResolver((q,max)=>{
      if(q.snap)reset()
      // The Head joint is at the neck (1.537 m). Centre the probes on the
      // animated 1.67 m section of the authored head in tools/models.py.
      const car=ctx.city.drive.car??ctx.city.passage?.passengerCar
      const head=car?q.anchor:ctx.avatar.bones?.Head?.localToWorld(q.head.clone().set(0,.133,-.014))
        ??q.anchor.clone().setY(q.anchor.y+.22)
      const bus=riderFrames.get(ctx.physics)??cabinAt(q.anchor)
      const space=new Space(occupants(ctx.people,q.anchor,fixtures),bus,!!bus?.go&&ctx.player.y>bus.y+1.18)
      space.vehicle=car
      const {result,state}=solver.solve({...q,head},max,ctx.physics,ctx.rooms.active,car?undefined:q.head,space)
      lastSpace=space
      comparison=paired?.({...q,head},q.head,max,space,offset)
      const scale=.5/Math.tan(q.field*Math.PI/360)
      const active=new Set<string>()
      for(const pole of spans.read(space)){
        const hit=contact()
        cylinder(result.eye,head,pole,.22+.08*result.distance/scale,hit)
        if(hit.fraction<1)active.add(pole.id)
      }
      const room=ctx.rooms.active
      if(bus&&'rail' in bus||room&&(room.layers??[room]).some(layer=>layer.body?.getAttribute('surface')?.array instanceof Uint16Array))
        active.add('rails')
      for(const id of active)if(!fades.has(id))fades.set(id,new Fade())
      const fade=[]
      let weight=0
      for(const [id,timer] of fades){
        const value=timer.step(active.has(id),q.dt)
        if(!value&&!active.has(id))fades.delete(id)
        else fade.push(Object.freeze({id,weight:value}))
        weight=Math.max(weight,value)
      }
      ctx.gfx.followMask.set(result.eye,head,scale,weight,q.direction,!!active.size)
      current=Object.freeze({...state,generation,fade:Object.freeze(fade)})
      emit('viewResolved')
      return result
    })
    if(!off)throw Error('Follow resolver unavailable')
    ctx.onCleanup(()=>{off();listeners.clear();spans.stop();reset()})
    if('__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)){
      const adapter={
        coverage(){
          const pole=lastSpace?.poles()[2]
          if(!pole)throw Error('No grab pole in this view')
          const timer=new Fade(),rim=.04
          timer.step(true,.05)
          const edge=timer.retained(rim)
          timer.step(true,.1)
          const centre=timer.retained(0)
          timer.step(false,.2)
          const half=timer.retained(0)
          timer.step(false,.1)
          const full=timer.retained(0)
          timer.step(true,.05);timer.step(false,.15)
          const before=timer.retained(rim)
          timer.step(true,0)
          return {id:pole.id,diameter:pole.r*2,edge,centre,half,full,before,after:timer.retained(rim)}
        },
        pending(){
          const publish=spans.stage(),parts=lastSpace?.poles()
          return (success:boolean)=>publish(success?parts:undefined)
        },
        translate(east:number){
          paired??=translated(ctx)
          offset=east
        },
        passengers(on:boolean){
          remove()
          const t=cabinAt(ctx.camera.position)
          if(!on||!t)return
          for(const u of [-1.15,-1.92,2.25]){
            const [x,z]=local(t.x,t.z,t.angle,u,0),y=ctx.physics.height(x,z)
            const person=ctx.people.createBody(0,fixtures.length+1)
            person.pose({x,y,z,heading:ctx.player.heading,grounded:true,phase:0,moving:0,running:0,
              elapsed:0,land:0,vy:0},()=>y)
            fixtures.push(person)
          }
        },
        prepare(){reset();return {generation}},
        async ready(name:string){if(name!=='indexed'||!current)throw Error('No indexed view')},
        observe(tick:number){return {tick,view:current??null,comparison:comparison??null,gap:lastSpace?cabinBounds(ctx,lastSpace)??null:null,penetration:current?penetration(ctx):null}},reset,dispose:reset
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
