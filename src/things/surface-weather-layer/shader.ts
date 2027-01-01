import type {Material,DataTexture} from 'three'
import {travellers,travel} from './vehicles.ts'
import {rainHeight} from '../../shelter.ts'
import {tracked} from '../material-library/world.ts'

export const intervals=64,crowns=64,panes=20,edits=24
const strips=32,pitch=6
const array=(n:number)=>({value:new Float32Array(n)})
export function uniforms(){
  return {swThin:array(9),swFilmActive:{value:0},swLocal:{value:null as DataTexture|null},swCount:{value:0},swPages:array(16*4),swHeights:array(16*2),swHistory:array(4*intervals),swStart:array(4),swTest:array(4),swPatch:array(4),swOrigin:array(3),
    swCanopy:array(8*crowns),swStrips:{value:new Uint32Array(4*strips)},swCorner:array(2),
    swPlanes:array(12*panes),swEdits:array(8*edits),
    swCold:array(4*intervals),swWinter:array(4),swFrozenPins:array(2),swNeeded:{value:0},swTravel:{value:0},swMoving:{value:0},swMotion:array(8*32),
    swPin:{value:-1},swTrees:{value:0},swRoofs:{value:0},swChanges:{value:0}}
}

// Intersect an east-west and a north-south list before testing individual
// crowns. Each strip holds two 32-bit words for each axis. The outermost
// strips extend to infinity so a treetop can overhang the indexed area.
export function indexCrowns(u:ReturnType<typeof uniforms>,x:number,z:number){
  const masks=u.swStrips.value.fill(0),corner=u.swCorner.value,v=u.swCanopy.value
  corner[0]=(Math.floor(x/pitch)-strips/2)*pitch
  corner[1]=(Math.floor(z/pitch)-strips/2)*pitch
  const strip=(p:number)=>Math.max(0,Math.min(strips-1,Math.floor(p/pitch)))
  for(let i=0;i<u.swTrees.value;i++){
    const k=i*8,bit=1<<(i&31)
    // The two rows are orthogonal unit directions divided by the radii.
    // Pad the longer radius for highp arithmetic on the uploaded floats.
    const r=1/Math.min(Math.hypot(v[k+4],v[k+5]),Math.hypot(v[k+6],v[k+7]))
    const pad=r>1e-5&&r<1e4&&Math.max(Math.abs(x),Math.abs(z))<1e5?r*1.01+.1:Infinity
    for(let axis=0;axis<2;axis++){
      const p=v[k+axis]-corner[axis],word=axis*2+(i>>>5)
      const lo=Number.isFinite(p)?strip(p-pad):0,hi=Number.isFinite(p)?strip(p+pad):strips-1
      for(let j=lo;j<=hi;j++)masks[4*j+word]|=bit
    }
  }
}

