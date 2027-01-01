import type {Material} from 'three'
import {across,along,faces} from './cover.ts'

// Terrain already uses nearly every texture unit, so the depths travel as
// uniforms and the shade in the spare channel of the shelter's height map.
const code=`
uniform vec4 scDepths[${Math.ceil(faces.length/4)}];
// Bound, display pin, carrying, recorded sunshine.
uniform vec4 scState;
float scRoad=0.,scSouth=0.;
float scNode(int i){return scDepths[i>>2][i&3];}
float scSun(vec2 p){
  vec2 away=abs(p-roofCentre);
  float edge=max(away.x,away.y);
  if(edge>=48.)return 1.;
  ivec2 size=textureSize(roofs,0);
  vec2 q=((p-roofCentre)*vec2(1.,-1.)/96.+.5)*vec2(size)-.5;
  ivec2 a=clamp(ivec2(floor(q)),ivec2(0),size-2);
  vec2 f=clamp(q-vec2(a),0.,1.);
  float V=mix(mix(texelFetch(roofs,a,0).b,texelFetch(roofs,a+ivec2(1,0),0).b,f.x),
    mix(texelFetch(roofs,a+ivec2(0,1),0).b,texelFetch(roofs,a+1,0).b,f.x),f.y);
  return mix(V,1.,smoothstep(40.,48.,edge));
}
float scDepth(vec3 p,float B,float E){
  if(scState.y>=0.)return scState.y;
  if(scState.z==0.||B<=0.)return 0.;
  float g=E*(1.+.5*(scSouth+scRoad));
  if(scState.w>0.)g*=scSun(p.xz);
  vec2 q=vec2(B,.5*g)*vec2(${across-1}.,${along-1}.);
  ivec2 a=min(ivec2(q),ivec2(${across-2},${along-2}));
  vec2 f=q-vec2(a);
  int i=a.x+${across}*a.y;
  return mix(mix(scNode(i),scNode(i+1),f.x),mix(scNode(i+${across}),scNode(i+${across+1}),f.x),f.y);
}
`
function extend(source:string){
  if(!source.includes('vec4 swLayer('))return source
  if(!source.includes('solid=swSolids(A,B);'))throw Error('Missing snow hook')
  return source.replace('vec4 swLayer(',code+'\nvec4 swLayer(')
    .replace('solid=swSolids(A,B);','solid=swSolids(A,B);\n    if(scState.x>0.)solid.x=scDepth(p,B,E);')
    .replace('vec4 swRaw=swLayer(vPoint,swSlope','scRoad=float(vSurface==5.||vSurface==44.);\nvec4 swRaw=swLayer(vPoint,swSlope')
    .replace('vec4 swRaw=swLayer(vPoint,swUp','scRoad=float(m==5.||m==44.);\nvec4 swRaw=swLayer(vPoint,swUp')
    .replace('return sign(dot(area,outward))*area.y/max(1.e-18,length(area));',
      'vec3 face=sign(dot(area,outward))*area/max(1.e-18,length(area));scSouth=face.z;return face.y;')
}
type Map={x:number,z:number,width:number,data:Uint8Array}
// The same bilinear reading as scSun, for a foot or a tyre.
export function sunshine(map:Map|null|undefined,x:number,z:number){
  const edge=map?Math.max(Math.abs(x-map.x),Math.abs(z-map.z)):Infinity
  if(!map||edge>=48)return 1
  const {width,data}=map
  const u=((x-map.x)/96+.5)*width-.5,v=((map.z-z)/96+.5)*width-.5
  const i=Math.min(width-2,Math.max(0,Math.floor(u))),j=Math.min(width-2,Math.max(0,Math.floor(v)))
  const s=Math.min(1,Math.max(0,u-i)),t=Math.min(1,Math.max(0,v-j)),k=4*(i+width*j)+2
  const V=((data[k]*(1-s)+data[k+4]*s)*(1-t)+(data[k+4*width]*(1-s)+data[k+4*width+4]*s)*t)/255
  const f=Math.min(1,Math.max(0,(edge-40)/8))
  return V+(1-V)*f*f*(3-2*f)
}
export function field(){
  const scDepths={value:new Float32Array(4*Math.ceil(faces.length/4))}
  const scState={value:new Float32Array([0,-1,0,0])}
  return {
    compile(shader:Parameters<Material['onBeforeCompile']>[0]){
      Object.assign(shader.uniforms,{scDepths,scState})
      shader.fragmentShader=extend(shader.fragmentShader)
      shader.vertexShader=extend(shader.vertexShader)
    },
    publish(depths:Float32Array,on:boolean,pin:number|null,carrying:boolean,lit:boolean){
      scDepths.value.set(depths)
      scState.value.set([Number(on),pin??-1,Number(carrying),Number(lit)])
    }
  }
}
