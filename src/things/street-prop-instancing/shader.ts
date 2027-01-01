import type {WebGLProgramParametersWithUniforms} from 'three'

export type Inputs={propTable:{value:unknown},propZero:{value:number}}
const table=`
uniform highp sampler2D propTable;
vec4 propTexel(uint i){return texelFetch(propTable,ivec2(int(i&255u),int(i>>8u)),0);}
`
// Give the rest of the shader the vertex that a merged batch would hold.
// Its world position is a float, so add the small offsets to each other
// before the large one. Passing them through an integer with an opaque zero
// stops a compiler from changing the order of that sum.
const vertex=(colour:boolean)=>table+`
attribute vec2 propPart;
attribute uvec4 propState;
uniform uint propZero;
vec3 propPoint,propNormal;
vec2 propUv;
${colour?`vec3 propTint;
flat varying uvec3 propLook;
varying vec3 propRest;
varying vec3 propFacing;
varying float propShade;`:''}
void propRead(){
  mat3 turn=mat3(instanceMatrix);
  if(propPart.x>1.5){
    uint face=propState.w+5u*(uint(gl_VertexID)>>2u),corner=uint(gl_VertexID)&3u;
    propPoint=propTexel(face+corner).xyz;
    propNormal=propTexel(face+4u).xyz;
    propUv=vec2(corner==1u||corner==2u?propTexel(face).w:0.,corner>1u?propTexel(face+1u).w:0.);
  }else{
    vec3 offset=propTexel(propState.w).xyz+turn*position;
    propPoint=instanceMatrix[3].xyz+uintBitsToFloat(floatBitsToUint(offset)^uvec3(propZero));
    propNormal=turn*normal;
    propUv=uv;
  }
${colour?`  propTint=color;
  if(propPart.x==1.)propTint*=propTexel(uint(propTexel(propState.w).w)+(propState.y&65535u)).rgb;
  propLook=uvec3(propState.x,propState.y>>16u,propState.z);
  propRest=position;propFacing=normal;propShade=propPart.y;`:''}
}
#undef USE_INSTANCING
#define position propPoint
#define normal propNormal
#define uv propUv
${colour?'#define color propTint':''}
`
const fragment=table+`
flat varying uvec3 propLook;
varying vec3 propRest;
varying vec3 propFacing;
varying float propShade;
uint propHash(uint h,int v){return (h^uint(v))*16777619u;}
vec3 propFinish(vec3 tone){
  if(propLook.y>0u){
    // Chips of 8 mm through the paint. They belong to the seed and the
    // resting part, so neither a redraw nor a lean can move them.
    ivec3 cell=ivec3(floor(propRest*125.));
    uint h=propHash(propHash(propHash(propLook.x^2166136261u,cell.x),cell.y),cell.z);
    h^=h>>15u;h*=2246822519u;h^=h>>13u;
    if(float(h>>8u)/16777216.<(propLook.y==1u?.12:.36))tone=mix(tone,vec3(.09,.062,.047)*propShade,.72);
  }
  if(propLook.z>0u){
    int count=int(propTexel(propLook.z).x);
    for(int i=0;i<count;i++){
      uint at=propLook.z+1u+4u*uint(i);
      vec4 centre=propTexel(at),face=propTexel(at+1u);
      vec3 up=propTexel(at+2u).xyz,d=propRest-centre.xyz;
      vec2 p=vec2(dot(d,cross(up,face.xyz)),dot(d,up)),blur=max(fwidth(p),vec2(1e-5));
      vec2 inside=clamp((vec2(centre.w,face.w)-abs(p))/blur+.5,0.,1.);
      if(abs(dot(d,face.xyz))<.03&&dot(propFacing,face.xyz)>.3)
        tone=mix(tone,propTexel(at+3u).rgb*propShade,inside.x*inside.y);
    }
  }
  return tone;
}
`
export function bindProps(s:WebGLProgramParametersWithUniforms,inputs:Inputs,colour:boolean){
  Object.assign(s.uniforms,inputs)
  const replace=(text:string,from:string,to:string)=>{
    if(!text.includes(from))throw Error('Check the street prop shader at '+from)
    return text.replace(from,to)
  }
  s.vertexShader=vertex(colour)+replace(s.vertexShader,'void main() {','void main() {\npropRead();')
  if(colour)s.fragmentShader=fragment+replace(s.fragmentShader,'#include <color_fragment>',
    '#include <color_fragment>\nif((propLook.y|propLook.z)>0u)diffuseColor.rgb=propFinish(diffuseColor.rgb);')
}