export const equations=`
uniform vec4 swHistory[${intervals}];
uniform vec4 swStart,swTest,swPatch;
uniform vec3 swOrigin;
uniform float swPin;
uniform vec4 swCanopy[${2*crowns}],swPlanes[${3*panes}],swEdits[${2*edits}];
uniform highp uvec4 swStrips[${strips}];
uniform vec2 swCorner;
uniform vec4 swCold[${intervals}],swWinter;
uniform vec2 swFrozenPins;
uniform float swNeeded,swTravel;
uniform int swTrees,swRoofs,swChanges;

uint swSeed=17u;
float swRetention(vec2 p,bool regular){
  if(regular)return 120.+480.*max(0.,1.-length(mod(p+1.,2.)-1.));
  ivec2 cell=ivec2(floor(.5*p));
  float best=1.;
  ivec2 first=ivec2(-1),last=ivec2(1);
  // A centre lies between .6 and 1.4 on each axis of its two-metre
  // cell. Only distances below one metre affect the result. Leave
  // .1 m for rounding and keep the full search at large coordinates.
  if(all(lessThan(abs(p),vec2(65536.)))){
    vec2 local=p-2.*vec2(cell);
    first=-ivec2(lessThan(local,vec2(.5)));
    last=ivec2(greaterThan(local,vec2(1.5)));
  }
  for(int i=first.x;i<=last.x;i++){
    uint column=mlIndex(swSeed,cell.x+i);
    for(int j=first.y;j<=last.y;j++){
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
float swThrough(vec3 p,vec2 self){
  if(swTrees==0)return 1.;
  ivec2 cell=ivec2(clamp(floor((p.xz-swCorner)/${pitch}.),vec2(0.),vec2(${strips-1}.)));
  uvec2 rows=swStrips[cell.x].xy & swStrips[cell.y].zw;
  float E=1.;
  // Extract the lowest bit first to retain the original multiplication
  // order. A power of two is exact in float32, including bit 31.
  while(any(notEqual(rows,uvec2(0u)))){
    int word=rows.x==0u?1:0;
    uint bits=rows[word];
    rows[word]=bits&(bits-1u);
    uint bit=bits&(~bits+1u);
    int i=word*32+int(floatBitsToUint(float(bit))>>23u)-127;
    vec4 t=swCanopy[2*i];
    if(p.y>=t.z||all(lessThan(abs(t.xy-self),vec2(.001))))continue;
    vec4 m=swCanopy[2*i+1];
    vec2 v=p.xz-t.xy;
    vec2 q=vec2(dot(v,m.xy),dot(v,m.zw));
    E*=1.-t.w*max(0.,1.-dot(q,q));
  }
  return E;
}
float swThrough(vec3 p){return swThrough(p,vec2(1.e6));}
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

// vec4 channels are water, glaze, frost scattering, and snow coverage.
// Stop the incoming film at the outside of the frost / snow layers.
vec4 swWeights(float W,float I,float frost,float depth,float grain){
  return vec4(W,I,.45*frost*(.8+.4*grain),clamp(depth/.05,0.,1.));
}
vec3 swColour(vec3 rgb,float k,vec4 layer){
  vec3 base=swColour(rgb,k,layer.x);
  return mix(mix(base,vec3(.76,.82,.88),layer.z),vec3(.89,.92,.96),layer.w);
}
float swRough(float r,vec4 layer){
  r=swRough(r,layer.x);
  return mix(mix(mix(r,min(r,.06),layer.y),.72,layer.z),.86,layer.w);
}
float swReflect(vec4 layer){
  return (1.-(1.-.32*layer.x)*(1.-.52*layer.y))*(1.-layer.z)*(1.-layer.w);
}
vec2 swSolids(float A,float B){
  vec2 solid=swWinter.xy*vec2(B,A);
  for(int i=0;i<int(swWinter.z);i++){
    vec4 row=swCold[i];
    float depth=row.x*B;
    if(row.w>0.)solid.x=depth;
    else if(solid.x<depth)solid.x=min(depth,solid.x+row.y/12000.);
    else if(row.z<0.)solid.x=max(depth,solid.x-row.y/36000.);
    if(abs(row.z)>1.)solid.y=max(solid.y,min(A,solid.y+row.y/120.));
    else if(row.z<0.)solid.y=max(0.,solid.y-row.y/600.);
  }
  return solid;
}
`

