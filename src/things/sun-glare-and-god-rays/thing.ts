import {Raycaster,Vector2,Vector3,type ShaderMaterial} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {Atmosphere} from '../sky-and-atmosphere/service.ts'
import type {Status} from '../sky-and-atmosphere/recovery.ts'
import {manualClock} from '../sky-and-atmosphere/qa.ts'
import {skyQA} from '../sky-and-atmosphere/thing.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {hosts} from '../exposure-and-tonemapping/binding.ts'
import type {Exposure} from '../exposure-and-tonemapping/index.ts'
import {plane,type Opening} from './coverage.ts'
import {pipeline,type Fixture} from './gpu.ts'
import {surfaces} from './surface.ts'
import {lifecycle} from './lifecycle.ts'

type Sky=Atmosphere['service']&{subscribe(fn:(s:Status)=>void):()=>void}
export default {
  id:'sun-glare-and-god-rays',requires:['sky-and-atmosphere','exposure-and-tonemapping'],
  setup(ctx){
    const host=hosts.get(ctx.city)
    if(!host)return {}
    const sky=ctx.get<Sky>('sky-and-atmosphere'),exposure=ctx.get<Exposure>('exposure-and-tonemapping')
    const {lens,renderer}=host,{air}=ctx.gfx
    const recorder='__take' in window?skyQA(ctx.gfx):undefined
    const clock=recorder?manualClock():undefined
    const fixture:Fixture={}
    const bindings=surfaces()
    ctx.onCleanup(bindings.stop)
    const mask=()=>{
      const target=renderer.getRenderTarget()
      return !!target&&(target===lens.screen||target.texture.name==='Exposure/flight')&&
        lens.screen.texture.name==='Exposure/scene'&&!!lens.grade.uniforms.grade.value
    }
    let ready=false,inspect=false,paused=false,lost=false
    const life=lifecycle(()=>{
      if(!lens.exposure||lens.screen.texture.name!=='Exposure/scene')throw Error('HDR unavailable')
      const gpu=pipeline(host,()=>{
        // The dome uniforms already carry frame(camera)'s observer-specific
        // direction and direct transmission, including detached eyes.
        const uniforms=(ctx.gfx.sky.material as ShaderMaterial).uniforms
        const {r,g,b}=air.sunGlow.value
        const arch=ctx.sound.architecture
        const glass=arch?[ctx.rooms.glass,...arch.glazing,arch.doorGlass,arch.displayGlass,arch.shopGlass.material]:[ctx.rooms.glass]
        const sw=ctx.gfx.surfaceStage.uniforms
        const snow=air.snowpack.value>0||sw.swFrozenPins.value[1]>0||sw.swWinter.value[0]>0||
          sw.swWinter.value[2]>0||sw.swChanges.value>0||!!ctx.gfx.surfaceStage.snow?.carrying
        return {snow,uniforms,glass,sun:air.toSun.value.toArray(),T:[r,g,b],
          strength:uniforms.bankStrength?.value??0,ground:(x,z)=>ctx.ground.known(x,z)?ctx.ground.at(x,z):-Infinity}
      },ctx.gfx.surfaceStage,bindings,recorder?fixture:undefined)
      gpu.inspect(inspect)
      return {...gpu,get bytes(){return gpu.bytes},attach(){
        if(air.discMask)throw Error('Duplicate solar coverage')
        const remove=exposure.bindGlare(ctx.id,gpu.draw)
        gpu.capture()
        air.discMask=mask
        return ()=>{if(air.discMask===mask)delete air.discMask;remove()}
      }}
    },clock)
    function retry(gate?:Promise<void>){
      if(!ctx.signal.aborted&&ready&&!paused&&!lost)life.start(gate)
    }
    // A synchronous skyReady during restoration may precede the exposure
    // listener that reinstalls the HDR target. Wait for both owners.
    renderer.domElement.addEventListener('webglcontextlost',()=>{
      lost=true
      life.suspend()
    },{signal:ctx.signal})
    renderer.domElement.addEventListener('webglcontextrestored',()=>{
      lost=false
      retry()
    },{signal:ctx.signal})
    ctx.onCleanup(life.stop)
    ctx.onCleanup(life.subscribe(ctx.id,s=>{
      if(s.status==='degraded')console.warn('glareFailed',s.reason)
    }))
    ctx.onCleanup(sky.subscribe(s=>{
      ready=s.event==='skyReady'
      if(ready)retry()
      else life.suspend()
    }))
    if(recorder&&clock){
      let release:(()=>void)|undefined
      const clear=()=>{
        fixture.plane?.dispose()
        for(const k of Object.keys(fixture) as (keyof Fixture)[])delete fixture[k]
      }
      function setCoverage(value?:Opening){
        fixture.plane?.dispose()
        fixture.plane=value?plane(renderer,recorder!.camera??ctx.camera,value):undefined
      }
      const enabled=(on:boolean)=>{
        if(paused===!on)return
        paused=!on
        if(paused){clear();life.suspend()}
        else retry()
      }
      const qa={
        prepare:recorder.adapter.prepare,
        async ready(){
          await recorder.settled()
          if(!life.live)throw Error('Glare unavailable '+life.current().reason)
        },
        target:recorder.adapter.target,observe:life.current,
        dispose(){clear();qa.trace(false);recorder.dispose()},
        trace(on:boolean){inspect=on;life.live?.inspect(on)},
        enabled,stop:()=>enabled(false),
        restart(){paused=false;retry()},
        hold(){retry(new Promise<void>(ok=>{release=ok}))},
        release(){release?.();release=undefined},
        step:clock.advance,setEye:recorder.pose,setDetail:recorder.geometry.select,
        forceSource(value?:Omit<Fixture,'plane'>){clear();Object.assign(fixture,value)},
        gate:recorder.gate,
        replay(near:number,far:number,weight:number){clear();fixture.blend={near,far,weight};fixture.gain=1},
        hit(){
          const c=recorder.camera??ctx.camera,r=new Raycaster()
          r.setFromCamera(new Vector2(1/lens.size.x,1/lens.size.y),c)
          const list=renderer.renderLists.get(host.scene,0)
          const [hit]=r.intersectObjects([...list.opaque,...list.transparent].map(i=>i.object),false)
          if(!hit?.face)return
          const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
          const code='geometry' in hit.object?(hit.object.geometry as import('three').BufferGeometry).getAttribute('surface')?.getX(hit.face.a):undefined
          return {code,object:hit.object.id,triangle:hit.faceIndex,point:hit.point.toArray(),normal:n.toArray(),
            incidence:Math.abs(n.dot(r.ray.direction)),sun:new Vector3().copy(r.ray.direction).reflect(n).toArray()}
        },
        forceSurface(value?:Fixture['surface']){fixture.surface=value},
        forceColumn(value?:Fixture['column']){fixture.column=value},
        probe(value?:Fixture['probe']){fixture.probe=value},
        segment:sky.segment,
        setCoverage,
        fail(on:boolean){fixture.fail=on},
        readAfterDraw(id='player'){
          const frame=exposure.current(id)
          return {...life.current(),bindings:bindings.size,providers:Number(!!life.live),layers:life.live?.traces.slice()??[],
            serial:frame?.serial,bytes:life.live?.bytes??0,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
        }
      }
      const unregister=registerCapture(ctx.id,qa)
      Object.assign(window,{glareQA:qa})
      ctx.onCleanup(()=>{clear();unregister();Reflect.deleteProperty(window,'glareQA');release?.()})
    }
    return {service:{bindSurface:bindings.bindSurface,current:life.current,subscribe:life.subscribe,retry:()=>retry()}}
  }
} satisfies Thing
