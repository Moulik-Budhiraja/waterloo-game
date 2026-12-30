const common=`
uniform highp sampler2DArray mlBase,mlDetail;
uniform highp uint mlSeed;
uniform vec4 mlRecipe,mlControls,mlMasks,mlWeather;
uniform vec3 mlMean,mlTint;
uniform float mlDisabled,mlFine,mlLayout;
struct Finish {vec3 colour; vec2 slope; float rough; float metal; float wear;};
uint mlByte(uint h,uint b){return (h^b)*16777619u;}
uint mlIndex(uint h,int n){
 h=mlByte(h,0u);
 if(n<0)h=mlByte(h,45u);
 // Avoid dynamic integer division on ordinary city coordinates.
 uint v=uint(abs(n));
 if(v>=100000u){
  if(v>=1000000000u)h=mlByte(h,48u+v/1000000000u);
  if(v>=100000000u)h=mlByte(h,48u+(v/100000000u)%10u);
  if(v>=10000000u)h=mlByte(h,48u+(v/10000000u)%10u);
  if(v>=1000000u)h=mlByte(h,48u+(v/1000000u)%10u);
  h=mlByte(h,48u+(v/100000u)%10u);
 }
 if(v>=10000u)h=mlByte(h,48u+(v/10000u)%10u);
 if(v>=1000u)h=mlByte(h,48u+(v/1000u)%10u);
 if(v>=100u)h=mlByte(h,48u+(v/100u)%10u);
 if(v>=10u)h=mlByte(h,48u+(v/10u)%10u);
 return mlByte(h,48u+v%10u);
}
vec2 mlOffset(uint column,int row){
 uint h=mlByte(mlIndex(column,row),0u);
 return fract(vec2(mlByte(mlByte(h,117u),120u),mlByte(mlByte(h,118u),121u))/4294967296.);
}
float mlNoise(vec2 p){
 ivec2 i=ivec2(floor(p));
 vec2 t=smoothstep(vec2(0.),vec2(1.),fract(p));
 uint left=mlIndex(mlSeed,i.x),right=mlIndex(mlSeed,i.x+1);
 return mix(mix(mlOffset(left,i.y).x,mlOffset(right,i.y).x,t.x),
 mix(mlOffset(left,i.y+1).x,mlOffset(right,i.y+1).x,t.x),t.y);
}
`
// Interior finishes use procedural noise and sign faces replace the coating
// pass. Both hooks must also exist in the texture-free program.
const coating=`
 float wet=mlWeather.x*mlWeather.y;
 a.rough=mix(a.rough,.12,wet);
 a.colour=mix(a.colour*(1.-.37*wet),vec3(.89,.92,.96),mlWeather.x*max(mlWeather.z,mlWeather.w));
 a.colour=clamp(a.colour,0.,1.);
 return a;
}`
export const restoring=common+`
Finish mlSample(vec2 p,vec2 dx,vec2 dy){
 Finish a=Finish(mlMean*mlTint,vec2(0.),clamp(mlControls.x+mlControls.y,0.,1.),max(0.,mlControls.z),0.);`+coating
