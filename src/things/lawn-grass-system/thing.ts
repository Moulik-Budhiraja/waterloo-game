import * as T from 'three'
import {bounds,type Ring} from '../../geo.ts'
import {claimLawn} from '../../grass.ts'
import {graphicsDetail} from '../../graphics-quality.ts'
import {worlds} from '../environment-state/geometry.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Detail,Part} from '../level-of-detail/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {receiver} from '../night-light-rendering/material.ts'
import type {Phenology} from '../seasonal-phenology/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {generations} from '../weeds-and-volunteer-plants/loader.ts'
import type {WindField} from '../wind-field/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {base} from './base.ts'
import {batch,load,url,type Art} from './blades.ts'
import {service as turfService} from './index.ts'
import {id,inPlay,tall} from './profiles.ts'
import {seed,slots} from './roots.ts'
import {plant,reader} from './surface.ts'
import {residents,type Source} from './window.ts'

// The campus lawn around Playing Field 7. Its hole is the pitch.
const area=904,run='area-'+area
const probes=new WeakMap<object,Awaited<ReturnType<typeof import('./qa.ts').controls>>>()
export const grassQA=(city:object)=>probes.get(city)

export function install(ctx:Context,outline:Ring){
  const ground=ctx.get<Surfaces>('ground-surfaces'),calendar=ctx.get<Phenology>('seasonal-phenology')
  const wind=ctx.get<WindField>('wind-field'),layer=ctx.get<SurfaceWeather>('surface-weather-layer')
  const env=ctx.get<EnvironmentState>('environment-state'),detail=ctx.get<Detail>('level-of-detail')
  const world=worlds.get(ctx.city)!,{renderer}=graphics.get(ctx.gfx)!,{air}=ctx.gfx,{physics}=ctx
  const limits=bounds(outline),stem=seed(run,'ground')
  const report=(error:string)=>console.error(id,error)
  const store=residents(ctx.gfx.textures.lawn,ctx.gfx.time)
  store.uniforms.snowCover=air.snowpack
  const substrate=base(outline,report)
  const cells=reader(ground,run)
  const occupied=(x:number,y:number,z:number,r:number)=>physics.wet(x,z)||!!ctx.plan.at(x,z)||
    physics.outdoor.blocked(x,y+.1,z,r,.18)
  const site:Source={bounds:limits,height:(x,z)=>ctx.ground.at(x,z),
    plant:(i,j)=>plant(stem,i,j,cells.block(i,j),occupied)}
  const living=()=>{const {V,S}=calendar.ground('turf');return {vigour:V,stress:S}}
  // The probe can replace any input. Play never does.
  const inputs={source:site,wind:(points:Float32Array,out:Float32Array)=>wind.batch(points,out) as unknown,
    season:()=>inPlay(living()),mode:'automatic',qualified:()=>true}
  const turf=turfService({ground,run,bounds:limits,season:()=>inputs.season(),
    cover(x,y,z){const s=layer.sample({x,y,z});return {snowDepthM:s?.snowDepthM??0,wetness:s?.wetness??0}}})
  let mesh:ReturnType<typeof batch>|undefined,unbind:(()=>void)|undefined
  let drawn=0,views=0

  // A square under deep snow submits nothing. Sample a few per frame, well
  // above the depth which hides a blade, and start again if the cover moves.
  const buried=new Map<number,boolean>()
  let dug={instant:-Infinity,pack:-1,until:0}
  const square=(i:number,j:number)=>i*65536+j
  function bury(elapsed:number){
    const {instant}=env.current(),pack=air.snowpack.value
    if(Math.abs(instant-dug.instant)>60000||Math.abs(pack-dug.pack)>.01||elapsed>dug.until||elapsed<dug.until-10){
      buried.clear();dug={instant,pack,until:elapsed+10}
    }
    if(pack<.7)return
    let n=0
    for(const {i,j,block} of store.chosen)if(!buried.has(square(i,j))){
      buried.set(square(i,j),[[.5,.5],[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>
        (layer.sample({x:i+a,y:block.low,z:j+b})?.snowDepthM??0)>=.035))
      if(++n===4)break
    }
  }
  function dress(){
    const t=turf.turf(),{grass}=graphicsDetail(),{uniforms:u}=store,{uniforms:g}=substrate
    const share=grass==='none'?0:grass==='sparse'?.5:1
    u.lgTurf.value.set(t.height/1000,t.density*share/16,t.cut/1000,0)
    u.lgColour.value.setRGB(t.colour[0],t.colour[1],t.colour[2],T.LinearSRGBColorSpace)
    g.lgColour.value.copy(u.lgColour.value)
    // Blade area per square metre of turf, seen side on from a mean azimuth.
    g.lgBase.value.set(t.density*.006*.65*t.height/1000*2/Math.PI,Math.min(1,.3+t.height/100),0,0)
    return {t,share}
  }
  function view(target:NonNullable<typeof mesh>,r:T.WebGLRenderer,camera:T.Camera){
    const {t,share}=dress(),full=inputs.mode==='full'||detail.full||!inputs.qualified()
    const n=store.view(r,camera,inputs.source,inputs.wind,1.36*tall(t,1.15)/1000,full,(i,j)=>buried.get(square(i,j))===true)
    const ranks=full?slots:Math.ceil(t.density*share/16)
    target.geometry.instanceCount=n
    target.geometry.setDrawRange(0,16*ranks*9)
    drawn=n*16*ranks;views++
  }
  function unmount(){
    unbind?.();unbind=undefined
    mesh?.removeFromParent();mesh?.material.dispose();mesh=undefined
    drawn=0
    turf.withdrawn()
  }
  function mount(art:Art){
    const next=batch(art,store.uniforms)
    receiver(air,next.material,'grass')
    next.onBeforeRender=(r,_scene,camera)=>view(next,r,camera)
    // Terrain owns it, so an outdoor view that hides the land hides the turf.
    world.terrain.group.add(next)
    next.visible=world.grass?.visible??true
    const release=[claimLawn(ctx.gfx,(x,z)=>ground.owner(x,z)===run),ctx.gfx.turfStage.bind(substrate.stage)]
    mesh=next
    unbind=()=>{for(const off of release)off()}
    dress()
    turf.published()
  }
  const loader=generations<Art>(url,art=>{unmount();if(art)mount(art)})
  async function start(read=load){
    await loader.restart(read)
    const {error}=loader.stats()
    if(error&&!ctx.signal.aborted){report(error);turf.failed({key:run,stage:'blade',reason:error})}
  }
  const reset=()=>{cells.clear();store.clear();buried.clear()}
  ctx.onCleanup(ground.groundChanged(reset))
  const canvas=renderer.domElement
  canvas.addEventListener('webglcontextrestored',()=>{reset();void start()},{signal:ctx.signal})
  const stream=ctx.get<WorldStreaming>('world-streaming')
  ctx.onCleanup(stream.register({id,layer:'props',stage(page,signal){
    signal.throwIfAborted()
    // Roots are implicit and the blade is shared. A page only says when its
    // support is there, so nothing waits on the ticket from inside itself.
    let live=false
    return {publish(){live=true},rollback(){live=false},dispose(){live=false},
      snapshot:()=>live&&limits[0]<page.bounds[2]&&limits[2]>page.bounds[0]&&limits[1]<page.bounds[3]&&limits[3]>page.bounds[1]?[run+'/'+page.key]:[]}
  }}))
  const box=new T.Box3(new T.Vector3(limits[0],-50,limits[1]),new T.Vector3(limits[2],100,limits[3]))
  const level=(n:number,triangles:number):Part['levels'][number]=>({level:n,draws:1,triangles,bytes:store.stats().bytes,missing:0,limit:Infinity,proof:()=>inputs.qualified()})
  // Skipping squares no camera can see changes no pixel, so it needs no size
  // limit. The reference level draws every candidate in the window.
  ctx.onCleanup(detail.registerPart({area:stream.key((limits[0]+limits[2])/2,(limits[1]+limits[3])/2),owner:id,instance:run,part:'blades',
    variant:'lawn',revision:1,bounds:box,transform:new T.Matrix4(),bindings:store.uniforms,passes:['eye','reflection'],
    levels:[level(0,360000),level(1,300000)],batch:run,apply(){}}))
  ctx.onCleanup(()=>{loader.stop();unmount();turf.stop();store.dispose();buried.clear()})
  void start()
  function update(elapsed:number){
    cells.refresh()
    if(!mesh)return
    mesh.visible=(world.grass?.visible??true)&&graphicsDetail().grass!=='none'
    dress()
    if(!mesh.visible)return
    const {x,y,z}=ctx.camera.position
    store.prefetch(inputs.source,x,y,z,6)
    bury(elapsed)
    turf.settle()
  }
  return {ctx,run,area,outline,ground,env,calendar,living,layer,turf,store,substrate,loader,start,inputs,site,reset,update,stem,cells,occupied,
    get mesh(){return mesh},
    stats(){
      return {...loader.stats(),...store.stats(),...turf.stats(),blades:drawn,triangles:3*drawn,squares:mesh?.geometry.instanceCount??0,
        views,buried:[...buried.values()].filter(Boolean).length,owners:Number(!!mesh),grounds:ctx.gfx.turfStage.count,finished:ctx.gfx.turfStage.bound}
    }}
}
export type Lawn=ReturnType<typeof install>

export default {
  id:'lawn-grass-system',requires:['ground-surfaces','material-library','wind-field','seasonal-phenology','level-of-detail','surface-weather-layer','environment-state','world-streaming'],
  async setup(ctx){
    const outline=ctx.plan.data.areas[area]?.p
    if(!ctx.ground.surfaces||!graphics.has(ctx.gfx)||!worlds.has(ctx.city)||!outline)return {}
    const lawn=install(ctx,outline)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&'__take' in window){
      const {controls}=await import('./qa.ts')
      ctx.signal.throwIfAborted()
      probes.set(ctx.city,controls(lawn))
      ctx.onCleanup(()=>probes.delete(ctx.city))
    }
    return {service:lawn.turf.api,update:frame=>lawn.update(frame.elapsed)}
  }
} satisfies Thing
