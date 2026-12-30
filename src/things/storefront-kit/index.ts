import {rigidFacets} from '../level-of-detail/facets.ts'
import * as T from 'three'
import {Batch,STEEL,PANEL,type V} from '../../mesh.ts'
import type {Layout} from '../../layout.ts'
import type {Panel} from '../../buildings.ts'
import {lazeez} from './families.ts'
import data from '../../../public/assets/things/storefront-kit/lester.json' with {type:'json'}

export const building=2100280106, key=JSON.stringify(['Waterloo',building,106,1,0])
export function fits(l:Layout){
  const e=l.edges[0],d=e?.door
  return l.b.id===building&&!!d&&Math.abs(e.length-7.447)<.001&&Math.abs(d.t-6.367185)<.001&&
    Math.abs(d.w-1.261)<.001&&Math.abs(l.b.h-4.25)<.001&&Math.abs(l.b.base-13.935)<.001
}
const palette:Record<string,number>={dark:0x252527,frame:0xb6bbbf,rubber:0x212529,rail:0x40494d,band:0xc2c8ca,nickel:0xd5d6cd,trim:0x757b7d}
export const fixed=data.parts.filter(p=>!p.id.startsWith('leaf-'))
export const moving=data.parts.filter(p=>p.id.startsWith('leaf-'))
export const panes=fixed.filter(p=>p.material==='glass')
export type Field={id:string,center:number[],size:number[]}
export function hours(fields:Field[],allowed:boolean,door=2.643685){
  if(!allowed)return
  return fields.filter(({size:[w,h],center:[,y]})=>w>=.4&&y-h/2<=1.28&&y+h/2>=1.62)
    .sort((a,b)=>Math.abs(a.center[0]-door)-Math.abs(b.center[0]-door)||a.center[0]-b.center[0])[0]
}
const field=hours(panes,true)!
export const mounts={case:{center:[0,3.686,.336],size:[7.063,1.068,.112]},hours:field.id,panes}
function draw(parts:typeof fixed,m:Batch,windows:Batch){
  for(const p of parts){
    const {id,center:[x,y,z],size:[w,h,d],material,axis}=p
    if(material==='glass'){
      // Only the approved receiver has UVs in the glyph domain.
      const u=id===field.id?.5:10,v=.5+(y-1.45)/.26
      windows.face(x,y,z,w,h,0x92aaa7,0,0,[u*.32-w/2,v*.26-h/2,u*.32+w/2,v*.26+h/2])
    }else if(axis){
      const a=p.center.slice() as V,b=p.center.slice() as V,i='xyz'.indexOf(axis)
      a[i]-=p.size[i]/2;b[i]+=p.size[i]/2
      m.tube(a,b,.0127,.0127,palette[material],!id.startsWith('leaf-')||id.startsWith('leaf-hinge')?8:12,STEEL)
    }else m.box(x,y,z,w,h,d,palette[material],material==='band'?PANEL:STEEL)
  }
}
export function front(m:Batch,windows:Batch){draw(fixed,m,windows);return 3.122}
export function glass(){
  const material=new T.MeshPhongMaterial({color:0x7395a1,opacity:.18,transparent:true,depthWrite:false,side:T.DoubleSide,shininess:95})
  material.forceSinglePass=true
  const mask={value:null as T.Texture|null},allowed={value:false}
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{inkMask:mask,inkAllowed:allowed})
    s.vertexShader='varying vec2 printUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nprintUV=uv/vec2(.32,.26);')
    s.fragmentShader='varying vec2 printUV; uniform sampler2D inkMask; uniform bool inkAllowed; const float glassKind=0.;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(printUV.x < -250.){
        outgoingLight=vec3(.56,.53,.45);
        diffuseColor.a=1.;
      }else if(printUV.x < -100.){
        vec2 p=vec2((printUV.x+156.25)*.32,printUV.y*.26-.13);
        float r=length(p),theta=atan(p.y,p.x);
        float spoke=abs(sin(5.*theta+.18*sin(56.*r+theta*3.)))*r*.2;
        float arc=abs(r-.14-.018*sin(7.*theta));
        float line=1.-smoothstep(.001,.005,min(spoke,arc));
        float fracture=line*(1.-smoothstep(.19,.63,r));
        outgoingLight=mix(outgoingLight,vec3(.78),fracture);
        diffuseColor.a=mix(.18,.85,fracture);
      }else if(inkAllowed && all(greaterThanEqual(printUV,vec2(0.))) && all(lessThanEqual(printUV,vec2(1.)))){
        float ink=texture2D(inkMask,printUV).r;
        outgoingLight=mix(outgoingLight,reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,ink);
        diffuseColor.a=mix(.18,1.,ink);
      }
      #include <opaque_fragment>`)
  }
  return {material,print(texture:T.Texture|null){mask.value=texture;allowed.value=!!texture}}
}
export function leaf(walls:T.Material,glass:T.Material,notice?:(m:Batch)=>void){
  const node=new T.Group(),metal=new T.Group(),m=new Batch(),g=new Batch()
  draw(notice?lazeez:moving,m,g)
  const pane=g.mesh(glass,false)
  if(notice){
    const notices=new Batch()
    notice(notices)
    if(notices.indices.length)pane.add(notices.mesh(walls,false))
  }
  // The door provider recognises the legacy metal index layout only on a
  // direct mesh. Keep the two visibility handles without exposing those offsets.
  const frame=m.mesh(walls)
  rigidFacets(frame)
  metal.add(frame)
  node.add(metal,pane)
  return node
}

