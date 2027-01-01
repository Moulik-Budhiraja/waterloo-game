import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {registerCapture} from '../capture-harness/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {generations} from '../weeds-and-volunteer-plants/loader.ts'
import {load,url,type Art} from './blades.ts'
import {coverage,exposed,id,grown,tall,type Control,type Season} from './profiles.ts'
import {cell,draws,slots,type Draws} from './roots.ts'
import {perBlock,placement} from './shader.ts'
import {crosses,type Planted} from './surface.ts'
import type {Lawn} from './thing.ts'

type Patch={control:Control,season?:Season,x:number,z:number}
type Force={jitter?:number,height?:number}

// Read the same records and motion the blade program uses, on the GPU.
function reading(lawn:Lawn){
  const {renderer}=graphics.get(lawn.ctx.gfx)!
  const target=new T.WebGLRenderTarget(perBlock,4,{type:T.FloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const material=new T.ShaderMaterial({uniforms:{...lawn.store.uniforms,block:{value:new T.Vector2()},slot:{value:0},
      flow:{value:new T.Vector2()},wave:{value:0},standing:{value:1}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:placement+`
      uniform vec2 block,flow;uniform float slot,wave,standing;
      void main(){
        LgRoot r=lgRead(block,int(slot)*${perBlock}+int(gl_FragCoord.x));
        int row=int(gl_FragCoord.y);
        float H=r.height*standing;
        vec3 rest=r.face*(r.rest*H),air=lgAir(flow,r.normal,H,wave);
        gl_FragColor=!r.live?vec4(0.):row==0?vec4(r.point-vec3(block.x,0.,block.y),1.):
          row==1?vec4(air,H):row==2?vec4(rest,r.width):vec4(r.rank,r.join,clamp(lgTurf.y*r.join-r.rank,0.,1.),r.height);
      }`})
  const quad=new FullScreenQuad(material)
  return {
    read(i:number,j:number,flow:number[],wave=0,standing=1){
      const block=lawn.store.block(i,j)
      if(!block?.count)return []
      const u=material.uniforms
      u.block.value.set(i,j);u.slot.value=block.slot;u.flow.value.fromArray(flow);u.wave.value=wave;u.standing.value=standing
      const previous=renderer.getRenderTarget(),out=new Float32Array(perBlock*16)
      try{
        renderer.setRenderTarget(target);quad.render(renderer)
        renderer.readRenderTargetPixels(target,0,0,perBlock,4,out)
      }finally{renderer.setRenderTarget(previous)}
      const at=(k:number,row:number)=>[...out.subarray(4*(row*perBlock+k),4*(row*perBlock+k)+4)]
      return Array.from({length:block.count},(_,k)=>({root:at(k,0),air:at(k,1).slice(0,3),height:at(k,1)[3],
        rest:at(k,2).slice(0,3),width:at(k,2)[3],rank:at(k,3)[0],share:at(k,3)[2],standing:at(k,3)[3]}))
    },
    dispose(){quad.dispose();material.dispose();target.dispose()}
  }
}

export function controls(lawn:Lawn){
  const {ctx,store,inputs,turf,loader,env}=lawn,{renderer}=graphics.get(ctx.gfx)!
  const usual={...inputs}
  let gpu:ReturnType<typeof reading>|undefined,patch:Patch|undefined,force:Force={},undo:(()=>void)|undefined
  let late:{art:Art,deliver(art:Art):void}|undefined
  const walk=()=>Reflect.get(window,'walk')
  const live=()=>ctx.signal.throwIfAborted()
  const forced=(draw:Draws):Draws=>(purpose,slot)=>
    force.jitter!==undefined&&(purpose==='east'||purpose==='south')?force.jitter:
    force.height!==undefined&&purpose==='height'?force.height:draw(purpose,slot)
  // One level square metre with every root. It stands on the real lawn.
  function plot(i:number,j:number):Planted[]|undefined{
    if(!patch||i!==Math.floor(patch.x)||j!==Math.floor(patch.z))return []
    const y=ctx.ground.at(patch.x,patch.z),out:Planted[]=[]
    for(let c=i*4;c<i*4+4;c++)for(let r=j*4;r<j*4+4;r++)
      for(const root of cell(lawn.stem,c,r,forced(draws(lawn.stem,c,r))))out.push({...root,y,normal:[0,1,0],join:1})
    return out.sort((a,b)=>a.rank-b.rank)
  }
  function release(){undo?.();undo=undefined}
  function reset(){
    live();release()
    Object.assign(inputs,usual);patch=undefined;force={}
    if(climated){climated=false;env.capture(pins,locals);env.refresh()}
    turf.reset();lawn.reset()
  }
  let climated=false,pins:unknown={},locals:unknown=[]
  const qa={
    reset,
    freezeActors:(on=true)=>walk().freeze(on),
    pose:(x:number,z:number,yaw:number,pitch:number)=>walk().go(x,z,yaw,pitch),
    async settled(){await loader.settled;await turf.api.grassReady([...ctx.ground.surfaces!.tiles.keys()]);lawn.update(ctx.player.elapsed)},
    // Replace the whole lawn by one plot, or give null to put it back. A plot
    // follows the calendar, whatever the lawns in play do.
    patch(next:Patch|null,draw:Force={}){
      live()
      if(!next){release();patch=undefined;force={};Object.assign(inputs,usual);lawn.reset();return null}
      const season=next.season??lawn.living()
      const t=grown(next.control,season)
      patch=next;force=draw
      const {api}=turf
      release()
      const entry=api.stageTurf('probe',(version+=1),next.control);entry.commit()
      undo=()=>api.stageTurf('probe',(version+=1),null).commit()
      inputs.source={...lawn.site,plant:plot};inputs.season=()=>season
      lawn.reset()
      return qa.sample(t,season)
    },
    sample(t=turf.turf(),season?:Season){
      const shares=Array.from({length:slots},(_,rank)=>coverage(t.density,rank))
      return {...t,season,blades:16*shares.reduce((a,b)=>a+b,0),shares,mean:tall(t,1)}
    },
    rootList:(i:number,j:number)=>inputs.source.plant(i,j)??null,
    at:turf.api.at,region:turf.api.region,
    // What the GPU makes of one square metre, for a given air and cover.
    read(i:number,j:number,flow:number[],wave=0,cover=0){
      live();gpu??=reading(lawn)
      renderer.render(new T.Scene(),ctx.camera)
      return gpu.read(i,j,flow,wave,exposed(cover))
    },
    edge:(x:number,z:number,ux:number,uz:number,width:number,edges:[number,number,number,number][])=>{
      const r=width/2
      return !edges.some(e=>crosses(x-ux*r,z-uz*r,x+ux*r,z+uz*r,e))
    },
    forceDraw(mode:'full'|'automatic'|'constrained'){inputs.mode=mode;return mode},
    season(next?:Season|'calendar'){inputs.season=next==='calendar'?lawn.living:next?()=>next:usual.season},
    wind(next?:number[]){inputs.wind=next?(_p,out)=>{for(let i=0;i<out.length;i+=2){out[i]=next[0];out[i+1]=next[1]}}:usual.wind},
    climate(values:Record<string,unknown>){
      const t=env.trace()
      if(!climated){pins=structuredClone(t.pins);locals=structuredClone(t.local);climated=true}
      if(t.held)env.release()
      env.capture({...t.pins,...values},t.local);env.refresh()
      return env.current()
    },
    // Draw one still scene in several modes and hold each against the first,
    // in colour and as a bare blade mask. Equal bits need no further look.
    compare(cameras:{at:number[],rotation:number[]}[],modes=['full','automatic','constrained'],size=[960,540]){
      const [w,h]=size,target=new T.WebGLRenderTarget(w,h,{samples:4,type:T.HalfFloatType})
      const eye=ctx.camera.clone(),saved=renderer.getRenderTarget(),mode=inputs.mode,mesh=lawn.mesh!
      const a=new Uint16Array(w*h*4),b=new Uint16Array(w*h*4),rows=[]
      const prior=new Map<string,Map<number,number>>()
      const worst={colour:0,residual:0,mask:0,frame:-1,mode:'',x:-1,y:-1}
      try{
        for(const [frame,c] of cameras.entries()){
          eye.position.fromArray(c.at);eye.quaternion.fromArray(c.rotation);eye.updateMatrixWorld()
          const squares:Record<string,number>={}
          let pixels=0
          for(const masked of [false,true])for(const [k,m] of modes.entries()){
            inputs.mode=m
            renderer.setRenderTarget(target);renderer.clear()
            if(masked)only(renderer,mesh,()=>renderer.render(ctx.scene,eye));else renderer.render(ctx.scene,eye)
            renderer.readRenderTargetPixels(target,0,0,w,h,k?b:a)
            squares[m]=mesh.geometry.instanceCount
            if(!k){if(masked)for(let i=0;i<a.length;i+=4)pixels+=Number(a[i]>0x3800);continue}
            const name=m+masked,found=gaps(a,b),old=prior.get(name)
            prior.set(name,found)
            for(const i of new Set([...found.keys(),...old?.keys()??[]])){
              const d=found.get(i)??0,change=frame?Math.abs(d-(old?.get(i)??0)):0
              const bad=masked?Math.abs(d)>worst.mask:Math.abs(d)>worst.colour||change>worst.residual
              if(masked)worst.mask=Math.max(worst.mask,Math.abs(d))
              else{worst.colour=Math.max(worst.colour,Math.abs(d));worst.residual=Math.max(worst.residual,change)}
              if(bad)Object.assign(worst,{frame,mode:m,x:(i>>2)%w,y:Math.floor((i>>2)/w)})
            }
          }
          rows.push({frame,pixels,...squares})
        }
      }finally{renderer.setRenderTarget(saved);target.dispose();inputs.mode=mode}
      return {rows,worst}
    },
    stats:lawn.stats,
    // Hold a decoded blade, drop a load, or run one on a clock of its own.
    async fault(stage:string){
      if(stage==='gate'){
        const art=await load(ctx.signal)
        void lawn.start(()=>new Promise(resolve=>{late={art,deliver:resolve}}))
        return lawn.stats()
      }
      if(stage==='late'&&late){late.deliver(late.art);late=undefined;await Promise.resolve();await Promise.resolve()}
      if(stage==='cancel')loader.cancel()
      if(stage==='retry')await lawn.start()
      if(stage==='stop'){loader.stop();lawn.update(ctx.player.elapsed)}
      // Without proof of the reduction every candidate square is drawn.
      if(stage==='reduction')inputs.qualified=()=>false
      if(stage==='missing')await lawn.start(signal=>load(signal,url+'.missing'))
      return lawn.stats()
    },
    // The real loader and release path on a hand-wound clock.
    async deadline(limits:number[],gap:number,times:number[]){
      let now=0,fails=0,released=0
      const timers=new Set<{at:number,fn:()=>void}>(),seen=[]
      const ticket=generations<{release():void}>('blade',()=>{},{limits,gap,after(ms,fn){
        const t={at:now+ms,fn};timers.add(t)
        return ()=>{timers.delete(t)}
      }})
      const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()}
      let calls=0
      await ticket.restart(async()=>({release(){released++}}))
      void ticket.restart(()=>{calls++;return new Promise(()=>{})}).then(()=>fails++)
      for(const at of times){
        for(;;){
          const next=[...timers].filter(t=>t.at<=at).sort((a,b)=>a.at-b.at)[0]
          if(!next)break
          now=next.at;timers.delete(next);next.fn();await flush()
        }
        now=at;await flush()
        seen.push({at,calls,fails,released,...ticket.stats()})
      }
      ticket.stop()
      return {seen,after:ticket.stats(),timers:timers.size,released}
    },
    stepTo(seconds:number){ctx.gfx.time.value=seconds;return seconds}
  }
  let version=Date.now()
  ctx.onCleanup(registerCapture(id,{
    prepare(params){reset();return {params:params??null}},
    async ready(){await qa.settled()},
    target(){const {x,y,z}=ctx.player;return [x,y,z]},
    observe(){const {bytes,blades,squares,owners,revision}=lawn.stats();return {bytes,blades,squares,owners,revision}},
    dispose(){if(!ctx.signal.aborted)reset();gpu?.dispose();gpu=undefined}
  }))
  ctx.onCleanup(()=>{gpu?.dispose();gpu=undefined})
  return qa
}
// Signed sRGB differences in steps of 1/255, by channel, where the bits differ.
function gaps(a:Uint16Array,b:Uint16Array){
  const out=new Map<number,number>(),p=new BigUint64Array(a.buffer),q=new BigUint64Array(b.buffer)
  const code=(v:number)=>{
    const x=Math.max(0,Math.min(1,T.DataUtils.fromHalfFloat(v)))
    return 255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)
  }
  for(let i=0;i<p.length;i++)if(p[i]!==q[i])for(let k=4*i;k<4*i+4;k++)
    if(a[k]!==b[k])out.set(k,(k&3)===3?255*(T.DataUtils.fromHalfFloat(b[k])-T.DataUtils.fromHalfFloat(a[k])):code(b[k])-code(a[k]))
  return out
}
// Draw only the blades, white on nothing, through their own vertex program.
function only(renderer:T.WebGLRenderer,mesh:T.Mesh,draw:()=>void){
  const m=mesh.material as T.MeshStandardMaterial,hidden:T.Object3D[]=[]
  let root:T.Object3D=mesh
  while(root.parent)root=root.parent
  root.traverse(o=>{
    if(o!==mesh&&o.visible&&!contains(o,mesh)&&['isMesh','isPoints','isLine','isSprite'].some(k=>k in o)){hidden.push(o);o.visible=false}
  })
  const scene=root as T.Scene,{background}=scene,clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  scene.background=null;renderer.setClearColor(0,0);renderer.clear()
  const {emissive,emissiveIntensity}=m,old=emissive.getHex()
  emissive.set(0xffffff);m.emissiveIntensity=100
  try{draw()}finally{
    emissive.setHex(old);m.emissiveIntensity=emissiveIntensity
    scene.background=background;renderer.setClearColor(clear,alpha)
    for(const o of hidden)o.visible=true
  }
}
function contains(a:T.Object3D,b:T.Object3D){for(let p:T.Object3D|null=b;p;p=p.parent)if(p===a)return true;return false}
