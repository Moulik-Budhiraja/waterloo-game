import * as T from 'three'
import type {Host} from '../exposure-and-tonemapping/binding.ts'
import type {Glare} from '../exposure-and-tonemapping/index.ts'
import {clamp,type RGB} from '../sky-and-atmosphere/optics.ts'
import {layers} from '../fog-and-mist/field.ts'
import {optics,radial} from './optics.ts'

export type Fixture={sun?:RGB,T?:RGB,U?:number,gain?:number,plane?:T.WebGLRenderTarget,fail?:boolean}
type Source={sun:RGB,T:RGB,strength:number,ground:(x:number,z:number)=>number}
const aperture=`
uniform highp sampler2D colour,depth,state;
uniform vec3 points[32];
uniform float overrideGain;
float opening(ivec2 p,ivec2 size){
  if(any(lessThan(p,ivec2(0)))||any(greaterThanEqual(p,size)))return 0.;
  float a=texelFetch(colour,p,0).a;
  return isnan(a)||isinf(a)?0.:clamp(1.-a,0.,1.);
}
void main(){
  vec3 samplePoint=points[int(gl_FragCoord.x)];
  ivec2 size=textureSize(colour,0);
  vec2 p=samplePoint.xy*vec2(size)-.5,f=fract(p);
  ivec2 i=ivec2(floor(p));
  float v=mix(mix(opening(i,size),opening(i+ivec2(1,0),size),f.x),
              mix(opening(i+ivec2(0,1),size),opening(i+ivec2(1),size),f.x),f.y);
  float z=texelFetch(depth,clamp(ivec2(p+.5),ivec2(0),size-1),0).r;
  float gain=overrideGain<0.?texelFetch(state,ivec2(0),0).a:overrideGain;
  gl_FragColor=vec4(v*samplePoint.z,z,v,gain);
}`
const vertex=`
uniform highp sampler2D samplesMap;
uniform mat4 inverseProjection,world;
uniform vec3 power;
varying vec3 direction,energy;
void main(){
  vec4 p=inverseProjection*vec4(position.xy,0.,1.);
  direction=mat3(world)*p.xyz;
  float sum=0.;
  for(int i=0;i<32;i++)sum+=texelFetch(samplesMap,ivec2(i,0),0).r;
  energy=power*(sum/32.)*texelFetch(samplesMap,ivec2(0),0).a;
  gl_Position=vec4(position.xy,0.,1.);
}`
const wash=`
uniform vec3 light;
varying vec3 direction,energy;
void main(){
  vec3 ray=normalize(direction);
  float cosine=clamp(dot(ray,light),-1.,1.);
  if(cosine<=.961261696)discard;
  // Stable equivalent of acos near the peak, even for sub-pixel offsets.
  float d=degrees(atan(length(cross(ray,light)),cosine));
  vec2 k=max(vec2(0.),1.-d/vec2(4.,16.));
  gl_FragColor=vec4(energy*dot(k*k,vec2(.65,.35)),0.);
}`

