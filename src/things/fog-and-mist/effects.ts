import type * as T from 'three'
import {smooth} from '../../geo.ts'
import type {Point} from '../sky-and-atmosphere/optics.ts'

export function rime(B:number,t:number,V:number,surface=t,supercooled=false){
  return (t>=-30||supercooled)&&t<=-.1&&surface<0&&V>=0&&V<=804.672?
    B*smooth(0,654.672,804.672-V)*smooth(0,2,-t):0
}
export function arriving([east,south]:readonly number[]){
  const speed=Math.hypot(east,south)
  const scale=speed?-.75*smooth(0,.5,speed)/speed:0
  return [scale*east,scale*south]
}
export function coverage(R:number,dot:number,branch:boolean,coating=0,detail=1){
  return (branch?.8:.2)*R*(.25+Math.max(0,dot))*(1-coating)*(.75+.25*detail)
}
export function skirt(p:number,H:number,r:number,max=48){
  return {diameter:Math.min(max,48,p*(1+2*H)),energy:.35*H*Math.max(0,1-r*r)**2}
}
type Link={ice:{value:Float32Array},halo?:(eye:Point,head:Point)=>number}
const bindings=new WeakMap<object,Link>()
export function effects(renderer:object){
  let entry=bindings.get(renderer)
  if(!entry){
    entry={ice:{value:new Float32Array(4)}}
    bindings.set(renderer,entry)
  }
  return entry
}

// Use the original normal before wind displacement. Keep the Lambert owners'
// cutouts, sitter masks and lighting, including their separate snow mix.
export function coat(shader:Parameters<T.Material['onBeforeCompile']>[0],renderer:T.WebGLRenderer,wood=false){
  shader.uniforms.fogIce=effects(renderer).ice
  const varying='varying float iceAmount;\n'
  shader.vertexShader=varying+'uniform vec4 fogIce;\n'+(wood?'attribute float fineWood;\n':'')+
    shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 iceNormal=normal;
      #ifdef USE_INSTANCING
        mat3 iceBasis=mat3(instanceMatrix);
        iceNormal=iceBasis*(normal/max(vec3(.000001),vec3(dot(iceBasis[0],iceBasis[0]),dot(iceBasis[1],iceBasis[1]),dot(iceBasis[2],iceBasis[2]))));
      #endif
      iceNormal=normalize(mat3(modelMatrix)*iceNormal);
      iceAmount=fogIce.x*(.25+max(0.,dot(iceNormal.xz,fogIce.yz)))*${wood?'mix(.2,.8,fineWood)':'.8'}*(1.-fogIce.w);`)
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <lights_lambert_fragment>',`
      vec3 iceTexel=vec3(1.);
      ${wood?'iceTexel=texture2D(barkTex,vMeter*vec2(.77,.42)).rgb;':`
      #ifdef USE_MAP
        iceTexel=texture2D(map,vMapUv).rgb;
      #endif`}
      float iceDetail=.75+.25*clamp(dot(iceTexel,vec3(.2126,.7152,.0722)),0.,1.);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.84,.90),iceAmount*iceDetail);
      #include <lights_lambert_fragment>`)
}
