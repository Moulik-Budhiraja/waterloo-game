import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {sampling} from '../material-library/shader.ts'
import {roofs} from '../environment-state/geometry.ts'
import {requireValid,type EnvironmentState} from '../environment-state/index.ts'
import {Film,catchment,retention,distance,supply,clamp} from './film.ts'
import {type Hit,type install} from './service.ts'
import {pack,type display} from './render.ts'
import {equations,stage,uniforms} from './shader.ts'
import {slope,dawn,winter,settle,equilibrium,coefficient,type Solid} from './winter.ts'
import {rainHeight} from '../../shelter.ts'
import type {Air} from '../../horizon.ts'
import type {Context} from '../feature-modules/index.ts'
import {sampleSurface,catalogue,wearStates} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import {scan,receivers} from './scan.ts'
import {flight,rig,bindings} from './rig.ts'

type Inputs={
  deposits?:Partial<Solid>,celsius?:number,humidityPct?:number,cloud?:number,sun?:[number,number,number],
  wind?:[number,number],precipitation?:ReturnType<EnvironmentState['current']>['precipitation'],depth?:number,
  initial?:number|null,supply?:number,E?:number,normal?:[number,number,number],rest?:[number,number],
  regular?:boolean,patch?:[number,number,number],family?:string,colour?:[number,number,number],
  roughness?:number,light?:number,slab?:{clearance:number,missing?:boolean},order?:'forward'|'reverse'
}
type Fixture={row?:string,inputs?:Inputs,points?:Hit[]}
// Three assigns random UUIDs even to transient diagnostic resources.
// A diagnostic must not change the actors in the next capture region.
function isolated<T>(fn:()=>T){
  const take=(window as unknown as {__take?:{seed:number}}).__take,seed=take?.seed
  try{return fn()}finally{if(take&&seed!==undefined)take.seed=seed}
}
function glass({clearance,missing}:NonNullable<Inputs['slab']>,order:Inputs['order']){
  requireValid(Number.isFinite(clearance))
  // One complete quadrant. The bevel removes only its far corner.
  const d=96/448+.02
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
    -.02,0,-.02,d,0,-.02,-.02,0,d,d,0,d],3)).setIndex(missing?[0,1,2]:order==='reverse'?[1,3,2,0,1,2]:[0,1,2,1,3,2])
  const m=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true}))
  m.position.y=clearance
  const cover=roofs(new Set([m]))
  try{
    cover.sync()
    return cover.sample({x:0,y:0,z:0}).exposure==='open'?1:0
  }finally{cover.stop();g.dispose();m.material.dispose()}
}

