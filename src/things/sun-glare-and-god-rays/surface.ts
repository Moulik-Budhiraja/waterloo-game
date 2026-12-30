import type * as T from 'three'
import {cityWindows} from '../../city-windows.ts'
import type {RGB} from '../sky-and-atmosphere/optics.ts'

export type Surface={snow:number,glass:number,roughness:number,transmission:number,normal?:RGB}
export type Sample=Surface&{eye:RGB,sun:RGB,Y:number,coverage:number}
type Reader=(object:T.Mesh)=>Surface

export function surfaces(){
  const readers=new Map<T.Material,{reader:Reader,remove:()=>void}>()
  function bindSurface(owner:string,material:T.Material,reader:Reader,signal:AbortSignal){
    if(!owner.trim()||typeof reader!=='function'||readers.has(material))throw Error('Invalid solar surface binding')
    signal.throwIfAborted()
    function remove(){
      if(readers.get(material)?.remove!==remove)return
      readers.delete(material)
      signal.removeEventListener('abort',remove)
      material.removeEventListener('dispose',remove)
    }
    readers.set(material,{reader,remove})
    signal.addEventListener('abort',remove)
    material.addEventListener('dispose',remove)
    return remove
  }
  return {bindSurface,read:(m:T.Material,o:T.Mesh)=>readers.get(m)?.reader(o),
    get size(){return readers.size},stop(){for(const entry of readers.values())entry.remove()}}
}

// Both the detached sampler and the real material variants use this function.
// Use atan rather than acos near perfect alignment to preserve small angles.
export const reflectance=`
float solarSource(vec3 n,vec3 eye,vec3 sun,float snow,float glass,float rough,float Y){
  if(dot(n,eye)<0.)n=-n;
  float incidence=dot(n,sun);
  if(!(incidence>0.))return 0.;
  float s=clamp(snow,0.,1.),r=clamp(rough,0.,1.);
  vec3 mirror=2.*incidence*n-sun;
  float mismatch=degrees(atan(length(cross(eye,mirror)),dot(eye,mirror)));
  float k=max(0.,1.-mismatch/(.75+4.*r))*(1.-r);
  float source=.18*s*clamp((Y-.18)/.54,0.,1.)*incidence+1.6*(1.-s)*clamp(glass,0.,1.)*k*k;
  return isnan(source)||isinf(source)?0.:source;
}`

