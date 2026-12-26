import * as T from 'three'
import type {Host} from '../exposure-and-tonemapping/binding.ts'
import type {Glare} from '../exposure-and-tonemapping/index.ts'
import {clamp,type RGB} from '../sky-and-atmosphere/optics.ts'
import {layers} from '../fog-and-mist/field.ts'
import {column,type Column} from './column.ts'
import {panes} from './panes.ts'
import {casters} from './casters.ts'
import {optics,radial} from './optics.ts'

export type Fixture={sun?:RGB,T?:RGB,U?:number,gain?:number,plane?:T.WebGLRenderTarget,fail?:boolean,column?:Column,probe?:[number,number]}
type Source={glass:T.Material[],uniforms:Record<string,T.IUniform>,sun:RGB,T:RGB,strength:number,ground:(x:number,z:number)=>number}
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
uniform float weight;
varying float columnGain;
varying vec3 direction,energy;
void main(){
  vec4 p=inverseProjection*vec4(position.xy,0.,1.);
  direction=mat3(world)*p.xyz;
  float sum=0.;
  for(int i=0;i<32;i++)sum+=texelFetch(samplesMap,ivec2(i,0),0).r;
  columnGain=weight*texelFetch(samplesMap,ivec2(0),0).a;
  energy=power*(sum/32.)*columnGain;
  gl_Position=vec4(position.xy,0.,1.);
}`
export function pipeline(host:Host,source:()=>Source,fixture?:Fixture){
  const {renderer,lens}=host
  const gl=renderer.getContext()
  if(renderer.capabilities.maxTextures<5||!renderer.capabilities.maxVertexTextures)throw Error('Missing aperture samplers')
  const map=new T.WebGLRenderTarget(32,1,{type:T.FloatType,depthBuffer:false,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  map.texture.name='Solar aperture'
  const points=Array.from({length:32},()=>new T.Vector3())
  const u={sheets:{value:null as T.Texture|null},hasGlass:{value:false},columnEdges:{value:0},
    columnFloor:{value:new T.Vector2()},columnWall:{value:new Float32Array(256)},march:{value:false},forced:{value:false},diagnostic:{value:false},probe:{value:new T.Vector2()},
    pocket:{value:new T.Vector4()},adjacent:{value:new T.Vector4()},openCentre:{value:0},
    weight:{value:1},H:{value:0},toCaster:{value:new T.Matrix4()},metre:{value:new T.Vector2()},
    casters:{value:null as T.Texture|null},points:{value:points},colour:{value:null as T.Texture|null},depth:{value:null as T.Texture|null},
    state:{value:null as T.Texture|null},overrideGain:{value:-1},samplesMap:{value:map.texture},
    inverseProjection:{value:new T.Matrix4()},world:{value:new T.Matrix4()},power:{value:new T.Vector3()},light:{value:new T.Vector3()}}
  const gather=new T.ShaderMaterial({uniforms:u,vertexShader:lens.grade.vertexShader,fragmentShader:aperture,
    depthWrite:false,depthTest:false,toneMapped:false})
  // Both passes read the same live aperture texture. Cloning the material
  // would try to clone a render target and discard its texture binding.
  const shaft=(blending:T.Blending)=>new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:column,
    depthWrite:false,depthTest:false,toneMapped:false,transparent:true,blending,blendSrc:T.OneFactor,blendDst:T.OneFactor})
  const add=shaft(T.CustomBlending),diagnostic=shaft(T.NoBlending)
  const mesh=new T.Mesh(lens.pass.geometry,gather)
  mesh.frustumCulled=false
  const shadows=casters(host,mesh),windows=panes(host)
  let trace:T.WebGLRenderTarget|undefined
  const before=renderer.getRenderTarget()
  function dispose(){windows.dispose();shadows.dispose();trace?.dispose();diagnostic.dispose();map.dispose();gather.dispose();add.dispose()}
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
    const {sun,T:direct,strength,ground,uniforms,glass}=source()
    for(const key of ['bankGrid','bankOffset','bankMix','bankStrength','airM','time','wind','cloudiness','replaceClouds','skyTex'])
      add.uniforms[key]=uniforms[key]
    const o=optics(view.view,view.projection,fixture?.sun??sun,fixture?.T??direct)
    if(!o||!view.sun.every(Number.isFinite)||!Math.hypot(...view.sun))return
    const {width,height}=view.depth.image
    if(!width||!height)return
    const active=o.scale.some(v=>v>0)
    const test=fixture?.column
    const shafts=!!test||(!fixture?.plane&&o.a>0&&o.b<120&&uniforms.airM?.value>0)
    if(!active&&!inspect&&!shafts)return
    u.H.value=clamp(o.a/2)
    u.forced.value=!!test
    if(test){
      u.pocket.value.set(test.end,test.albedo,test.pane,test.U)
      u.adjacent.value.fromArray(test.neighbours)
      u.openCentre.value=test.centre
    }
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
      u.power.value.fromArray(o!.scale)
      u.weight.value=weight
      const caster=shafts&&!test&&scene.name!=='Exposure/flight'?shadows.prepare(o!):undefined
      u.columnEdges.value=0
      if(caster){
        // Read the occupied-room polygon from the same draw as the
        // atmosphere's surface shader. Never mutate its uniforms.
        for(const {material} of renderer.renderLists.get(host.scene,0).opaque){
          const props=renderer.properties.get(material) as {uniforms?:Record<string,T.IUniform>}
          const room=props.uniforms
          if(!room?.columnEdges)continue
          u.columnEdges.value=room.columnEdges.value
          if(u.columnEdges.value){
            u.columnWall.value.set(room.columnWall.value)
            u.columnFloor.value.copy(room.columnFloor.value)
          }
          break
        }
      }
      u.sheets.value=caster?windows.draw(glass,depth,o!.world,view.projection):null
      u.hasGlass.value=!!u.sheets.value
      mesh.material=gather
      renderer.setRenderTarget(map)
      renderer.render(mesh,lens.camera)
      u.march.value=!!test||!!caster?.map
      if(caster?.map){
        u.casters.value=caster.map.texture
        u.toCaster.value.copy(caster.matrix)
        const c=caster.camera
        u.metre.value.set(1/(c.right-c.left),1/(c.top-c.bottom))
      }
      if(inspect){
        trace??=new T.WebGLRenderTarget(32,2,{type:T.FloatType,depthBuffer:false})
        renderer.setRenderTarget(trace)
        mesh.material=diagnostic
        const uv=fixture?.probe??[(Math.floor(width/2)+.5)/width,(Math.floor(height/2)+.5)/height]
        u.probe.value.fromArray(uv)
        u.diagnostic.value=true
        try{renderer.render(mesh,lens.camera)}finally{u.diagnostic.value=false}
        const samples=new Float32Array(256)
        renderer.readRenderTargetPixels(trace,0,0,32,2,samples)
        const intervals=Array.from({length:32},(_,i)=>Array.from(samples.slice(4*i,4*i+4)))
        const shaft=Array.from(samples.slice(128,131))
        const data=new Float32Array(128)
        renderer.readRenderTargetPixels(map,0,0,32,1,data)
        const values=Array.from(data)
        const visibility=values.filter((_,i)=>i%4===0),depthMask=values.filter((_,i)=>i%4===1)
        const V=visibility.reduce((x,y)=>x+y,0)/32,gain=values[3]
        const centre=o!.scale.map(v=>v*V*weight*radial(o!.b))
        const pixel=o!.scale.map(v=>v*V*weight*o!.pixel((Math.floor(width/2)+.5)/width,(Math.floor(height/2)+.5)/height))
        traces.push({weight,uv,intervals,shaft,angle:samples[131],caster:caster?.map?.width,
          glass:u.hasGlass.value,edges:u.columnEdges.value,matrix:caster?.matrix.toArray(),aerosol:uniforms.airM?.value,V,gain,visibility,depthMask,centre,after:centre.map(v=>v*gain),pixel,
          eye:eye.toArray(),a:o!.a,b:o!.b,Q:o!.Q,F:o!.F,sun:light.toArray(),T:fixture?.T??direct,
          projection:view.projection.toArray(),view:view.view.toArray(),bank:strength})
      }
      if(active||u.march.value)view.add(()=>{
        mesh.material=add
        renderer.render(mesh,lens.camera)
        if(fixture?.fail)throw Error('Injected post-write fault')
      })
    }
    try{
      layer(view.scene,view.depth,1-(view.far?.weight??0))
      if(view.far)layer(view.far.scene,view.far.depth,view.far.weight)
    }finally{
      shadows.reset()
      u.sheets.value=u.casters.value=u.colour.value=u.depth.value=u.state.value=null
      renderer.setRenderTarget(saved)
    }
  }
  return {draw,dispose,traces,get bytes(){return 512+windows.bytes+shadows.bytes+(trace?1024:0)},inspect(value:boolean){inspect=value}}
}