export const sampling=common+`
void mlTap(inout Finish f,vec2 uv,vec2 dx,vec2 dy,uint column,int row,float w){
 vec3 q=vec3(uv+mlOffset(column,row),mlRecipe.x);
 vec4 base=textureGrad(mlBase,q,dx,dy),detail=textureGrad(mlDetail,q,dx,dy);
 vec2 xy=(detail.xy*2.-1.)*mlRecipe.z;
 f.colour+=w*base.rgb;
 f.slope+=w*xy*inversesqrt(max(.001,1.-dot(xy,xy)));
 f.rough+=w*detail.z;f.metal+=w*detail.w;f.wear+=w*base.a;
}
Finish mlSample(vec2 p,vec2 dx,vec2 dy){
 vec2 uv=p/mlRecipe.y;
 dx/=mlRecipe.y;dy/=mlRecipe.y;
 vec2 q=vec2(uv.x-uv.y*.577350269,uv.y*1.154700538);
 ivec2 cell=ivec2(floor(q));
 vec2 f=fract(q);
 int s=1;
 if(f.x+f.y>1.){cell+=1;f=1.-f;s=-1;}
 Finish a=Finish(vec3(0.),vec2(0.),0.,0.,0.);
 uint column=mlIndex(mlSeed,cell.x);
 mlTap(a,uv,dx,dy,column,cell.y,1.-f.x-f.y);
 mlTap(a,uv,dx,dy,mlIndex(mlSeed,cell.x+s),cell.y,f.x);
 mlTap(a,uv,dx,dy,column,cell.y+s,f.y);
 if(mlDisabled==1.)a.colour=mlMean;
 if(mlDisabled==2.)a.slope=vec2(0.);
 if(mlDisabled==3.)a.rough=mlControls.x;
 if(mlFine>0.)return a;
 // Restore contrast lost by interpolation and footprint filtering.
 float spread=length(vec3(1.-f.x-f.y,f));
 float field=(a.wear-.5)/spread;
 // Low-frequency vertical tracks and growth rings have higher residual contrast.
 float gain=mlRecipe.x==4.?1.08:mlRecipe.x==6.?1.14:mlRecipe.x==7.?1.26:1.21;
 float rank=clamp(field*gain+.5+(.032-.016*float(mlRecipe.x==7.))*smoothstep(0.,.11,field)+mlMasks.x*.16,0.,1.);
 float m=mlRecipe.w==0.?0.:smoothstep(1.-mlRecipe.w-.025,1.-mlRecipe.w+.025,rank);
 a.wear=max(m,mlMasks.y);
 float signWear=(mlRecipe.x==2.||mlRecipe.x==7.)?-1.:1.;
 a.colour*=mlTint*(.94+.12*mlNoise(p/7.))*(1.+.15*a.wear);
 a.rough=clamp(a.rough+mlControls.y+.10*signWear*a.wear,0.,1.);
 a.slope*=1.+.25*signWear*a.wear;
 if(mlControls.z>=0.)a.metal=mlControls.z;
 if(mlRecipe.x==5.)a.metal*=1.-smoothstep(.85,1.,a.wear);
 if(mlLayout>0.){
  bool brick=mlRecipe.x==1.;
  vec2 pitch=vec2(.2,brick?.067:.1);
  vec2 unit=p/pitch;
  unit.x+=.5*mod(floor(unit.y),2.);
  vec2 edge=(.5-abs(fract(unit)-.5))*pitch;
  float gap=brick?.005:.002;
  float width=max(.0001,max(length(dx),length(dy))*mlRecipe.y);
  vec2 line=1.-smoothstep(vec2(gap-width),vec2(gap+width),edge);
  float seam=max(line.x,line.y)*(1.-smoothstep(.012,.065,width));
  a.colour=mix(a.colour,brick?vec3(.38,.33,.27):vec3(.085,.073,.06),seam);
 }`+coating
export function terrainShader(source:string,sample=sampling){
 return sample+source.replace('float outside=street',`
 float mlArea=mlFine>1.?1.:mlRecipe.x==9.?(1.-r)*(1.-g)*(1.-b):paving;
 vec2 mlDx=dFdx(p),mlDy=dFdy(p);
 Finish ml=Finish(vec3(0.),vec2(0.),1.,0.,0.);
 if(mlArea>0.)ml=mlSample(p,mlDx,mlDy);
 float mlWeight=mlArea*mlControls.w*(1.-max(mlMasks.z,mlMasks.w));
 vec3 mlColour=ml.colour;
 if(mlRecipe.x==3.&&mlFine==0.)mlColour*=value/mlMean;
 value=mix(value,mlColour,mlWeight);
 float outside=street`)
 .replace('if(baseWet>.005){','if(baseWet>.005&&mlWeight<1.){')
 .replace('baseWet*glints','(1.-mlWeight)*baseWet*glints')
 .replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 vec3 mlN=normalize(normalize(vObjectNormal)+vec3(ml.slope.x,0.,ml.slope.y));
 normal=normalize(mix(normal,mat3(viewMatrix)*mlN,mlWeight));`)
 .replace('#include <opaque_fragment>',`
 if(mlWeight>0.){
 float mlR=max(.045,ml.rough*(1.-.78*baseWet));
 vec3 mlRay=reflect(-viewDir,mlN);
 vec3 mlSky=mix(reflection(mlRay),horizon(vec3(0.,1.,0.)),mlR*mlR);
 vec3 mlF0=mix(vec3(.04),ml.colour,ml.metal);
 vec3 mlF=mlF0+(1.-mlF0)*pow(1.-clamp(dot(viewDir,mlN),0.,1.),5.);
 vec3 mlSpec=mlSky*mlF*(1.-.64*mlR);
 #if NUM_DIR_LIGHTS > 0
 vec3 mlH=normalize(directionalLights[0].direction+mat3(viewMatrix)*viewDir);
 float mlNH=max(dot(normal,mlH),0.),mlA=pow(mlR,4.);
 float mlD=mlA/max(.000001,3.14159*pow(mlNH*mlNH*(mlA-1.)+1.,2.));
 mlSpec+=mlF*mlD*.25*reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.015));
 #endif
 outgoingLight+=mlWeight*(mlSpec-(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*(ml.metal+(1.-ml.metal)*mlF));
 if(mlFine>0.)outgoingLight=ml.colour;
 }
 #include <opaque_fragment>`)
}
