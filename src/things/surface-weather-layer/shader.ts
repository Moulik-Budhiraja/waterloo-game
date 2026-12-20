import type {Material} from 'three'
import {tracked} from '../material-library/world.ts'

export const intervals=64,crowns=64,panes=20,edits=24
const array=(n:number)=>({value:new Float32Array(n)})
export function uniforms(){
  return {swHistory:array(4*intervals),swStart:array(4),swTest:array(4),swPatch:array(4),swOrigin:array(3),
    swCanopy:array(8*crowns),swPlanes:array(12*panes),swEdits:array(4*edits),
    swPin:{value:-1},swTrees:{value:0},swRoofs:{value:0},swChanges:{value:0}}
}

export const equations=`
uniform vec4 swHistory[${intervals}];
uniform vec4 swStart,swTest,swPatch;
uniform vec3 swOrigin;
uniform float swPin;
uniform vec4 swCanopy[${2*crowns}],swPlanes[${3*panes}],swEdits[${edits}];
uniform int swTrees,swRoofs,swChanges;

float swRetention(vec2 p,bool regular){
  if(regular)return 120.+480.*max(0.,1.-length(mod(p+1.,2.)-1.));
  ivec2 cell=ivec2(floor(.5*p));
  float best=1.;
  for(int i=-1;i<=1;i++){
    uint column=mlIndex(17u,cell.x+i);
    for(int j=-1;j<=1;j++){
      uint h=mlByte(mlIndex(column,cell.y+j),0u);
      vec2 centre=2.*vec2(cell+ivec2(i,j))+.6+(.8/4294967296.)*vec2(mlByte(h,120u),mlByte(h,122u));
      vec2 d=p-centre;
      best=min(best,dot(d,d));
    }
  }
  return 600.-480.*sqrt(best);
}
// x is the initial amount, y selects an absolute deposit vs equilibrium,
// z and w select the interval slice. A dry frame skips lattice hashing.
float swIntegrate(vec4 start,vec2 rest,float A,bool regular){
  float W=start.x*mix(A,1.,start.y);
  float T=0.;
  for(int i=int(start.z);i<int(start.w);i++){
    vec4 row=swHistory[i];
    float target=row.x*(row.z<0.?A:row.z);
    if(W>target){
      if(T==0.)T=swRetention(rest,regular);
      W=max(target,W-row.y/T);
    }else W=min(target,W+row.y/30.);
  }
  return W;
}
float swThrough(vec3 p){
  float E=1.;
  for(int i=0;i<swTrees;i++){
    vec4 t=swCanopy[2*i];
    if(p.y>=t.z)continue;
    vec4 m=swCanopy[2*i+1];
    vec2 v=p.xz-t.xy;
    vec2 q=vec2(dot(v,m.xy),dot(v,m.zw));
    E*=1.-t.w*max(0.,1.-dot(q,q));
  }
  return E;
}
// Project each pane into the same nine world-space tests as the contact
// index. Combine triangles BEFORE deciding if a whole quadrant is covered.
bool swGlass(vec3 p,float mappedHeight,out bool mappedPane){
  int hits=0;
  mappedPane=false;
  const float d=96./448.;
  for(int i=0;i<swRoofs;i++){
    vec4 a=swPlanes[3*i],b=swPlanes[3*i+1],c=swPlanes[3*i+2];
    if(p.y+.35>=a.w||any(greaterThan(abs(p.xz-b.xy),b.zw+d)))continue;
    // A pixel rasterized just outside the true pane must not widen
    // the strip a second time. Keep unrelated higher roofs and slabs.
    if(abs(mappedHeight-a.z)<.13)mappedPane=true;
    for(int j=0;j<9;j++){
      vec2 v=p.xz-a.xy+vec2(j%3-1,j/3-1)*d;
      vec2 uv=vec2(dot(v,c.xy),dot(v,c.zw));
      if(min(uv.x,uv.y)>=-1.e-6&&uv.x+uv.y<=1.000001&&a.z>p.y+.35)hits|=1<<j;
    }
  }
  return (hits&27)==27||(hits&54)==54||(hits&216)==216||(hits&432)==432;
}
float swRough(float r,float W){return mix(r,min(r,.18),W);}
float swReflect(float W){return .32*W;}
vec3 swColour(vec3 rgb,float k,float W){return rgb*(1.-k*W);}
`

