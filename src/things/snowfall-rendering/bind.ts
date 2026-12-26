import type {Atmosphere} from '../../atmosphere.ts'
import type {Interiors} from '../../interiors.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {capacity,type Snowfall} from './index.ts'
import {extend,maxEdges} from './shader.ts'

export function bind(scene:Atmosphere,rooms:Interiors,env:EnvironmentState,service:Snowfall,
  generation:number,fail:(reason:string)=>void){
  const mesh=scene.drops,{geometry:g,material:m}=mesh
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey,before=mesh.onBeforeRender,after=mesh.onAfterRender
  const count=g.instanceCount
  if(!m.vertexShader.includes('// snowfall:vertex')||!m.fragmentShader.includes('// snowfall:fragment')||
    g.attributes.seeds.count!==capacity||!g.attributes.fallingWind)throw Error('Missing falling emitter')
  const walls=new Float32Array(4*maxEdges),levels=new Float32Array(3*maxEdges)
  const uniforms={snowWalls:{value:walls},snowLevels:{value:levels},snowEdges:{value:0},
    snowCount:{value:0},snowTemperature:{value:0}}
  const state={mute:false,detail:'automatic',instances:0,draws:0}
  function volumes(){
    let n=0
    for(const room of rooms.live.values()){
      for(const r of room.layers??[room]){
        const rings=[r.outer,...r.annexes??[],...r.holes]
        if(n+rings.reduce((size,ring)=>size+ring.length,0)>maxEdges)continue
        const start=n
        for(const ring of rings)for(let i=0;i<ring.length;i++){
          const a=r.world(...ring[i]),b=r.world(...ring[(i+1)%ring.length])
          walls.set([...a,...b],4*n)
          levels.set([r.y,r.y+r.h,0],3*n++)
        }
        if(n>start)levels[3*n-1]=1
      }
    }
    uniforms.snowEdges.value=n
  }
  const variant:typeof compile=function(s,renderer){
    compile.call(m,s,renderer)
    s.uniforms={...s.uniforms,...uniforms}
    extend(s)
  }
  function cache(){
    m.onBeforeCompile=compile
    try{return key.call(m)+'-snowfall-'+generation}finally{m.onBeforeCompile=variant}
  }
  let active=true,failed=false
  const prepare:typeof before=function(...args){
    before.apply(mesh,args)
    if(!active)return
    const [renderer,,camera]=args,s=service.current()
    const snow=env.current().precipitation==='snow'
    const M=snow&&m.uniforms.snowpack.value>0?s.M:0
    uniforms.snowCount.value=M
    uniforms.snowTemperature.value=s.celsius
    // Reflections have their own virtual cameras but no corresponding
    // shelter map or transport history. Submit only the prepared view.
    const auxiliary=scene.fallingEye&&camera!==scene.fallingEye
    const hidden=state.mute||snow&&(!M||camera.position.y>=160||auxiliary)
    if(M&&!hidden)volumes()
    g.instanceCount=hidden?0:M?state.detail==='full'?capacity:Math.ceil(M):count
    state.instances=g.instanceCount
    if(g.instanceCount)state.draws++
    const debug=renderer.debug,prior=debug.onShaderError
    debug.onShaderError=(...args)=>{
      failed=true
      prior?.(...args)
    }
    restore=()=>{debug.onShaderError=prior;g.instanceCount=count}
  }
  let restore=()=>{}
  const finish:typeof after=function(...args){
    try{after.apply(mesh,args)}finally{
      restore()
      if(failed)fail('Snow shader link failed')
    }
  }
  m.onBeforeCompile=variant
  m.customProgramCacheKey=cache
  mesh.onBeforeRender=prepare
  mesh.onAfterRender=finish
  m.needsUpdate=true
  return {state,release(){
    if(!active)return
    active=false
    if(mesh.onBeforeRender===prepare)mesh.onBeforeRender=before
    if(mesh.onAfterRender===finish)mesh.onAfterRender=after
    if(m.onBeforeCompile===variant)m.onBeforeCompile=compile
    if(m.customProgramCacheKey===cache)m.customProgramCacheKey=key
    g.instanceCount=count
    m.needsUpdate=true
  }}
}
