import * as T from 'three'
import type {Air} from '../../horizon.ts'
import {shader} from './field.ts'

export type Uniforms=ReturnType<typeof uniforms>
export function uniforms(){
  return {
    nightData:{value:null as T.DataTexture|null},nightGrid:{value:new T.Vector4()},
    nightHeaders:{value:0},nightCell:{value:1},nightGate:{value:0},
    nightTransmission:{value:1},nightEnabled:{value:1}
  }
}
type City={materials:Set<T.Material>,live?:Uniforms}
const cities=new WeakMap<Air,City>()
function city(air:Air){
  let c=cities.get(air)
  if(!c)cities.set(air,c={materials:new Set()})
  return c
}
export function bindMaterials(air:Air,values?:Uniforms){
  const state=city(air)
  state.live=values
  for(const m of state.materials)m.needsUpdate=true
}

// Attach after the existing finish and coating hooks. Compile a separate
// program for fallback, and borrow the one sampler the RG map used to need.
export function receiver(air:Air,m:T.Material,kind:'surface'|'person'|'motor'|'grass'){
  const state=city(air)
  if(state.materials.has(m))return
  state.materials.add(m)
  m.addEventListener('dispose',()=>state.materials.delete(m))
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey,original=key.call(m)
  m.customProgramCacheKey=()=>(key===T.Material.prototype.customProgramCacheKey?original:key.call(m))+
    (state.live?'-night-'+kind:'')
  m.onBeforeCompile=(s,r)=>{
    compile.call(m,s,r)
    if(!state.live)return
    Object.assign(s.uniforms,state.live)
    const body=kind==='person',mapped=kind==='surface'&&s.fragmentShader.includes('Finish city=')
    const pos=kind==='surface'?'vPoint':kind==='motor'?'wp':'cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz'
    const rough=body?'roughnessFactor':kind==='motor'?'(typeID==1.?.32:.65)':mapped?
      (s.fragmentShader.includes('float swFilm(')?'swRough(max(.08,city.rough),swWater)':'max(.08,city.rough*(1.-.78*baseWet))'):'.8'
    const metal=body?'metalnessFactor':mapped?'city.metal':'0.'
    s.fragmentShader='#define NIGHT_LIGHTS\n'+shader+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=nightLocal(${pos},inverseTransformDirection(normal,viewMatrix),
        diffuseColor.rgb,normalize(cameraPosition-(${pos})),${mapped?'city.wear>0.?'+rough+':.8':rough},${metal});
      #include <opaque_fragment>`)
  }
}
