import {MeshLambertMaterial,Vector2,ShaderLib} from 'three'
import {Woods} from '../../../../src/trees.ts'
import {outlook,waterlooSun} from '../../../../src/weather.ts'
import {Grid,bounds,segments,inRing} from '../../../../src/geo.ts'
import {data,plan} from '../../../../tests/world.mjs'

const air={wind:{value:new Vector2()},twilight:{value:0},snowpack:{value:0}}
const time={value:0}
export const woods=new Woods(plan,{air,time,textures:{canopy:null},material:()=>new MeshLambertMaterial()})
export const instances=[...woods.grid.cells.values()].flat()
export const sites=[[-876,456],[-770.85,1057.52],[1074,-643.57]]
export const at=([x,z])=>instances.find(t=>t.x===x&&t.z===z)
const sun=waterlooSun(Date.UTC(2026,5,21,17))
export function breeze(wind,direction){
  const c=outlook(sun,{wind,direction,code:0,rate:0,cloud:0,celsius:20})
  return [c.windX,c.windZ]
}
export const cap=Math.hypot(...breeze(180,210))

// Pin the entire material hook output. A change anywhere in the motion,
// including the order relative to the instance transform, needs a new proof.
export function shader(stand){
  const {vertexShader,fragmentShader}=ShaderLib.lambert
  const s={vertexShader,fragmentShader,uniforms:{}}
  stand.crown.material.onBeforeCompile(s,{})
  // Ice reads the resting normal and never writes the vertex position.
  const expected='varying float iceAmount;uniform vec4 fogIce;uniform vec2 breeze;uniform float age;\n'+vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 iceNormal=normal;
    #ifdef USE_INSTANCING
      mat3 iceBasis=mat3(instanceMatrix);
      iceNormal=iceBasis*(normal/max(vec3(.000001),vec3(dot(iceBasis[0],iceBasis[0]),dot(iceBasis[1],iceBasis[1]),dot(iceBasis[2],iceBasis[2]))));
    #endif
    iceNormal=normalize(mat3(modelMatrix)*iceNormal);
    iceAmount=fogIce.x*(.25+max(0.,dot(iceNormal.xz,fogIce.yz)))*.8*(1.-fogIce.w);
    vec3 anchor=instanceMatrix[3].xyz;
    float t=1.7*age+anchor.x*1.4+anchor.z;
    float h=clamp(position.y*.1,0.,1.);
    transformed.x+=h*(sin(t+position.x)*.045+sin(t*.47+position.z)*.063);
    transformed.z+=h*sin(t*1.13+position.y)*.039;
    transformed.xz+=h*h*(.022+.012*sin(t*.698+position.z))*breeze;`)
  const compact=v=>v.replace(/\s+/g,'')
  return {matches:compact(s.vertexShader)===compact(expected),bound:s.uniforms.breeze===air.wind&&s.uniforms.age===time}
}

export function vertices(stand){
  const result=[]
  for(const mesh of [stand.crown,stand.bark]){
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const h=mesh===stand.crown?Math.max(0,Math.min(1,y*.1)):0
      const dx=(.045+.063)*h,dz=.039*h,wind=(.022+.012)*cap*h*h
      const radius=Math.hypot(Math.abs(x)+dx,Math.abs(z)+dz)+wind
      result.push({i,x,y,z,h,dx,dz,wind,radius})
    }
  }
  return result.sort((a,b)=>b.radius-a.radius)
}
export function replay({x,y,z,h},anchor,age,[u,v]){
  const t=1.7*age+anchor[0]*1.4+anchor[1]
  const k=h*h*(.022+.012*Math.sin(t*.698+z))
  return [x+h*(.045*Math.sin(t+x)+.063*Math.sin(t*.47+z))+k*u,
    z+h*.039*Math.sin(t*1.13+y)+k*v]
}
export const shapes=woods.layers.map(tier=>tier.slice(0,6).map(vertices))
const special=new Map(woods.layers[0].slice(6).map(s=>[s,vertices(s)]))
export const shape=(tree,lod)=>lod===0&&tree.near?special.get(tree.near):shapes[lod][tree.type*2+tree.variant]

// For any unit world axis n, M^T n projects the actual rotated, anisotropic
// instance. Bound the two flutter components by a rectangle and weather by
// a disk. Support of the convex hull covers interiors of triangles as well.
function support(points,u,v){
  const length=Math.hypot(u,v)
  let best=0
  for(const p of points){
    if(p.radius*length<=best)break
    best=Math.max(best,p.x*u+p.z*v+p.dx*Math.abs(u)+p.dz*Math.abs(v)+p.wind*length)
  }
  return best
}
export function margin(t,lod,[ax,az],[bx,bz]){
  const x=Math.fround(t.x),z=Math.fround(t.z),dx=bx-ax,dz=bz-az
  const k=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)||0))
  const nx=ax+dx*k-x,nz=az+dz*k-z,d=Math.hypot(nx,nz)
  const points=shape(t,lod),c=Math.cos(t.turn),s=Math.sin(t.turn)
  if(!d)return -points[0].radius*Math.max(t.sx,t.sz)
  const u=(Math.fround(c*t.sx)*nx-Math.fround(s*t.sx)*nz)/d
  const v=(Math.fround(s*t.sz)*nx+Math.fround(c*t.sz)*nz)/d
  return d-support(points,u,v)
}

// Expand the search by the largest actual reach plus a reporting band.
// Any segment outside this search has at least the band's clearance.
export function district(){
  const band=3
  const reach=Math.max(...instances.map(t=>Math.max(t.sx,t.sz)))*Math.max(...[...shapes.flat(),...special.values()].map(p=>p[0].radius))+1e-3
  const blocks=new Grid(32)
  for(const b of data.blocks)blocks.addBox(b,bounds(b.p),reach+band)
  let outer=0,courtyard=0,worst={gap:Infinity}
  const sitesFound=[]
  for(const t of instances){
    const {x,z}=t,focus=sites.some(([a,b])=>a===x&&b===z)
    for(const b of blocks.at(x,z)||[]){
      const holes=b.holes??[]
      if(inRing(x,z,b.p)&&!holes.some(p=>inRing(x,z,p)))throw Error('Inside wall '+[x,z,b.id])
      for(const ring of [b.p,...holes]){
        const gaps=[Infinity,Infinity,Infinity]
        for(const [a,c] of segments(ring,true)){
          if(x<Math.min(a[0],c[0])-reach-band||x>Math.max(a[0],c[0])+reach+band||
             z<Math.min(a[1],c[1])-reach-band||z>Math.max(a[1],c[1])+reach+band)continue
          if(ring===b.p)outer++
          else courtyard++
          for(let lod=0;lod<3;lod++){
            const gap=margin(t,lod,a,c)
            gaps[lod]=Math.min(gaps[lod],gap)
            if(gap<worst.gap)worst={x,z,id:b.id,lod,gap,a,c}
          }
        }
        if(focus&&Number.isFinite(gaps[0]))sitesFound.push({x,z,id:b.id,gaps})
      }
    }
  }
  return {trees:instances.length,outer,courtyard,worst,sitesFound}
}
