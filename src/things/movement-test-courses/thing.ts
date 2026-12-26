import {observerVisible} from '../third-person-camera/observer.ts'
import {site} from './sites.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {PlayerController,MotionEvent} from '../player-controller/controller.ts'
import {controllerTests} from '../player-controller/thing.ts'
import {filter} from '../player-controller/support.ts'
import {stepTop,stepWalk,stepsAsset} from '../../arts-steps.ts'
import type {WebGLRenderer} from 'three'
import type {Waterloo} from '../../weather.ts'
import type {Terrain} from '../../terrain.ts'

type Game={renderer:WebGLRenderer,waterloo:Waterloo,terrain:Terrain,things:{ready:boolean}}
const game=()=> (window as unknown as {walk:Game}).walk
const epoch=1781625600000
type Take={seed:number,drain:()=>Promise<void>}
type Ambient={ready(name:string):Promise<void>,observe():{pending:boolean,failure:string}}
type Sample=ReturnType<PlayerController['readMotion']>
function pair(s:Sample){
  return s.floor&&{body:s.floor.body??null,part:s.floor.part,region:s.floor.region,revision:s.floor.revision}
}

// Preserve the reviewed Arts lab profile. Other sites select their own
// live or diagnostic setup through the same disposable capture adapter.
function course(ctx:Context){
  const {player:p,controls,avatar,physics,city}=ctx
  const controller=ctx.get<PlayerController>('player-controller')
  const lab=controllerTests.get(p)!
  let generation=0,active=false,prepared=false,origin=0,next=0,pinned=false
  let off:(()=>void)|undefined
  let events:unknown[]=[]
  let world:ReturnType<typeof site>|undefined
  let restoreDrain:(()=>void)|undefined
  let sky:'Rain'|'Clear',down=false

  function dispose(){
    generation++
    world?.dispose();world=undefined
    off?.();off=undefined
    restoreDrain?.();restoreDrain=undefined
    events=[]
    if(active){active=prepared=false;controls.clear();lab.clear()}
    if(pinned){
      pinned=false
      if(!ctx.signal.aborted)lab.legacyGaits(false)
    }
  }
  // The authored inputs and stop distances use the 1.93 m/s controller.
  // Set its profile only on the disposable course, before any input.
  function pin(){
    lab.legacyGaits(true)
    pinned=true
  }
  // The lighting owner stages a new atlas at each 16 m page boundary.
  // Drain it on frozen time, before *either* camera can draw that page.
  // An observer render must not advance the gameplay random stream.
  function followLighting(token:number){
    const {__take:take,ambientQA}=window as unknown as {__take:Take,ambientQA:Ambient}
    const drain=take.drain
    let page=''
    async function settled(){
      await drain.call(take)
      if(generation!==token)throw Error('Expired course')
      const current=Math.round(p.x/16)+'/'+Math.round(p.z/16)
      if(current===page&&!ambientQA.observe().pending)return
      const seed=take.seed
      try{
        await ambientQA.ready('applied')
        if(generation!==token)throw Error('Expired course lighting')
        page=current
      }finally{if(generation===token)take.seed=seed}
    }
    take.drain=settled
    restoreDrain=()=>{if(take.drain===settled)take.drain=drain}
  }
  function observeMotion(e:MotionEvent){
    const {kind,before,after,contact,landing}=e
    const step=after.step-origin
    const fraction=kind==='contact'?contact?.fraction:kind==='landing'?landing?.fraction:undefined
    const event={kind,step,source:'player-controller/onMotion',from:before.owner,to:after.owner,
      previous:pair(before),support:pair(after),fraction:fraction??null,
      precision:fraction===undefined?'step-end':'fraction',seconds:(step-1+(fraction??1))/120}
    if(kind!=='motion'){
      events.push({...event,contact,landing,stop:e.stop,fault:e.fault})
      return
    }
    const {feet,shape}=after,[x,y,z]=feet
    const {forward,right}=controls.input,{yaw}=city.cam
    // Independent casts on the committed path. Terrain supports are checked
    // separately against their ramp, not against the vertical drawn nosings.
    const move=controller.probeMove(shape,before.feet,feet,filter(false))
    const stand=controller.canStand(feet,shape,after.level)
    const ramp=stepWalk(x,z)??physics.height(x,z)
    events.push({...event,serviceStep:after.step,session:after.session,generation:after.generation,
      request:[right*Math.cos(yaw)-forward*Math.sin(yaw),-forward*Math.cos(yaw)-right*Math.sin(yaw)],
      fromFeet:before.feet,feet,shape,velocity:after.relative,speed:after.speed,
      displacement:after.displacement,carry:after.floor?.velocity.map(v=>v/120),
      stride:after.stride,phase:after.phase,gait:after.gait,level:after.level,
      state:after.state,slide:after.slide,stone:after.stone??null,tread:stepTop(x,z)??null,
      constraints:after.contacts,lastSafe:before.history??null,
      ramp,gapMm:1000*(y-ramp),stand:stand.clear,reason:stand.reason,
      cast:{clear:move.clear,hit:move.contact,fraction:move.fraction},
      path:after.contacts.length||after.slide||after.state!=='supported'?'incomplete':'supported-ramp'})
  }
  return {
    async prepare(params:unknown,seed:number){
      const {case:id,config}=params as {case:string,config?:string}
      if(!id.startsWith('arts-')){
        if(world||active)throw Error('Repeated course')
        world=site(ctx,params as Parameters<typeof site>[1])
        pin()
        return world.prepare(seed)
      }
      if(!['arts-up','arts-down','arts-clear','arts-rain'].includes(id)||seed!==138||
        Date.now()!==epoch||active||!lab||lab.controller!==controller)throw Error('Invalid course or stale context')
      pin()
      active=true
      const token=++generation
      down=id==='arts-down'
      sky=id==='arts-rain'?'Rain':'Clear'
      const feet=await lab.reset(down?'B':'A')
      ctx.signal.throwIfAborted()
      if(token!==generation){if(!active)lab.clear();throw Error('Course cancelled')}
      // bodyLab.reset reinstates Clear, including in an already rainy world.
      game().waterloo.set({sky,minute:720})
      prepared=true
      return {case:id,config:config??null,seed,sky,feet,profile:'arts-controller-lab-v1',asset:stepsAsset,actors:'isolated'}
    },
    async ready(name:string){
      ctx.signal.throwIfAborted()
      if(world){
        const token=generation
        await world.ready(name)
        if(token!==generation)throw Error('Course cancelled')
        followLighting(token)
        return
      }
      const {waterloo,things,terrain}=game()
      const {minute,year,month,day,offset}=waterloo.value
      const s=controller.readMotion(),a=controls.activity?.read()
      const {yaw,pitch}=city.cam,angle=down?Math.PI/2:-Math.PI/2
      const mesh=ctx.scene.getObjectByName('Flight')
      if(name!=='site'||!prepared||off||!things.ready||!avatar.body||!lab.active||
        !physics.bodies||!mesh?.visible||!mesh.parent?.getObjectByName('FlightFar')||
        terrain.pending.size||ctx.rooms.active||s.level!==0||s.state!=='supported'||
        s.owner!=='walker'||s.speed||s.contacts.length||s.edge||controls.keys.size||
        !a||a.body!=='idle'||a.focus||a.restraint!=='free'||city.life.seat||city.life.product||
        Math.hypot(p.x-(down?-5.65:-13.25),p.y-(down?5.271565:4.294641),p.z-105)>.001||
        Math.abs(yaw-angle)+Math.abs(p.heading-angle)+Math.abs(pitch-.18)>1e-6||
        !controller.canStand(s.feet,s.shape,0).clear||
        Date.now()!==epoch||minute!==720||Date.UTC(year,month-1,day,0,minute-offset)!==epoch||
        waterloo.value.sky!==sky)throw Error('Arts site, owner, controls or conditions not ready')
      followLighting(generation)
      origin=physics.bodies.tick
      next=0
      const token=generation
      off=controller.onMotion(event=>{if(token===generation)observeMotion(event)})
    },
    observe(tick:number){
      if(world)return world.observe(tick)
      if(!active)return {events:[]}
      if(!off||tick!==next++||!physics.bodies)throw Error('Stale movement observer')
      const gl=game().renderer.getContext()
      if(gl.isContextLost()||gl.drawingBufferWidth!==640||gl.drawingBufferHeight!==400)
        throw Error('Invalid Arts drawing buffer')
      const rows=events
      events=[]
      // Capture rounds to six decimals. Keep probe precision at the hard
      // limits, and omit only optional owner fields that were never emitted.
      const shoes=lab.shoes().map(s=>({side:s.side,pivot:s.pivot??null,
        driftMm:s.drift===null?null:s.drift*1000,gapsMm:s.gap.map(x=>x*1000)}))
      return JSON.parse(JSON.stringify({events:rows,shoes,step:physics.bodies.tick-origin,origin,
        visible:observerVisible(avatar,city.cam),activity:controls.activity!.read().body,
        standing:!p.mantle&&!p.swimming&&!city.life.seat&&!physics.bodies.falls?.player,
        groundRevision:ctx.ground.surfaces?.revision},(_,v)=>{
        if(typeof v==='number'&&!Number.isFinite(v))throw Error('Nonfinite movement observation')
        return v
      }))
    },
    dispose
  }
}

export default {
  id:'movement-test-courses',requires:['capture-harness','player-controller','jump-and-landing','sit-anywhere','smart-object-actions'],
  setup(ctx){
    if(!['127.0.0.1','localhost'].includes(location.hostname)||!('__take' in window)||
      !new URLSearchParams(location.search).has('qa'))return {}
    const adapter=course(ctx)
    const remove=registerCapture(ctx.id,adapter)
    ctx.onCleanup(()=>{remove();adapter.dispose()})
    return {}
  }
} satisfies Thing
