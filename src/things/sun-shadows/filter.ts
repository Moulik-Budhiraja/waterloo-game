import {Material,Vector4} from 'three'

// Linear ramp convolved with a straight edge: 80% of its support lies
// between the two measurement thresholds. Units here and below are metres.
export const profile=`
float discWidth(float gap){return clamp(.0093*gap,.015,1.5);}
float edgeResponse(float x,float gap){return clamp(.5+.8*x/discWidth(gap),0.,1.);}`

export function cloudGrid(){
  return {walkCloud:{value:new Float32Array(81)},walkEast:{value:new Vector4()},walkSouth:{value:new Vector4()}}
}
export const kernel=`
uniform vec3 walkDisc; // world texel, depth span, constant transmission or -1 for grid
uniform float walkCloud[81];
uniform vec4 walkEast,walkSouth;
float additionalCloud(vec4 shadowPosition){
  if(walkDisc.z>=0.)return walkDisc.z;
  vec2 p=clamp(vec2(dot(walkEast,shadowPosition),dot(walkSouth,shadowPosition)),vec2(0.),vec2(7.99999));
  int i=int(p.x)+9*int(p.y);
  vec2 f=fract(p);
  return mix(mix(walkCloud[i],walkCloud[i+1],f.x),mix(walkCloud[i+9],walkCloud[i+10],f.x),f.y);
}
${profile}
float walkVisibility(sampler2D depths,vec2 size,float intensity,float bias,float radius,vec4 coord){
  if(walkDisc.x<=0.)return getShadow(depths,size,intensity,bias,radius,coord);
  vec3 p=coord.xyz/coord.w;
  vec3 dx=dFdx(p),dy=dFdy(p);
  float det=dx.x*dy.y-dx.y*dy.x;
  vec2 slope=abs(det)>1e-16?vec2(dx.z*dy.y-dy.z*dx.y,dy.z*dx.x-dx.z*dy.x)/det:vec2(0.);
  float cloud=additionalCloud(vec4(p,1.));
  if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return cloud;
  vec2 centre=p.xy*size;
  float gap=0.,hits=0.;
  for(int i=0;i<4;i++){
    vec2 uv=(floor(centre-.5)+vec2(i%2,i/2)+.5)/size;
    float d=(p.z+dot(uv-p.xy,slope)-unpackRGBAToDepth(texture2D(depths,uv)))*walkDisc.y;
    if(d>.004){gap+=d;hits+=1.;}
  }
  float pixel=max(length(dx.xy),length(dy.xy))*size.x;
  float separation=gap/max(hits,1.);
  float spread=clamp(max(pixel,discWidth(separation)/walkDisc.x),1.,1.5/walkDisc.x);
  // Bilinear tent at contact, wider symmetric kernel with blocker separation.
  float lit=0.;
  for(int j=0;j<4;j++){
    vec2 at=centre+(vec2(j%2,j/2)-.5)*(spread-1.)*.8;
    vec2 f=fract(at-.5);
    // Resolve a sub-texel contact as the same ramp used by the edge probe.
    // Blend back to a full tent when the pixel footprint exceeds a texel.
    vec2 delta=(f-.5)*walkDisc.x;
    vec2 contact=vec2(edgeResponse(delta.x,separation),edgeResponse(delta.y,separation));
    f=mix(contact,f,clamp(max(pixel,discWidth(separation)/walkDisc.x)-.5,0.,.5)*2.);
    for(int i=0;i<4;i++){
      vec2 k=vec2(i%2,i/2),w=mix(1.-f,f,k);
      vec2 uv=(floor(at-.5)+k+.5)/size;
      float depth=unpackRGBAToDepth(texture2D(depths,uv));
      float z=p.z+dot(uv-p.xy,slope);
      lit+=w.x*w.y*step(z-.004/walkDisc.y,depth);
    }
  }
  return cloud*mix(1.,lit*.25,intensity);
}`
const filter=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
${kernel}
#endif`

// Chain the owner's shader and cache key; do not mutate global Three chunks.
export function receiver(m:Material,disc:{value:unknown},phase:{value:number},grid:ReturnType<typeof cloudGrid>){
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey
  const original=key.call(m)
  const patch:Material['onBeforeCompile']=function(this:Material,shader,renderer){
    compile.call(this,shader,renderer)
    if(shader.uniforms.plantTime){
      const time=shader.uniforms.plantTime
      shader.uniforms.plantTime={get value(){return time.value+phase.value}}
    }
    const pars='#include <shadowmap_pars_fragment>'
    if(!shader.fragmentShader.includes(pars))return
    shader.uniforms.walkDisc=disc
    Object.assign(shader.uniforms,grid)
    // Leave Three's include visible to later ambient/weather compilers.
    // Only the street's single directional map can use this kernel. If an
    // owner installs spot shadows, preserve stock sampling for that view.
    shader.fragmentShader=shader.fragmentShader.replace(pars,pars+'\n'+filter+'\n')
      .replace('#include <lights_fragment_begin>',`
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 1 && NUM_SPOT_LIGHT_SHADOWS == 0
          #define getShadow walkVisibility
        #endif
        #include <lights_fragment_begin>
        #ifdef getShadow
          #undef getShadow
        #endif
      `)
  }
  m.onBeforeCompile=patch
  m.customProgramCacheKey=()=>(key===Material.prototype.customProgramCacheKey?original:key.call(m))+'|walk-disc-2'
  m.needsUpdate=true
  return ()=>{
    if(m.onBeforeCompile!==patch)return
    m.onBeforeCompile=compile;m.customProgramCacheKey=key;m.needsUpdate=true
  }
}
