import {bankInputs,bankShader,type Bank} from '../fog-and-mist/column.ts'
import * as T from 'three'
import type {Interiors} from '../../interiors.ts'
import {inRing} from '../../geo.ts'
import {ambient,gain,type Model} from './transport.ts'
import {diffuse} from './diffuse.ts'
import {R,column,sunlight,type Point} from './optics.ts'

// Restrict the local integral to the eye and the current vertical extent
// of mapped surfaces (the highest surveyed roof is at 87.68 m). Factor
// out both phase functions and interpolate the remaining slowly varying
// terms between endpoint elevations. Keep range and phase per fragment.
const edges=64
export function incident(model:Model,eye:number,field:Float32Array){
  const {sun,table,m}=model,u=sun[1],scale=gain(u),fill=ambient(model)
  for(let i=0;i<2;i++){
    const end=96*i
    const dust=m*column(eye,end,1200),rho=column(eye,end,8000)
    const h=Math.max(0,.5*(eye+end))
    const beam=sunlight(h,u,m),sky=diffuse(table,h,u)
    for(let c=0;c<3;c++){
      const r=rho*R[c],ext=r+dust,k=scale[c]/ext,j=i*12+c
      field[j]=ext
      field[j+3]=beam[c]*k*r*.05968310366
      field[j+6]=beam[c]*k*.9*dust*.02864788976
      field[j+9]=sky[c]*k*(r+.9*dust)+fill[c]
    }
  }
}

const vertex='varying vec3 columnDelta;\n'
const shader=vertex+bankShader+`
uniform vec3 columnLight[8],columnSun;
uniform float columnPlane;
uniform int columnEdges;
uniform vec4 columnWall[${edges}];
uniform vec2 columnFloor;

// The first boundary of the occupied polygon along this ray. Real walls,
// floors, panes and doors still depth-test independently of these bounds.
float exteriorStart(vec3 v){
  float t=0.;
  if(columnPlane> -1.e5&&v.y>.00001)
    t=clamp((columnPlane-cameraPosition.y)/v.y,0.,1.);
  #ifdef COLUMN_ROOM
  if(columnEdges>0){
    t=1.;
    if(abs(v.y)>.00001)t=min(t,((v.y>0.?columnFloor.y:columnFloor.x)-cameraPosition.y)/v.y);
    for(int i=0;i<columnEdges;i++){
      vec4 wall=columnWall[i];
      vec2 a=wall.xy-cameraPosition.xz;
      vec2 n=vec2(wall.w,-wall.z);
      float det=dot(v.xz,n);
      if(abs(det)<1.e-8)continue;
      float s=dot(a,n)/det,u=dot(a,vec2(v.z,-v.x))/det;
      if(s>=0.&&u>=0.&&u<=1.)t=min(t,s);
    }
  }
  #endif
  return clamp(t,0.,1.);
}
vec3 throughAir(vec3 light){
  vec3 v=columnDelta;
  float d=length(v);
  float t=exteriorStart(v);
  float f=clamp((cameraPosition.y+v.y)/96.,0.,2.);
  vec3 ext=mix(columnLight[0],columnLight[4],f);
  vec3 tau=ext*(d*(1.-t));
  vec3 pass=exp(-min(tau,vec3(80.)));
  if(bankStrength>0.&&d>.00001){
    vec3 dir=v/d;
    vec2 span=bankSpan(cameraPosition,dir,t*d,d);
    if(span.y>span.x){
      float cosine=clamp(dot(dir,columnSun),-1.,1.);
      float lob=inversesqrt(1.64-1.6*cosine);
      vec3 phase=vec3(1.+cosine*cosine,lob*lob*lob,1.);
      vec3 base=mat3(columnLight[1],columnLight[2],columnLight[3])*phase;
      vec3 T=exp(-ext*(span.x-t*d)),I=(1.-T)*base;
      bankMarch(cameraPosition,dir,span,ext,base,T,I);
      vec3 tail=exp(-ext*(d-span.y));
      #ifdef COLUMN_ADDITIVE
        return T*tail*light;
      #else
        return I+T*((1.-tail)*base+tail*light);
      #endif
    }
  }
  #ifdef COLUMN_ADDITIVE
    return pass*light;
  #else
    float mu=clamp(dot(v,columnSun)/max(d,.000001),-1.,1.);
    float g=inversesqrt(1.64-1.6*mu);
    vec3 phase=vec3(1.+mu*mu,g*g*g,1.);
    vec3 nearSource=mat3(columnLight[1],columnLight[2],columnLight[3])*phase;
    vec3 highSource=mat3(columnLight[5],columnLight[6],columnLight[7])*phase;
    vec3 removed=mix(1.-pass,tau*(1.-.5*tau),lessThan(tau,vec3(.001)));
    return pass*light+removed*mix(nearSource,highSource,f);
  #endif
}
`

