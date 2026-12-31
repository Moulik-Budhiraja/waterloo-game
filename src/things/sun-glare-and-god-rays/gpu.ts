import * as T from 'three'
import type {Host} from '../exposure-and-tonemapping/binding.ts'
import type {Glare} from '../exposure-and-tonemapping/index.ts'
import {clamp,type RGB} from '../sky-and-atmosphere/optics.ts'
import {layers} from '../fog-and-mist/field.ts'
import {graphicsDetail} from '../../graphics-quality.ts'
import type {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {presentations,replay} from './replay.ts'
import type {Sample,surfaces} from './surface.ts'
import {column,horizontal,illuminate,occupancy,tileReach,tileSize,type Column} from './column.ts'
import {panes} from './panes.ts'
import {casters} from './casters.ts'
import {optics,radial} from './optics.ts'

export type Fixture={blend?:{near:number,far:number,weight:number},surface?:Sample,sun?:RGB,T?:RGB,U?:number,gain?:number,plane?:T.WebGLRenderTarget,fail?:boolean,column?:Column,probe?:[number,number]}
type Source={snow:boolean,glass:T.Material[],uniforms:Record<string,T.IUniform>,sun:RGB,T:RGB,strength:number,ground:(x:number,z:number)=>number}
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
export function pipeline(host:Host,source:()=>Source,stage:SurfaceStage,bindings:ReturnType<typeof surfaces>,fixture?:Fixture){
  const {renderer,lens}=host
  const gl=renderer.getContext()
  if(renderer.capabilities.maxTextures<8||!renderer.capabilities.maxVertexTextures)throw Error('Missing aperture samplers')
  const map=new T.WebGLRenderTarget(32,1,{type:T.FloatType,depthBuffer:false,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  map.texture.name='Solar aperture'
  const points=Array.from({length:32},()=>new T.Vector3())
  const u={layerInput:{value:-1},surfaceMask:{value:null as T.Texture|null},reflection:{value:null as T.Texture|null},
    occupied:{value:null as T.Texture|null},reach:{value:new T.Vector2()},
    blurred:{value:null as T.Texture|null},reflecting:{value:false},detached:{value:false},
    testFinish:{value:new T.Vector4()},testEye:{value:new T.Vector3()},testNormal:{value:new T.Vector3()},
    testSun:{value:new T.Vector3()},testCoverage:{value:1},focal:{value:new T.Vector2()},centre:{value:new T.Vector2()},
    sheets:{value:null as T.Texture|null},hasGlass:{value:false},columnEdges:{value:0},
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
  const lightPass=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:illuminate,
    depthWrite:false,depthTest:false,toneMapped:false})
  const mark=new T.ShaderMaterial({uniforms:u,vertexShader:lens.grade.vertexShader,fragmentShader:occupancy,
    depthWrite:false,depthTest:false,toneMapped:false})
  const filter=new T.ShaderMaterial({uniforms:u,vertexShader:lens.grade.vertexShader,fragmentShader:horizontal,
    depthWrite:false,depthTest:false,toneMapped:false})
  const mesh=new T.Mesh(lens.pass.geometry,gather)
  mesh.frustumCulled=false
  const shadows=casters(host,mesh),windows=panes(host)
  const materials=replay(host,stage,bindings)
  let frames:ReturnType<typeof presentations>|undefined,raw:T.WebGLRenderTarget|undefined,lit:T.WebGLRenderTarget|undefined
  let tiles:T.WebGLRenderTarget|undefined
  function retire(){raw?.dispose();lit?.dispose();tiles?.dispose();raw=lit=tiles=undefined}
  let trace:T.WebGLRenderTarget|undefined
  const before=renderer.getRenderTarget()
  function dispose(){frames?.stop();retire();materials.dispose();lightPass.dispose();filter.dispose();mark.dispose();windows.dispose();shadows.dispose();trace?.dispose();diagnostic.dispose();map.dispose();gather.dispose();add.dispose()}
  try{
    renderer.setRenderTarget(map)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete aperture')
    // The first turn towards nearby glazing can happen long after arrival.
    // Link its transmission pass here, without allocating a full-size target.
    for(const material of [windows.material,gather,add,lightPass,filter,mark]){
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
    const {snow,sun,T:direct,strength,ground,uniforms,glass}=source()
    for(const key of ['bankGrid','bankOffset','bankMix','bankStrength','airM','time','wind','cloudiness','replaceClouds','skyTex'])
      add.uniforms[key]=uniforms[key]
    const o=optics(view.view,view.projection,fixture?.sun??sun,fixture?.T??direct)
    if(!o||!view.sun.every(Number.isFinite)||!Math.hypot(...view.sun))return
    const {width,height}=view.depth.image
    if(!width||!height)return
    const allowed=graphicsDetail(),scale:readonly number[]=allowed.glare||fixture?o.scale:[0,0,0]
    const active=scale.some(v=>v>0)
    const test=fixture?.column
    const surface=fixture?.surface,blend=fixture?.blend
    // A full cloud blanket makes weather() exactly zero. Both light
    // shafts and the bounced light are multiplied by it, unlike the lens.
    // Keep the diagnostic and authored surface reads even when dark.
    const blocked=!inspect&&!bindings.size&&!test&&!surface&&!fixture?.fail&&
      uniforms.cloudiness?.value===1&&uniforms.replaceClouds?.value===0
    const shafts=!blocked&&!blend&&!surface&&(!!test||(allowed.shafts&&!fixture?.plane&&o.a>0&&o.b<120&&uniforms.airM?.value>0))
    const reflect=!!surface||allowed.bounce&&!blocked&&!blend&&(!test&&!fixture?.plane&&o.a>0)
    if(!active&&!inspect&&!shafts&&!reflect&&!blend)return
    if(raw&&(raw.width!==width||raw.height!==height))retire()
    const p=view.projection.elements
    u.focal.value.set(width*p[0]/2,height*p[5]/2)
    u.centre.value.set(width*(1-p[8])/2,height*(1-p[9])/2)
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
    function layer(scene:Readonly<T.Texture>,depth:Readonly<T.Texture>,weight:number,input=-1){
      if(!weight)return
      u.layerInput.value=input
      u.colour.value=fixture?.plane?.texture??scene
      u.depth.value=fixture?.plane?.depthTexture??depth
      u.state.value=view.gpu.texture
      u.power.value.fromArray(scale)
      if(surface)u.power.value.setScalar(0)
      u.weight.value=weight
      const frame=frames?.take(scene)
      const world=frame?.scene??host.scene
      const caster=(shafts||reflect)&&!test&&!surface&&frame?shadows.prepare(o!,world):undefined
      u.columnEdges.value=0
      if(caster){
        // Read the occupied-room polygon from the same draw as the
        // atmosphere's surface shader. Never mutate its uniforms.
        for(const {material} of renderer.renderLists.get(world,0).opaque){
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
      u.sheets.value=caster?windows.draw(glass,depth,o!.world,view.projection,world):null
      u.hasGlass.value=!!u.sheets.value
      mesh.material=gather
      renderer.setRenderTarget(map)
      renderer.render(mesh,lens.camera)
      u.march.value=!!test||shafts&&!!caster?.map
      if(caster?.map){
        u.casters.value=caster.map.texture
        u.toCaster.value.copy(caster.matrix)
        const c=caster.camera
        u.metre.value.set(1/(c.right-c.left),1/(c.top-c.bottom))
      }
      u.reflecting.value=!!surface||reflect&&!!caster?.map&&!!frame
      let census={},material:number[]=[],sourcePixel:number[]=[]
      if(u.reflecting.value){
        raw??=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,depthBuffer:false})
        lit??=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,depthBuffer:false})
        raw.texture.name='Solar material'
        lit.texture.name='Solar reflection'
        const pixel=(target:T.WebGLRenderTarget)=>{
          const data=new Float32Array(4),before=renderer.getRenderTarget()
          try{
            renderer.setRenderTarget(target)
            gl.readPixels(Math.floor(width/2),Math.floor(height/2),1,1,gl.RGBA,gl.FLOAT,data)
            return Array.from(data)
          }finally{renderer.setRenderTarget(before)}
        }
        u.detached.value=!!surface
        if(surface){
          u.testFinish.value.set(surface.snow,surface.glass,surface.roughness,surface.Y)
          u.testEye.value.fromArray(surface.eye)
          u.testNormal.value.fromArray(surface.normal??[0,1,0])
          u.testSun.value.fromArray(surface.sun)
          u.testCoverage.value=surface.coverage
        }else{
          census=materials.draw(world,frame!.camera,depth,light,glass,snow,raw)
          if(inspect)material=pixel(raw)
        }
        u.surfaceMask.value=raw.texture
        mesh.material=lightPass
        renderer.setRenderTarget(lit)
        renderer.render(mesh,lens.camera)
        if(inspect)sourcePixel=pixel(lit)
        u.surfaceMask.value=null
        u.reflection.value=lit.texture
        u.reach.value.set(-1,-1)
        // On snow, uniform test plates and small screens a dense filter
        // costs less than finding empty regions first.
        if(!snow&&!surface&&width*height>=250000){
          const f=u.focal.value,c=u.centre.value
          const x=tileReach(width,f.x,c.x,height,f.y,c.y),y=tileReach(height,f.y,c.y,width,f.x,c.x)
          if(x>=0&&y>=0){
            tiles??=new T.WebGLRenderTarget(Math.ceil(width/tileSize),Math.ceil(height/tileSize),{
              depthBuffer:false,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
            tiles.texture.name='Solar occupancy'
            mesh.material=mark
            renderer.setRenderTarget(tiles)
            renderer.render(mesh,lens.camera)
            u.occupied.value=tiles.texture
            u.reach.value.set(x,y)
          }
        }
        mesh.material=filter
        renderer.setRenderTarget(raw)
        renderer.render(mesh,lens.camera)
        u.occupied.value=null
        u.blurred.value=raw.texture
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
        traces.push({census,material,sourcePixel,layer:scene.name,weight,uv,intervals,shaft,angle:samples[131],caster:caster?.map?.width,
          glass:u.hasGlass.value,edges:u.columnEdges.value,matrix:caster?.matrix.toArray(),aerosol:uniforms.airM?.value,V,gain,visibility,depthMask,centre,after:centre.map(v=>v*gain),pixel,
          eye:eye.toArray(),a:o!.a,b:o!.b,Q:o!.Q,F:o!.F,sun:light.toArray(),T:fixture?.T??direct,
          projection:view.projection.toArray(),view:view.view.toArray(),bank:strength})
      }
      if(active||u.march.value||u.reflecting.value||blend)view.add(()=>{
        mesh.material=add
        renderer.render(mesh,lens.camera)
        if(fixture?.fail)throw Error('Injected post-write fault')
      })
    }
    try{
      const mix=blend?.weight??view.far?.weight??0
      if(mix<1)layer(view.scene,view.depth,1-mix,blend?.near)
      if(mix>0){
        const far=view.far??view
        layer(far.scene,far.depth,mix,blend?.far)
      }
    }finally{
      shadows.reset()
      u.surfaceMask.value=u.reflection.value=u.blurred.value=u.occupied.value=null
      u.sheets.value=u.casters.value=u.colour.value=u.depth.value=u.state.value=null
      renderer.setRenderTarget(saved)
    }
  }
  return {draw,dispose,traces,capture(){frames=presentations(host)},get bytes(){
    return 512+(raw?16*raw.width*raw.height:0)+(tiles?tiles.width*tiles.height:0)+
      windows.bytes+shadows.bytes+(trace?1024:0)
  },inspect(value:boolean){inspect=value}}
}
