import {sceneSweep} from '../held-props-and-grips/thing.ts'
import {TextureLoader,Mesh,SkinnedMesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Thing,Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {registerFamily,listMotions,prepareMotion,type Lease} from '../everyday-motion-library/index.ts'
import {selectMotion} from '../everyday-motion-library/rhythm.ts'
import type {Data} from '../inventory-and-ownership/index.ts'
import {Break,type Setup,type Receipt} from './break.ts'
import {kit,owner,actor} from './kit.ts'
import {perform,site} from './perform.ts'
import {view} from './view.ts'

type RecordData={setup:Setup,inventory:Data,events:Receipt[],hot:number}
type Save={court:RecordData|null}
function accepts(data:unknown):data is Save{
  const row=(data as Save)?.court
  return row===null||!!row&&Array.isArray(row.inventory?.entries)&&Array.isArray(row.events)&&
    typeof row.setup==='object'&&[0,1].includes(row.hot)
}
const path='/assets/things/'+owner+'/'
function court(ctx:Context,state:Save){
  let life:AbortController|undefined,trial:Awaited<ReturnType<typeof load>>|undefined
  let generation=0
  function reset(){
    generation++;life?.abort();life=undefined;trial=undefined
  }
  async function load(setup:Setup,restore?:RecordData){
    reset()
    const ctrl=life=new AbortController(),signal=ctrl.signal
    const cleanup:(()=>void)[]=[]
    signal.addEventListener('abort',()=>{for(const fn of cleanup.reverse())fn()},{once:true})
    const loader=new GLTFLoader()
    async function model(file:string){
      const gltf=await loader.loadAsync(file)
      const dispose=()=>gltf.scene.traverse(o=>{
        if(o instanceof Mesh){
          o.geometry.dispose()
          for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()
        }
      })
      if(signal.aborted)dispose()
      signal.throwIfAborted();cleanup.push(dispose)
      return gltf.scene
    }
    const leases=new Map<string,Lease>()
    async function motion(action:string){
      const family='break-'+action
      if(!listMotions(r=>r.key.startsWith(owner+'/'+family+'/')).length){
        const data=await (await fetch(path+family+'/manifest.json',{signal})).json()
        signal.throwIfAborted();registerFamily(data)
      }
      const slot=selectMotion({family,id:actor,slot:0,locked:true,months:360,signal})
      if('refusal' in slot)throw Error(slot.refusal)
      const lease=await prepareMotion(slot.key,slot.revision,signal)
      if(signal.aborted)lease.release()
      signal.throwIfAborted();leases.set(action,lease);cleanup.push(lease.release)
    }
    const b=new Break(setup),k=kit(setup,restore?.inventory)
    cleanup.push(()=>k.grips.dispose())
    const [modelRoot,props,ink]=await Promise.all([model('/assets/pedestrian.glb'),model(path+'kit.glb'),
      new TextureLoader().loadAsync(path+'print.png').then(t=>{if(signal.aborted)t.dispose();else cleanup.push(()=>t.dispose());return t}),
      k.grips.ready(k.unit,1),...['light','draw-paper','draw-pod','offer-light','receive-light','flick-filter','stow-break'].map(motion)])
    signal.throwIfAborted()
    const art=view(props,!!setup.pod,ink)
    ctx.scene.add(art.group);cleanup.push(art.dispose)
    const person=ctx.city.crowd.createBody(modelRoot,0)
    person.identify(owner,actor,38)
    ctx.scene.add(person.group)
    cleanup.push(()=>{
      person.releaseRig();person.group.removeFromParent();person.material.dispose()
      person.model.traverse(o=>{if(o instanceof SkinnedMesh)o.skeleton.dispose()})
      for(const s of [...person.shadow,person.footShade])s.geometry.dispose()
    })
    const save=()=>{
      state.court={setup,inventory:k.inventory.save(),events:b.events.slice(),hot:runner?.stats().hot??0}
      ctx.checkpoint()
    }
    const runner=restore?undefined:perform(ctx,person,b,k,art,leases,save,sceneSweep(ctx))
    if(runner)cleanup.push(runner.dispose)
    if(restore){
      person.group.visible=art.fire.visible=art.hand.visible=false
      const {place}=k.inventory.get(k.unit)!
      if('xyz' in place){
        art.hand.visible=true
        art.hand.quaternion.fromArray(place.q)
        art.hand.position.fromArray(place.xyz).sub(new Vector3(0,(setup.short?.036:.042)-.014,0).applyQuaternion(art.hand.quaternion))
        b.length=28;b.lit=false;art.update(b,100)
      }
      b.events=restore.events;b.closed=true
      b.remaining=restore.events.at(-1)?.remaining??b.remaining
      b.charges-=restore.events.filter(e=>e.marker==='lit').length
    }
    return {runner,b,k,art,restore}
  }
  async function stage(setup:Setup={},restore?:RecordData){
    const pending=load(setup,restore),current=generation
    try{
      const result=await pending
      if(generation!==current)throw Error('stale')
      trial=result
    }catch(e){if(generation===current)reset();throw e}
  }
  function trace(){
    if(!trial)return null
    const {b,runner,k,art,restore}=trial
    return {generation,events:b.events,remaining:b.remaining,charges:b.charges,lit:b.lit,waste:b.waste,
      lobes:art.visible(),unit:k.inventory.get(k.unit),history:k.inventory.history(k.unit).length,
      filters:k.inventory.byProvider(owner).filter(u=>u.def.condition==='spent'&&'anchor' in u.place).length,
      hot:restore?.hot??0,...runner?.stats(),hand:art.hand.position.toArray(),visible:art.hand.visible}
  }
  const api={reset,dispose:reset,pin:()=>ctx.controls.clear(),place(){
    const {x,y,z}=site
    if(ctx.physics.blocked(x,y+.2,z)||ctx.physics.wet(x,z)||Math.abs(ctx.physics.height(x,z)-y)>.001)throw Error('unsupported')
    return site
  },stage,async restore(){if(!state.court)throw Error('no receipt');await stage(state.court.setup,state.court)},
    advanceTo(t:number,cancel=false){trial?.runner?.advance(t,cancel);return trace()},
    send(edge:string){
      if(!trial||trial.b.closed)return 'closed'
      if(edge!=='press')return 'ignored'
      if(trial.b.time>=0)return 'busy'
      trial.runner?.advance(0);return 'started'
    },trace,capture:trace}
  const host=window as Window & {breakQA?:typeof api}
  host.breakQA=api
  const unregister=registerCapture(owner,{observe:trace,dispose:reset})
  ctx.onCleanup(()=>{reset();unregister();delete host.breakQA})
  return api
}

export default {
  id:'smoking-and-vaping',version:1,scope:'world',
  requires:['held-props-and-grips','inventory-and-ownership','everyday-motion-library'],accepts,
  setup(ctx){
    const state:Save=accepts(ctx.saved)?ctx.saved:{court:null}
    const qa=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')?court(ctx,state):undefined
    return {save:()=>state,service:qa}
  }
} satisfies Thing