export function contact(u:number,h:number,v:number,end:number,angle:number,removed?:ReadonlySet<string>){
  const ray=new T.Ray(new T.Vector3(u,h,v),new T.Vector3(0,0,Math.sign(end-v)))
  const pivot=new T.Vector3(2.013185,0,.011),up=new T.Vector3(0,1,0)
  let hit:string|undefined,nearest=Math.abs(end-v)
  for(const parts of [fixed,moving]){
    const r=ray.clone()
    if(parts===moving){
      r.origin.sub(pivot).applyAxisAngle(up,-angle).sub(new T.Vector3(.6305,0,0))
      r.direction.applyAxisAngle(up,-angle)
    }
    for(const p of parts){
      if(removed?.has(p.id))continue
      const box=new T.Box3().setFromCenterAndSize(new T.Vector3(...p.center),new T.Vector3(...p.size))
      const point=r.intersectBox(box,new T.Vector3())
      if(point&&point.distanceTo(r.origin)<nearest){hit=p.id;nearest=point.distanceTo(r.origin)}
    }
  }
  return {hit,nearest}
}
export function leafCast(d:Panel,x:number,y:number,z:number,u:number,v:number,w:number,t:number){
  const obj=d.parts?.[0]
  if(!obj?.visible)return t
  obj.updateWorldMatrix(true,true)
  const a=new T.Vector3(x,y,z),b=new T.Vector3(u,v,w).sub(a),length=b.length()
  if(!length)return t
  const ray=new T.Raycaster(a,b.normalize(),0,length*t)
  const first=ray.intersectObject(obj,true).find(r=>r.object.visible&&r.object.parent?.visible)
  return first?first.distance/length:t
}

// Replace the host's two broad strips only within the fitted storey. Bounds
// uses capsule footprints, so inset the endpoints to retain the clear cut.
export function barriers(l:Layout,walls:import('../../physics.ts').Bounds){
  const e=l.edges[0]
  const point=(u:number,v:number):[number,number]=>[
    e.x+Math.cos(e.yaw)*u+Math.sin(e.yaw)*v,e.z-Math.sin(e.yaw)*u+Math.cos(e.yaw)*v]
  function solid(id:string,[u,h,v]:number[],[w,height,depth]:number[]){
    const r=Math.min(w,depth)/2,run=w/2-r,rise=depth/2-r
    const shape=walls.line(point(u-run,v-rise),point(u+run,v+rise),r,
      l.b.base+h-height/2,l.b.base+h+height/2,true,l)
    shape.placement=key+'/'+id
  }
  for(const p of fixed)solid(p.id,p.center,p.size)
  solid('west-pier',[-3.5135,1.561,.093],[.42,3.122,.33])
  solid('red-pier',[3.6155,1.561,.093],[.216,3.122,.33])
}

// WorldFinishes compiles a single citySample for glass. Set that sample's
// inputs after its shader extension is installed, with no overlay draw.
export function weather(material:T.Material,wetness?:{value:number}){
  const compile=material.onBeforeCompile,program=material.customProgramCacheKey.bind(material)
  material.customProgramCacheKey=()=>program()+'-storefront'
  const film={value:new T.Vector4(1,0,0,0)}
  let override=false
  material.onBeforeCompile=(s,r)=>{
    compile.call(material,s,r)
    if(!s.fragmentShader.includes('Finish city=citySample('))return
    s.uniforms.storefrontFilm=film
    s.fragmentShader='uniform vec4 storefrontFilm;\n'+s.fragmentShader.replace('Finish city=citySample(',
      'mlWeather=storefrontFilm; Finish city=citySample(')
  }
  material.onBeforeRender=()=>{if(!override)film.value.y=wetness?.value??0}
  return (kind:'wetness'|'frost'|'dry',exposure:number)=>{
    if(!Number.isFinite(exposure)||exposure<0||exposure>1)throw Error('Invalid exposure')
    override=kind!=='dry'
    film.value.set(exposure,Number(kind==='wetness'),0,Number(kind==='frost'))
    return film.value.toArray()
  }
}
