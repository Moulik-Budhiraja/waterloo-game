import type {Material,Texture} from 'three'
import {catalogue,hash,bucket} from './catalog.ts'
import type {Materials} from './resources.ts'
import {sampling} from './shader.ts'

type Kind='fields'|'rooms'|'built'|'pane'|'door'|'leaves'
export const tracked=new WeakMap<Material|Material[],{kind:Kind,compile:Material['onBeforeCompile'],active:()=>boolean}>()
export const explicit=new WeakSet<Material>()
export const codes:Record<number,string>={
 1:'brick',73:'concrete',5:'vegetation',7:'wood',78:'wood',9:'fabric',22:'fabric',
 14:'metals',180:'metals',191:'metals',3:'glass',12:'glass',
 43:'concrete',168:'concrete',171:'concrete',44:'asphalt',45:'concrete'
}
export function run(family:string,seed?:number){
 const id='city/'+family
 return {family,owner:id,part:id,seed:seed??hash(id,id,family)}
}
const layer=(name:string)=>catalogue.findIndex(r=>r.family===name)
const selection=Object.entries(codes).map(([code,name])=>'m=='+code+'.?'+layer(name)+':').join('')+'-1'
const common=sampling.replace(/uniform highp uint mlSeed;[\s\S]*?struct Finish/, `
uniform highp uint mlSeeds[10];
uniform vec4 mlRecipes[10];
uniform vec3 mlMeans[10];
uint mlSeed;
vec4 mlRecipe,mlControls=vec4(0.),mlMasks=vec4(0.),mlWeather=vec4(0.);
vec3 mlMean,mlTint=vec3(1.);
float mlDisabled=0.,mlFine=0.,mlLayout;
struct Finish`)+`
Finish citySample(int i,vec2 point,vec2 dx,vec2 dy){
 mlRecipe=mlRecipes[i];mlSeed=mlSeeds[i];mlMean=mlMeans[i];mlLayout=i==1?1.:0.;
 Finish f=mlSample(point,dx,dy);
 f.colour/=mlMean;
 return f;
}
void accumulate(inout Finish outF,int i,float weight,vec2 point,vec2 dx,vec2 dy,vec3 base){
 if(weight<=0.)return;
 Finish f=citySample(i,point,dx,dy);
 outF.colour+=weight*base*(f.colour-1.);
 outF.slope+=weight*f.slope;
 outF.rough+=weight*f.rough;
 outF.wear+=weight;
}
`
const ground=`
Finish city=Finish(vec3(0.),vec2(0.),0.,0.,0.);
vec2 cityX=dFdx(p),cityY=dFdy(p);
bool exclusive=(benchPath||porterCross)&&b==0.&&r*g>0.;
float interlock=exclusive?g:(1.-r)*g*(1.-b);
float grassWeight=exclusive?max(0.,1.-street-paving):(1.-r)*(1.-g)*(1.-b);
// The gradients above belong to the whole footprint. Only the textureGrad
// taps run inside this loop. Visit active layers in their original order so
// the grain and paving seam still come from the same samples.
float walkWeight=paving-interlock;
int cityLayers=(street<=0.?0:1)|(interlock<=0.?0:2)|(walkWeight<=0.?0:4)|(grassWeight<=0.?0:8);
while(cityLayers!=0){
 int bit=cityLayers&-cityLayers;
 cityLayers-=bit;
 int layer=bit==1?2:bit==2?3:bit==4?0:9;
 float weight=bit==1?street:bit==2?interlock:bit==4?walkWeight:grassWeight;
 vec3 base=bit==1?road:bit==2?pavers:bit==4?walk:lawn;
 accumulate(city,layer,weight,p,cityX,cityY,base);
}
value+=city.colour;
city.rough/=max(.0001,city.wear);
vec2 cityUV=p;
float outside=street`
// A normalized or collapsed owner chart must not request subpixel detail
// finer than the projected width of one pixel in metres.
const footprint=`
float pixelSize=min(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
if(max(length(cityX),length(cityY))<pixelSize){
 cityX=vec2(pixelSize,0.);cityY=vec2(0.,pixelSize);
}
`
const batch=`
int finishId=${selection};
vec2 cityUV=m==44.?vPoint.xz:m==73.?vec2(p.x,vPoint.y):p;
vec2 cityX=dFdx(cityUV),cityY=dFdy(cityUV);
Finish city=Finish(vec3(0.),vec2(0.),0.,0.,0.);
float baseWet=0.;
${footprint}
if(finishId>=0){
 city=citySample(finishId,cityUV,cityX,cityY);
 city.wear=1.;
 diffuseColor.rgb*=city.colour;
}
`
const normal=`
#include <normal_fragment_maps>
vec3 cityDx=dFdx(-vViewPosition),cityDy=dFdy(-vViewPosition);
float detUV=cityX.x*cityY.y-cityX.y*cityY.x;
if(city.wear>0.&&abs(detUV)>1.e-12){
 vec3 du=cityDx*cityY.y-cityDy*cityX.y,dv=cityDy*cityX.x-cityDx*cityY.x;
 normal=normalize(normal+sign(detUV)*(city.slope.x*normalize(du)+city.slope.y*normalize(dv)));
}
`
const light=`
if(city.wear>0.){
 vec3 V=normalize(vViewPosition);
 float R=max(.08,city.rough*(1.-.78*baseWet));
 vec3 ray=inverseTransformDirection(reflect(-V,normal),viewMatrix);
 // The directional lobe below already includes the sun. Convolve the
 // surrounding sky gradient separately, keeping sharp clouds on glass.
 vec3 envLight=mix(lowSky,highSky,sqrt(smoothstep(0.,.8,ray.y)));
 float cloud=smoothstep(.11,.46,cloudiness)*(1.-smoothstep(.51,.97,cloudiness))*(1.-twilight);
 if(cloud>.001&&R<.6)envLight=mix(envLight,textureLod(skyTex,skyUv(ray),R*8.).rgb,cloud*.67*(1.-smoothstep(.2,.6,R)));
 envLight=mix(vec3(.067,.102,.095)*(1.-twilight*.89),envLight,smoothstep(-.09,.19,ray.y));
 envLight=mix(envLight,highSky,R*R)+vec3(.65,.76,1.)*flash;
 vec3 F0=mix(vec3(.04),diffuseColor.rgb,city.metal);
 float grazing=1.-clamp(dot(V,normal),0.,1.);
 float square=grazing*grazing;
 vec3 F=F0+(1.-F0)*square*square*grazing;
 vec3 spec=envLight*F*(1.-.64*R);
 #if NUM_DIR_LIGHTS > 0
 vec3 H=normalize(directionalLights[0].direction+V);
 float nh=max(dot(normal,H),0.),a=R*R*R*R;
 float denom=nh*nh*(a-1.)+1.;
 float D=a/max(.000001,3.14159*denom*denom);
 spec+=F*D*.25*reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.015));
 #endif
 outgoingLight+=city.wear*(spec-(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*(city.metal+(1.-city.metal)*F));
}
`
function mapped(source:string,kind:Kind){
 const fields=kind==='fields'
 if(fields)source=source.replace('float outside=street',ground)
  .replace('if(baseWet>.005){','if(baseWet>.005&&city.wear<1.){')
  .replace('baseWet*glints','(1.-city.wear)*baseWet*glints')
  // Keep surveyed patterns and the large-scale colour passes. Replace
  // legacy fine noise with its linear mean, measured from the source maps.
  .replace('texture2D(stoneTex,p*1.7).r','.52')
  .replace('asphaltAt(roadP).rgb','vec3(.130685,.126418,.122787)')
  .replace('vec2 roadP=p*.216;', 'if(r*g*b==0.)lawn=vec3(.132567,.204791,.048033)*(.69+macro*vec3(1.62,1.35,4.));\nvec2 roadP=p*.216;')
 else source=source.replace('diffuseColor.rgb*=texture2D(brickTex,p*.26).rgb*1.90;','')
  .replace('diffuseColor.rgb*=barkAt(p*vec2(.77,.42)).rgb*4.4;','')
  .replace('diffuseColor.rgb*=.33+1.61*grain;','')
  .replace('diffuseColor.rgb*=clothAt(p*(m==9.?.76:1.72)).rgb*2.57;','')
  .replace('(.62+.9*grain)*(.8+.4*cloud)','1.')
  .replace('m==11.||m==14.','m==11.')
  .replace(/else if\(m==180\.\) \{[\s\S]*?else if\(m==13\.\)/,'else if(m==13.)')
  .replace('if(wet>.005){','baseWet=wet;if(wet>.005&&finishId<0){')
  .replace(kind==='rooms'?'#include <alphatest_fragment>':'if(max(wetness,snowpack)>.001&&n.y>.62){',token=>batch+'\n'+token)
 return common+source.replace('#include <normal_fragment_maps>',normal)
  .replace('#include <opaque_fragment>',light+'\n#include <opaque_fragment>')
}
function special(shader:Parameters<Material['onBeforeCompile']>[0],kind:Kind){
 const leaf=kind==='leaves'
 shader.vertexShader=(leaf?'attribute vec2 leafMetres;':'')+'varying vec2 cityRest;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 cityRest=${leaf?'leafMetres*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz))':'uv'};`)
 shader.fragmentShader=common+'varying vec2 cityRest;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 cityX=dFdx(cityRest),cityY=dFdy(cityRest);
 ${footprint}`).replace('#include <alphahash_fragment>',`
 #include <alphahash_fragment>
 Finish city=citySample(${leaf?9:4},cityRest,cityX,cityY);
 city.wear=1.;
 diffuseColor.rgb*=city.colour;`).replace('#include <normal_fragment_maps>',normal)
 .replace('#include <opaque_fragment>',`
 outgoingLight+=reflectedLight.directDiffuse*(1.-city.rough)*.04;
 #include <opaque_fragment>`)
}
export class WorldFinishes{
 private members=new Set<Pick<Material,'needsUpdate'>>()
 private enabled=false
 private redraws=new Set<()=>void>()
 // A saved view taken without textures only needs the next successful load.
 redrawWhenReady(redraw:()=>void){
  if(this.enabled)return
  this.redraws.add(redraw)
  return ()=>{this.redraws.delete(redraw)}
 }
 get count(){return this.enabled?this.members.size:0}
 private base={value:null as Texture|null}
 private detail={value:null as Texture|null}
 private seeds={value:new Uint32Array(10)}
 private recipes={value:new Float32Array(40)}
 private means={value:new Float32Array(catalogue.flatMap(r=>r.colour))}
 update(ref?:Materials,legacy=false,seed?:number){
  const pack=ref?.pack
  this.base.value=pack?.arrays[0]??null
  this.detail.value=pack?.arrays[1]??null
  for(const r of catalogue){
   const s=run(r.family,seed).seed,w=bucket(s%100)
   this.seeds.value[r.layer]=s
   this.recipes.value.set([r.layer,r.side,r.scale,w==='used'?.12:w==='worn'?.36:0],4*r.layer)
  }
  const on=!!pack&&!legacy
  if(this.enabled===on)return
  this.enabled=on
  for(const m of this.members)m.needsUpdate=true
  if(on){
   for(const redraw of this.redraws)redraw()
   this.redraws.clear()
  }
 }
 // Both sides of a pane share one finish. Refresh the shader on each
 // pass and keep the binding live until its last pass is disposed.
 track(binding:Material|[Material,Material],kind:Kind){
  if(!Array.isArray(binding)){
   this.members.add(binding)
   binding.addEventListener('dispose',()=>this.members.delete(binding))
   this.prepare(binding,kind,binding)
   return
  }
  const passes=new Set(binding)
  const pair={set needsUpdate(value:boolean){for(const m of passes)m.needsUpdate=value}}
  this.members.add(pair)
  for(const m of passes){
   const release=()=>{
    m.removeEventListener('dispose',release)
    passes.delete(m)
    if(!passes.size)this.members.delete(pair)
   }
   m.addEventListener('dispose',release)
   this.prepare(m,kind,binding)
  }
 }
 private prepare(m:Material,kind:Kind,binding:Material|Material[]){
  const compile=m.onBeforeCompile,active=()=>this.enabled&&!explicit.has(m)
  const finish={kind,compile,active}
  tracked.set(m,finish)
  if(m!==binding)tracked.set(binding,finish)
  m.customProgramCacheKey=()=>kind+(active()?'-city-v1':'-legacy-v1')
  m.onBeforeCompile=(s,r)=>{
   compile.call(m,s,r)
   Object.assign(s.uniforms,{mlBase:this.base,mlDetail:this.detail,mlRecipes:this.recipes,mlMeans:this.means,mlSeeds:this.seeds})
   if(!active())return
   if(kind==='leaves'||kind==='pane'||kind==='door')special(s,kind)
   else s.fragmentShader=mapped(s.fragmentShader,kind)
  }
 }
}