export const stage=equations+`
float swFilm(vec3 p,float up,bool terrain){
  vec2 offset=p.xz-swPatch.xy;
  if(swPatch.z>0.&&max(abs(offset.x),abs(offset.y))<=swPatch.z)
    return swIntegrate(swTest,offset+swOrigin.xy,swPatch.w,swOrigin.z>0.);
  if(terrain)for(int i=0;i<swChanges;i++){
    if(all(equal(floor(2.*p.xz),swEdits[i].xy)))return swEdits[i].z;
  }
  if(swPin>=0.)return swPin;
  if(swStart.x==0.&&swStart.w==0.)return 0.;
  // Use real glass triangles even outside the particle map. The existing
  // two-by-two height pass handles other shelters without another draw.
  float height=max(abs(p.x-roofCentre.x),abs(p.z-roofCentre.y))<48.?roofAt(p.xz):-1.e5;
  bool mappedPane;
  if(swGlass(p,height,mappedPane)||(!mappedPane&&height>p.y+.35))return 0.;
  return swIntegrate(swStart,p.xz,swThrough(p)*clamp(.25+.75*up,0.,1.),false);
}
`
const face=`
vec3 swCross=cross(dFdx(vPoint),dFdy(vPoint));
float swUp=abs(swCross.y)*sign(vObjectNormal.y)/max(1.e-18,length(swCross));
`
const field=face+`
float baseWet=0.;
float swWater=swFilm(vPoint,swUp,true)*(1.-water);
if(swWater>0.&&city.wear==0.){city.wear=1.;city.rough=.8;}
float swK=mix(.37,.28,grassWeight);
vec3 swBase=swColour(value,swK,swWater);
`
const raised=face+`
bool swPaving=(m>=43.&&m<=46.)||m==74.||m==168.||m==171.||m==2.;
float swWater=swPaving&&swUp>0.?swFilm(vPoint,swUp,false):0.;
if(swWater>0.){
  diffuseColor.rgb=swColour(diffuseColor.rgb,.37,swWater);
  if(city.wear==0.){city.wear=1.;city.rough=.8;}
}
`

// Run after WorldFinishes, so the grain and the perturbed reflected ray
// come from the owner's program. A missing hook keeps that program intact.
export function extend(source:string,fields:boolean){
  function replace(token:string,value:string){
    if(!source.includes(token))throw Error('Missing material hook '+token)
    source=source.replace(token,()=>value)
  }
  replace('vec3 glints(',stage+'\nvec3 glints(')
  if(fields){
    const begin=source.indexOf('float baseWet=wetness*outside*exposure;'),end=source.indexOf('float dusting=',begin)
    if(begin<0||end<0)throw Error('Missing field film')
    source=source.slice(0,begin)+field+source.slice(end)
    replace('value*(1.-.37*baseWet)','swBase')
  }else{
    const start='if(max(wetness,snowpack)>.001&&n.y>.62){'
    replace(start,raised+start)
    replace('float wet=exposure*wetness*','float wet=swPaving?0.:exposure*wetness*')
  }
  replace('float R=max(.08,city.rough*(1.-.78*baseWet));',
    'float R=swRough(max(.08,city.rough*(1.-.78*baseWet)),swWater);')
  replace('vec3 spec=envLight*F*(1.-.64*R);',
    // Filter the sky by the dielectric viewing angle. Without Fresnel
    // the overhead reflection bleaches the lawn and hides the shelter edge.
    `vec3 filmProbe=envLight*(.055+.945*square*grazing);
     vec3 spec=mix(envLight*F*(1.-.64*R),filmProbe,swReflect(swWater)*(1.-${fields?'snowpack*exposure':'snowpack'}));`)
  return source
}

type Binding={report:(error:string)=>void}
export class SurfaceStage{
  readonly uniforms=uniforms()
  prepare?:()=>void
  private members=new Set<Material>()
  private binding?:Binding
  set(binding?:Binding){
    if(this.binding===binding)return
    this.binding=binding
    for(const m of this.members)m.needsUpdate=true
  }
  track(m:Material,fields:boolean){
    const key=m.customProgramCacheKey,compile=m.onBeforeCompile
    const enabled=()=>this.binding&&tracked.get(m)?.active()
    this.members.add(m)
    m.addEventListener('dispose',()=>this.members.delete(m))
    m.customProgramCacheKey=()=>key.call(m)+(enabled()?'-surface-rain-1':'')
    m.onBeforeCompile=(shader,renderer)=>{
      compile.call(m,shader,renderer)
      // Three caches multiple programs but keeps a single uniform table
      // per material. Switching back from legacy must still see live water.
      Object.assign(shader.uniforms,this.uniforms)
      if(!this.binding||!enabled())return
      try{
        shader.fragmentShader=extend(shader.fragmentShader,fields)
      }catch(e){this.binding.report(key.call(m)+' '+String(e))}
    }
  }
}
