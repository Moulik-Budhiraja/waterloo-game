// Loopback diagnostics only. Borrow the production shadow, cube and flight passes.
import {CubeCamera,ShadowMaterial,WebGLCubeRenderTarget,WebGLRenderTarget,type WebGLRenderer} from 'three'
import {Aerial} from '../../aerial.ts'
import type {Lens} from '../../lens.ts'
import type {Context} from '../feature-modules/index.ts'
import {sessions} from '../world-streaming/ground.ts'
import {aerialSky,prepareSky} from '../sky-and-atmosphere/thing.ts'
import {lightingScenes} from '../time-of-day-lighting/thing.ts'
import {drawFlight} from '../time-of-day-lighting/flight.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import type {MoonSample} from './index.ts'

type Pose={at:number[],angles:number[]}
export function borrowed(ctx:Context,renderer:WebGLRenderer,lighting:TimeOfDayLighting,last:()=>MoonSample|undefined,check:()=>void){
  const {scene,gfx,camera}=ctx
  function eye({at,angles}:Pose){
    check()
    const cam=camera.clone()
    cam.position.fromArray(at)
    cam.rotation.set(-angles[1],angles[0],0,'YXZ')
    Object.assign(cam,{fov:56,near:.052,far:1250,zoom:1})
    cam.updateProjectionMatrix()
    return cam
  }
  function visibility(view:Pose){
    const cam=eye(view),prior=scene.overrideMaterial,update=renderer.shadowMap.autoUpdate
    const target=new WebGLRenderTarget(960,540),saved=renderer.getRenderTarget()
    const material=new ShadowMaterial({transparent:false,fog:false})
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('vec4( color, opacity * ( 1.0 - getShadowMask() ) )','vec4(vec3(getShadowMask()),1.)')
    }
    try{
      // Reuse the posed, alpha-tested caster map from the settled game draw.
      renderer.shadowMap.autoUpdate=false
      scene.overrideMaterial=material
      renderer.setRenderTarget(target)
      renderer.render(scene,cam)
      const data=new Uint8Array(112*4)
      renderer.readRenderTargetPixels(target,427,540-337,1,112,data)
      return Array.from({length:112},(_,i)=>data[(111-i)*4]/255)
    }finally{
      scene.overrideMaterial=prior
      renderer.shadowMap.autoUpdate=update
      renderer.setRenderTarget(saved)
      target.dispose();material.dispose()
    }
  }
  function cube(view:Pose){
    const cam=eye(view),target=new WebGLCubeRenderTarget(512),cube=new CubeCamera(.05,1250,target)
    const {air,sky}=gfx,old=sky.position.clone(),mode=air.lunar.lunarOutput.value,key=air.reflectionKey
    const faces:number[]=[]
    let sample:MoonSample|undefined
    try{
      cube.position.copy(cam.position)
      sky.position.copy(cam.position)
      air.reflectionPass!(cam.position,()=>{
        sample=last()
        air.lunar.lunarOutput.value=2
        try{
          cube.update(renderer,sky)
          const data=new Uint8Array(512*512*4)
          for(let i=0;i<6;i++){
            renderer.readRenderTargetPixels(target,0,0,512,512,data,i)
            let area=0
            for(let k=0;k<data.length;k+=4)area+=data[k]/255
            faces.push(area)
          }
        }finally{air.lunar.lunarOutput.value=mode}
      })
      return {faces,sample,restored:key===air.reflectionKey}
    }finally{sky.position.copy(old);target.dispose()}
  }
  async function flight(view:Pose,lens:Lens){
    const cam=eye(view),session=sessions.get(ctx.plan)!,lights=lightingScenes.get(ctx.city)!
    const {x,z}=cam.position
    const sheet=await Aerial.stream(cam,cam.position,{x,z,label:'Pitch',yaw:view.angles[0],pitch:view.angles[1]},
      true,ctx.ground,lens.mobile,session.aerial.bind(session),true)
    const {sun,dome}=lights,prior=renderer.getRenderTarget(),frames=[]
    const old=gfx.air.lunar.lunarOutput.value
    try{
      check()
      const light=lighting.at(cam.position)
      for(const trial of ['cancel','throw','pair']){
        const controller=new AbortController(),pass=lens.exposure?.travel(cam,controller.signal)
        if(!pass)throw Error('Flight compositor unavailable')
        const fault=Error('Injected borrowed draw')
        try{
          prepareSky(gfx,cam,true)
          const draw=aerialSky(gfx)!
          for(const mix of [0,.5,1]){
            if(trial==='cancel'&&mix===.5)controller.abort()
            for(const mode of ['auto','off','full']){
              gfx.air.lunar.lunarOutput.value=mode==='off'?1:0
              renderer.setRenderTarget(prior)
              pass.compose(mix,0,()=>lens.draw(renderer,scene,cam),target=>{
                drawFlight(sheet,light,()=>{
                  if(trial==='throw')throw fault
                  draw(sheet,sun,dome,lens,renderer,cam,target)
                })
                renderer.setRenderTarget(prior)
              })
              if(trial==='pair'){
                const {calls,triangles}=renderer.info.render
                frames.push({mix,mode,sample:last(),calls,triangles,png:renderer.domElement.toDataURL().split(',')[1]})
              }
            }
          }
          if(trial!=='pair')throw Error('Missed interruption')
        }catch(e){if(e!==fault&&e!==controller.signal.reason)throw e}
        finally{
          pass.finish(false)
          renderer.setRenderTarget(prior)
          gfx.air.lunar.lunarOutput.value=old
          prepareSky(gfx,camera)
          if(last()?.point.y!==ctx.player.y)throw Error('Lost player after flight')
        }
      }
      return frames
    }finally{sheet.dispose()}
  }
  return {visibility,cube,flight}
}
