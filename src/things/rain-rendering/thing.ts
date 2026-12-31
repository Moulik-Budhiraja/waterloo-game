import type {Thing,Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {lightingScenes} from '../time-of-day-lighting/thing.ts'
import {worlds} from '../environment-state/geometry.ts'
import {freeze,requireValid,validate,type EnvironmentState} from '../environment-state/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {WindField} from '../wind-field/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {forests} from '../surface-weather-layer/render.ts'
import {incoming} from '../surface-weather-layer/film.ts'
import {advanceWind,viewWind} from '../wind-field/motion.ts'
import {rainSinks,type RainSink} from '../wind-field/transport.ts'
import {Mesh} from 'three'
import {returns} from './returns.ts'
import {receivers} from './receivers.ts'
import {Queue,registry,type Reader} from './contacts.ts'
import {fill,pool} from './fixtures.ts'
import {Cover} from './cover.ts'
import {batch} from './shader.ts'
import {profile,seeds,slots} from './profile.ts'
import {graphicsDetail} from '../../graphics-quality.ts'
import {lines} from './lines.ts'

const id='rain-rendering'
const probes=new WeakMap<object,ReturnType<typeof install>['qa']>()
export const rainQA=(city:object)=>probes.get(city)
const generations=new WeakMap<object,number>()

function install(ctx:Context){
  const weather=ctx.get<WeatherSystem>('weather-system'),env=ctx.get<EnvironmentState>('environment-state')
  const wind=ctx.get<WindField>('wind-field'),surface=ctx.get<SurfaceWeather>('surface-weather-layer')
  const ground=ctx.get<Surfaces>('ground-surfaces')
  const world=worlds.get(ctx.city)!,woods=forests.get(ctx.city),air=lightingScenes.get(ctx.city)!
  const renderer=graphics.get(ctx.gfx)!.renderer
  const live=()=>ctx.signal.throwIfAborted()
  let grids:Cover[]=[],primary:ReturnType<typeof lines>|undefined
  let generation=generations.get(ctx.gfx)??0,epoch=0,enabled=true,failed='',isolated=false
  let render:ReturnType<typeof batch>|undefined,sink:RainSink|undefined
  let mode='automatic',elapsed=ctx.player.elapsed
  const seed=seeds()
  const water=registry(),land=receivers(ctx,ground,surface,water)
  let effects:ReturnType<typeof returns>|undefined
  let queues={primary:new Queue(),secondary:new Queue()}
  let releasePool:(()=>void)|undefined
  const shaders=new Map<string,(frame:ReturnType<Queue['frame']>)=>boolean>()
  const ringOwners=new Map<string,string>()
  function display(cam:import('three').Camera,q:Queue){
    const acknowledged=new Map<string,boolean>()
    effects?.display(cam,q,c=>{
      const owner=ringOwners.get(c.receiver)??water.owners.get(c.receiver)
      const shade=owner&&shaders.get(owner)
      if(!owner||!shade)return false
      if(!acknowledged.has(c.receiver)){
        try{acknowledged.set(c.receiver,shade(Object.freeze(q.frame(q.time).filter(h=>h.receiver===c.receiver)))===true)}
        catch(e){water.warn(owner,e);acknowledged.set(c.receiver,false)}
      }
      return !!acknowledged.get(c.receiver)
    })
  }
  function clear(){
    queues={primary:new Queue(),secondary:new Queue()}
    display(ctx.camera,queues.primary)
  }
  const dirty=new WeakSet<Cover>()
  function invalidate(refresh=false){
    if(refresh)for(const grid of grids)dirty.add(grid)
    else grids=[]
    air.roof.invalidate(refresh)
  }
  function cover(x:number,z:number){
    const cached=grids.find(g=>Math.abs(x-g.x)<=9&&Math.abs(z-g.z)<=9)
    if(cached&&!dirty.has(cached))return cached
    const next=cached??Cover.forDrops(x,z)
    const silver=ctx.scene.getObjectByName('Silver Lake')
    next.load(world.groups,world.grass,woods?.grid.around(next.x,next.z,64)??[],ctx.rooms.live.values(),
      silver instanceof Mesh?silver:undefined)
    if(cached){dirty.delete(cached);return cached}
    if(grids[0])next.reuseMasks(grids[0])
    grids.unshift(next)
    if(grids.length>3)grids.pop()
    return next
  }
  function current(){
    live()
    const {effective:s,natural,source}=weather.current()
    const {instant,revision,precipitation:kind,rateMmH,storm}=s
    return freeze({generation,revision,instant,phaseId:source==='provider'?natural.phaseId:null,kind,rateMmH,storm,
      ...profile(kind,rateMmH,s.rain),F:incoming(rateMmH,s.rain,.24),ready:!!render})
  }
  const listeners=new Map<string,(state:ReturnType<typeof current>)=>void>()
  function publish(){
    const state=current()
    if(sink&&state.kind!=='hail')rainSinks.set(ctx.gfx,sink)
    else{rainSinks.delete(ctx.gfx);render?.restore()}
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn){
      try{fn(state)}catch(error){console.warn(id,owner,error)}
    }
  }
  function detach(){
    epoch++
    rainSinks.delete(ctx.gfx)
    effects?.dispose()
    effects=undefined
    clear()
    render?.dispose()
    sink=render=primary=undefined
    grids=[]
  }
  async function start(fail=false){
    live()
    if(!enabled||render)return
    const ticket=++epoch
    await surface.ready()
    live()
    if(ticket!==epoch)return
    weather.current()
    const draw=batch(air.drops)
    if(fail){draw.dispose();throw Error(id+' staging failed at '+ground.revision)}
    effects=returns(ctx.scene,air.drops)
    water.reported.clear()
    render=draw
    generations.set(ctx.gfx,++generation)
    failed=''
    const thinned=()=>{
      const state=current(),{rain}=graphicsDetail()
      return rain===undefined?state:{...state,weight:state.weight*rain}
    }
    let held=0
    const share=()=>graphicsDetail().rain===undefined?undefined:held=slots(thinned().weight,held)
    sink={seeds:seed,packed:draw.geometry,slots:share,restore:draw.restore,create(secondary,drops){
      const view=secondary?'secondary':'primary'
      const queue=secondary?new Queue():queues.primary
      queues[view]=queue
      const state=lines(seed,cover,draw,thinned,()=>isolated,{
        id:generation+'/'+view,queue,land,display:cam=>display(cam,queue)
      },drops)
      if(!secondary)primary=state
      return state.observer
    }}
    publish()
  }
  function lost(){
    detach()
    failed='context lost'
  }
  function retry(){
    start().catch(e=>{if(!ctx.signal.aborted)failed=String(e)})
  }
  ctx.onCleanup(()=>{detach();listeners.clear()})
  ctx.onCleanup(ground.groundChanged(()=>invalidate()))
  ctx.onCleanup(()=>{water.readers.clear();water.owners.clear();shaders.clear();ringOwners.clear()})
  ctx.onCleanup(weather.subscribe(id,publish))
  ctx.onCleanup(surface.subscribe(id,event=>{
    if(event.changed.includes('geometry'))invalidate()
    else if(event.changed.includes('surface')||event.changed.includes('season'))invalidate(true)
  }))
  const canvas=renderer.domElement
  canvas.addEventListener('webglcontextlost',lost,{signal:ctx.signal})
  canvas.addEventListener('webglcontextrestored',()=>{
    // The height texture is empty even when the same roofs are in view.
    invalidate()
    retry()
  },{signal:ctx.signal})
  retry()
  function sample(p:{x:number,y:number,z:number}){
    live()
    const {exposure,wind:local,unknown,shelter}=wind.sample(p)
    const s=current(),g=cover(p.x,p.z),transmission=g.transmission(p)
    const direct=exposure==='open'&&s.D>0&&g.top(p.x,p.z)<p.y?transmission:0
    return freeze({...s,wind:local,shelter,incident:[.234*local[0],-13,.234*local[1]],exposure,unknown,crownBlock:1-transmission,direct})
  }
  const service=Object.freeze({current,sample,
    registerLiquid(owner:string,read:Reader,shade?:(frame:ReturnType<Queue['frame']>)=>boolean){
      live()
      requireValid(!shade||typeof shade==='function'&&!shaders.has(owner))
      const remove=water.register(owner,read)
      if(shade)shaders.set(owner,shade)
      return ()=>{if(water.readers.get(owner)===read){remove();shaders.delete(owner)}}
    },
    shadeRings(owner:string,receiver:string,shade:(frame:ReturnType<Queue['frame']>)=>boolean){
      live()
      requireValid(owner.trim()&&receiver.trim()&&!ringOwners.has(receiver)&&!shaders.has(owner)&&typeof shade==='function')
      ringOwners.set(receiver,owner)
      shaders.set(owner,shade)
      return ()=>{
        if(shaders.get(owner)!==shade)return
        shaders.delete(owner)
        ringOwners.delete(receiver)
      }
    },
    impacts(view:'primary'|'secondary',step:number){
      live();requireValid((view==='primary'||view==='secondary')&&Number.isFinite(step))
      return queues[view].frame(step)
    },
    subscribe(owner:string,fn:(state:ReturnType<typeof current>)=>void){
      live()
      requireValid(typeof owner==='string'&&owner.trim()&&!listeners.has(owner)&&typeof fn==='function')
      listeners.set(owner,fn)
      return ()=>{if(listeners.get(owner)===fn)listeners.delete(owner)}
    }})
  function trace(){
    const base=render?.stats(),extra=effects?.stats(),q=queues.primary
    return {...current(),failed,elapsed,mode,primary:primary?.trace()??null,geometry:ground.revision,
      pages:[...world.terrain.tiles.keys()].sort(),resources:base&&extra?{
        instances:base.instances,calls:base.calls+extra.calls,triangles:base.triangles+extra.triangles,bytes:base.bytes+extra.bytes}:null,
      contacts:q.frame(q.time),queues:q.active.length,overflow:q.overflow,step:q.time}
  }
  function finish(time:number){
    if(!air.drops.visible||air.drops.material.uniforms.snowpack.value>0||current().kind==='hail'){
      if(primary){primary=undefined;grids=[]}
      const q=queues.primary
      q.begin(ctx.camera.position,time,current().instant)
      q.advance(time,[])
      display(ctx.camera,q)
    }
  }
  function pose(){
    advanceWind(ctx.gfx,elapsed)
    finish(elapsed)
    viewWind(ctx.gfx,ctx.camera)
  }
  function reset(){
    live()
    releasePool?.();releasePool=undefined
    clear()
    seed.set(seeds());isolated=false;mode='automatic'
    elapsed=ctx.player.elapsed
    if(sink&&rainSinks.has(ctx.gfx))rainSinks.set(ctx.gfx,sink={...sink})
    pose()
  }
  const qa={...service,trace,reset,profile,
    redraw(){live();display(ctx.camera,queues.primary)},
    fill(count:number,liquid:number){live();return fill(count,liquid)},
    receiver(spec?:Parameters<typeof pool>){
      live()
      const read=spec&&pool(...spec)
      releasePool?.()
      releasePool=read?service.registerLiquid('fixture',read):undefined
      const q=queues.primary
      q.advance(q.time,[]);display(ctx.camera,q)
    },
    readyRegion(x:number,z:number){
      live()
      return ground.groundRegion([x-.18,z-.18,x+.18,z+.18])
    },
    async page(key:string){
      live()
      await surface.ready([key])
      return ground.revision
    },
    audit(reverse=false){
      live()
      const keys=Object.keys(ground.manifest!.pages).sort()
      if(reverse)keys.reverse()
      return keys.map(key=>{
        const [i,j]=key.split('_').map(Number),x=i*256+128,z=j*256+128
        const {precipitation:kind,rateMmH,rain,exposure}=env.at({x,y:100,z,enclosure:{exposure:'open'}})
        return {key,x,y:100,z,D:profile(kind,rateMmH,rain).D,kind,rateMmH,exposure}
      })
    },
    film(p:{x:number,y:number,z:number}){live();return surface.sample(p)},
    async ready(){
      await start()
      await surface.ready([...world.terrain.tiles.keys()])
      live();requireValid(!!render);pose()
    },
    step(dt:number){live();requireValid(Number.isFinite(dt)&&dt>=0&&dt<=30);elapsed+=dt;pose();return trace()},
    freezeActors(){live();requireValid('__take' in window);return ctx.player.elapsed},
    forceSlot(x:number,y:number,z:number,w=.5){
      live();requireValid([x,y,z,w].every(Number.isFinite)&&w>=0&&w<=1)
      const phase=(a:number)=>a-Math.floor(a)
      seed.set([phase(x/43),phase((y+elapsed*(11+4*w))/23),phase(z/43),w])
      clear()
      isolated=true
      if(sink&&rainSinks.has(ctx.gfx))rainSinks.set(ctx.gfx,sink={...sink})
      pose()
      return trace()
    },
    setWeather(input:unknown){live();const pins=validate(input);env.release();env.capture(pins,[]);env.refresh()},
    setCover(){live();invalidate();pose()},
    column(x:number,z:number){
      live();requireValid([x,z].every(Number.isFinite))
      const g=cover(x,z),y=g.top(x,z)
      const hit=g.first({x,y:y+1,z},{x,y:y-1,z})
      return Number.isFinite(y)?{y,hit,walk:ctx.plan.floor(x,z),physical:ctx.physics.height(x,z),
        terrain:ctx.ground.at(x,z),supports:ground.supportsAt(x,z)}:null
    },
    async enabled(on:boolean){
      live();requireValid(typeof on==='boolean')
      enabled=on
      if(on)await start()
      else detach()
      pose()
    },
    async recover(){
      live()
      // Exercise the same invalidation as a context loss without disturbing
      // unrelated WebGL owners. The first readiness promise is now stale.
      detach()
      const stale=start()
      lost()
      await start()
      const before=generation
      await stale
      pose()
      return {stale:before!==generation,trace:trace()}
    },
    async fault(){
      live();detach()
      try{await start(true)}catch(e){failed=String(e)}
      pose()
      return trace()
    },
    detail(name:string){live();requireValid(['automatic','flight','full','constrained','phone'].includes(name));mode=name}
  }
  return {service,qa,update(){
    if(render)finish(ctx.player.elapsed)
    if(enabled&&!render&&failed.includes('Ground changed')){failed='';retry()}}}
}
export default {
  id:'rain-rendering',requires:['weather-system','wind-field','surface-weather-layer','environment-state','ground-surfaces'],
  setup(ctx){
    const {service,qa,update}=install(ctx)
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>probes.delete(ctx.city))
      if('__take' in window)ctx.onCleanup(registerCapture(id,{
        prepare(){qa.reset();return {}},
        async ready(name){requireValid(name==='bound');await qa.ready()},
        observe:qa.trace,dispose(){if(!ctx.signal.aborted)qa.reset()}
      }))
    }
    return {service,update}
  }
} satisfies Thing
