import * as T from 'three'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import type {Context,Thing} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {lightingScenes} from '../time-of-day-lighting/thing.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bind,offset} from './index.ts'
import {profile} from './filter.ts'
import {survey} from './probe.ts'

const draws=new WeakMap<object,(run:()=>void)=>void>()
export function streetShadows(city:object,run:()=>void){
  const draw=draws.get(city)
  if(draw)draw(run);else run()
}
function edge(r:T.WebGLRenderer,gap:number){
  const old=r.getRenderTarget(),rt=new T.WebGLRenderTarget(2001,1,{depthBuffer:false})
  const mat=new T.ShaderMaterial({uniforms:{gap:{value:gap}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform float gap;${profile}
    void main(){gl_FragColor=vec4(vec3(edgeResponse((gl_FragCoord.x-1000.5)*.001,gap)),1.);}`})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat),pixels=new Uint8Array(2001*4)
  try{
    r.setRenderTarget(rt);r.render(quad,new T.OrthographicCamera(-1,1,1,-1,0,1))
    r.readRenderTargetPixels(rt,0,0,2001,1,pixels)
    const cross=(q:number)=>pixels.findIndex((x,i)=>i%4===0&&x>=q*255)/4
    return {gap,width:cross(.9)-cross(.1),centre:cross(.5)-1000}
  }finally{r.setRenderTarget(old);rt.dispose();mat.dispose();quad.geometry.dispose()}
}
function controls(ctx:Context,b:ReturnType<typeof bind>,lights:TimeOfDayLighting,r:T.WebGLRenderer){
  const {qa,service}=b,c=ctx.camera
  let release:(()=>void)|undefined,initial:T.PerspectiveCamera|undefined
  let copy:T.Object3D|undefined,visible=false,probe:ReturnType<typeof survey>|undefined
  function restorePlayer(){
    if(!copy)return
    copy.removeFromParent();ctx.avatar.model.visible=visible
    copy.traverse(o=>{if(o instanceof T.SkinnedMesh)o.skeleton.dispose()})
    copy=undefined
  }
  function lock(seed:number){
    if(seed!==37)throw Error('Unexpected shadow fixture seed')
    initial=c.clone(false);qa.phase.value=0
    ctx.avatar.group.traverse(o=>qa.avatar.add(o))
    restorePlayer()
    return {seed,eye:c.position.toArray()}
  }
  function setCloud(value?:number){
    release?.();release=undefined
    if(value!==undefined)release=service.registerCloud(()=>({transmission:value,revision:1}))
  }
  function poseFoot(h:number){
    const live=ctx.avatar.model
    if(!copy){
      copy=clone(live);visible=live.visible;live.visible=false;ctx.avatar.group.add(copy)
    }
    const [hip,knee,foot]=['ThighR','ShinR','FootR'].map(name=>{
      const bone=copy!.getObjectByName(name),saved=live.getObjectByName(name)
      if(!bone||!saved)throw Error('Missing '+name)
      bone.quaternion.copy(saved.quaternion);return bone
    })
    const pos=(o:T.Object3D)=>o.getWorldPosition(new T.Vector3())
    const rot=(o:T.Object3D)=>o.getWorldQuaternion(new T.Quaternion())
    if(h>0){
      const a=pos(hip),b=pos(knee),end=pos(foot),q=rot(foot),target=end.clone().add(new T.Vector3(0,h,0))
      const axis=target.clone().sub(a),d=axis.length(),u=a.distanceTo(b),v=b.distanceTo(end)
      axis.normalize()
      const forward=b.clone().sub(a).addScaledVector(axis,-b.clone().sub(a).dot(axis)).normalize()
      const x=(d*d+u*u-v*v)/(2*d)
      const bend=a.clone().addScaledVector(axis,x).addScaledVector(forward,Math.sqrt(Math.max(0,u*u-x*x)))
      function aim(joint:T.Object3D,child:T.Object3D,next:T.Vector3){
        const p=pos(joint),turn=new T.Quaternion().setFromUnitVectors(pos(child).sub(p).normalize(),next.clone().sub(p).normalize())
        joint.quaternion.copy(rot(joint.parent!).invert().multiply(turn).multiply(rot(joint)))
      }
      aim(hip,knee,bend);aim(knee,foot,target);foot.quaternion.copy(rot(foot.parent!).invert().multiply(q))
    }
    copy.updateWorldMatrix(true,true)
    return pos(foot).toArray()
  }
  function cameraAt(name:string,dx=0){
    if(name==='C'&&initial)c.copy(initial,false)
    else if(name==='W'){c.position.set(28+dx,20.6905,55);c.lookAt(19,6.1905,73)}
    else if(name==='L'){c.position.set(9,9,23);c.lookAt(12,5.1,27)}
    else if(name==='X'){c.position.set(40,11,94);c.lookAt(36,5,90)}
    else throw Error('Unknown shadow camera')
    c.updateMatrixWorld();ctx.gfx.sky.position.copy(c.position)
  }
  return {prepare:(_:unknown,seed:number)=>lock(seed),lock,setCloud,poseFoot,cameraAt,
    target:(name:string):[number,number,number]=>name==='L'?[12,5.1,27]:name==='X'?[36,5,90]:[19,6.1905,73],
    async ready(name:string){
      if(name!=='settled'||service.stats().revision!==lights.current().revision||r.getContext().isContextLost())throw Error('Shadow pass not published')
    },
    observe:()=>({pass:service.stats(),sample:lights.current(),offset:offset(qa.direction??lights.current().activeDirection,1)}),
    sampleCourt(screen:T.WebGLRenderTarget){
      probe??=survey(r,c,lightingScenes.get(ctx.city)!.sun,screen)
      return probe.read()
    },
    edge:(d:number)=>edge(r,d),pinBeams:(v:number[]|null)=>{qa.direction=v},
    pageCentre:(x:number)=>{qa.shift=x},casterMask:(omit:string)=>{qa.skip=omit},
    windPhase:(seconds:number)=>{qa.phase.value=seconds},
    dispose(){
      setCloud();qa.phase.value=0;qa.direction=null;qa.shift=0;qa.skip='';qa.avatar.clear()
      probe?.release();probe=undefined;restorePlayer()
      if(initial)cameraAt('C')
      initial=undefined
    }}
}
export default {
  id:'sun-shadows',requires:['time-of-day-lighting','level-of-detail'],
  setup(ctx){
    const env=lightingScenes.get(ctx.city),renderer=graphics.get(ctx.gfx)?.renderer
    if(!env?.lighting||!renderer)return {}
    const lights=ctx.get<TimeOfDayLighting>('time-of-day-lighting'),b=bind(ctx.scene,env.sun,renderer)
    let sample=lights.current()
    ctx.onCleanup(lights.subscribe(ctx.id,s=>{sample=s}))
    draws.set(ctx.city,run=>env.lighting?b.draw(sample,run):run())
    ctx.onCleanup(()=>{draws.delete(ctx.city);b.stop()})
    if(typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const adapter=controls(ctx,b,lights,renderer),remove=registerCapture(ctx.id,adapter)
      Object.assign(window,{sunShadowQA:adapter})
      ctx.onCleanup(()=>{remove();adapter.dispose();Reflect.deleteProperty(window,'sunShadowQA')})
    }
    return {service:b.service}
  }
} satisfies Thing
