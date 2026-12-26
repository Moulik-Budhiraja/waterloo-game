import {observerVisible} from '../third-person-camera/observer.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Transit} from '../../transit.ts'
import {local,Grid} from '../../geo.ts'
import {Bounds} from '../../physics.ts'
import {vWorld} from '../../west-plan.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import {controllerTests} from '../player-controller/thing.ts'
import {mantleTests} from '../ledge-grab-and-mantle/thing.ts'
import {filter} from '../player-controller/support.ts'
import type {MotionEvent} from '../player-controller/controller.ts'
import type {JumpFlight} from '../jump-and-landing/flight.ts'
import {reserveChairs} from '../sit-anywhere/occupancy-qa.ts'
import type {Terrain} from '../../terrain.ts'
import type {Waterloo} from '../../weather.ts'
import type {WebGLRenderer} from 'three'

type Game={transit:Transit,activityTest:{isolate(value:boolean):void},terrain:Terrain,waterloo:Waterloo,
  renderer:WebGLRenderer,things:{ready:boolean}}
type Options={case:string,config:string,profile:string,pose:number[]}
const epoch=1781625600000
export function preflight(now:number,seed:number){
  if(now!==epoch||seed!==138)throw Error('Invalid course or stale context')
}
const siteIds=['slc-miss','slc-ledge','mc-chair','mc-occupied','pac-pad','ion-open','ion-shut','ion-depart',
  'dock-lip','dock-rail','field-drop','field-step','lake-return']
const pair=(s:MotionEvent['after'])=>s.floor&&{body:s.floor.body,part:s.floor.part,region:s.floor.region,revision:s.floor.revision}
function finite(value:unknown){
  return JSON.parse(JSON.stringify(value,(_,v)=>{
    if(typeof v==='number'&&!Number.isFinite(v))throw Error('Nonfinite site observation')
    return v
  }))
}

