import {atlas,descriptor} from './atlas.ts'
import {connect,emptyLedger,type Ledger} from './service.ts'
import {motion as acquireMotion} from './assets.ts'
import {batches,stress} from './batch.ts'
import {courtGates,strip,liveProbe} from './court.ts'
import {sceneSweep} from '../held-props-and-grips/thing.ts'
import {Mesh,SkinnedMesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Thing,Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {type Lease} from '../everyday-motion-library/index.ts'
import type {Data} from '../inventory-and-ownership/index.ts'
import {Break,type Setup,type Receipt} from './break.ts'
import {Batch} from './loading.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {WindField} from '../wind-field/index.ts'
import {kit,owner,actor,donor} from './kit.ts'
import {perform,site} from './perform.ts'
import {view} from './view.ts'

type RecordData={setup:Setup,inventory:Data,events:Receipt[],hot:number}
type Save={court:RecordData|null,ledger?:Ledger}
function accepts(data:unknown):data is Save{
  const {court:row,ledger}=(data??{}) as Save
  if(ledger!==undefined&&(!ledger?.residents||!ledger.windows||!Number.isSafeInteger(ledger.sequence)))return false
  return row===null||!!row&&Array.isArray(row.inventory?.entries)&&Array.isArray(row.events)&&
    typeof row.setup==='object'&&[0,1].includes(row.hot)
}
const path='/assets/things/'+owner+'/'
function court(ctx:Context,state:Save){
  const batch=new Batch(),env=ctx.get<EnvironmentState>('environment-state'),wind=ctx.get<WindField>('wind-field')
  let trial:Awaited<ReturnType<typeof load>>|undefined
  let liveLeases=0
  function reset(){
    batch.stop();trial=undefined
  }
  async function model(file:string,signal:AbortSignal,cleanup:(()=>void)[]){
    const gltf=await new GLTFLoader().loadAsync(file)
    // view() reparents meshes. Keep their original resources for teardown.
    const resources=new Set<{dispose():void}>()
    gltf.scene.traverse(o=>{
      if(o instanceof Mesh){
        resources.add(o.geometry)
        for(const m of Array.isArray(o.material)?o.material:[o.material])resources.add(m)
      }
    })
    const dispose=()=>resources.forEach(resource=>resource.dispose())
    if(signal.aborted)dispose()
    signal.throwIfAborted();cleanup.push(dispose)
    return gltf.scene
  }
  function body(id:string,seed:number,modelRoot:Awaited<ReturnType<typeof model>>,cleanup:(()=>void)[]){
    const person=ctx.city.crowd.createBody(modelRoot,0)
    person.identify(owner,id,seed)
    ctx.scene.add(person.group)
    cleanup.push(()=>{
      person.releaseRig();person.group.removeFromParent();person.material.dispose()
      person.model.traverse(o=>{if(o instanceof SkinnedMesh)o.skeleton.dispose()})
      for(const s of [...person.shadow,person.footShade])s.geometry.dispose()
    })
    return person
  }
  async function load(signal:AbortSignal,setup:Setup,restore?:RecordData,stall?:Promise<void>,walk=false){
    const cleanup:(()=>void)[]=[]
    signal.addEventListener('abort',()=>{for(const fn of cleanup.reverse())fn()},{once:true})
    const leases=new Map<string,Lease>()
    async function motion(action:string){
      const lease=await acquireMotion(action,actor,360,signal,0)
      if(signal.aborted)lease.release()
      signal.throwIfAborted();leases.set(action,lease);liveLeases++;cleanup.push(()=>{lease.release();liveLeases--})
    }
    const b=new Break(setup)
    const [modelRoot,props,ink]=await Promise.all([model('/assets/pedestrian.glb',signal,cleanup),model(path+'kit.glb',signal,cleanup),
      atlas(ctx,signal).then(t=>{if(signal.aborted)t.dispose();else cleanup.push(()=>t.dispose());return t}),
      ...['light','draw-paper','draw-pod','offer-light','receive-light','flick-filter','stow-break'].map(motion)])
    signal.throwIfAborted()
    if(stall){await stall;signal.throwIfAborted()}
    const art=view(props,!!setup.pod,ink,env,wind,sceneSweep(ctx),setup.glass)
    const batchView=batches(ink)
    ctx.scene.add(batchView.group);cleanup.push(art.dispose,batchView.dispose)
    function draw(){
      batchView.reset();batchView.add(art.group)
      return batchView.publish(ctx.camera)
    }
    const person=body(actor,38,modelRoot,cleanup),partner=setup.shared&&!restore?body(donor,39,modelRoot,cleanup):undefined
    const outbound=walk?strip(ctx,person,false)(4.4/1.2):undefined
    if(walk&&!outbound?.arrived)throw Error('Did not reach A6')
    const k=kit(setup,restore?.inventory)
    cleanup.push(()=>k.grips.dispose())
    await Promise.all([k.grips.ready(k.unit,1),...(!setup.pod&&!setup.direct?[k.grips.ready(k.lighter,1)]:[])])
    signal.throwIfAborted()
    const save=()=>{
      state.court={setup,inventory:k.inventory.save(),events:b.events.slice(),hot:runner?.stats().hot??0}
      ctx.checkpoint()
    }
    const runner=restore?undefined:perform(ctx,person,b,k,art,leases,save,sceneSweep(ctx),env,wind,partner)
    if(runner)cleanup.push(runner.dispose)
    if(restore){
      person.group.visible=art.fire.visible=art.hand.visible=false
      // Mid-action checkpoints cannot resurrect a grip or continue a line.
      for(const id of [k.unit,k.lighter])if(k.inventory.get(id)?.grip)k.putAway(id)
      if(!setup.pod&&restore.events.some(e=>e.marker==='lit')&&k.inventory.get(k.unit)?.def.condition!=='spent'){
        k.spent(restore.events.at(-1)?.length??b.length)
      }
      const {place}=k.inventory.get(k.unit)!
      if('xyz' in place){
        art.hand.visible=true
        art.hand.quaternion.fromArray(place.q)
        art.hand.position.fromArray(place.xyz).sub(new Vector3(0,(setup.short?.036:.042)-.014,0).applyQuaternion(art.hand.quaternion))
        b.length=k.inventory.get(k.unit)!.def.size[0];b.lit=false;art.update(b,100)
      }
      b.events=restore.events;b.closed=true
      b.remaining=restore.events.at(-1)?.remaining??b.remaining
      b.charges-=restore.events.filter(e=>e.marker==='lit').length
    }
    draw()
    const back=strip(ctx,person,true)
    return {runner,b,k,art,restore,outbound,draw,back,batchView,ink,person}
  }
  async function stage(setup:Setup={},restore?:RecordData,stall?:Promise<void>,walk=false){
    trial=undefined
    const options=Object.fromEntries(Object.entries(setup).filter(([,value])=>value!==undefined))
    const pending=batch.start(signal=>load(signal,options,restore,stall,walk)),current=batch.generation
    const result=await pending
    if(batch.generation!==current)throw Error('stale')
    trial=result
  }
  const loading=()=>({generation:batch.generation,attempt:batch.attempt,pending:batch.pending,liveLeases,active:!!trial})
  function trace(){
    if(!trial)return null
    const {b,runner,k,art,restore}=trial
    return {...loading(),outbound:trial.outbound,lighter:k.inventory.get(k.lighter),clouds:art.clouds(),flame:b.flame,spark:b.time<b.sparkUntil&&!b.closed,events:b.events,remaining:b.remaining,charges:b.charges,lit:b.lit,waste:b.waste,
      lobes:art.visible(),unit:k.inventory.get(k.unit),history:k.inventory.history(k.unit).length,
      filters:k.inventory.byProvider(owner).filter(u=>u.def.condition==='spent'&&'anchor' in u.place).length,
      hot:restore?.hot??0,...runner?.stats(),hand:art.hand.position.toArray(),visible:art.hand.visible}
  }
  const api={...courtGates(ctx),reset,loading,
    async refusalAt(key:'B'|'U'){
      reset()
      const [x,z,yaw]=key==='B'?[380.838714,-319.202281,.4967]:[16.597688,67.970882,2.45]
      const y=ctx.physics.height(x,z)
      if(ctx.physics.wet(x,z)||ctx.physics.blocked(x,y+.2,z))throw Error('blocked idle stance')
      await batch.start(async signal=>{
        const cleanup:(()=>void)[]=[]
        signal.addEventListener('abort',()=>{for(const stop of cleanup.reverse())stop()},{once:true})
        const root=await model('/assets/pedestrian.glb',signal,cleanup)
        signal.throwIfAborted()
        const person=body(actor,38,root,cleanup)
        person.pose({x,y,z,heading:yaw+Math.PI,elapsed:0,phase:0,moving:0,running:0,grounded:true,vy:0,land:0},
          (x,z)=>ctx.physics.height(x,z))
      })
      return {...courtGates(ctx).restrictions(),x,y,z,active:!!trial}
    },
    async liveProbe(pod:boolean){
      if(!trial?.b.closed)throw Error('Active court')
      return liveProbe(ctx,trial.person,pod)
    },
    async depart(service:string){
      const gate=courtGates(ctx).shift({service})
      if(gate!=='permitted')throw Error(gate)
      await stage({},undefined,undefined,true)
      return trace()
    },
    returnToExit(t:number){
      if(!trial?.b.closed||!trial.outbound)throw Error('Still in use')
      return trial.back(t)
    },
    detail(mode:'auto'|'full'|'hidden'|'stress'){
      if(!trial)throw Error('No scene')
      const {person,batchView,art,draw,ink}=trial
      batchView.group.visible=mode!=='hidden'
      if(mode==='hidden')return
      if(mode!=='stress')return draw()
      person.group.visible=false
      return {...stress(batchView,art.group,ctx.camera,new Vector3(site.x,site.y,site.z)),...descriptor(ink)}
    },elapse:(dt:number)=>batch.advance(batch.time+dt),clock:(t:number)=>batch.advance(t),dispose:reset,pin:()=>ctx.controls.clear(),place(){
    const {x,y,z}=site
    if(ctx.physics.blocked(x,y+.2,z)||ctx.physics.wet(x,z)||Math.abs(ctx.physics.height(x,z)-y)>.001)throw Error('unsupported')
    return site
  },stage,async restore(){if(!state.court)throw Error('no receipt');await stage(state.court.setup,state.court)},
    advanceTo(t:number,cancel:boolean|'hit'=false){trial?.runner?.advance(t,cancel);trial?.draw();return trace()},
    send(edge:string){
      if(!trial||trial.b.closed)return 'closed'
      if(edge!=='press')return 'ignored'
      if(trial.b.time>=0)return 'busy'
      trial.runner?.advance(0);trial.draw();return 'started'
    },trace,capture:trace}
  const host=window as Window & {breakQA?:typeof api}
  host.breakQA=api
  const unregister=registerCapture(owner,{observe:trace,dispose:reset})
  ctx.onCleanup(()=>{reset();unregister();delete host.breakQA})
  return api
}

export default {
  id:'smoking-and-vaping',version:1,scope:'world',
  requires:['game-clock','resident-model','landmark-register','held-props-and-grips','inventory-and-ownership','everyday-motion-library','environment-state','wind-field','navigation','subtitles-and-captions'],accepts,
  setup(ctx){
    const state:Save=accepts(ctx.saved)?ctx.saved:{court:null}
    const live=connect(ctx,state.ledger??=emptyLedger())
    const qa=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')?court(ctx,state):undefined
    if(qa)Object.assign(qa,{breaks:live.service})
    return {save:()=>state,service:live.service,update(frame){live.update(frame);qa?.elapse(frame.dt)}}
  }
} satisfies Thing
