import {Color,DoubleSide,Mesh,MeshStandardMaterial,Vector2} from 'three'
import {bind,type Descriptor} from '../material-library/index.ts'
import {patterns,colours} from './catalogue.ts'

const ink=`
uniform vec3 accent;
uniform vec2 cutSize,phase;
uniform float repeatScale,hem,design;
float band(float value,float pitch,float width,float aa){
 float r=abs(mod(value+.5*pitch,pitch)-.5*pitch);
 return 1.-smoothstep(width*.5-aa,width*.5+aa,r);
}
float printAt(vec2 p,float aa){
 float stripe=band(p.x,60.,12.,aa);
 vec2 q=mod(p,80.);
 float check=.25*(step(40.,q.x)+step(40.,q.y))+.18*max(band(p.x,40.,2.,aa),band(p.y,40.,2.,aa));
 if(design<.5)return stripe;
 if(design<1.5)return check;
 if(design<2.5)return max(band(p.x+p.y,80.,3.,aa),band(p.x-p.y,80.,3.,aa));
 if(design<3.5)return band(p.y+abs(mod(p.x,60.)-30.),90.,32.,aa);
 if(design<4.5)return 1.-smoothstep(8.-aa,8.+aa,length(mod(p+30.,60.)-30.));
 if(design<5.5){
  vec2 a=mod(p+120.,240.)-120.;
  float t=mod(atan(a.y,a.x)+.628319,1.256637)-.628319;
  float r=length(a);
  return 1.-smoothstep(-aa,aa,min(r-15.,length(vec2(cos(t),sin(t))*r-46.)-30.));
 }
 if(design<6.5)return mod(floor(p.x/120.)+floor(p.y/120.),2.)<.5?check:stripe;
 if(design<7.5){
  float r=length(vec2(mod(p.x,90.)-45.,mod(p.y,90.)));
  return max(max(band(r-33.,180.,2.,aa),band(r-39.,180.,2.,aa)),band(r-45.,180.,2.,aa));
 }
 return 0.;
}
vec3 woven(vec2 uv,vec3 base){
 vec2 p=(uv+phase)/repeatScale;
 float aa=max(.4,.5*length(fwidth(p)));
 float a=printAt(p,aa);
 a=mix(a,design>7.5?0.:.24,smoothstep(8.,35.,aa));
 vec2 e=min(uv,cutSize-uv);
 float edge=min(e.x,e.y);
 float seam=1.-smoothstep(hem-aa,hem+aa,edge);
 float dash=band(uv.x+uv.y,8.,5.,aa)*(1.-smoothstep(1.,1.+aa,abs(edge-hem+3.)));
 return mix(base,accent,mix(a,.77,seam)*.9)*(1.+.3*dash);
}`
export function decorate(mesh:Mesh,materials:Parameters<typeof bind>[2],id:string,index:number,
 size:number[],hem:number,phase:[number,number],wear:Descriptor['wear']){
 const m=mesh.material as MeshStandardMaterial
 m.side=DoubleSide
 mesh.castShadow=mesh.receiveShadow=true
 const binding=bind(mesh as Parameters<typeof bind>[0],{owner:id,part:'cloth',family:'fabric',wear,roughness:.89},materials)
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey
 const uniforms={accent:{value:new Color()},design:{value:0},repeatScale:{value:1},phase:{value:new Vector2(...phase)},
  cutSize:{value:new Vector2(size[0],size[2])},hem:{value:hem}}
 function set(index:number){
  const p=patterns[index]
  if(!p&&index!==192)throw Error('Invalid pattern')
  m.color.set(p?.ground??colours[0])
  uniforms.accent.value.set(p?.accent??colours[0])
  uniforms.design.value=p?Math.floor(index/3)%8:8
  uniforms.repeatScale.value=p?.scale??1
 }
 set(index)
 m.customProgramCacheKey=()=>key.call(m)+'-woven'
 m.onBeforeCompile=(shader,renderer)=>{
  compile.call(m,shader,renderer)
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=shader.vertexShader.replace(/mlRest=vec3\(dot\(coord,.*?;/,'mlRest=vec3(uv,0.);')
  shader.fragmentShader=ink+shader.fragmentShader.replace('Finish ml=mlSample','diffuseColor.rgb=woven(mlUV*1000.,diffuseColor.rgb);\n Finish ml=mlSample')
 }
 return {set,release:binding.release}
}
