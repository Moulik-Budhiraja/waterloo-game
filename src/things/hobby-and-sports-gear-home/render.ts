import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {costFor,loadLevel} from '../asset-pipeline/index.ts'
import {bind,plane} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Definition,Vec} from '../furniture-asset-contract/index.ts'
import {finishes} from './index.ts'

export type Pose={exercise?:number,seated?:boolean,selected?:number,fraction?:number,key?:number,turn?:number,line?:number,positions?:Record<number,number>,feed?:number}
const xAxis=new T.Vector3(1,0,0),zAxis=new T.Vector3(0,0,1)
const art=`
varying vec3 local;
varying float label;
uniform float motif,layoutId;
float lineDist(vec2 p,vec2 a,vec2 b){
 vec2 d=b-a;
 return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
}
vec3 printInk(vec3 base){
 vec2 p=local.xz*1000.;
 vec3 dark=vec3(.025,.046,.075),paper=vec3(.96,.82,.52),rust=vec3(.68,.129,.043);
 if(label==200.){
  float icon=floor(motif/6.),setting=mod(floor(motif/2.),3.);
  vec3 ground=setting<1.?vec3(.034,.28,.39):setting<2.?vec3(.69,.79,.82):vec3(.12,.335,.209);
  vec3 sky=mix(paper,rust,.14+.15*layoutId);
  vec3 c=p.y>14.+14.*sin(.027*p.x+layoutId)?ground:sky;
  if(length(p-vec2(59.,-56.))<32.)c=paper;
  bool mark=false;
  if(icon==0.)mark=(abs(p.y+10.)<6.||abs(p.x)<100.&&p.y> -10.&&p.y<49.&&length(vec2(mod(p.x+25.,50.)-25.,p.y-44.))>21.);
  else if(icon==1.)mark=(abs(p.x)<14.-p.y*.13&&p.y> -80.&&p.y<57.)||(abs(p.x)<39.&&abs(p.y+58.)<10.);
  else if(icon==2.)mark=(abs(p.x)<5.&&abs(p.y)<69.)||(p.y> -91.&&p.y<42.&&abs(p.x)<(p.y+100.)*.45-mod(42.-p.y,36.)*.5);
  else mark=length((p-vec2(-16.,5.))*vec2(.58,1.))<23.||lineDist(p,vec2(15.,0.),vec2(31.,-53.))<6.||lineDist(p,vec2(31.,-53.),vec2(72.,-43.))<4.||lineDist(p,vec2(-13.,9.),vec2(-17.,75.))<3.;
  if(mark)c=dark;
  if(mod(motif,2.)<1.&&max(abs(p.x)-5.,abs(p.y))>119.)c=dark;
  return c;
 }
 if(label==201.){
  p.x=-p.x;
  if(layoutId==0.)return mod(floor(p.x/30.)+floor(p.y/30.),2.)==0.?dark:paper;
  if(layoutId==1.)return max(abs(p.x),abs(p.y))<=101.&&min(abs(mod(p.x+12.5,25.)-12.5),abs(mod(p.y+12.5,25.)-12.5))<1.?dark:paper;
  vec2 q=mod(p+vec2(0.,25.),50.)-25.;
  if(abs(p.x)<100.&&abs(p.y)<75.&&length(q)<18.)return layoutId==2.?rust:dark;
  return paper;
 }
 return base;
}
`
export async function model(def:Definition,materials:Materials,signal:AbortSignal,cover=0,finish=0,wear:'clean'|'used'|'worn'='clean',level=0){
  const {asset,data}=def,k=data.family
  const handle=await loadLevel(asset,data.variant,level,signal)
  try{
    const entries=[...handle.parts].map(([id,obj])=>({id,geometry:(obj as T.Mesh).geometry as T.BufferGeometry}))
    const g=mergeGeometries(entries.map(e=>e.geometry))
    const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
    const mesh=new T.Mesh(g,m)
    const pos=g.getAttribute('position'),uv=g.getAttribute('uv'),colors=g.getAttribute('color'),norm=g.getAttribute('normal')
    const rest=pos.clone(),initial=norm.clone(),base=new T.Color(finishes[0]),tint=new T.Color(finishes[finish])
    for(let i=0;i<pos.count;i++){
      const c=new T.Color().fromBufferAttribute(colors as T.BufferAttribute,i)
      if(Math.abs(c.r-base.r)+Math.abs(c.g-base.g)+Math.abs(c.b-base.b)<.008)colors.setXYZ(i,tint.r,tint.g,tint.b)
    }
    if(k==='game'){
      m.customProgramCacheKey=()=> 'home-board'
      m.onBeforeCompile=s=>{
        s.uniforms.motif={value:cover};s.uniforms.layoutId={value:['chess','go','trading','party'].indexOf(data.variant)}
        s.vertexShader='varying vec3 local;varying float label;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=vec3(position.x<-.14?-.28-position.x:position.x,position.y,position.z);label=uv.x;')
        s.fragmentShader=art+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=printInk(diffuseColor.rgb);')
      }
    }
    const family=({upholstery:'fabric',metal:'metals',steel:'metals',wood:'wood'} as Record<string,string>)[data.roles[0].profile]??'plastics'
    const binding=bind(mesh,{owner:asset.item,part:asset.model,family,metalness:family==='metals'?.34:0,wear,frame:plane([0,0,0],[1,0,0],[0,.8,.6])},materials)
    function pose(state:Pose={}){
      const t=state.fraction??0,angle=(state.turn??0)*2*Math.PI
      let i=0
      for(const {id,geometry} of entries){
        const end=i+geometry.getAttribute('position').count
        for(;i<end;i++){
          const v=new T.Vector3().fromBufferAttribute(rest,i),n=new T.Vector3().fromBufferAttribute(initial,i),tag=Math.round(uv.getX(i))
          function rotate(center:Vec,axis:T.Vector3,r:number){
            const c=new T.Vector3(...center)
            v.sub(c).applyAxisAngle(axis,r).add(c);n.applyAxisAngle(axis,r)
          }
          if(id==='flap')rotate([0,.39,-.2],xAxis,-Math.PI*t/2)
          if(k==='game'&&tag===150)v.z-=(v.z+.11)*t
          if(id==='lid')rotate([-.14,.0325,0],zAxis,Math.PI*t)
          if(id==='reel')rotate([-.16,.077,0],zAxis,angle)
          if(id==='bell')v.y-=.005*t
          if(id==='keys'&&tag+35===state.key)v.y-=.008*t
          if(id==='needle'){if(tag===2)v.z+=(state.feed??0)*.01;else v.y-=.02*t}
          if(id==='chalk'){v.x+=.2*t;v.y-=(state.line??0)*.03}
          if(id.startsWith('wheel'))rotate([0,k==='bike'?.35:.32,k==='bike'?(id==='wheel0'?-.57:.57):-.255],xAxis,angle)
          if(id==='crank'){
            const y=k==='bike'?.305:.32,z=k==='bike'?.105:.039
            if(tag===1)rotate([0,y,z],xAxis,angle)
            else{const r=tag===2?-.165:.165;v.y+=r*(Math.cos(angle)-1);v.z+=r*Math.sin(angle)}
          }
          if(k==='mat'&&(id==='binding'||Math.abs(v.x)>.3031)){
            v.x*=1-t;v.y*=1-t;v.z*=1-t
          }else if(k==='mat'){
            // Split the cylinder at its two neutral fibres. Top and bottom travel
            // together, with the front edge fixed at the original tangent.
            const a=Math.max(-1,Math.min(1,v.z/.06))
            v.z=v.z*(1-t)+t*(a*.9-.84)
            v.y=v.y*(1-t)+t*(rest.getY(i)>.06?.006:0)
            if(t===1)n.set(0,rest.getY(i)>.06?1:-1,0)
          }
          if(id==='pieces'&&t===1){
            const game=data.variant
            const target=state.positions?.[tag]??(game==='go'?0:game==='chess'?(tag<=16?tag:tag+32):game==='party'?1+(tag-1)*6:1+(tag-1)*3)
            if(target){
              const p=asset.sockets.find(s=>s.id==='spot-'+target)!
              v.x+=-.28-p.center[0]-(tag%9===0?4:(tag-1)%9-4)*.022
              v.z+=p.center[2]-(Math.floor((tag-1)/9)-4)*.022;v.y+=.020
              if(state.selected===tag)rotate([-.28-p.center[0],.033,p.center[2]],xAxis,Math.PI/12)
            }
          }
          pos.setXYZ(i,v.x,v.y,v.z);norm.setXYZ(i,n.x,n.y,n.z)
        }
      }
      pos.needsUpdate=norm.needsUpdate=true;g.computeBoundingSphere()
    }
    return {mesh,pose,cost:costFor(asset,data.variant,level,{instance:def.key},1),
      release(){mesh.removeFromParent();binding.release();g.dispose();m.dispose();handle.release()}}
  }catch(e){handle.release();throw e}
}