export function site(ctx:Context,options:Options){
  const {case:id,pose,config,profile}=options
  const {physics,player:p,controls,city,rooms,avatar}=ctx
  const walk=(window as unknown as {walk:Game}).walk
  const {transit}=walk,lab=controllerTests.get(p)!,body=labs.get(physics)!,controller=lab.controller
  const train=id.startsWith('ion-'),shut=id==='ion-shut',field=id.startsWith('field-'),lip=id==='dock-lip'
  const mc=id==='mc-chair'||id==='mc-occupied',slc=id==='slc-ledge'||id==='slc-miss',isolated=!train&&!mc
  let chairs:ReturnType<typeof reserveChairs>|undefined
  const [x,z,yaw,pitch]=pose
  const cleanup:(()=>void)[]=[]
  let active=true,origin=0,next=0,ordinal=0,events:unknown[]=[],error:unknown
  const live=()=>{ctx.signal.throwIfAborted();if(!active)throw Error('Expired course')}
  const feet=()=>[p.x,p.y,p.z]
  const seat=()=>{
    const q=city.life.seat?.point
    return q?[q.x,q.y,q.z]:null
  }
  const south=()=>transit.trains.find(t=>t.path.south&&t.run?.call?.[0]===115)
  function car(){
    if(!train)return null
    const t=south()
    if(!t||!t.run?.active||!transit.shift)throw Error('Lost ION service 115')
    const q=t.poses[1],{speed,open,at}=t.state
    const [u,v]=local(0,0,-q.a,p.x-q.x,p.z-q.z)
    return {trip:t.run.call[0],day:transit.shift.serviceDay,seconds:transit.shift.now,
      module:1,at,speed,open,u,v,anchor:[q.x,q.y,q.z,q.a],boarded:t.boarded,riding:physics.riding}
  }
  function dispatch(e:KeyboardEvent){
    if(!active||!['KeyE','KeyW','KeyS','Space'].includes(e.code)&&!(chairs&&e.code==='Escape'))return
    events.push({kind:'dispatch',source:'Controls',step:2*(next-1),boundary:next-1,ordinal:ordinal++,
      phase:'after-input',op:e.type==='keydown'?'down':'up',code:e.code,seat:seat(),held:[...controls.keys]})
  }
  function motion(e:MotionEvent){
    if(!active)return
    try{
      const {after:a,before:b,kind,contact,landing}=e,step=a.step-origin
      const f=kind==='contact'?contact?.fraction:kind==='landing'?landing?.fraction:undefined
      const event={kind,step,from:b.owner,to:a.owner,source:'player-controller/onMotion',fraction:f??null,
        seconds:(step-1+(f??1))/120,precision:f===undefined?'step-end':'fraction',previous:pair(b),support:pair(a),
        edge:e.edge,flight:a.flight}
      if(kind!=='motion'){
        events.push({...event,contact,landing,stop:e.stop,fault:e.fault,launch:e.launch})
        return
      }
      const {forward,right}=controls.input,{yaw}=city.cam
      const cast=controller.probeMove(a.shape,b.feet,a.feet,filter(false))
      const stand=controller.canStand(a.feet,a.shape,a.level)
      const floor=stand.support
      events.push({...event,serviceStep:a.step,session:a.session,generation:a.generation,fromFeet:b.feet,feet:a.feet,
        shape:a.shape,level:a.level,speed:a.speed,velocity:a.relative,state:a.state,phase:a.phase,stride:a.stride,
        gait:a.gait,constraints:a.contacts,lastSafe:b.history,stand:stand.clear,reason:stand.reason,
        gapMm:floor&&'y' in floor?(a.feet[1]-floor.y)*1000:null,
        cast:{clear:cast.clear,hit:cast.contact,fraction:cast.fraction,reason:cast.reason},
        request:[right*Math.cos(yaw)-forward*Math.sin(yaw),-forward*Math.cos(yaw)-right*Math.sin(yaw)],
        carry:a.floor?.velocity.map(v=>v/120)??[0,0,0],buffer:a.edge,lastJump:a.lastJump,lastGround:a.lastGround,
        elapsed:p.elapsed,catchUntil:p.catchUntil})
    }catch(e){error=e}
  }
  let height:number|undefined
  const course={
    async prepare(seed:number){
      preflight(Date.now(),seed)
      if(!siteIds.includes(id)||!config?.startsWith(profile+'-')||!body||!lab)throw Error('Unknown site or profile')
      if(field){
        cleanup.push(()=>lab.clear())
        const h=id==='field-drop'?1.171:.2
        const origin=await lab.reset('P',[{id:'lip',position:[0,.4+h/2,0],half:[2,h/2,1]}],[0,.4+h,0])
        live()
        height=origin[1]+.4+h
      }else if(lip){
        // Route this disposable physics lab through the same ordinary input
        // branch as controllerTest. Do not drive lab.advance or replay a pose.
        cleanup.push(()=>{body.clear();if(!ctx.signal.aborted&&physics.bodies)controller.connect(physics.bodies)})
        const origin=await body.reset([x,z,yaw,pitch],seed)
        live()
        body.traceSteps(false)
        controller.connect(body.service)
        const binding=Object.create(lab,{active:{get:()=>body.active&&!body.falls?.active}})
        controllerTests.set(p,binding)
        cleanup.push(()=>{if(controllerTests.get(p)===binding)controllerTests.set(p,lab)})
        if(Math.abs(origin[1]-8.674708)>.001||!body.place({id:'lip',mode:'static',
          position:[0,9.835-origin[1],0],orientation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)],
          parts:[{id:'lip',shape:{kind:'box',half:[.9,.06,1]}}]}).ok)throw Error('Berth fixture refused')
        height=9.895
      }
      if(slc){
        // These paired controls measure Walker.grab at the original reach.
        // The separate managed replay uses a certified cap and a later catch.
        const test=mantleTests.get(p)
        if(!test?.city.status().bound)throw Error('Missing live mantle provider')
        cleanup.push(()=>{if(mantleTests.get(p)===test)test.city.enable(true)})
        test.city.enable(false)
      }
      if(id==='slc-ledge'){
        const bounds=new Bounds(),original=physics.outdoor.grid
        const grid:typeof original=new Grid(original.size)
        for(const [key,cell] of original.cells)grid.cells.set(key,cell.slice())
        // Keep the original Bounds' serial and author ordinals intact.
        bounds.grid=grid
        physics.outdoor.grid=grid
        cleanup.push(()=>{if(physics.outdoor.grid===grid)physics.outdoor.grid=original})
        const rim=bounds.box(-303.5,-199.6,2,1.2,0,3.07,1.18)
        if(!rim.every(s=>s.ledge?.top===4.25))throw Error('Missing inferred rim')
      }
      if(isolated){
        walk.activityTest.isolate(true)
        cleanup.push(()=>walk.activityTest?.isolate(false))
      }
      if(train){
        const sync=transit.syncTime,start=shut?28775:28779
        sync.call(transit,start,20804,true,86400+start)
        const fixture=()=>sync.call(transit,start+(shut?0:next/60),20804,false,86400+start)
        transit.syncTime=fixture
        cleanup.push(()=>{if(transit.syncTime===fixture)transit.syncTime=sync})
      }
      await walk.terrain.loadStart(x,z,410)
      live()
      return {case:id,seed,config,profile,pose,feet:[p.x,height??p.y,p.z],isolated,
        fixture:field||lip?{top:height,body:'lip'}:id==='slc-ledge'?{inferred:true,top:4.25}:null}
    },
    async ready(name:string){
      live()
      preflight(Date.now(),138)
      if(height!==undefined){
        // The capture snap resolves terrain first. Acquire only the verified
        // static test top, while still at the setup boundary.
        const hit=body.service.ray([x,height+.01,z],[x,height-.01,z],{owner:'lab'})[0]
        if(hit?.body.id!=='lip'||Math.abs(hit.point[1]-height)>.001)throw Error('Missing lip')
        p.teleport(x,height,z,yaw)
        physics.walkY=height
        controls.binding?.sample()
        city.cam.tick(0,p,physics,true)
        avatar.pose(p,()=>p.y)
      }
      const start=controller.readMotion(),a=controls.activity?.read(),t=car()
      const {sky,minute,year,month,day,offset}=walk.waterloo.value
      if(id.startsWith('dock-')){
        const van=physics.outdoor.grid.at(...vWorld(-5.117,-34.434))
        if(!van?.some(b=>b.partition?.w===2.443&&b.partition.d===4.501))throw Error('Missing receiving van')
      }
      const room=rooms.active
      const expected=mc?['MC',2]:id==='pac-pad'?['PAC',1]:null
      const stand=controller.canStand(start.feet,start.shape,start.level)
      // The site check always rejects overlap. The separate approach
      // recording documents the level-one tile mismatch and cannot pass
      // verification. Keep the exact start and let the real solver respond.
      const tile=name==='approach'&&id==='pac-pad'&&stand.reason==='blocked'&&
        stand.contact?.normal[1]===1&&stand.contact.part==='room'&&
        Math.abs(p.y-1.485)<.001&&stand.support&&Math.abs(stand.support.y-p.y-.023)<.000001
      if(name!=='site'&&!tile||!walk.things.ready||!avatar.body||!physics.bodies||walk.terrain.pending.size||
        Math.hypot(p.x-x,p.z-z)>.001||Math.abs(city.cam.yaw-yaw)+Math.abs(city.cam.pitch-pitch)>1e-6||
        !a||a.focus||a.restraint!=='free'||a.body!=='idle'||controls.keys.size||city.life.seat||city.life.product||
        start.owner!=='walker'||start.speed||!p.grounded||start.edge||sky!=='Clear'||minute!==720||
        Date.UTC(year,month-1,day,0,minute-offset)!==epoch||
        (expected?room?.l.b.ref!==expected[0]||room?.level!==expected[1]:!!room)||
        Math.abs(p.heading-yaw)>1e-6||
        t&&(t.day!==20804||t.at!==0||t.speed||t.open!==+!shut||Math.abs(t.u)>.001||Math.abs(t.v+2.075)>.001||t.boarded)||
        !stand.clear&&!tile)
        throw Error('Invalid site '+JSON.stringify({id,feet:feet(),yaw:city.cam.yaw,pitch:city.cam.pitch,
          room:room?.l.b.ref,level:room?.level,activity:a,train:t,reason:stand.reason,contact:stand.contact,top:stand.support?.y,owner:start.owner,speed:start.speed}))
      if(id==='mc-occupied'){
        try{chairs=reserveChairs(ctx,[-141.364851,3.973,-201.317494])}
        catch(e){throw Error('Invalid site mc-occupied, occupancy unavailable: '+e)}
        const cast=chairs
        cleanup.push(cast.dispose)
        // Refresh the stale pre-reservation prompt through the live resolver.
        controls.arbitration?.present(city.cam.bearing,walk.things.ready)
        // The phone consumes Escape in the capture phase. Observe the real
        // dismissal after that handler runs, just as we do for E on window.
        const keyboard=controls.filter
        if(!keyboard)throw Error('Invalid site mc-occupied, missing phone controls')
        const observeKey=(e:KeyboardEvent)=>{
          keyboard(e)
          if(e.code==='Escape'&&e.cancelBubble)dispatch(e)
        }
        controls.filter=observeKey
        cleanup.push(()=>{if(controls.filter===observeKey)controls.filter=keyboard})
        // Capture runs this timer on the simulated clock, before update 36.
        const timer=window.setTimeout(()=>{
          if(active&&!ctx.signal.aborted)cast.release()
        },36*1000/60)
        cleanup.push(()=>window.clearTimeout(timer))
      }
      origin=physics.bodies.tick
      cleanup.push(controller.onMotion(motion))
      cleanup.push(ctx.get<JumpFlight>('jump-and-landing').onFlight(e=>{
        if(active)events.push({...e,kind:'flight/'+e.kind,step:e.step-origin,source:'jump-and-landing/onFlight'})
      }))
      for(const event of ['keydown','keyup'] as const){
        window.addEventListener(event,dispatch)
        cleanup.push(()=>window.removeEventListener(event,dispatch))
      }
    },
    observe(tick:number){
      live()
      if(error)throw error
      if(tick!==next++||!physics.bodies)throw Error('Stale observer')
      const gl=walk.renderer.getContext()
      if(gl.isContextLost()||gl.drawingBufferWidth!==640||gl.drawingBufferHeight!==400)throw Error('Invalid drawing buffer')
      const s=controller.readMotion(),t=car(),point=seat()
      const owner=point?'seat':t?.boarded?'passenger':s.owner
      const interaction=chairs?controls.arbitration?.service.current().interact:undefined
      const result=finite({events,origin,step:physics.bodies.tick-origin,owner,activity:controls.activity!.read().body,
        level:rooms.active?.level??0,building:rooms.active?.l.b.ref??null,feet:feet(),speed:p.speed,velocity:s.relative,
        visible:observerVisible(avatar,city.cam),groundRevision:ctx.ground.surfaces?.revision,
        seat:point,chairs:chairs?.read(),choice:chairs?interaction?.verb??null:undefined,
        focus:chairs?controls.activity!.read().focus?.owner??null:undefined,
        train:t,grip:p.mantle??null,ledge:p.support??null,water:physics.swimmable(p.x,p.z),
        swimPhase:p.swimPhase,swimDepth:p.swimDepth,phase:p.phase,grounded:p.grounded,
        stand:!point&&controller.canStand(s.feet,s.shape,s.level).clear,physical:!!physics.bodies.falls?.player,
        nearby:ctx.people.selected.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<.58&&Math.abs(q.y-p.y)<1.74).map(q=>q.id)})
      events=[]
      ordinal=0
      return result
    },
    dispose(){
      if(!active)return
      active=false
      events=[]
      controls.clear()
      for(const undo of cleanup.reverse())undo()
    }
  }
  if(!slc)return course
  // A failed load or site check can end the take before the first frame.
  // Give the next take the original provider and collision grid immediately.
  ctx.signal.addEventListener('abort',course.dispose,{once:true})
  cleanup.push(()=>ctx.signal.removeEventListener('abort',course.dispose))
  function guard<A,R>(run:(arg:A)=>Promise<R>){
    return async(arg:A)=>{
      try{live();return await run(arg)}
      catch(error){course.dispose();throw error}
    }
  }
  return {...course,prepare:guard(course.prepare),ready:guard(course.ready)}
}
