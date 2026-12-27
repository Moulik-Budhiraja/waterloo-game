import {Color,MeshStandardMaterial,Vector3} from 'three'
import {describe} from '../material-library/catalog.ts'
import {palette,type Dog} from './profile.ts'

const fabric=describe('fabric'),plastic=describe('plastics'),metal=describe('metals')
const patterns=['lab','gold','saddle','mask','solid','merle','parti','sable','tux','tri',
  'wolf','hound','snow','steel','brindle','patch','points','fox','black']
const surface=`
varying vec3 restDog;
varying float zoneDog;
uniform vec3 dimsDog, headDog, baseDog, tanDog, blackDog, whiteDog;
uniform vec3 islandsDog[14];
uniform float toneDog, wetDog, napDog, leatherDog;
uniform int patternDog;
uniform vec3 steelDog,creamDog,silverDog;
uniform float muzzleDog;
uniform vec2 socksDog;
uniform int greyDog[25];
uniform bool seniorDog;
float greyPatchDog(vec2 uv,int offset){
  vec2 grid=clamp(uv,0.,.99999)*10.;
  int cell=offset+int(grid.x)+10*int(grid.y);
  if((greyDog[cell/16] & (1<<(cell%16)))==0)return 0.;
  vec2 tuft=fract(grid)-.5;
  return 1.-smoothstep(.42,.61,length(tuft*vec2(.88,1.06)));
}
float edgeDog(float d){return smoothstep(-.001,.001,d);}
vec3 paintDog(int z){
  float h=dimsDog.x,b=dimsDog.y,k=dimsDog.z;
  vec3 p=restDog,local=p-headDog;
  float x=abs(p.x), y=p.y;
  vec3 c=baseDog;
  if(z==10)return vec3(.003);
  if(z==11)return vec3(.01444,.01229,.01229);
  if(z==12)return vec3(.03955,.01938,.00972);
  if(z==13)return vec3(.05286,.03955,.03434);
  if(z==14)return vec3(.01521,.18447,.18782);
  if(z==15)return vec3(.5333,.5583,.5776);
  bool muzzle=z==4||z==5;
  bool front=z==2||(z==1&&p.z>.49*b);
  float bib=front?edgeDog(p.z-.52*b-x*.36):0.;
  float blaze=(z==3||muzzle)?edgeDog(.075*k-x)*edgeDog(local.z-.18*k):0.;
  float sock=z==8?edgeDog(.25*h-y):0.;
  float saddle=z==1?edgeDog(min(y-.74*h,.5*b-abs(p.z))):0.;
  if(patternDog==2){
    c=mix(c,blackDog,max(saddle,z==9||muzzle||z==7?1.:z==3?edgeDog(local.z-.24*k):0.));
  }
  if(patternDog==3&&(muzzle||z==7))c=blackDog;
  if(patternDog==5||patternDog==6||patternDog==15){
    float island=0.;
    if(z==1||z==8){
      for(int i=0;i<7;i++){
        vec3 patchDog=islandsDog[i+(p.x>0.?0:7)];
        island=max(island,edgeDog(patchDog.z-distance(p.zy,patchDog.xy)));
      }
    }
    if(patternDog==5)c=mix(c,blackDog,island);
    else c=mix(whiteDog,c,z==7||z==6?1.:z==3?edgeDog(x-.10*k):island);
  }
  if(patternDog==5||patternDog==9||patternDog==13||patternDog==16){
    float pointDog=z==6?1.:z==8?edgeDog(.49*h-y):z==3?edgeDog(-.05*k-local.y):0.;
    c=mix(c,tanDog,pointDog);
  }
  if(patternDog==7){
    c=mix(c,blackDog,z==7?.75:saddle*.67);
    if(z==2)c=whiteDog;
  }
  if(patternDog==10){
    float dorsal=z==1?edgeDog(y-.65*h):z==2?edgeDog(headDog.z-.12*h-p.z):
      z==3?max(edgeDog(.10*k-x),edgeDog(.1*k-local.z)):z==7||z==9?1.:0.;
    c=mix(whiteDog,steelDog,dorsal);
  }
  if(patternDog==11){
    if(z>=2&&z<=7)c=mix(tanDog,whiteDog,blaze);
    if(z==1)c=mix(whiteDog,blackDog,saddle);
    if(z==9)c=mix(blackDog,whiteDog,edgeDog(y-1.36*h));
  }
  if(patternDog==14&&z==1){
    float stripe=abs(mod(p.z+.23*y+.004*sin(y*55.)+.0175,.035)-.0175);
    float aa=max(.001,fwidth(stripe));
    c=mix(c,blackDog,(1.-smoothstep(.006-aa,.006+aa,stripe))*edgeDog(x-.085*h));
  }
  if(patternDog==17){
    float pale=z==1?edgeDog(.66*h-y):z==2?bib:muzzle||z==3?edgeDog(-.09*k-local.y):0.;
    c=mix(c,creamDog,pale);
  }
  if(patternDog==5||patternDog==8||patternDog==9)c=mix(c,whiteDog,max(blaze,bib));
  if(patternDog==5||(patternDog>=7&&patternDog<=9)||(p.z>0.&&(p.x>0.?socksDog.x:socksDog.y)>.5))
    c=mix(c,whiteDog,sock);
  if(seniorDog&&(muzzle||z==6||z==3)){
    // Two 10x10 rest charts per side. The chin wraps onto the lower cheeks.
    bool brow=z==6;
    vec2 uv=brow?vec2((x/k-.205)/.24,(local.y/k-.08)/.17):
      vec2((local.z-.22*k)/(.305*k+muzzleDog),(-local.y/k-.085)/.33);
    if(brow||muzzle||(local.y<-.085*k&&local.z>.22*k)){
      // Comb boundaries along the jaw instead of printing a square grid.
      uv.x+=.017*sin(uv.y*39.)+.009*sin(uv.y*93.);
      uv.y+=.013*sin(uv.x*51.)+.012*sin((uv.x+uv.y)*29.);
      float tuft=greyPatchDog(uv,(p.x>0.?0:100)+(brow?200:0));
      vec2 centre=abs(fract(clamp(uv,0.,.99999)*10.)-.5);
      float inner=1.-smoothstep(.29,.34,max(centre.x,centre.y));
      vec3 grey=mix(silverDog,steelDog,inner*step(.51,c.g));
      c=mix(c,grey,.80*tuft);
    }
  }
  if(z==8)c*=.76+.24*smoothstep(0.,.10*h,y);
  return clamp(c*toneDog*(1.-.2*wetDog),0.,1.);
}`
export function coat(d:Dog,wetness=0){
  const wet=Math.max(0,Math.min(1,wetness))
  const mat=new MeshStandardMaterial({roughness:.83,metalness:0})
  const spots=['l','r'].flatMap(side=>Array.from({length:7},(_,i)=>{
    const v=d.spots[side as 'l'|'r'][i]
    return v?new Vector3(v.z,v.y,v.r):new Vector3(0,0,-1)
  }))
  const ranks=new Int32Array(25)
  const {muzzle,brow}=d.silver
  for(const [chart,cells] of [muzzle.l,muzzle.r,brow.l,brow.r].entries()){
    for(const i of cells){
      const bit=chart*100+i
      ranks[bit>>4]|=1<<(bit&15)
    }
  }
  mat.onBeforeCompile=shader=>{
    const uniforms={dimsDog:new Vector3(d.H,d.B,d.K),headDog:new Vector3(0,d.H*1.24,d.B/2+.34*d.H),
      steelDog:new Color(palette.steel),creamDog:new Color(palette.cream),silverDog:new Color(palette.silver),
      muzzleDog:d.M,greyDog:ranks,seniorDog:d.band==='senior',socksDog:[+d.socks.l,+d.socks.r],
      islandsDog:spots,patternDog:patterns.indexOf(d.pattern),toneDog:d.tone,baseDog:new Color(palette[d.pigment]),
      tanDog:new Color(palette.tan),blackDog:new Color(palette.black),whiteDog:new Color(palette.white),
      wetDog:wet,napDog:fabric.scale,leatherDog:plastic.scale,ringRoughness:metal.roughness}
    for(const [key,value] of Object.entries(uniforms))shader.uniforms[key]={value}
    shader.vertexShader='attribute float _zone; varying vec3 restDog; varying float zoneDog;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nrestDog=position; zoneDog=_zone;')
    shader.fragmentShader=surface+'\nuniform float ringRoughness;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        int dogZone=int(zoneDog+.5);
        diffuseColor.rgb*=paintDog(dogZone);
        vec2 grainDog=vec2(dot(restDog,vec3(3100.,3900.,-530.)),dot(restDog,vec3(-1730.,3240.,610.)));
        vec2 threadsDog=sin(grainDog)*(1.-smoothstep(vec2(.45),vec2(3.),fwidth(grainDog)));
      `).replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=(dogZone==11?.42:dogZone==12?.16:dogZone==13?.68:dogZone==15?ringRoughness:
          dogZone<10?.83-.15*wetDog:.62)+.03*threadsDog.x;
      `).replace('#include <metalnessmap_fragment>','float metalnessFactor=dogZone==15?1.:0.;')
      .replace('#include <normal_fragment_maps>',`
        vec3 tangentDog=normalize(cross(normal,abs(normal.y)<.99?vec3(0,1,0):vec3(1,0,0)));
        normal=normalize(normal+(dogZone<10?napDog:leatherDog)/3.*
          (threadsDog.x*tangentDog+threadsDog.y*cross(normal,tangentDog)));
      `)
  }
  return mat
}
