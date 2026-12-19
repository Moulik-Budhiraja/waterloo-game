import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import type {Terrain} from '../../terrain.ts'

// Reuse the actual field compiler through its last local mask correction.
// Each pair of adjacent pixels spans one centimetre for both derivatives.
export function probe(renderer:T.WebGLRenderer,terrain:Terrain,point?:number[],exposure=1){
 const target=new T.WebGLRenderTarget(514,8,{type:T.FloatType,count:3,depthBuffer:false})
 const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),colour=renderer.getClearColor(new T.Color())
 renderer.setClearColor(0,0)
 const material=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}'})
 const quad=new FullScreenQuad(material)
 const map=new Map<string,Float32Array[]>()
 let result:number[]=[]
 try{
  for(const [key,{mesh,texture}] of terrain.tiles){
   const [i,j]=key.split('_').map(Number)
   if(point&&(Math.floor(point[0]/256)!==i||Math.floor(point[1]/256)!==j))continue
   const s={...T.ShaderLib.lambert,uniforms:{}} as Parameters<T.Material['onBeforeCompile']>[0]
   mesh.material.onBeforeCompile(s,renderer)
   if(!s.uniforms.mlBase||s.uniforms.maskTex.value!==texture||!texture.image.width||!mesh.parent)throw Error('Inactive '+key)
   if(!map.size){
    const f=s.fragmentShader
    const header=f.slice(0,f.indexOf('#define LAMBERT')).replace(/(?:flat )?varying (vec[23]|float) /g,'$1 ')
    const body=f.slice(f.indexOf('vec2 p=vPoint.xz;\nvec4 groundMask'),f.indexOf('if(baseWet>.005'))
    material.fragmentShader=header+`
    uniform vec2 origin,spot;
    uniform float single,cover;
    layout(location=0) out vec4 weightsOut;
    layout(location=1) out vec4 colourOut;
    layout(location=2) out vec4 detailOut;
    void main(){
     vec2 pixel=floor(gl_FragCoord.xy);
     float edge=floor(pixel.y*.5),t=floor(pixel.x*.5);
     vec2 local=edge<2.?vec2(edge*256.,t):vec2(t,(edge-2.)*256.);
     vec2 world=(single>0.?spot:origin+local)+.01*mod(pixel,2.);
     vPoint=vec3(world.x,5.207,world.y);
     vMeter=(world-origin)/256.;vMeter.y=1.-vMeter.y;
     vec3 totalEmissiveRadiance=vec3(0.);
     ${body.replace('float baseWet=wetness*outside*exposure;', 'float baseWet=single>0.?outside*cover:wetness*outside*exposure;')}
     weightsOut=vec4(street,interlock,paving-interlock,grassWeight);
     colourOut=vec4(value,city.rough);
     detailOut=vec4(city.slope,city.metal,baseWet);
    }`
    Object.assign(material.uniforms,s.uniforms,{origin:{value:[0,0]},spot:{value:point??[0,0]},single:{value:+!!point},cover:{value:exposure}})
   }
   material.uniforms.origin.value=[i*256,j*256]
   material.uniforms.maskTex=s.uniforms.maskTex
   material.uniformsNeedUpdate=true
   renderer.setRenderTarget(target);quad.render(renderer)
   const buffers=[0,1,2].map(channel=>{
    const a=new Float32Array(514*8*4)
    renderer.readRenderTargetPixels(target,0,0,514,8,a,undefined,channel)
    return a
   })
   map.set(key,buffers)
   if(point)result=buffers.flatMap(a=>Array.from(a.slice(0,4)))
  }
  if(point)return result
  let worst:unknown
  let edges=0,pairs=0,matched=0,maximum=0,checksum=0
  for(const [key,a] of [...map].sort(([a],[b])=>a.localeCompare(b))){
   const [x,z]=key.split('_').map(Number)
   for(const side of [1,3]){
    const b=map.get(side===1?(x+1)+'_'+z:x+'_'+(z+1))
    if(!b)continue
    edges++
    for(let t=0;t<=256;t++){
     pairs++
     const left=(side*514+t)*8,right=left-514*8
     if(!a[0].slice(left,left+4).some(Boolean)||a[0].slice(left,left+4).some((v,k)=>v!==b[0][right+k]))continue
     matched++
     for(const c of [1,2])for(let k=0;k<4;k++){
      const v=a[c][left+k]
      const delta=Math.abs(v-b[c][right+k])*255
      if(delta>maximum){
       maximum=delta
       worst={key,side,t,left:a.map(arr=>Array.from(arr.slice(left,left+4))),right:b.map(arr=>Array.from(arr.slice(right,right+4)))}
      }
      checksum=(Math.imul(checksum,31)+Math.round(v*65536))>>>0
     }
    }
   }
  }
  return {edges,pairs,matched,maximum,checksum,worst}
 }finally{renderer.setClearColor(colour,alpha);renderer.setRenderTarget(previous);target.dispose();material.dispose();quad.dispose()}
}