// Capture masks inside the owner's branches, where the interpolated bay,
// mullion, print and coating values still exist. No brightness classification.
export function extendSurface(shader:Parameters<T.Material['onBeforeCompile']>[0],pane:boolean,snow=true,aerial=false){
  let f=shader.fragmentShader
  const coated=f.includes('vec4 swWater=swWeights(')
  f=f.replace('float corner=dot(vPoint.xz','solarGlass=m==3.?trim:solarOffice; float corner=dot(vPoint.xz')
    .replace('trim=1.; room=', 'solarOffice=reveal; trim=1.; room=')
    .replace('vec3 windowCol=mix','solarGlass=park?0.:mix(glassMask*(1.-dividers),opening.x*opening.y*.9,faraway); vec3 windowCol=mix')
    .replace('diffuseColor.rgb=mix(tint*tri','solarGlass=window; diffuseColor.rgb=mix(tint*tri')
    .replace('float printed=1.-tip;', 'solarGlass=tip*(1.-columns); float printed=1.-tip;')
    .replace('totalEmissiveRadiance+=glint+.085','solarGlass=rim.x*rim.y; totalEmissiveRadiance+=glint+.085')
    .replace('totalEmissiveRadiance=mirror*','solarGlass=bars*pane; totalEmissiveRadiance=mirror*')
    .replace('float edge=1.-smoothstep(.002,.023,min(1.-pane,pane));','$& solarGlass=1.-edge;')
  if(!coated)f=f.replace('float snow=snowpack*exposure*','float snow=solarSnow=snowpack*exposure*')
    .replace('vec3 coat=mix(value*','solarSnow=snowpack*exposure*min(1.,dusting*(.805+.516*mottling.g)); vec3 coat=mix(value*')
  // The colour depth is already resolved. Reject all hidden fragments
  // before shading, especially multi-storey rooms behind the front wall.
  f=f.replace(/void\s+main\s*\(\s*\)\s*\{/, `$&
    float solarTerminal=texelFetch(solarDepth,ivec2(gl_FragCoord.xy),0).r;
    if(gl_FragCoord.z>solarTerminal+.5*fwidth(gl_FragCoord.z)+1.2e-7)discard;
  `)
  if(aerial){
    // Reuse the facade owner's footprint and subpixel falloff. There is
    // no window texture or point mask on the replacement sheet.
    const openings=cityWindows.slice(0,cityWindows.indexOf('float seed='))
    const bars=cityWindows.slice(cityWindows.indexOf('float rail='),cityWindows.indexOf('vec3 frame='))
    const vary='flat varying float solarBay; varying vec2 solarUV;\n'
    shader.vertexShader='attribute float surface;\n'+vary+shader.vertexShader.replace(
      '#include <project_vertex>','$&\n solarBay=surface;solarUV=uv;')
    f=vary+f.replace('#include <opaque_fragment>',`
      if(solarBay>=90.&&solarBay<98.){
        float m=solarBay;vec2 p=solarUV;
        ${openings}
        ${bars}
        solarGlass=mix(glassMask*(1.-dividers),opening.x*opening.y*.9,faraway);
      }
      #include <opaque_fragment>`)
  }
  const end=f.lastIndexOf('}')
  const basic=!f.includes('#include <normal_fragment_begin>')
  shader.vertexShader='varying vec3 solarView;\n'+shader.vertexShader.replace('#include <project_vertex>','$&\n solarView=-mvPosition.xyz;')
  shader.fragmentShader=`
    ${snow?'':'#define SOLAR_GLASS_ONLY'}
    varying vec3 solarView;
    uniform highp sampler2D solarDepth;
    uniform vec3 solarLight,solarNormal;
    uniform vec4 solarOverride;
    float solarGlass=${pane?'1.':'0.'},solarOffice=0.,solarSnow=0.;
    ${reflectance}
  `+f.slice(0,end)+`
    vec3 solarEye=normalize(solarView);
    vec3 solarN=${basic?'normalize(cross(dFdx(solarView),dFdy(solarView)))':'normal'};
    float solarR=${f.includes('#include <roughnessmap_fragment>')?'roughnessFactor':'.22'};
    ${!snow?'solarSnow=0.;':coated?'solarSnow=swWater.w;':''}
    if(solarOverride.x>=0.){
      solarGlass=solarOverride.y;solarSnow=solarOverride.x;solarR=solarOverride.z;
      if(dot(solarNormal,solarNormal)>0.)solarN=normalize(solarNormal);
    }
    float solarY=${snow?`dot(max(vec3(0.),outgoingLight${basic?'':'-totalEmissiveRadiance'}),vec3(.2126,.7152,.0722))`:'0.'};
    float solarRaw=solarSource(normalize(solarN),solarEye,solarLight,solarSnow,solarGlass,solarR,solarY);
    gl_FragColor=vec4(solarRaw,solarGlass>0.?solarGlass:-solarSnow,length(solarView),solarOverride.w);
  }`
}

// Angular offsets include the projection offset and grow at the edge.
// Zero-padding contributes to the denominator, never to the numerator.
export const tent=`
vec3 spread(sampler2D image,ivec2 at,ivec2 axis,vec2 focal,vec2 centre){
  ivec2 size=textureSize(image,0);
  vec2 p=(vec2(at)+.5-centre)/focal;
  float x=dot(p,vec2(axis)),f=dot(focal,vec2(axis));
  float a=1.+dot(p,p),b=sqrt(max(0.,a-x*x));
  float radius=.026179939;
  vec3 sum=texelFetch(image,at,0).rgb;
  float total=1.;
  for(int side=-1;side<=1;side+=2){
    for(int i=1;i<=max(size.x,size.y);i++){
      float delta=float(side*i)/f;
      float w=1.-atan(abs(delta)*b,a+x*delta)/radius;
      if(w<=0.)break;
      ivec2 q=at+axis*(side*i);
      if(all(greaterThanEqual(q,ivec2(0)))&&all(lessThan(q,size)))sum+=w*texelFetch(image,q,0).rgb;
      total+=w;
    }
  }
  return sum/total;
}`
