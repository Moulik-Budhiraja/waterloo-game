import {leafUniforms} from './doors.ts'
import {radiance} from './radiance.ts'
import {receivers} from './receivers.ts'
import {roles} from '../surface-weather-layer/shader.ts'
import {tracked} from '../material-library/world.ts'
import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import {width,height,cells,span,scale,step} from './atlas.ts'

// The terrain shader already occupies all 16 fragment samplers. These three
// source maps share dimensions, wrapping, filtering, transfer and anisotropy.
// Keep their original pixels, mip chains and coordinates on separate layers.
export function substrates(gfx:Graphics){
  const {gravel,earth,cement}=gfx.textures,images=[gravel.image,earth.image,cement.image]
  const {width:w,height:h}=images[0]
  if(images.some(img=>!img||img.width!==w||img.height!==h))throw Error('Mismatched ground layers')
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!
  ctx.translate(0,h);ctx.scale(1,-1)
  const pixels=new Uint8Array(4*images.length*w*h)
  for(const [i,img] of images.entries()){
    ctx.drawImage(img,0,0)
    pixels.set(ctx.getImageData(0,0,w,h).data,i*w*h*4)
  }
  const texture=new T.DataArrayTexture(pixels,w,h,images.length)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.colorSpace=gravel.colorSpace
  texture.generateMipmaps=true
  texture.minFilter=gravel.minFilter;texture.magFilter=gravel.magFilter
  texture.anisotropy=gravel.anisotropy;texture.needsUpdate=true
  return texture
}

export const response=`
float ambientContact(float gap){return .52+.48*smoothstep(.002,.24,gap);}
vec3 ambientDiffuse(vec3 H,vec3 G,vec4 field){return H*(.22+.78*field.a)+.36*field.rgb*G;}`