export const stage=equations+`
// Optional quarter-metre surface field. Each 64-cell page has a
// one-texel gutter copied from its neighbours before publication.
uniform sampler2D swLocal;
uniform float swFilmActive;
uniform float swThin[9];
uniform int swCount;
uniform vec4 swPages[16];
uniform vec2 swHeights[16];
vec2 swPair(int i){
  vec4 v=round(texelFetch(swLocal,ivec2(i,1023),0)*255.);
  return v.xz*256.+v.yw-32768.;
}
bool swPage(vec2 page,float y,out vec2 origin){
  bool large=textureSize(swLocal,0).x>264;
  int lo=0,hi=swCount;
  if(large)for(int j=0;j<8&&lo<hi;j++){
    int mid=(lo+hi)/2;
    vec2 k=swPair(2*mid);
    if(k.x<page.x||(k.x==page.x&&k.y<page.y))lo=mid+1;else hi=mid;
  }
  for(int i=lo;i<swCount;i++){
    vec2 k=large?swPair(2*i):swPages[i].xy;
    if(any(notEqual(k,page))){if(large)break;continue;}
    vec2 h=large?.01*swPair(2*i+1):swHeights[i];
    if(y<h.x-.05||y>h.y+.2)continue;
    origin=large?66.*vec2(float(i%15),float(i/15)):swPages[i].zw;
    return true;
  }
  return false;
}
vec3 swLocalAt(vec2 p,float y){
  vec2 q=p*4.;
  vec2 page=floor(q/64.);
  vec2 width=vec2(.001);
  #ifndef SW_VERTEX
    width=clamp(fwidth(q),vec2(.001),vec2(1.));
  #endif
  vec2 origin;
  if(swPage(page,y,origin)){
    // The raised plaza slab sits 0.131 m above its indexed support.
    // Exclude unrelated paving on higher floors and roofs.
    vec2 uv=q-page*64.;
    vec2 a=floor(uv+.5);
    vec2 edge=clamp((uv-a)/width,-.5,.5);
    return texture2D(swLocal,(origin+a+edge+1.)/vec2(textureSize(swLocal,0))).rgb;
  }
  return vec3(0.);
}
float swExposure(vec3 p,vec2 self){
  float height=max(abs(p.x-roofCentre.x),abs(p.z-roofCentre.y))<48.?roofAt(p.xz):-1.e5;
  bool mappedPane;
  if(swGlass(p,height,mappedPane)||(!mappedPane&&height>p.y+.35))return 0.;
  return swThrough(p,self);
}
// Level 0 is terrain. Positive IDs denote specific interiors. Other
// faces use their own exterior exposure, never terrain's persisted key.
vec4 swLayer(vec3 p,float up,vec2 rest,float level,vec2 self){
  vec2 offset=p.xz-swPatch.xy;
  bool samplePatch=level==0.&&swPatch.z>0.&&max(abs(offset.x),abs(offset.y))<=swPatch.z;
  if(!samplePatch&&swNeeded==0.&&swCount==0&&swFilmActive==0.)return vec4(0.);
  float A=swPatch.w;
  vec2 solid=vec2(0.);
  if(!samplePatch){
    float E=level>0.?0.:level== -2.?1.:swExposure(p,self);
    A=E*clamp(.25+.75*up,0.,1.);
    float B=E*clamp((up-.2)/.6,0.,1.);
    solid=swSolids(A,B);
  }
  // Keep one copy of the history loop and its drying calculation.
  float water=swIntegrate(samplePatch?swTest:swStart,samplePatch?offset+swOrigin.xy:rest,A,samplePatch&&swOrigin.z>0.);
  if(samplePatch)return vec4(water,0.,0.,0.);
  vec4 deposits=vec4(water,solid.y,A*swWinter.w,solid.x);
  if(swFilmActive>0.&&up>0.&&(level==0.||level== -3.||level== -4.)){
    int k=level== -4.?4:0;
    vec3 sun=vec3(swThin[6],swThin[7],swThin[8]);
    if(k==0&&sun.y>0.&&(swThin[0]!=swThin[2]||swThin[1]!=swThin[3]))for(int i=1;i<=12;i++){
      vec3 a=p+sun*float(i);
      if(max(abs(a.x-roofCentre.x),abs(a.z-roofCentre.y))<48.&&roofAt(a.xz)>a.y+.01){k=2;break;}
    }
    deposits.xy=max(deposits.xy,A*vec2(swThin[k],swThin[k+1]));
  }
  if(swCount>0&&(level==0.||level== -3.||level== -4.)&&up>0.){
    vec3 patchValues=swLocalAt(p.xz,p.y);
    deposits.xy=max(deposits.xy,patchValues.xy);
    deposits.y*=1.-patchValues.z;
  }
  vec3 pins=vec3(swPin,swFrozenPins);
  if(level>=0.||level== -5.)for(int i=0;i<swChanges;i++){
    vec4 cell=swEdits[2*i];
    if(cell.z!=max(0.,level)||any(notEqual(floor(2.*p.xz),cell.xy)))continue;
    vec4 values=swEdits[2*i+1];
    pins=mix(pins,values.xyz,greaterThanEqual(values.xyz,vec3(0.)));
    if(values.w>=0.)deposits.z=values.w;
    break;
  }
  deposits.xyw=mix(deposits.xyw,pins,greaterThanEqual(pins,vec3(0.)));
  return deposits;
}
float swFilm(vec3 p,float up,bool terrain){
  return swLayer(p,up,p.xz,terrain?0.:-1.,vec2(1.e6)).x;
}
float swSlope(vec3 p,vec3 outward){
  vec3 area=cross(dFdx(p),dFdy(p));
  return sign(dot(area,outward))*area.y/max(1.e-18,length(area));
}
`