// Float readback on demand only. Uses the production integrator, FNV
// offsets, substrate and lobe functions before lighting and tone mapping.
function read(renderer:T.WebGLRenderer,width:number,uniforms:Record<string,T.IUniform>,fragmentShader:string){
  return isolated(()=>{
    const target=new T.WebGLRenderTarget(width,1,{type:T.FloatType,depthBuffer:false})
    const material=new T.ShaderMaterial({uniforms,fragmentShader,
      vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}'})
    const previous=renderer.getRenderTarget(),quad=new FullScreenQuad(material)
    try{
      const values=new Float32Array(width*4)
      renderer.setRenderTarget(target);quad.render(renderer)
      renderer.readRenderTargetPixels(target,0,0,width,1,values)
      return values
    }finally{renderer.setRenderTarget(previous);quad.dispose();material.dispose();target.dispose()}
  })
}
function diagnostic(renderer:T.WebGLRenderer,f:Film,i:Required<Pick<Inputs,'colour'|'roughness'|'light'|'regular'|'family'>>,rest:number[],deposits:Solid,frost:number){
  const u=uniforms()
  pack(f,u.swHistory.value,u.swStart.value)
  const k=coefficient(i.family)
  const v=read(renderer,3,{...u,inputColour:{value:i.colour},params:{value:[i.roughness,i.light,k,Number(i.regular)]},
    metric:{value:rest},winterLayer:{value:[deposits.ice,frost,deposits.snowDepthM]}},sampling+equations+`
    uniform vec3 inputColour;
    uniform vec4 params;
    uniform vec2 metric;uniform vec3 winterLayer;
    void main(){
      float W=swIntegrate(swStart,metric,1.,params.w>.5);
      vec4 cover=swWeights(W,winterLayer.x,winterLayer.y,winterLayer.z,.5);
      vec3 film=swColour(inputColour,params.z,cover);
      gl_FragColor=gl_FragCoord.x<1.?vec4(film,swRough(params.x,cover)):
        gl_FragCoord.x<2.?vec4(film*params.y,swReflect(cover)):vec4(W,swRetention(metric,params.w>.5),metric);
    }`)
  return {colour:[...v.slice(0,3)],roughness:v[3],direct:[...v.slice(4,7)],reflection:v[7],wetness:v[8],T:v[9],rest:[...v.slice(10)]}
}

function worldProbe(renderer:T.WebGLRenderer,air:Air,render:ReturnType<typeof display>,p:Hit){
  render.sync()
  const u=render.uniforms
  const v=read(renderer,2,{...u,roofs:air.roofs,roofCentre:air.roofCentre,hit:{value:[p.x,p.y,p.z]}},
    sampling+rainHeight+stage+`
    uniform vec3 hit;
    void main(){
      bool pane;
      float h=roofAt(hit.xz);
      gl_FragColor=gl_FragCoord.x<1.?vec4(swFilm(hit,1.,true),swThrough(hit),float(swGlass(hit,h,pane)),h):
        swLayer(hit,1.,hit.xz,0.,vec2(1.e6));
    }
    `)
  return {wetness:v[0],through:v[1],glass:v[2],height:v[3],ice:v[5],frost:v[6],snowDepthM:v[7],head:[...u.swStart.value],pin:u.swPin.value}
}

export function controls(ctx:Context,env:EnvironmentState,layer:ReturnType<typeof install>,render:ReturnType<typeof display>,renderer:T.WebGLRenderer,materials:Materials,index:Surfaces){
  const {signal,gfx:{air}}=ctx
  let f:Film|undefined,seconds=0,inputs:Inputs={},points:Hit[]=[],taking=false
  let solids:Solid={ice:0,snowDepthM:0}
  const live=()=>signal.throwIfAborted()
  function setup(){
    const {slab,normal=[0,1,0],E=1,rest=[0,0],regular=false,colour=[.4,.4,.4],roughness=.78,
      family='pavers',light=1}=inputs
    const exposure=slab?isolated(()=>glass(slab,inputs.order)):E
    const A=catchment(exposure,normal[1]/Math.hypot(...normal))
    const city=env.current()
    const weather={...city,...inputs,snowDepthM:inputs.depth??city.snowDepthM}
    if(inputs.sun)weather.altitude=Math.asin(inputs.sun[1])*180/Math.PI
    const up=normal[1]/Math.hypot(...normal),B=exposure*slope(up)
    const incoming=inputs.supply??supply(weather)
    requireValid([incoming,exposure,roughness,inputs.initial??0].every(v=>Number.isFinite(v)&&clamp(v)===v)&&
      [A,...normal,...rest,...colour,light,...(inputs.patch??[])].every(Number.isFinite))
    return {A,B,E:exposure,incoming,normal,rest,regular,colour,roughness,family,light,up,
      cold:winter(weather),frost:A*dawn(weather)}
  }
  function update(){
    const {regular,rest}=setup()
    if(f&&inputs.patch){
      const [x,z,radius]=inputs.patch
      render.patch({x,z,radius,film:f,A:1,regular,offset:rest})
    }else render.patch()
  }
  function reset(row?:string){
    live()
    if(row!==undefined)requireValid(typeof row==='string')
    seconds=0;inputs={};f=undefined
    layer.reset();render.invalidate();render.mode(true);update()
  }
  function force(next:Inputs){
    live()
    const old=inputs
    inputs={...inputs,...structuredClone(next)}
    try{
      const {A,B,incoming,cold,up}=setup()
      if(!f||next.initial!==undefined){
        f=new Film(seconds*1000,incoming*A,next.initial??undefined)
        solids={...equilibrium(cold,A,B),...next.deposits}
      }
      else {
        f.set(seconds*1000,incoming*A)
        if(next.normal)solids.snowDepthM=Math.min(solids.snowDepthM,(cold.depth||.05)*slope(up))
      }
      update()
    }catch(error){inputs=old;throw error}
  }
  function advance(dt:number){
    live();requireValid(Number.isFinite(dt)&&dt>=0)
    seconds+=dt
    if(f){
      const {A,B,incoming,cold}=setup()
      settle(solids,cold,A,B,dt)
      f.set(seconds*1000,incoming*A)
      update()
    }
  }
  function probe(p?:Hit|{rest:[number,number]}){
    live()
    if(p&&'x' in p)return layer.service.sample(p)
    if(!f)throw Error('No detached witness')
    const config=setup(),rest=p?.rest??config.rest
    const [x,z]=rest
    const d=config.regular?Math.hypot(x-2*Math.round(x/2),z-2*Math.round(z/2)):distance(x,z)
    const T=retention(d),wetness=f.sample(1,T)
    return {...config,...solids,rest,seconds,wetness,T,dryingSeconds:T*wetness}
  }
  let generation=0
  const qa={reset,force,advance,probe,correct:layer.service.correct,
    scan(){live();render.sync();return scan(ctx,index)},
    receivers(){live();render.sync();return receivers(ctx)},
    flight(){live();render.sync();return flight(ctx,renderer)},
    async rig(){
      live()
      const pair=await rig(ctx,renderer)
      live()
      const records=pair.records.map(record=>{
        const finish={...record,light:1,regular:false}
        const sample=(v:number)=>diagnostic(renderer,new Film(0,v),finish,[0,0],{ice:0,snowDepthM:0},0)
        return {...record,dry:sample(0),wet:sample(1)}
      })
      return {records,png:pair.png}
    },
    bindings(){live();return isolated(()=>bindings(ctx,renderer,materials))},
    families(){
      live()
      return isolated(()=>catalogue.flatMap(({family})=>wearStates.map(wear=>{
        const descriptor={owner:'witness',part:family,family,wear}
        const base=sampleSurface(descriptor,{position:[.2,.3]},[[.001,0],[0,.001]],renderer,materials)
        if(base instanceof Float32Array)throw Error('Unexpected material grid')
        const settings={family,roughness:base.roughness,colour:base.colour as [number,number,number],light:1,regular:false}
        const sample=(v:number)=>diagnostic(renderer,new Film(0,v),settings,[0,0],{ice:0,snowDepthM:0},0)
        return {wear,base,dry:sample(0),wet:sample(1)}
      })))
    },
    fault(){
      live()
      generation++
      render.bind(false)
      return generation
    },
    async restart(){
      live()
      const revision=++generation
      await layer.service.ready()
      if(signal.aborted||revision!==generation)return false
      render.bind(!!materials.pack)
      return !!materials.pack
    },
    worldDiagnostic(p:Hit){live();return worldProbe(renderer,air,render,p)},
    diagnostic(rest?:[number,number]){
      live()
      if(!f)throw Error('No detached witness')
      const config=setup()
      return diagnostic(renderer,f,config,rest??config.rest,solids,config.frost)
    },
    ready:async()=>{await layer.service.ready();render.sync()},
    mode(active:boolean,detail='auto'){live();render.mode(active,detail)},
    stats(){live();return {...render.stats(),seconds,failures:[...layer.failures]}}
  }
  const adapter={
    prepare(input:unknown={}){
      const {row,inputs,points:fixed=[]}=input as Fixture
      reset(row);points=structuredClone(fixed);taking=true
      if(inputs)force(inputs)
      return {row:row??env.current().sky,inputs:inputs??null,points}
    },
    async ready(name:string){requireValid(name==='committed');await qa.ready()},
    observe(){
      if(!taking)return {}
      return {seconds,points:points.map(p=>probe(p)),witness:f?probe():null}
    },
    dispose(){
      generation++;f=undefined;inputs={};points=[];taking=false
      if(!signal.aborted){layer.restore();render.patch();render.mode(true)}
    }
  }
  return {qa,adapter}
}
