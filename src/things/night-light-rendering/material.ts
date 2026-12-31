import * as T from 'three'
import type {Air} from '../../horizon.ts'
import {shader} from './field.ts'

export type Uniforms=ReturnType<typeof uniforms>
export function uniforms(){
  return {
    nightClear:{value:new T.Vector4(0,0,0,0)},nightLensClear:{value:new T.Vector4(0,0,0,0)},
    nightArea:{value:new T.Vector4()},nightSheet:{value:0},
    motionOffset:{value:0},motionGrid:{value:new T.Vector4()},
    motionHeaders:{value:0},motionCell:{value:1},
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
export function receiver(air:Air,m:T.Material,kind:'surface'|'person'|'motor'|'grass'|'glazing'|'water'|'spray'|'crossing'|'flight'){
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
    if(kind==='flight'){
      // Lambert's view position is interpolated after instance transforms.
      s.fragmentShader=shader+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 receiverPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        outgoingLight+=nightLocal(receiverPoint,inverseTransformDirection(normal,viewMatrix),
          diffuseColor.rgb,normalize(cameraPosition-receiverPoint),.8,0.);
        #include <opaque_fragment>`)
      return
    }
    if(kind==='crossing'){
      s.vertexShader='varying vec3 nightPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nnightPosition=(modelMatrix*vec4(position,1.)).xyz;')
      s.fragmentShader=shader+'varying vec3 nightPosition;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight=nightLens(nightPosition,3,.16).rgb;\n#include <opaque_fragment>')
      return
    }
    if(kind==='glazing'||kind==='water'||kind==='spray'){
      const stage=kind==='spray'?'vertexShader':'fragmentShader'
      s[stage]='#define NIGHT_LIGHTS\n'+shader+s[stage]
      return
    }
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

// A gallery tube or stage cone has a unique material and a circuit of
// its own. Read the winning record without mutating the owner's animation
// values, which are the inputs to the next frame.
type Read=()=>import('./photometry.ts').Source|undefined
const circuits=new WeakMap<T.Material,{read?:Read}>()
export function circuit(m:T.Material,kind:'neon'|'stage'|'cycle',read:Read){
  const prior=circuits.get(m)
  if(prior){prior.read=read;return}
  const slot:{read?:Read}={read}
  circuits.set(m,slot)
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-circuit-'+kind
  const colour=new T.Vector4()
  function level(){
    if(!slot.read)return colour.set(0,0,0,-1)
    const lamp=slot.read()
    if(!lamp?.effectiveCandela)return colour.set(0,0,0,0)
    return colour.set(...lamp.tint,lamp.effectiveCandela/lamp.candela)
  }
  // An untextured lamp already has an emissive RGB uniform. Round
  // both inputs as for a vec4 upload, then do the shader's multiply.
  if(kind==='cycle'&&m.constructor===T.MeshStandardMaterial)Object.assign(m,{
    cycleEmission(rgb:T.Color){
      const {x,y,z,w}=level()
      if(w<0)return
      const gain=Math.fround(w)
      rgb.setRGB(Math.fround(x)*gain,Math.fround(y)*gain,Math.fround(z)*gain)
    }
  })
  m.onBeforeCompile=(s,r)=>{
    compile.call(m,s,r)
    if(kind==='cycle'&&'cycleEmission' in s&&s.cycleEmission)return
    s.uniforms.nightCircuit={get value(){return level()}}
    const code=kind==='cycle'?'totalEmissiveRadiance=nightCircuit.rgb*nightCircuit.a;':
      kind==='stage'?'outgoingLight=nightCircuit.rgb;diffuseColor.a=.039*nightCircuit.a;':
      'outgoingLight=nightCircuit.rgb*nightCircuit.a;'
    const token=kind==='cycle'?'#include <emissivemap_fragment>':'#include <opaque_fragment>'
    const apply='if(nightCircuit.a>=0.){'+code+'}'
    s.fragmentShader='uniform vec4 nightCircuit;\n'+s.fragmentShader.replace(token,
      kind==='cycle'?token+'\n'+apply:apply+'\n'+token)
  }
  m.needsUpdate=true
}
export function releaseCircuit(m:T.Material){
  const slot=circuits.get(m)
  if(slot)slot.read=undefined
}
