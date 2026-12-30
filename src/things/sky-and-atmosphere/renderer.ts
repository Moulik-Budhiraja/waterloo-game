import {bindings} from '../clouds/binding.ts'
import {shader as cloudShader,uniforms as cloudUniforms} from '../clouds/shader.ts'
import {bankInputs} from '../fog-and-mist/column.ts'
import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import {size} from './diffuse.ts'
import type {Atmosphere,Frame} from './service.ts'
import {ambient,gain,type Model,type Ray} from './transport.ts'
import {rgb,type RGB} from './optics.ts'
import {screenVertex,scatter,tableFragment} from './shader.ts'
import {recovery,type Timer} from './recovery.ts'

export type Mode='full'|'automatic'|'constrained'|'analytic'|'original'
const width=191,halfWidth=96,height=108
const half=T.DataUtils.toHalfFloat
function texture(w:number,h:number){
  const tex=new T.DataTexture(new Uint16Array(w*h*4),w,h,T.RGBAFormat,T.HalfFloatType)
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.generateMipmaps=false
  return tex
}
function target(w:number,h:number){
  return new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false,generateMipmaps:false})
}
function checked(renderer:T.WebGLRenderer,material:T.Material){
  const gl=renderer.getContext()
  const props=renderer.properties.get(material) as {currentProgram?:{program:WebGLProgram}}
  if(!props.currentProgram||!gl.getProgramParameter(props.currentProgram.program,gl.LINK_STATUS))
    throw Error('Atmosphere shader link failed')
}
function triangle(){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  return geometry
}
type Job={resolve:()=>void,reject:(e:Error)=>void}
export function rendererSky(renderer:T.WebGLRenderer,gfx:Graphics,scene:T.Scene,clock:Timer){
  const {air,sky}=gfx,legacy=sky.material as T.ShaderMaterial
  const previous=air.skyChanged,fog=scene.fog
  const backup={fog:new T.Color(),sun:new T.Vector3(),moon:new T.Vector3(),phase:0,cloud:0,high:new T.Color(),low:new T.Color(),glow:new T.Color()}
  function save(){
    previous?.()
    if(fog)backup.fog.copy(fog.color)
    backup.sun.copy(air.toSun.value);backup.moon.copy(air.toMoon.value)
    backup.phase=air.moonPhase.value;backup.cloud=air.cloudiness.value
    backup.high.copy(air.highSky.value);backup.low.copy(air.lowSky.value);backup.glow.copy(air.sunGlow.value)
  }
  save()
  air.skyChanged=save
  const photo=gfx.textures.sky
  const geometry=triangle(),camera=new T.OrthographicCamera()
  const diffuse=texture(size,size)
  const bank=bankInputs()
  const uniforms={...bank.uniforms,
    ...legacy.uniforms,...cloudUniforms(),toSun:air.toSun,airDiffuse:{value:diffuse},airTable:{value:null as T.Texture|null},
    airM:{value:0},airGain:{value:new T.Vector3()},airHeight:{value:0},airFill:{value:new T.Vector3()},airGround:{value:new T.Vector3()},
    species:{value:new T.Vector2(1,1)},isolateSky:{value:0},replaceClouds:{value:0}
  }
  const variant=(flag:string)=>new T.ShaderMaterial({vertexShader:legacy.vertexShader,fragmentShader:legacy.fragmentShader,
    side:T.BackSide,depthWrite:false,toneMapped:false,uniforms,defines:{[flag]:1}})
  const analytic=variant('AIR_ANALYTIC'),lookup=variant('AIR_TABLE')
  const pass=new T.ShaderMaterial({uniforms,vertexShader:screenVertex,fragmentShader:tableFragment,depthTest:false,depthWrite:false})
  const mesh=new T.Mesh(geometry,pass)
  const eye={value:new T.Vector3()}
  const mirror=new T.ShaderMaterial({uniforms:{...uniforms,cloudEye:eye},vertexShader:screenVertex,
    depthTest:false,depthWrite:false,fragmentShader:cloudShader+`
    uniform sampler2D airTable;
    uniform vec3 cloudEye;
    void main(){
      vec2 uv=gl_FragCoord.xy/vec2(191.,108.);
      float row=(gl_FragCoord.y-.5)/107.,lon=(gl_FragCoord.x-95.5)*.03306939635;
      float q=(row-.28)/(row<.28?.28:.72),lat=1.570796327*q*abs(q);
      vec3 dir=vec3(cos(lon)*cos(lat),sin(lat),sin(lon)*cos(lat));
      gl_FragColor=vec4(vapourSky(texture2D(airTable,uv).rgb,cloudEye,dir),1.);
    }`})
  const reflected=new T.Mesh(geometry,mirror)
  reflected.frustumCulled=false
  let reflection:T.WebGLRenderTarget|undefined,mirrorKey=''
  mesh.frustumCulled=false
  let mode:Mode='automatic',held=false,job:Job|undefined,obsolete:Job|undefined
  let layerMap:ReturnType<typeof texture>|undefined,uploaded:Float32Array|undefined
  let key='',refreshes=0,draws=0,active=true,analyticOK=false,allocated=0,peak=0
  let columns=halfWidth
  const bytes=()=>8*(size*size+height*(columns*allocated+width*Number(!!layerMap)))
  function legacyView(){
    air.reflectionKey=''
    sky.material=legacy
    if(fog)fog.color.copy(backup.fog)
    air.toSun.value.copy(backup.sun);air.toMoon.value.copy(backup.moon)
    air.moonPhase.value=backup.phase;air.cloudiness.value=backup.cloud
    air.highSky.value.copy(backup.high);air.lowSky.value.copy(backup.low);air.sunGlow.value.copy(backup.glow)
    air.reflectionMap.value=photo;air.physicalSky.value=0
    uniforms.airTable.value=null
  }
  function renderTo(output:T.WebGLRenderTarget,object:T.Mesh){
    const saved=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
    try{
      renderer.setRenderTarget(output)
      const gl=renderer.getContext()
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Sky target incomplete')
      renderer.render(object,camera)
    }finally{renderer.setRenderTarget(saved,face,mip)}
  }
  const life=recovery(async signal=>{
    key=''
    if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))return null
    const output=target(columns,height)
    let live=true
    allocated++;peak=Math.max(peak,bytes())
    function dispose(){
      if(!live)return
      live=false;allocated--;output.dispose()
    }
    signal.addEventListener('abort',dispose,{once:true})
    try{
      renderer.initRenderTarget(output)
      // No asynchronous Three.js polling after disposal. A synchronous link
      // check is sufficient for the one small table pass.
      renderer.compile(mesh,camera)
      checked(renderer,pass)
      const test=new T.Mesh(geometry,lookup)
      renderer.compile(test,camera)
      checked(renderer,lookup)
      if(held)await new Promise<void>((resolve,reject)=>{
        job={resolve,reject}
        signal.addEventListener('abort',()=>{obsolete=job;job=undefined},{once:true})
      })
      signal.throwIfAborted()
      return {output,dispose}
    }catch(error){dispose();throw error}
  },clock)
  function lost(){mirrorKey='';legacyView();uploaded=undefined;analyticOK=false;life.lost()}
  function restore(){if(active){held=false;life.retry()}}
  const canvas=renderer.domElement
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',restore)
  function upload(model:Model,h:number){
    if(model.table!==uploaded){
      const data=diffuse.image.data
      for(let i=0;i<data.length;i++)data[i]=half(model.table[i])
      diffuse.needsUpdate=true
      uploaded=model.table
    }
    uniforms.airHeight.value=h
    uniforms.airM.value=model.m
    uniforms.airGround.value.fromArray(model.ground!)
    uniforms.airGain.value.fromArray(gain(model.sun[1]))
    uniforms.airFill.value.fromArray(ambient(model))
    uniforms.species.value.set(Number(model.rayleigh!==false),Number(model.mie!==false))
  }
  // Extension readers are arbitrary CPU functions of ray and distance.
  // Sample them only on registration, movement or revision change.
  function layered(world:Atmosphere,frame:Frame,model:Model,skip?:string){
    const tex=layerMap??=texture(width,height)
    peak=Math.max(peak,bytes())
    for(let y=0;y<height;y++){
      const t=y/(height-1)-.28,q=t/(t<0?.28:.72),a=Math.PI*.5*q*Math.abs(q)
      for(let x=0;x<width;x++){
        const lon=(x/(width-1)-.5)*Math.PI*2
        const dir:RGB=[Math.cos(a)*Math.cos(lon),Math.sin(a),Math.cos(a)*Math.sin(lon)]
        const value=world.sky(frame,dir,model,skip)
        for(let c=0;c<3;c++)tex.image.data[(y*width+x)*4+c]=half(Math.min(65504,value[c]))
      }
    }
    tex.needsUpdate=true
    return tex
  }
  function bind(world:Atmosphere,frame:Frame){
    if(!active)return false
    if(mode==='original'||life.status.mode==='original'){legacyView();return false}
    const model=world.profile(frame),{sun,origin}=frame
    air.toSun.value.fromArray(sun);air.toMoon.value.fromArray(frame.moonDirection)
    air.moonPhase.value=frame.moonPhase;air.cloudiness.value=frame.cloud
    air.highSky.value.fromArray(frame.zenith);air.lowSky.value.fromArray(frame.horizon)
    air.sunGlow.value.fromArray(frame.direct)
    upload(model,origin.y)
    bank.bind(world.providers.bank,model,origin)
    const clouds=bindings.get(renderer)
    const enabled=!!clouds?.bind(frame,model)
    if(clouds){
      Object.assign(uniforms,clouds.uniforms)
      Object.assign(mirror.uniforms,clouds.uniforms)
    }
    uniforms.vapourActive.value=Number(enabled)
    const other=world.providers.count-Number(!!clouds&&world.providers.has('clouds'))
    const cpu=world.providers.cpuCount-Number(!!clouds&&world.providers.has('clouds'))
    air.reflectionKey=[enabled?clouds?.version():'',frame.generation,...sun,...frame.moonDirection,frame.moonPhase,frame.cloud,
      model.m,world.providers.version,air.flash.value].join('/')
    uniforms.replaceClouds.value=Number(enabled||(!clouds&&world.providers.has('clouds')))
    const output=life.resource?.output
    let map:T.Texture|undefined
    if(!cpu&&layerMap){layerMap.dispose();layerMap=undefined}
    if(output){
      // With no azimuthal layers the air column is symmetric about the
      // solar meridian. Fold the lookup there without moving any samples.
      const fold=mode!=='full'&&!other&&!enabled
      const horizontal=Math.hypot(sun[0],sun[2])
      if(horizontal>1e-8&&!other&&!enabled)air.airBasis.value.set(sun[0]/horizontal,sun[2]/horizontal)
      else air.airBasis.value.set(1,0)
      air.airFold.value=Number(fold)
      columns=fold?halfWidth:width
      if(output.width!==columns){output.setSize(columns,height);peak=Math.max(peak,bytes());key=''}
      // World direction parameterisation excludes projection and horizontal
      // translation unless a local layer consumes them.
      const next=[...sun,model.m,frame.cloud,origin.y,world.providers.version,
        enabled,...(other?[frame.revision,origin.x,origin.z]:[])].join('/')
      try{
        if(key!==next){
          if(cpu)layered(world,frame,model,clouds?'clouds':undefined)
          else {renderTo(output,mesh);draws++}
          key=next;refreshes++
        }
        map=layerMap??output.texture
      }catch(error){
        life.invalid(String(error))
      }
    }
    air.physicalSky.value=Number(!!map)
    air.reflectionMap.value=map??photo
    uniforms.airTable.value=map??null
    if(enabled&&map){
      const next=[key,air.reflectionKey,origin.x,origin.y,origin.z].join('/')
      if(next!==mirrorKey){
        eye.value.set(origin.x,origin.y,origin.z)
        reflection??=target(width,height)
        renderTo(reflection,reflected)
        mirrorKey=next
      }
      air.reflectionMap.value=reflection!.texture
    }else if(reflection){reflection.dispose();reflection=undefined;mirrorKey=''}
    sky.material=map&&mode!=='analytic'?lookup:analytic
    if(!analyticOK){
      try{
        const test=new T.Mesh(geometry,analytic)
        renderer.compile(test,camera)
        checked(renderer,analytic)
        analyticOK=true
      }catch(error){life.lost(String(error));legacyView()}
    }
    return sky.material!==legacy
  }
  function probe(model:Model,path:Ray){
    const {dir,h,length,spherical}=path
    const saved=air.toSun.value.clone(),height=uniforms.airHeight.value,m=uniforms.airM.value
    const species=uniforms.species.value.clone(),scale=uniforms.airGain.value.clone(),fill=uniforms.airFill.value.clone()
    const previous=uploaded,ground=uniforms.airGround.value.clone()
    const material=new T.ShaderMaterial({uniforms:{...uniforms,probeDir:{value:dir},probeDistance:{value:length},
      probeSky:{value:spherical}},vertexShader:screenVertex,depthTest:false,depthWrite:false,
      fragmentShader:`uniform vec3 toSun,probeDir; uniform float probeDistance; uniform bool probeSky;
      ${scatter}
      void main(){
        vec3 T,I;
        airColumn(probeDir,airHeight,probeDistance,probeSky,T,I);
        gl_FragColor=vec4(gl_FragCoord.x<1.?T:I,1.);
      }`})
    const output=target(2,1),quad=new T.Mesh(geometry,material)
    quad.frustumCulled=false
    try{
      air.toSun.value.fromArray(model.sun);upload(model,h)
      renderTo(output,quad);checked(renderer,material)
      const data=new Uint16Array(8)
      renderer.readRenderTargetPixels(output,0,0,2,1,data)
      return {T:rgb(i=>T.DataUtils.fromHalfFloat(data[i])),I:rgb(i=>T.DataUtils.fromHalfFloat(data[i+4]))}
    }finally{
      output.dispose();material.dispose()
      if(previous&&previous!==uploaded)upload({...model,table:previous},height)
      air.toSun.value.copy(saved);uniforms.airHeight.value=height;uniforms.airM.value=m
      uniforms.species.value.copy(species);uniforms.airGain.value.copy(scale);uniforms.airFill.value.copy(fill);uniforms.airGround.value.copy(ground)
    }
  }
  function stop(){
    if(!active)return
    active=false
    canvas.removeEventListener('webglcontextlost',lost)
    canvas.removeEventListener('webglcontextrestored',restore)
    life.stop();legacyView()
    air.skyChanged=previous
    reflection?.dispose();mirror.dispose();analytic.dispose();lookup.dispose();pass.dispose();geometry.dispose();diffuse.dispose();layerMap?.dispose()
    layerMap=undefined;job=obsolete=undefined;uploaded=undefined
  }
  life.retry()
  return {life,bind,probe,stop,
    select(next:Mode,isolate=false){mode=next;uniforms.isolateSky.value=Number(isolate)},
    // Releasing a recording must also release any deliberately stalled
    // upload. The aborted promise can finish only for its own generation.
    releaseFaults(){
      const restart=held||life.status.event==='skyFailed'
      held=false
      if(restart&&!renderer.getContext().isContextLost())life.retry()
      obsolete?.resolve()
      obsolete=undefined
    },
    fault(name:string){
      switch(name){
        case 'hold':held=true;life.retry();break
        case 'bad-link':held=false;job?.reject(Error('Injected link failure'));job=undefined;break
        case 'deliver':job?.resolve();job=undefined;held=false;break
        case 'obsolete':obsolete?.resolve();obsolete=undefined;break
        case 'lost':lost();break
        case 'restore':restore();break
        case 'analytic':life.lost('Injected analytic failure');legacyView();break
        case 'restart':case 'retry':held=false;life.retry();break
        case 'refresh':key='';break
        default:throw RangeError('Unknown sky fault')
      }
    },
    stats(){
      const gl=renderer.getContext()
      return {...life.stats(),...life.status,mode:sky.material===legacy?'original':sky.material===lookup?'table':'analytic',
        quality:mode,allocated,bytes:active?bytes():0,peak,draws,refreshes,samplers:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),
        programs:renderer.info.programs?.length??0,sizes:active?[[size,size],...(allocated?[[columns,height]]:[])]:[]}
    }}
}
export type SkyRenderer=ReturnType<typeof rendererSky>
