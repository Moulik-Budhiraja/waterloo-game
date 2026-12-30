import {Sockets,type Socket} from './vehicles.ts'
import type {collect} from './live.ts'
import * as T from 'three'
import type {Layer,Vec} from '../perception/senses.ts'
import {name,point,requireLight,resolve,transmit,type Fixture,type Source} from './photometry.ts'
import type {NightLights} from './index.ts'
import type {Rendering} from './renderer.ts'
import type {StaticLights} from './static.ts'
import {shader,pack} from './field.ts'
import {texture} from './renderer.ts'
import {uniforms} from './material.ts'

type Probe={position:Vec,normal?:Vec,layers?:Layer[],ids?:string[]}
export type Controls={
  queries?:Vec[],vehicle?:Socket[],override?:Fixture[],cancelPreview?:boolean,
  records?:Fixture[],isolate?:boolean,points?:Probe[],barriers?:Layer[],switches?:Record<string,boolean>,
  transforms?:Record<string,Vec>,failure?:'prepare'|'readback',inventory?:boolean,pixels?:[number,number][]
}

// Render the actual production lookup into a floating point attachment
// without a material, camera transform, display transfer or lens.
export function detached(renderer:T.WebGLRenderer,sources:readonly Source[],probe:Probe){
  const {position,normal,layers=[]}=probe,mask=transmit(layers)
  const reading=resolve(sources,position,normal,()=>layers)
  const field=pack(sources),data=texture(field)
  const u=uniforms()
  u.nightData.value=data
  u.nightGrid.value.fromArray(field.grid)
  u.nightCell.value=field.cell
  u.nightHeaders.value=field.headers
  // current() already includes the automatic factor in effectiveCandela.
  u.nightGate.value=1
  u.nightTransmission.value=mask
  const material=new T.ShaderMaterial({
    uniforms:{...u,at:{value:new T.Vector3().copy(position)},
      axis:{value:normal?new T.Vector3().copy(normal).normalize():new T.Vector3()}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:shader+'uniform vec3 at,axis;void main(){gl_FragColor=vec4(nightIrradiance(at,axis),1.);}'
  })
  const geometry=new T.PlaneGeometry(2,2),mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  const target=new T.WebGLRenderTarget(1,1,{type:T.FloatType,depthBuffer:false})
  const prior=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  try{
    renderer.setRenderTarget(target)
    renderer.render(mesh,new T.Camera())
    const result=new Float32Array(4)
    renderer.readRenderTargetPixels(target,0,0,1,1,result)
    if(result[3]!==1||!result.every(Number.isFinite))throw Error('Invalid linear night readback')
    return {...reading,shader:[...result.slice(0,3)]}
  }finally{
    renderer.setRenderTarget(prior,face,level)
    target.dispose();geometry.dispose();material.dispose();data.dispose()
  }
}

export function controls(renderer:T.WebGLRenderer,service:NightLights,scene:Rendering,air:StaticLights,
  setLayers:(layers?:Layer[])=>void,anchor:()=>{instant:number,twilight:number},inputs:ReturnType<typeof collect>,pages?:()=>Record<string,readonly string[]>){
  let override:ReturnType<NightLights['register']>|undefined
  let state:Controls={},samples:ReturnType<typeof detached>[]=[],ready=-1
  function prepare(value:unknown={}){
    requireLight(value&&typeof value==='object'&&!Array.isArray(value))
    const next=structuredClone(value) as Controls
    const {records=[],points=[],transforms={},switches={},barriers=[],pixels=[],isolate=false}=next
    requireLight(Array.isArray(records)&&Array.isArray(points)&&Array.isArray(barriers)&&typeof isolate==='boolean')
    requireLight(Object.keys(next).every(k=>['queries','vehicle','override','cancelPreview','records','points','transforms','switches','barriers','pixels','isolate','failure','inventory'].includes(k)))
    requireLight((next.failure===undefined||['prepare','readback'].includes(next.failure))&&
      (next.inventory===undefined||typeof next.inventory==='boolean')&&Array.isArray(pixels))
    for(const values of [transforms,switches])requireLight(values&&typeof values==='object'&&!Array.isArray(values))
    if(next.queries)for(const q of next.queries)point(q)
    const mask=transmit(barriers)
    for(const p of points){
      requireLight(p&&(p.ids===undefined||Array.isArray(p.ids)&&p.ids.every(name)))
      resolve([],p.position,p.normal)
      transmit(p.layers??[])
    }
    const gl=renderer.getContext()
    for(const xy of pixels)requireLight(Array.isArray(xy)&&xy.length===2&&
      xy.every(n=>Number.isInteger(n)&&n>=0)&&xy[0]<gl.drawingBufferWidth&&xy[1]<gl.drawingBufferHeight)
    if(next.failure==='prepare')throw Error('Injected night light setup failure')
    const patches=records.slice()
    if(next.vehicle){
      const beams=inputs.road
      requireLight(isolate&&beams&&Array.isArray(next.vehicle)&&next.vehicle.length)
      const prior=beams.shared,queue=new Sockets()
      const p=new T.Vector3()
      for(const socket of next.vehicle)p.add(point(socket.position))
      p.multiplyScalar(1/next.vehicle.length)
      try{
        beams.shared=queue
        beams.begin(1,0)
        beams.vehicle({...p,body:0,coat:0,matrix:new T.Matrix4().setPosition(p),
          x:p.x,y:p.y,z:p.z,rx:0,rz:-1,half:2.368,forward:21,gap:0,brake:0,wheel:0,priority:0,blinker:0},
          0,0,0,next.vehicle)
        beams.finish()
        patches.push(...queue.rows)
      }finally{beams.shared=prior}
    }
    for(const id of new Set([...Object.keys(switches),...Object.keys(transforms)])){
      const current=patches.find(s=>s.id===id)??(!isolate&&air.rows.find(s=>s.id===id))
      requireLight(current)
      const patch={...current}
      if(Object.hasOwn(switches,id))patch.enabled=switches[id]
      if(Object.hasOwn(transforms,id))patch.position=point(transforms[id])
      if(patches.includes(current))patches[patches.indexOf(current)]=patch
      else patches.push(patch)
    }
    air.select(patches,isolate)
    inputs.isolate(isolate)
    if(next.override){
      override??=service.register('capture')
      override.replace(service.current().revision+1,next.override)
    }else{
      override?.dispose();override?.dispose();override=undefined
    }
    if(next.cancelPreview)inputs.cancelPreview()
    scene.values.nightTransmission.value=mask
    setLayers(next.barriers)
    state=next;samples=[];ready=-1
    return state
  }
  return {prepare,
    async ready(name:string){
      if(name!=='applied')throw Error('Unknown night lighting gate')
      scene.ready()
      const snapshot=service.current(),sample=anchor()
      if(sample.instant!==snapshot.instant||Math.abs(sample.twilight-snapshot.twilight)>1e-6)
        throw Error('Night light observer out of date')
      if(state.failure==='readback')throw Error('Injected night light readback failure')
      samples=(state.points??[]).map(p=>{
        const sources=snapshot.sources.filter(s=>!p.ids||p.ids.includes(s.id))
        return detached(renderer,sources,{...p,layers:p.layers??state.barriers})
      })
      ready=snapshot.revision
    },
    observe(){
      const {revision,instant,twilight,sources}=service.current()
      const gl=renderer.getContext()
      const pixels=(state.pixels??[]).map(([x,y])=>{
        const rgba=new Uint8Array(4)
        gl.readPixels(x,gl.drawingBufferHeight-y-1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
        return [...rgba]
      })
      return {revision,instant,twilight,ready,samples,pixels,costs:scene.stats(),count:sources.length,
        legacyIndices:inputs.road?.mesh.geometry.drawRange.count??0,
        converted:inputs.converted(),power:sources.reduce((sum,s)=>sum+s.effectiveCandela,0),
        air:sources.filter(s=>s.owner==='air').length,
        ...(state.inventory?{keys:scene.active(),sources,pages:pages?.()}:{}),
        ...(state.queries?{queries:state.queries.map(p=>service.at(p))}:{}),
        ...(state.points?{readings:state.points.map(p=>service.at(p.position,p.normal))}:{})}
    },
    dispose(){
      if(Object.keys(state).length)prepare()
    }
  }
}