// Capture the pre-threshold wear signal, keeping the permanent recipe
// and all existing texture gradients intact.
export function grain(source:string){
  return 'float swGrain=.5;\n'+source.replace('float field=(a.wear-.5)/spread;',
    'float field=(a.wear-.5)/spread; swGrain=clamp(field+.5,0.,1.);')
}
const field=`
float baseWet=0.;
vec4 swRaw=swLayer(vPoint,swSlope(vPoint,vObjectNormal),vPoint.xz,swFilmActive>0.&&(vSurface<3.||vSurface>5.)?-5.:0.,vec2(1.e6))*(1.-water);
vec4 swWater=swWeights(swRaw.x,swRaw.y,swRaw.z,swRaw.w,swGrain);
float swK=mix(.37,.28,grassWeight);
vec3 coat=swColour(value,swK,swWater);
`
const motionVertex=`
  uniform vec4 swMotion[64];
  uniform int swMoving;
  flat varying vec3 swCargo;
  vec3 swCarried(){
    if(swMoving>0)for(int i=0;i<swMoving;i++){
      if(all(lessThan(abs(modelMatrix[3].xyz-swMotion[2*i].xyz),vec3(.0001))))return swMotion[2*i+1].xyz;
    }
    return vec3(-1.);
  }
`
const motionFragment=`
  if(swTravel>0.&&swCargo.x>=0.){
    float fraction=clamp(.25+.75*swUp,0.,1.);
    if(swPin<0.)swRaw.x=swCargo.x*fraction;
    if(swFrozenPins.x<0.)swRaw.y=swCargo.y*fraction;
    if(swFrozenPins.y<0.)swRaw.w=swCargo.z*clamp((swUp-.2)/.6,0.,1.);
  }
`
const raised=`
float swK=finishId==4||finishId==5||finishId==8?.12:
  (finishId>=0&&finishId<4)||m==2.||m==4.||m==28.||m==46.||m==74.?.37:.28;
float swUp=swSlope(vPoint,vObjectNormal);
bool swPaving=swLevel<0.&&(m==2.||m==43.||m==44.||m==45.||m==46.||m==74.||m==168.||m==171.);
if(!swPaving&&finishId>=0)swSeed=mlSeed;
bool swDeck=swLevel<0.&&m==7.&&vPoint.x>=878.&&vPoint.x<=1306.&&vPoint.z>=420.&&vPoint.z<=500.;
vec4 swRaw=swLayer(vPoint,swUp,swPaving?vPoint.xz:cityUV,swDeck?-4.:swPaving?-3.:swLevel,vec2(1.e6));
${motionFragment}
vec4 swWater=swWeights(swRaw.x,swRaw.y,swRaw.z,swRaw.w,swGrain);
diffuseColor.rgb=swColour(diffuseColor.rgb,swK,swWater);
`
const response=`
if(city.wear==0.&&any(greaterThan(swWater,vec4(0.)))){city.wear=1.;city.rough=.8;}
city.metal*=1.-swWater.w;
`

export function extend(source:string,fields:boolean,room=false){
  function span(from:string,to:string,value:string){
    const begin=source.indexOf(from),end=source.indexOf(to,begin)
    if(begin<0||end<0)throw Error('Missing material hook '+from)
    source=source.slice(0,begin)+value+source.slice(end)
  }
  if(fields)span('float exposure=max(wetness,snowpack)','diffuseColor.rgb=coat',field+response)
  else if(room)span('#include <alphatest_fragment>','#include <alphatest_fragment>',raised+response)
  else span('if(max(wetness,snowpack)>.001&&n.y>.62){','#include <alphamap_fragment>',raised+response)
  source=grain(source).replace('void main() {',(room?rainHeight:'')+'uniform float swLevel;\n'+stage+'\nvoid main() {')
  if(!source.includes('float swFilm(')||!source.includes('vec3 spec=envLight*F'))throw Error('Missing city lighting')
  if(!fields)source='flat varying vec3 swCargo;\n'+source
  return source.replace('float R=max(.08,city.rough*(1.-.78*baseWet));',
    'float R=swRough(max(.08,city.rough),swWater);')
    .replace('vec3 spec=envLight*F*(1.-.64*R);',
    `vec3 filmProbe=envLight*(.055+.945*square*grazing);
     vec3 spec=mix(envLight*F*(1.-.64*R),filmProbe,swReflect(swWater));`)
}


import {Mesh,MeshLambertMaterial,MeshPhongMaterial,MeshStandardMaterial,type Object3D,type Texture} from 'three'
import type {Air} from '../../horizon.ts'
import {sampling} from '../material-library/shader.ts'
import {explicit} from '../material-library/world.ts'

