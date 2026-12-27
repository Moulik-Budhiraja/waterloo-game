import * as T from 'three'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Root} from './sites.ts'

// Three can return a cached terrain program without calling onBeforeCompile
// again. Keep the uniform handles with the material across tile refits.
const empty=new Float32Array(4*64)
const uniforms=new WeakMap<T.Material,{grit:{value:Float32Array},gritCount:{value:number}}>()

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
  const m=mesh.material,compile=m.onBeforeCompile,cache=m.customProgramCacheKey
  const values=uniforms.get(m)??{grit:{value:empty},gritCount:{value:0}}
  values.grit.value=frames
  values.gritCount.value=count
  uniforms.set(m,values)
  m.customProgramCacheKey=()=>cache.call(m)+'-grit-'+capacity
  m.onBeforeCompile=(shader,renderer)=>{
   compile.call(m,shader,renderer)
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
  remove.push(()=>{
   values.gritCount.value=0
   values.grit.value=empty
   m.onBeforeCompile=compile;m.customProgramCacheKey=cache;m.needsUpdate=true
  })
 }
 return ()=>remove.forEach(fn=>fn())
}