type Program=Parameters<T.Material['onBeforeCompile']>[0]
const project='#include <project_vertex>',tone='#include <tonemapping_fragment>',encode='#include <colorspace_fragment>'
const atEnd=(s:string,code:string)=>s.slice(0,s.lastIndexOf('}'))+'\n'+code+'\n}'

// Run last, after all owners (including wind, coatings and coverage).
// For custom world shaders such as the fountain recover the actual view
// vector from the final homogeneous position, including billboarding.
export function extendColumn(s:Program,additive:boolean){
  const vs=s.vertexShader
  const point=vs.includes('varying vec3 vPoint;')
  const view=vs.includes('varying vec3 vViewPosition;')
  const delta=point?'(vPoint-cameraPosition)':'(-vViewPosition*mat3(viewMatrix))'
  s.vertexShader='#undef USE_FOG\n'+(point||view?vs:vertex+(vs.includes(project)?vs.replace(project,project+`
    columnDelta=mvPosition.xyz*mat3(viewMatrix);`):atEnd(vs,`
    vec2 xy=(gl_Position.xy+gl_Position.w*projectionMatrix[2].xy)/
      vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
    columnDelta=vec3(xy,-gl_Position.w)*mat3(viewMatrix);`)))
  const fs=s.fragmentShader.replace('#include <fog_fragment>','')
  const at=fs.includes(tone)?tone:encode
  const apply='gl_FragColor.rgb=throughAir(gl_FragColor.rgb);'
  const header=point||view?shader.replace(vertex,'#define columnDelta '+delta+'\n'):shader
  const body=fs.includes(at)?fs.replace(at,apply+'\n'+at):atEnd(fs,apply)
  s.fragmentShader='#undef USE_FOG\n#define VIEW_COLUMN\n'+(additive?'#define COLUMN_ADDITIVE\n':'')+
    body.replace(/void\s+main\s*\(/,header+'\n$&')
}

export function columnUniforms(rooms:Interiors){
  const bank=bankInputs()
  const uniforms={...bank.uniforms,
    columnSun:{value:new T.Vector3()},
    columnLight:{value:new Float32Array(24)},columnEdges:{value:0},
    columnWall:{value:new Float32Array(4*edges)},columnFloor:{value:new T.Vector2()},
    columnPlane:{value:-1.e6}
  }
  let previous=''
  function prepare(model:Model,p:Point){
    const key=[model.m,model.sun[1],model.cloud,p.y].join('/')
    if(previous!==key){
      incident(model,p.y,uniforms.columnLight.value)
      previous=key
    }
    uniforms.columnSun.value.fromArray(model.sun)
    uniforms.columnEdges.value=0
    const r=rooms.active
    if(!r||p.y<r.y||p.y>r.y+r.h)return
    const rings=[r.outer,...(r.annexes??[]),...r.holes].map(ring=>ring.map(pt=>r.world(...pt)))
    const shell=rings.slice(0,rings.length-r.holes.length).find(ring=>inRing(p.x,p.z,ring))
    const holes=rings.slice(rings.length-r.holes.length)
    if(!shell||holes.some(h=>inRing(p.x,p.z,h)))return
    uniforms.columnFloor.value.set(r.y,r.y+r.h)
    for(const polygon of [shell,...holes])for(let j=0;j<polygon.length;j++){
      if(uniforms.columnEdges.value===edges)return
      const [x,z]=polygon[j],[u,v]=polygon[(j+1)%polygon.length]
      uniforms.columnWall.value.set([x,z,u-x,v-z],4*uniforms.columnEdges.value++)
    }
  }
  return {uniforms,prepare,bank}
}

// Scope the compiler to this renderer and this world. Install it for the
// duration of a draw only, so late imports and replaced owner compilers
// are covered without becoming part of their own saved hook chains.
export function surfaces(renderer:T.WebGLRenderer,scene:T.Scene,sky:T.Mesh,rooms:Interiors){
  const {uniforms,prepare,bank}=columnUniforms(rooms)
  const worlds=new WeakSet([scene])
  const direct=renderer.renderBufferDirect
  const tag='-view-column-v3'
  const seen=new WeakSet<T.Material>(),compiled=new Set<WeakRef<T.Material>>()
  let active=false
  const probe={value:0}
  const inspection:{classify?:(o:T.Object3D)=>number,probe:typeof probe}={probe}
  // Keep the owner's key lazy. Many owner keys stringify the compiler,
  // and one material may be submitted hundreds of times in one view.
  function hooks(m:T.Material,suffix:string,indoor:boolean,additive:boolean,kind:number){
    if(!seen.has(m)){
      seen.add(m)
      compiled.add(new WeakRef(m))
      if(compiled.size%512===0)for(const ref of compiled)if(!ref.deref())compiled.delete(ref)
    }
    const key=m.customProgramCacheKey,compile=m.onBeforeCompile
    const bound:typeof compile=(shader,r)=>{
      compile.call(m,shader,r)
      shader.uniforms={...shader.uniforms,...uniforms}
      extendColumn(shader,additive)
      if(indoor)shader.fragmentShader='#define COLUMN_ROOM\n'+shader.fragmentShader
      if(kind){
        if(kind===4){
          shader.vertexShader='attribute float skyPart; flat varying float partNumber;\n'+
            atEnd(shader.vertexShader,'partNumber=skyPart;')
          shader.fragmentShader='flat varying float partNumber;\n'+shader.fragmentShader
        }
        shader.uniforms.columnProbe=probe
        shader.fragmentShader='uniform float columnProbe;\n'+shader.fragmentShader.replace(
          'gl_FragColor.rgb=throughAir(gl_FragColor.rgb);',`
          if(columnProbe==1.)gl_FragColor=vec4(columnDelta,${kind===4?'partNumber':kind+'.'});
          else if(columnProbe!=2.){
            if(columnProbe==3.||columnProbe==4.)gl_FragColor=vec4(vec3(columnProbe-3.),1.);
            gl_FragColor.rgb=throughAir(gl_FragColor.rgb);
          }`)
      }
    }
    function cache(){
      m.onBeforeCompile=compile
      try{return key.call(m)+suffix}finally{m.onBeforeCompile=bound}
    }
    return {key,compile,suffix,cache,bound}
  }
  type Finish=T.Material&{cityFinish?:string,fixturesOnly?:(o:T.Object3D)=>boolean,roomFinishes?:(o:T.Object3D)=>boolean}
  type Item={material:Finish,object:T.Mesh}
  // Link the first visible terrain and building programs together. The
  // first uniform lookup can otherwise wait for each one in succession.
  // Use the same short-lived air binding as a draw. A bare compiler here
  // would produce a second program without atmospheric scattering.
  function link(device:T.WebGLRenderer,camera:T.Camera,opaque:Item[],get:(m:T.Material,s:T.Scene,o:T.Mesh)=>void){
    if(!active||device!==renderer||scene.overrideMaterial||!(camera instanceof T.PerspectiveCamera)||
      inspection.classify||!renderer.extensions?.has?.('KHR_parallel_shader_compile'))return false
    const linked=new Set<string>(),indoor=uniforms.columnEdges.value>0
    for(const {material:m,object:o} of opaque){
      if(!m.cityFinish||!o.layers.test(camera.layers)||m.blending!==T.NormalBlending)continue
      const key=m.cityFinish+(o instanceof T.InstancedMesh?'#':'')+(m.fixturesOnly?.(o)?'fixture':m.roomFinishes?.(o)?'room':'')
      if(linked.has(key))continue
      linked.add(key)
      const v=hooks(m,tag+(indoor?'-room':'')+'-lit-0',indoor,false,0)
      m.customProgramCacheKey=v.cache
      m.onBeforeCompile=v.bound
      try{get(m,scene,o)}
      finally{m.customProgramCacheKey=v.key;m.onBeforeCompile=v.compile}
    }
    return linked.size>0
  }
  const world=scene as T.Scene&{linkCity?:typeof link}
  world.linkCity=link
  const variants=new WeakMap<T.Material,ReturnType<typeof hooks>>()
  const draw:typeof direct=function(c,s,g,m,o,group){
    if(!worlds.has(s)||s.overrideMaterial||!(c instanceof T.PerspectiveCamera)||o===sky||
      m===sky.material||m instanceof T.MeshDepthMaterial||m instanceof T.MeshDistanceMaterial||m instanceof T.RawShaderMaterial)
      return direct.call(renderer,c,s,g,m,o,group)
    const props=renderer.properties.get(m) as {currentProgram?:{cacheKey:string},uniforms?:Record<string,T.IUniform>}
    const kind=inspection.classify?.(o)??0
    const additive=m.blending===T.AdditiveBlending
    const indoor=uniforms.columnEdges.value>0
    const suffix=tag+(indoor?'-room':'')+(additive?'-add':'-lit')+'-'+kind
    if(active?!props.currentProgram?.cacheKey.endsWith(suffix):props.currentProgram?.cacheKey.includes(tag))m.needsUpdate=true
    if(!active)return direct.call(renderer,c,s,g,m,o,group)
    // Three retains the last uniform map across previously cached programs.
    if(props.uniforms&&props.uniforms.columnLight!==uniforms.columnLight)
      props.uniforms={...props.uniforms,...uniforms}
    if(kind&&props.uniforms)props.uniforms.columnProbe=probe
    let variant=variants.get(m)
    if(!variant||variant.suffix!==suffix||variant.key!==m.customProgramCacheKey||variant.compile!==m.onBeforeCompile){
      variant=hooks(m,suffix,indoor,additive,kind)
      variants.set(m,variant)
    }
    m.customProgramCacheKey=variant.cache
    m.onBeforeCompile=variant.bound
    try{direct.call(renderer,c,s,g,m,o,group)}
    finally{m.customProgramCacheKey=variant.key;m.onBeforeCompile=variant.compile}
  }
  renderer.renderBufferDirect=draw
  // Compile the overview with the same temporary outdoor hooks as its
  // first draw. The sheet owns its three Lambert materials. Meshes that will
  // join another scene take its lights.
  function linkFlight(sheet:T.Scene,camera:T.PerspectiveCamera,target?:T.Scene){
    if(!active||inspection.classify||uniforms.columnEdges.value||!renderer.extensions.has('KHR_parallel_shader_compile'))return false
    const restore=new Map<T.Material,ReturnType<typeof hooks>>()
    const fog=sheet.fog
    try{
      sheet.fog=null
      for(const o of sheet.children){
        if(!(o instanceof T.Mesh))continue
        const m=o.material
        if(!(m instanceof T.MeshLambertMaterial)||restore.has(m))continue
        const v=hooks(m,tag+'-lit-0',false,false,0)
        restore.set(m,v)
        m.customProgramCacheKey=v.cache
        m.onBeforeCompile=v.bound
      }
      renderer.compile(sheet,camera,target)
    }finally{
      sheet.fog=fog
      for(const [m,v] of restore){m.customProgramCacheKey=v.key;m.onBeforeCompile=v.compile}
    }
    return true
  }
  return {worlds,uniforms,inspection,linkFlight,
    bind(model?:Model,p?:Point,medium?:Bank){
      bank.bind(medium,model,p)
      active=!!model
      if(model&&p)prepare(model,p)
    },
    stop(){
      active=false
      if(world.linkCity===link)delete world.linkCity
      if(renderer.renderBufferDirect===draw)renderer.renderBufferDirect=direct
      // The next unbound draw must not reuse the last physical program.
      for(const ref of compiled){
        const material=ref.deref()
        if(material)material.needsUpdate=true
      }
      compiled.clear()
    }}
}