export function uniforms(){
  return {
    ...leafUniforms(),
    ambientMap:{value:null as T.Texture|null},ambientSoil:{value:null as T.Texture|null},
    ambientOrigin:{value:new T.Vector2()},ambientSky:{value:new T.Vector3()},ambientGround:{value:new T.Vector3()},
    ambientMode:{value:0},ambientDebug:{value:0},probeDisable:{value:0},
    probeY:{value:0},probeFlash:{value:0},probeNight:{value:0},probeSnow:{value:0},
    probeLow:{value:new T.Vector3()},probeHigh:{value:new T.Vector3()},
    probeSun:{value:new T.Vector3()},probeBeam:{value:new T.Vector3()}
  }
}
const sampling=`
uniform sampler2D ambientMap;
uniform vec2 ambientOrigin;
uniform vec3 ambientSky,ambientGround;
uniform int ambientMode,ambientDebug;
const vec2 ambientSize=vec2(${width}.,${height}.);
${response}
vec4 ambientRead(int k){
  return texelFetch(ambientMap,ivec2(k%${width},${width+cells}+k/${width}),0);
}
float ambientMoving(vec2 uv,float elevation,float gap){
  ivec2 cell=ivec2(floor(uv*.5));
  vec3 header=ambientRead(cell.x+cell.y*${span/2}).xyz;
  int index=int(header.x)+int(header.y)*${width};
  vec3 p=vec3(uv.x-2.*float(cell.x),elevation,uv.y-2.*float(cell.y));
  for(int i=0;i<int(header.z);i++){
    vec4 a=ambientRead(index+i*2);
    vec3 segment=ambientRead(index+i*2+1).xyz-a.xyz;
    vec3 relative=p-a.xyz;
    vec3 d=relative-segment*clamp(dot(relative,segment)/max(dot(segment,segment),1.e-8),0.,1.);
    if(d.y<=.002)gap=min(gap,length(vec2(max(0.,length(d.xz)-a.w),d.y)));
  }
  return gap;
}
vec4 ambientField(vec2 uv,int layer){
  vec2 cell=clamp(uv/${step.toFixed(6)},vec2(.5),vec2(${cells}.-.5));
  return texture2D(ambientMap,(cell+vec2(float(layer*${cells}),${width}.))/ambientSize);
}
// Reject a neighbouring wall facing away, or a different plane across
// a narrow passage. Centre the taps a little outside the receiving face.
vec4 ambientWall(vec2 uv,vec3 face,float y){
  vec2 grid=(uv+face.xz*.5)/${step.toFixed(6)}-.5;
  ivec2 base=ivec2(floor(grid));
  vec4 weights=vec4(0.);
  float amount=0.;
  for(int j=0;j<4;j++){
    ivec2 offset=ivec2(j%2,j/2);
    ivec2 cell=clamp(base+offset,ivec2(0),ivec2(${cells-1}));
    vec4 plane=texelFetch(ambientMap,cell+ivec2(${cells*3},${width}),0);
    if(dot(plane.xyz,face)<.9)continue;
    vec2 delta=uv-(vec2(cell)+.5)*${step.toFixed(6)};
    float distance=abs(dot(vec3(delta.x,y,delta.y),plane.xyz)-plane.w);
    if(distance>.2)continue;
    vec2 f=1.-abs(fract(grid)-vec2(offset));
    float w=f.x*f.y;
    weights+=texelFetch(ambientMap,cell+ivec2(${cells*2},${width}),0)*w;
    amount+=w;
  }
  return mix(ambientField(uv+face.xz*.5,2),weights/max(.00001,amount),smoothstep(.0,.12,amount));
}
vec3 ambientChange(vec3 point,vec3 face,vec3 shading,out vec4 weights,out vec3 local,out float C){
  vec2 uv=point.xz-ambientOrigin;
  vec3 H=mix(ambientGround,ambientSky,shading.y*.5+.5);
  local=H;weights=vec4(0.,0.,0.,1.);C=1.;
  float edge=min(min(uv.x,uv.y),${span}.-max(uv.x,uv.y));
  if(ambientMode==0||edge<=0.)return vec3(0.);
  vec2 contactData=texture2D(ambientMap,clamp(uv*${scale}.,vec2(.5),vec2(${width}.-.5))/ambientSize).rg;
  float dy=point.y-contactData.x;
  float coverage=smoothstep(0.,4.,edge)*(1.-smoothstep(8.,18.,dy))*smoothstep(-.5,-.06,dy);
  if(coverage<=0.)return vec3(0.);
  int layer=face.y>.6?0:face.y<-.6?1:2;
  vec4 nearField=layer==2?ambientWall(uv,face,point.y):ambientField(uv,layer);
  weights=mix(weights,nearField,coverage);
  local=ambientDiffuse(H,ambientGround,weights);
  if(ambientMode==1){
    float gap=.24;
    if(layer==0&&abs(dy)<.048){
      gap=ambientMoving(uv,point.y,gap);
      C=min(contactData.g,ambientContact(gap));
    }else if(layer!=0&&dy>=0.)C=ambientContact(dy);
    C=mix(1.,C,coverage);
  }
  return local*C-H;
}
`
type Uniforms=ReturnType<typeof uniforms>
export function bindMaterial(m:T.Material,values:Uniforms,qa:boolean,air?:Graphics["air"]){
  return materialBinding(m,values,qa,air).attach()
}
// Explicit materials must return to their weather hook after every view.
// Keep the functions for reuse while the underlying hooks stay the same.
export function materialBinding(m:T.Material,values:Uniforms,qa:boolean,air?:Graphics["air"]){
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey
  let original:string
  const wrapped:typeof compile=function(s,r){
    compile.call(m,s,r)
    const ground=s.fragmentShader.includes('vec4 groundMask=')
    const rail=roles.get(m)==='rail'
    if(!rail&&!s.fragmentShader.includes('#include <lights_fragment_begin>'))return
    if(air)Object.assign(s.uniforms,{skyTex:air.reflectionMap,airBasis:air.airBasis,physicalSky:air.physicalSky,airFold:air.airFold})
    Object.assign(s.uniforms,values)
    if(ground||tracked.get(m)?.kind==='rooms'){
      s.fragmentShader=`uniform highp sampler2DArray ambientSoil;
        vec4 ambientAggregate(vec2 p){return texture(ambientSoil,vec3(p,0.));}
        vec4 ambientCement(vec2 p){return texture(ambientSoil,vec3(p,2.));}
        vec4 ambientEarth(vec2 p){return texture(ambientSoil,vec3(p,1.));}
      `+s.fragmentShader.replaceAll('texture2D(streetTex,','ambientAggregate(').replaceAll('texture2D(earthTex,','ambientEarth(')
        .replaceAll('texture2D(stoneTex,','ambientCement(')
    }
    const inject=radiance(s.fragmentShader)
    s.fragmentShader=receivers(s.fragmentShader,m).replace(/void main\s*\(\s*\)\s*\{/,token=>inject+'\n'+token)
    if(rail){s.fragmentShader=sampling+s.fragmentShader;return}
    const point=s.fragmentShader.includes('varying vec3 vPoint;')?'vPoint':'cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz'
    const code=ground?'-(1.+paving)':s.fragmentShader.includes('flat varying float vSurface;')?'vSurface':'-3.'
    // Three adds the hemisphere in lights_fragment_begin and applies the
    // BRDF in lights_fragment_end. Subtract only the steady outdoor part.
    s.fragmentShader=sampling+s.fragmentShader.replace('#include <lights_fragment_begin>',`
      #include <lights_fragment_begin>
      vec3 aoPoint=${point};
      vec3 aoFace=normalize(cross(dFdx(aoPoint),dFdy(aoPoint)));
      vec3 aoNormal=inverseTransformDirection(normal,viewMatrix);
      vec4 aoWeights; vec3 aoLocal; float aoFactor;
      ${m.transparent||tracked.get(m)?.kind==='rooms'?'aoLocal=vec3(0.);aoWeights=vec4(0.);aoFactor=1.;':'irradiance+=ambientChange(aoPoint,aoFace,aoNormal,aoWeights,aoLocal,aoFactor);'}`)
    if(qa)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      if(ambientDebug>=10){
        gl_FragColor=ambientDebug==10?vec4(aoPoint,-20.-probeClass):
          ambientDebug==11?vec4(aoNormal,probeRough):
          ambientDebug==12?vec4(probeValue,probeDepth):
          ambientDebug==13?vec4(aoFace,probeFilm):vec4(outgoingLight,probeClass);
        return;
      }
      if(ambientDebug>0){
        gl_FragColor=ambientDebug==1?aoWeights:
          ambientDebug==2?vec4(aoLocal,aoFactor):
          ambientDebug==3?vec4(aoPoint,${code}):
          ambientDebug==4?vec4(aoNormal,gl_FragCoord.z):
          ambientDebug==5?vec4(reflectedLight.directDiffuse,1.):
          ambientDebug==6?vec4(totalEmissiveRadiance,1.):
          ambientDebug==7?vec4(aoFace,1.):
          ambientDebug==8?vec4(ambientDiffuse(ambientGround,ambientGround,aoWeights),1.):
          vec4(ambientDiffuse(ambientGround/1.5,ambientGround/1.5,aoWeights),1.);
        return;
      }
      #include <opaque_fragment>`)
  }
  const cache=()=>(key===T.Material.prototype.customProgramCacheKey?original:key.call(m))+'-ambient-v2-'+(tracked.get(m)?.kind??roles.get(m)??m.type)+(qa?'-qa':'')
  function restore(){
    if(m.onBeforeCompile===wrapped)m.onBeforeCompile=compile
    if(m.customProgramCacheKey===cache)m.customProgramCacheKey=key
    m.needsUpdate=true
  }
  return {
    matches(current?:Graphics["air"]){
      return air===current&&compile===m.onBeforeCompile&&key===m.customProgramCacheKey
    },
    attach(){
      original=key.call(m)
      m.customProgramCacheKey=cache;m.onBeforeCompile=wrapped;m.needsUpdate=true
      return restore
    }
  }
}