export function pipeline({renderer,lens}:Host,source:()=>Source,fixture?:Fixture){
  const gl=renderer.getContext()
  if(renderer.capabilities.maxTextures<3||!renderer.capabilities.maxVertexTextures)throw Error('Missing aperture samplers')
  const map=new T.WebGLRenderTarget(32,1,{type:T.FloatType,depthBuffer:false,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  map.texture.name='Solar aperture'
  const points=Array.from({length:32},()=>new T.Vector3())
  const u={points:{value:points},colour:{value:null as T.Texture|null},depth:{value:null as T.Texture|null},
    state:{value:null as T.Texture|null},overrideGain:{value:-1},samplesMap:{value:map.texture},
    inverseProjection:{value:new T.Matrix4()},world:{value:new T.Matrix4()},power:{value:new T.Vector3()},light:{value:new T.Vector3()}}
  const gather=new T.ShaderMaterial({uniforms:u,vertexShader:lens.grade.vertexShader,fragmentShader:aperture,
    depthWrite:false,depthTest:false,toneMapped:false})
  const add=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:wash,
    depthWrite:false,depthTest:false,toneMapped:false,transparent:true,blending:T.CustomBlending,
    blendSrc:T.OneFactor,blendDst:T.OneFactor})
  const mesh=new T.Mesh(lens.pass.geometry,gather)
  mesh.frustumCulled=false
  const before=renderer.getRenderTarget()
  function dispose(){map.dispose();gather.dispose();add.dispose()}
  try{
    renderer.setRenderTarget(map)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete aperture')
    for(const material of [gather,add]){
      mesh.material=material
      renderer.compile(mesh,lens.camera)
      const props=renderer.properties.get(material) as {currentProgram?:{program:WebGLProgram}}
      if(!props.currentProgram||!gl.getProgramParameter(props.currentProgram.program,gl.LINK_STATUS))throw Error('Solar shader link')
    }
  }catch(e){dispose();throw e}
  finally{renderer.setRenderTarget(before)}

  const traces:unknown[]=[]
  let inspect=false
  const draw:Glare=view=>{
    traces.length=0
    const {sun,T:direct,strength,ground}=source()
    const o=optics(view.view,view.projection,fixture?.sun??sun,fixture?.T??direct,!inspect)
    if(!o||!view.sun.every(Number.isFinite)||!Math.hypot(...view.sun))return
    const {width,height}=view.depth.image
    if(!width||!height)return
    const active=o.scale.some(v=>v>0)
    if(!active&&!inspect)return
    const {eye,light}=o
    for(const [i,{ray,uv}] of o.rays.entries()){
      let transmission=fixture?.U??1
      if(strength&&fixture?.U===undefined){
        const spans=layers(eye,ray.toArray(),100000,strength,ground)
        for(const s of spans??[])transmission*=Math.exp(-(s.end-s.start)*s.extinction[1])
      }
      points[i].set(uv[0],uv[1],uv[0]<0||!Number.isFinite(transmission)?0:clamp(transmission))
    }
    u.inverseProjection.value.copy(o.inverse);u.world.value.copy(o.world);u.light.value.copy(light)
    u.overrideGain.value=fixture?.gain??-1
    const saved=renderer.getRenderTarget()
    function layer(scene:Readonly<T.Texture>,depth:Readonly<T.Texture>,weight:number){
      if(!weight)return
      u.colour.value=fixture?.plane?.texture??scene
      u.depth.value=fixture?.plane?.depthTexture??depth
      u.state.value=view.gpu.texture
      u.power.value.fromArray(o!.scale).multiplyScalar(weight)
      mesh.material=gather
      renderer.setRenderTarget(map)
      renderer.render(mesh,lens.camera)
      if(inspect){
        const data=new Float32Array(128)
        renderer.readRenderTargetPixels(map,0,0,32,1,data)
        const values=Array.from(data)
        const visibility=values.filter((_,i)=>i%4===0),depthMask=values.filter((_,i)=>i%4===1)
        const V=visibility.reduce((x,y)=>x+y,0)/32,gain=values[3]
        const centre=o!.scale.map(v=>v*V*weight*radial(o!.b))
        const pixel=o!.scale.map(v=>v*V*weight*o!.pixel((Math.floor(width/2)+.5)/width,(Math.floor(height/2)+.5)/height))
        traces.push({weight,V,gain,visibility,depthMask,centre,after:centre.map(v=>v*gain),pixel,
          eye:eye.toArray(),a:o!.a,b:o!.b,Q:o!.Q,F:o!.F,sun:light.toArray(),T:fixture?.T??direct,
          projection:view.projection.toArray(),view:view.view.toArray(),bank:strength})
      }
      if(active)view.add(()=>{
        mesh.material=add
        renderer.render(mesh,lens.camera)
        if(fixture?.fail)throw Error('Injected post-write fault')
      })
    }
    try{
      layer(view.scene,view.depth,1-(view.far?.weight??0))
      if(view.far)layer(view.far.scene,view.far.depth,view.far.weight)
    }finally{
      u.colour.value=u.depth.value=u.state.value=null
      renderer.setRenderTarget(saved)
    }
  }
  return {draw,dispose,traces,inspect(value:boolean){inspect=value}}
}