type Program=Parameters<Material['onBeforeCompile']>[0]
type Role='fields'|'built'|'rooms'|'leaves'|'plant'|'grass'|'motor'|'window'|'rail'|'pane'|'door'|'fabric'|'generic'|'metal'|'flight'|'skyline'|'wood'|'bound'|'ignore'
export const flights=new WeakMap<object,SurfaceStage>()
export const roles=new WeakMap<Material,Role>()
// Merged rigid parts can supply their original rest coordinates in metres.
export const weatherCoordinates=new WeakSet<Material>()
// Three may keep the last uniform table across fallback and rediscovery.
const darkening=new WeakMap<Material,{value:number}>()
const hashFunctions=sampling.slice(sampling.indexOf('uint mlByte'),sampling.indexOf('vec2 mlOffset'))
const vary='varying vec3 swPoint; varying vec2 swRest; flat varying vec2 swSelf;\n'
const position=`
  mat4 swTransform=modelMatrix;
  #ifdef USE_INSTANCING
    swTransform=swTransform*instanceMatrix;
  #endif
  swRest=position.xz*vec2(length(swTransform[0].xyz),length(swTransform[2].xyz));
  swSelf=vec2(1.e6);
`

// Chained after the original compiler so alpha masks, skinned vertices,
// lamp controls, rolling axles and any owner's lighting remain available.
function specialist(s:Program,role:Role,metricUV=false){
  const plant=['leaves','plant','grass'].includes(role)
  const glass=['pane','door','rail','window'].includes(role)
  const motor=role==='motor',rail=role==='rail',ride=motor||role==='window'
  const mobile=!ride&&!plant&&role!=='flight'&&role!=='skyline'
  // Explicit library handles provide their own metric rest chart. Keep
  // their wear and masks, replacing only their old global weather sample.
  const bound=role==='bound'
  const fragment=bound?s.fragmentShader.replace(/float wet=mlWeather\.x[\s\S]*?a\.colour=clamp/,'a.colour=clamp'):s.fragmentShader
  const anchor=fragment.includes('#include <roughnessmap_fragment>')?'#include <roughnessmap_fragment>':
    fragment.includes('#include <specularmap_fragment>')?'#include <specularmap_fragment>':'#include <normal_fragment_begin>'
  if(!fragment.includes(anchor)||!fragment.includes('#include <opaque_fragment>')||
    !s.vertexShader.includes('#include <project_vertex>'))throw Error('Missing specialist hook '+role)
  const rigid=role==='generic'||role==='metal'
  const k=bound?'(mlRecipe.x<4.?.37:mlRecipe.x==4.||mlRecipe.x==5.||mlRecipe.x==8.?.12:.28)':
    motor?'(typeID==0.?.28:.12)':rigid?'swDarkening':glass?'.12':role==='flight'||role==='skyline'?'.37':'.28'
  const library=fragment.includes('uint mlIndex(')
  let vertex=vary+s.vertexShader.replace('#include <project_vertex>',position+`
    ${rigid?'if(swMetricUV)swRest=uv;':''}
    swPoint=(swTransform*vec4(${plant?'position':'transformed'},1.)).xyz;
    ${role==='leaves'?'swSelf=swTransform[3].xz;':''}
    #include <project_vertex>`)
  if(rigid){
    vertex='uniform bool swMetricUV;\n'+vertex
    s.uniforms.swMetricUV={value:metricUV}
  }
  const values=`
    float swUp=${role==='grass'?'1.':plant?'clamp(normalize(swGrowth).y,-1.,1.)':
      'swSlope(swPoint,cross(dFdx(swPoint),dFdy(swPoint))*(gl_FrontFacing?1.:-1.))'};
    ${library?'swSeed=mlSeed;':''}
    vec4 swRaw=swLayer(swPoint,swUp,${bound?'mlUV':library?'cityRest':'swRest'},${role==='flight'?'0.':role==='skyline'?'-2.':'-1.'},swSelf);
    ${ride?motionFragment.replaceAll('swCargo','swDeposit'):mobile?motionFragment:''}
    ${role==='flight'?'if(diffuseColor.g>diffuseColor.r*1.9&&diffuseColor.b>diffuseColor.g)swRaw=vec4(0.);':''}
    ${motor?'float swLamp=diffuseColor.b;':''}
    vec4 swWater=swWeights(swRaw.x,swRaw.y,swRaw.z,swRaw.w,swGrain);
    ${motor?'float wetLobe=swReflect(swWater); float dielectric=1.-swWater.w;':''}
    diffuseColor.rgb=swColour(diffuseColor.rgb,${k},swWater);
  `
  const carried=ride?'flat varying vec3 swDeposit;\n':mobile?'flat varying vec3 swCargo;\n':''
  if(mobile)vertex=motionVertex+vertex.replace('#include <project_vertex>','swCargo=swCarried();\n#include <project_vertex>')
  if(ride)vertex='attribute vec3 swRide;\n'+carried+vertex.replace('swSelf=vec2(1.e6);','swSelf=vec2(1.e6); swDeposit=swRide;')
  const grow=plant&&role!=='grass'?'varying vec3 swGrowth;\n':''
  if(grow)vertex=grow+vertex.replace('swSelf=vec2(1.e6);','swSelf=vec2(1.e6); swGrowth=mat3(swTransform)*normal;')
  let source=grain(fragment).replace(anchor,values+anchor)
    .replace('#include <normal_fragment_begin>',`
      #ifdef STANDARD
        roughnessFactor=swRough(roughnessFactor,swWater);
        metalnessFactor*=1.-swWater.w;
      #endif
      #include <normal_fragment_begin>`)
  if(plant)source=source.replace(/outgoingLight=mix\(outgoingLight,vec3\([^;]+frost[^;]+;/g,'')
  if(role==='grass'){
    // Evaluate the same coverage at the root before bending. No extra
    // grass geometry is created or uploaded when supply changes.
    vertex='#define SW_VERTEX\n'+rainHeight+hashFunctions+stage.slice(0,stage.indexOf('float swSlope('))+vertex.replace('smoothstep(.08,.56,snowCover)',
      'smoothstep(.08,.56,swLayer(base,1.,base.xz,0.,vec2(1.e6)).w/.05)')
  }
  if(motor)source=source.replace('smoothstep(.18,.56,diffuseColor.b)','smoothstep(.18,.56,swLamp)')
    .replace('+.11*coating','').replace('1.-coating*.82','1.-swWater.x*.82')
    .replace('reflection*(.056+fr*.62)+glint','mix(reflection*(.056+fr*.62),reflection,wetLobe)*dielectric+dielectric*glint')
    .replace('outgoingLight=outgoingLight*.38+reflection*vec3(.224,.289,.375)*(.625+fr*1.17)+glint;',
      'outgoingLight=outgoingLight*mix(.38,1.,swWater.w)+dielectric*(mix(reflection*vec3(.224,.289,.375)*(.625+fr*1.17),reflection,wetLobe)+glint);')
    .replace('outgoingLight=outgoingLight*.25+reflection*.84+2.*glint;', 'outgoingLight=outgoingLight*mix(.25,1.,swWater.w)+dielectric*(mix(reflection*.84,reflection,wetLobe)+2.*glint);')
  else if(rail)source=source.replace('1.-wetness*.82','1.-swWater.x*.82')
    .replace('reflection*vec3(.286,.354,.525)*(.827+f*.814)','mix(reflection*vec3(.286,.354,.525)*(.827+f*.814),reflection,swReflect(swWater))')
  else source=source.replace('#include <opaque_fragment>',`
    float swLobe=swReflect(swWater);
    if(swLobe>0.){
      vec3 swEye=normalize(cameraPosition-swPoint);
      vec3 swN=inverseTransformDirection(normal,viewMatrix);
      vec3 swRay=reflect(-swEye,swN);
      vec3 swLight=mix(swLow,swHigh,sqrt(smoothstep(0.,.8,swRay.y)))+swFlash*vec3(.65,.76,1.);
      float swEdge=1.-abs(dot(swEye,swN));
      swLight*=.055+.945*swEdge*swEdge*swEdge;
      #ifdef STANDARD
        vec3 swSpec=reflectedLight.indirectSpecular;
        outgoingLight+=swLobe*(swLight-swSpec);
      #else
        outgoingLight+=swLobe*swLight;
      #endif
    }
    #include <opaque_fragment>`)
  if(role==='skyline'||role==='flight')source=source.replace('#include <opaque_fragment>',`
    // The aerial camera renders straight to sRGB, without the street
    // lens. Keep snow highlights below clipping in its brighter dome.
    float swShade=${role==='flight'?'max(.30,diffuseColor.a)':'(.94+.06*seam+.09*tone)'};
    outgoingLight=mix(outgoingLight,swShade*outgoingLight/(1.+.55*outgoingLight),swWater.w);
    #include <opaque_fragment>`)
  s.fragmentShader=(rigid?'uniform float swDarkening;\n':'')+carried+grow+vary+'uniform vec3 swLow,swHigh;uniform float swFlash;\n'+
    (library?'':hashFunctions)+rainHeight+source.replace('void main() {',stage+'\nvoid main() {')
  s.vertexShader=vertex
}

const receiverRoles=['fields','grass','built','skyline','flight','window','motor'] as const
type ReceiverRole=typeof receiverRoles[number]
function receiver(role:Role):role is ReceiverRole{return receiverRoles.some(r=>r===role)}
type Binding={report:(error:string)=>void,air?:Air}
// The owner of the snow on the ground replaces the winter estimate. It
// also carries the snow on a moving part from one exposure to the next.
export type Load={readonly snowDepthM:number}
export interface SnowField{
  readonly carrying:boolean
  compile(shader:Program):void
  ride(load:Load|undefined,E:number):Load|undefined
}
export class SurfaceStage{
  readonly uniforms=uniforms()
  readonly moving=new Set<Object3D>()
  prepare?:()=>void
  needsShelter?:()=>boolean
  private members=new Map<Material,{role:Role,level:{value:number},restore:()=>void}>()
  private handles=new Map<Material,{hook:Material['onBeforeCompile'],restore:()=>void}>()
  private binding?:Binding
  private paving?:{version:string,compile:(s:Program,role:'fields'|'built')=>void}
  pavingFinish(finish:NonNullable<SurfaceStage['paving']>){
    if(this.paving)throw Error('Paving finish already bound')
    const refresh=()=>{
      for(const [m,{role}] of this.members)if(role==='fields'||role==='built')m.needsUpdate=true
    }
    this.paving=finish
    refresh()
    return ()=>{if(this.paving===finish){this.paving=undefined;refresh()}}
  }
  private finish?:{version:string,compile:(s:Program,role:ReceiverRole)=>void}
  lawnFinish(finish:NonNullable<SurfaceStage['finish']>){
    if(this.finish)throw Error('Lawn finish already bound')
    const refresh=()=>{
      for(const [m,{role}] of this.members)if(receiver(role))m.needsUpdate=true
    }
    this.finish=finish
    refresh()
    return ()=>{if(this.finish===finish){this.finish=undefined;refresh()}}
  }
  snow?:SnowField
  bindSnow(field:SnowField){
    if(this.snow)throw Error('Snow field already bound')
    const refresh=()=>{
      for(const m of [...this.members.keys(),...this.handles.keys()])m.needsUpdate=true
    }
    this.snow=field
    refresh()
    return ()=>{if(this.snow===field){this.snow=undefined;refresh()}}
  }
  // Three retains a single uniform table even when switching back to
  // a cached program. Fallback must keep the same sampler bindings.
  private air?:Air
  private rooms=new Map<string,number>()
  room(key:string){
    if(!this.rooms.has(key))this.rooms.set(key,this.rooms.size+1)
    return this.rooms.get(key)!
  }
  interior(m:Material,key:string){
    const member=this.members.get(m)
    if(member)member.level.value=this.room(key)
  }
  set(binding?:Binding){
    if(this.binding===binding)return
    if(binding?.air)this.air=binding.air
    this.binding=binding
    for(const m of this.members.keys())m.needsUpdate=true
    for(const m of this.handles.keys())m.needsUpdate=true
  }
  get active(){return !!this.binding}
  role(m:Material){return this.handles.has(m)?'bound':this.members.get(m)?.role}
  detach(){
    this.set()
    for(const {restore} of this.handles.values())restore()
    for(const {role,restore} of this.members.values())if(!['fields','built','rooms','flight','skyline'].includes(role))restore()
    this.moving.clear()
  }
  release(){
    this.detach()
    for(const {restore} of this.members.values())restore()
  }
  discover(root:Object3D,grass?:Object3D,canopy?:Texture){
    this.moving.clear()
    for(const [m,h] of this.handles)if(!explicit.has(m)||m.onBeforeCompile!==h.hook)h.restore()
    const add=(node:Mesh,m:Material)=>{
      if(explicit.has(m)){
        // Terrain's explicit binding is the material calibration override.
        if(!this.handles.has(m)&&tracked.get(m)?.kind!=='fields')this.track(m,'bound')
        return
      }
      if(this.members.has(m))return
      const role=roles.get(m)??tracked.get(m)?.kind
      if(role==='ignore')return
      if(role){this.track(m,role);return}
      if(!(m instanceof MeshLambertMaterial||m instanceof MeshPhongMaterial||m instanceof MeshStandardMaterial))return
      if(node===grass)this.track(m,'grass')
      else if(canopy&&m.map===canopy)this.track(m,'plant')
      else if(node.geometry.hasAttribute('_cruise'))this.track(m,'motor')
      else if(node.geometry.hasAttribute('swRide'))this.track(m,'window')
      else if(m.transparent&&m.opacity<.7)this.track(m,'pane')
      else if('isSkinnedMesh' in node)this.track(m,'fabric')
      else this.track(m,m instanceof MeshStandardMaterial&&m.metalness>.15?'metal':'generic')
    }
    root.traverseVisible(node=>{
      const moving=travellers.has(node)
      if(moving)this.moving.add(node)
      if(!(node instanceof Mesh))return
      if(!moving&&'isSkinnedMesh' in node){
        travel(node,0,1.6,0)
        this.moving.add(node)
      }
      const material=node.material
      if(Array.isArray(material)){
        for(let i=0,n=material.length;i<n;i++)if(i in material)add(node,material[i])
      }else add(node,material)
    })
  }
  track(m:Material,kind:Role|boolean){
    if(kind==='bound'?this.handles.has(m):this.members.has(m))return
    const role=typeof kind==='boolean'?kind?'fields':'built':kind
    const key=m.customProgramCacheKey,compile=m.onBeforeCompile,base=key.call(m)
    const enabled=()=>this.binding&&(role==='bound'?explicit.has(m):(tracked.get(m)?.active()??true)&&!explicit.has(m))
    const level={value:role==='rooms'?1:-1}
    const family=role==='metal'?'generic':role
    let wet:{value:number}|undefined
    if(family==='generic'){
      wet=darkening.get(m)??{value:0}
      wet.value=role==='metal'?.12:.28
      darkening.set(m,wet)
    }
    const restore=()=>{
      if(m.onBeforeCompile===hook){m.onBeforeCompile=compile;m.customProgramCacheKey=key}
      m.removeEventListener('dispose',restore)
      if(role==='bound')this.handles.delete(m)
      else this.members.delete(m)
    }
    const hook:Material['onBeforeCompile']=(shader,renderer)=>{
      compile.call(m,shader,renderer)
      const air=this.air
      Object.assign(shader.uniforms,this.uniforms,{swLevel:level})
      if(wet)shader.uniforms.swDarkening=wet
      if(air)Object.assign(shader.uniforms,{roofs:air.roofs,roofCentre:air.roofCentre,swLow:air.lowSky,swHigh:air.highSky,swFlash:air.flash})
      if(!this.binding||!enabled())return
      try{
        if(role==='fields'||role==='built'||role==='rooms'){
          shader.fragmentShader=extend(shader.fragmentShader,role==='fields',role==='rooms')
          if(role!=='fields')shader.vertexShader=motionVertex+shader.vertexShader.replace(
            '#include <project_vertex>','swCargo=swCarried();\n#include <project_vertex>')
        }else specialist(shader,role,weatherCoordinates.has(m))
        if(role==='fields'||role==='built')this.paving?.compile(shader,role)
        if(receiver(role))this.finish?.compile(shader,role)
        this.snow?.compile(shader)
      }catch(e){this.binding.report(role+' '+String(e))}
    }
    if(role==='bound')this.handles.set(m,{hook,restore})
    else this.members.set(m,{role,level,restore})
    m.addEventListener('dispose',restore)
    m.customProgramCacheKey=()=>(role==='bound'||tracked.has(m)?key.call(m):base)+(enabled()?'-surface-2-local-2-'+family+
      ((role==='fields'||role==='built')&&this.paving?'-'+this.paving.version:'')+
      (receiver(role)&&this.finish?'-'+this.finish.version:'')+(this.snow?'-snow':''):'')
    m.onBeforeCompile=hook
    if(enabled())m.needsUpdate=true
  }
}
