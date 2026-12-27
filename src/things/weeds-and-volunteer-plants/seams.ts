import * as T from 'three'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Root} from './sites.ts'

// Three can return a cached terrain program without calling onBeforeCompile
// again. Keep the uniform handles with the material across tile refits.
const empty=new Float32Array(4*64)
const uniforms=new WeakMap<T.Material,{grit:{value:Float32Array},gritCount:{value:number}}>()

const permanent=new WeakSet<T.Material>()
function inputs(m:T.Material){
 let values=uniforms.get(m)
 if(!values){
  values={grit:{value:empty},gritCount:{value:0}}
  uniforms.set(m,values)
 }
 return values
}
function install(m:T.Material){
 const values=inputs(m),compile=m.onBeforeCompile,cache=m.customProgramCacheKey
 m.customProgramCacheKey=()=>cache.call(m)+'-grit-'+values.grit.value.length/4
 m.onBeforeCompile=(shader,renderer)=>{
  compile.call(m,shader,renderer)
  const capacity=values.grit.value.length/4
  Object.assign(shader.uniforms,values)
  shader.fragmentShader=`
   uniform vec4 grit[${capacity}];
   uniform int gritCount;
   float volunteerEdge(vec2 p,vec2 a,vec2 b){
    vec2 d=b-a;
    return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
   }
  `+shader.fragmentShader.replace('#include <lights_lambert_fragment>',`
   if(gritCount>0){
   float fissure=10.;
   float gritAA=max(.0002,length(fwidth(vPoint.xz))*.35);
   if(gritAA<.25)for(int i=0;i<gritCount;i++){
    vec2 rel=vPoint.xz-grit[i].xy;
    if(dot(rel,rel)>.81)continue;
    vec2 axis=grit[i].zw;
    float handed=sign(axis.y);
    axis.y-=3.*handed;
    vec2 q=vec2(dot(rel,axis),dot(rel,vec2(-axis.y,axis.x))*handed);
    fissure=min(fissure,volunteerEdge(q,vec2(0.),vec2(.18,.03)));
    fissure=min(fissure,volunteerEdge(q,vec2(.18,.03),vec2(.36,-.04)));
    fissure=min(fissure,volunteerEdge(q,vec2(.36,-.04),vec2(.60,.02)));
   }
   float rim=step(.004,fissure)*step(.45,fract(37.*vPoint.x+71.*vPoint.z));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0865,.0612,.0395)*(1.+.35*rim),
      (1.-smoothstep(.006-gritAA,.006+gritAA,fissure))*min(1.,.006/gritAA));
   }
   #include <lights_lambert_fragment>`)
 }
 m.needsUpdate=true
 return ()=>{m.onBeforeCompile=compile;m.customProgramCacheKey=cache;m.needsUpdate=true}
}

// Streaming can publish a tile before a plant update or during a flight.
// Give it the empty seam program up front. Replacing a hook during a refit
// would also remove the ambient light binding wrapped around it.
export function terrainSeams(m:T.Material){
 if(permanent.has(m))return
 install(m)
 permanent.add(m)
}

// Coordinates belong to the supporting terrain, before lighting. Store a
// fissure as its anchor and orthonormal frame rather than three loose lines.
// Empty and occupied tiles use the same shader, even across a page boundary.
export function seams(ground:Surfaces,roots:Root[]){
 const remove:(()=>void)[]=[]
 for(const {mesh,key} of ground.terrain?.tiles.values()??[]){
  const [u,v]=key.split('_').map(n=>Number(n)*256)
  const paths=roots.flatMap(r=>r.path&&r.hit&&Math.abs(r.x-u-128)<129&&Math.abs(r.z-v-128)<129?[r.path]:[])
  const count=paths.length,capacity=Math.max(64,T.MathUtils.ceilPowerOfTwo(count))
  const frames=count?new Float32Array(4*capacity):empty
  paths.forEach(([a,b,,d],i)=>{
   // Invert [(.18,.03),(.60,.02)] to recover the original two axes.
   const x=b[0]-a[0],z=b[1]-a[1],dx=d[0]-a[0],dz=d[1]-a[1]
   const normalX=(.03*dx-.02*x)/.0144,normalZ=(.03*dz-.02*z)/.0144
   const sign=Math.sign(normalX*z-normalZ*x)
   frames.set([a[0],a[1],normalX,normalZ+sign*3],4*i)
  })
  const m=mesh.material,values=inputs(m)
  const restore=permanent.has(m)?undefined:install(m)
  if(values.grit.value.length!==frames.length)m.needsUpdate=true
  values.grit.value=frames
  values.gritCount.value=count
  remove.push(()=>{
   if(values.grit.value.length!==empty.length)m.needsUpdate=true
   values.gritCount.value=0
   values.grit.value=empty
   restore?.()
  })
 }
 return ()=>remove.forEach(fn=>fn())
}
