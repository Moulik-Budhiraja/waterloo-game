import {detail,district} from './volume.ts'
import {width,span} from './atlas.ts'
import {sampleSky} from '../sky-and-atmosphere/shader.ts'

// Use the same directional table as the atmosphere and the glass owner.
// Specialist programs without skyTex borrow it only for the bound draw.
export function radiance(source:string){
  const sky=source.includes('vec2 atmosphereUV(')?'':sampleSky+'uniform sampler2D skyTex;\n'
  return sky+`
uniform vec3 probeLow,probeHigh,probeBeam,probeSun;
uniform float probeFlash,probeNight,probeY,probeSnow;
uniform int probeDisable,probeDoorCount;
uniform vec4 probeDoors[16];
vec3 probeValue=vec3(0.);
float probeDepth=-1.,probeFilm=0.,probeRough=0.,probeClass=0.;
vec3 probeSky(vec3 d){
  vec3 result=physicalSky>.5?textureLod(skyTex,atmosphereUV(d),0.).rgb:
    mix(probeLow,probeHigh,sqrt(smoothstep(0.,.8,d.y)));
  return result+probeFlash*vec3(.65,.76,1.);
}
vec3 probeTrace(vec3 origin,vec3 face,vec3 d){
  vec3 local=origin-vec3(ambientOrigin.x+${span/2}.,probeY,ambientOrigin.y+${span/2}.);
  float invSpeed=1./dot(abs(d),vec3(1.));
  float walk=.035,through=1.;
  vec3 sum=vec3(0.);
  for(int i=0;i<32;i++){
    vec3 p=local+walk*d;
    bool fine=max(abs(p.x),abs(p.z))<${detail.side*detail.pitch/2}.&&p.y>=${detail.base}.&&p.y<${detail.base+detail.rows*detail.pitch}.;
    int side=fine?${detail.side}:${district.side};
    float pitch=fine?${detail.pitch}:1.;
    vec3 v=p/pitch+vec3(float(side/2),fine?${-detail.base/detail.pitch}.:${-district.base}.,float(side/2));
    ivec3 cell=ivec3(floor(v));
    if(!fine&&(min(min(cell.x,cell.z),cell.y)<0||max(cell.x,cell.z)>=side||cell.y>=${district.rows}))break;
    int k=cell.x+side*(cell.z+side*cell.y)+(fine?0:${district.offset});
    vec2 hit=texelFetch(ambientMap,ivec2(k%${width},k/${width}),0).ba;
    if(hit.x<=0.){
      walk+=pitch*max(.75,(-hit.x-2.)*invSpeed);
      continue;
    }
    int info=int(hit.y),axis=(info/5)%3,slopes=info/15,kind=slopes/25;
    vec3 n=vec3(1.,.5*float(slopes%5)-1.,.5*float((slopes/5)%5)-1.);
    n=axis==0?n:axis==1?n.zxy:n.yzx;
    float rate=dot(n,d),plane=.2*float(info%5)-.4;
    float shift=(plane-dot(n,fract(v)-.5))/(abs(rate)>.0001?rate:1.);
    float depth=walk+pitch*shift;
    // Quantised planes can sit in front of their receiver.
    bool same=depth<1.75*pitch&&abs(dot(face,normalize(n)))>.89;
    if(same||abs(rate)<.0001||abs(shift)>1.25||depth<.025){
      walk+=pitch*.72;
      continue;
    }
    if(probeDepth<0.)probeDepth=depth;
    n=normalize(rate<0.?n:-n);
    int code=int(hit.x)-1;
    vec3 tint=vec3(code%16,(code/16)%16,code/256)/vec3(15.,15.,7.);
    tint=mix(tint*tint,vec3(.89,.92,.96),probeSnow*smoothstep(.2,.8,n.y));
    vec3 H=mix(ambientGround,ambientSky,.5+.5*n.y);
    vec3 value=tint*(H+probeBeam*max(0.,dot(n,probeSun))+probeFlash)*.318309886;
    if(kind==3)value+=1.12*tint;
    if(kind==4){
      vec3 emission=probeNight*vec3(1.,.83,.56)*1.16*tint;
      #ifdef WET_STREET
      if(wetJ>0.){
        float share;
        emission*=wetSocket(origin+depth*d,origin-.002*face,share);
        wetFace=through*exp(-.0016*depth)*emission*share;
      }
      #endif
      value+=emission;
    }
    if(kind==1||kind==2)value+=probeNight*vec3(.38,.31,.21);
    float transmission=kind==2?.77:0.;
    sum+=through*(1.-transmission)*mix(value,probeLow,1.-exp(-.0016*depth));
    through*=transmission;
    if(through==0.)return sum;
    walk+=max(pitch,depth-walk+pitch);
  }
  return sum+through*probeSky(d);
}
// Resolved sliding and swinging leaves take precedence over the baked
// street. Test them at their current transform, ahead of the first blocker.
vec3 probeLeaf(vec3 origin,vec3 d,vec3 background){
  float prior=probeDepth<0.?330.:probeDepth;
  vec3 result=background;
  for(int i=0;i<probeDoorCount;i++){
    vec4 centre=probeDoors[2*i],axis=probeDoors[2*i+1];
    vec3 v=centre.xyz-origin;
    vec2 n=vec2(-axis.y,axis.x);
    float rate=dot(n,d.xz);
    if(abs(rate)<.0001)continue;
    float t=dot(n,v.xz)/rate;
    if(t<=.002||t>=prior)continue;
    vec3 delta=d*t-v;
    vec2 margin=axis.zw-abs(vec2(dot(delta.xz,axis.xy),delta.y));
    if(min(margin.x,margin.y)<0.)continue;
    prior=probeDepth=t;
    bool frame=min(margin.x,margin.y)<.055||abs(delta.y+.31)<.035;
    vec3 light=.5*(ambientGround+ambientSky)+probeBeam*abs(dot(n,probeSun.xz));
    vec3 pane=light*vec3(.04,.08,.10)+probeNight*vec3(.38,.31,.21);
    #ifdef WET_STREET
    wetFace*=frame?0.:1.-centre.w;
    #endif
    result=frame?.036*light:mix(background,pane,centre.w);
  }
  return result;
}
vec3 probeIncident(vec3 point,vec3 face,vec3 dir,float rough){
  vec3 d=normalize(dir);
  probeRough=clamp(rough,0.,1.);
  probeDepth=-1.;
  vec2 delta=abs(point.xz-ambientOrigin-${span/2}.);
  float edge=max(delta.x,delta.y);
  if(dot(face,d)<=0.)return vec3(0.);
  // Only unresolved rays and the outer fade need spherical projection.
  // In particular, a rough patch in the interior already has its entire
  // footprint in the integrated layer.
  vec3 value=vec3(0.);
  if(edge<${span/2}.){
    vec3 origin=point+.002*face;
    if(probeRough<.57){
      value=probeTrace(origin,face,d);
      if(probeDoorCount>0&&edge<24.)value=probeLeaf(origin,d,value);
    }
    // Approximate a broad footprint with the already integrated local
    // field. Interpolate the two adjacent perceptual roughness levels.
    float lod=7.*probeRough,lo=floor(lod)/7.,hi=ceil(lod)/7.;
    float spread=mix(lo*lo,hi*hi,fract(lod));
    vec4 zone=ambientField(point.xz-ambientOrigin,0);
    vec3 fill=zone.a*mix(probeLow,probeHigh,.6)+zone.rgb*ambientGround*.31831;
    #ifdef WET_STREET
    wetFace*=(1.-mix(spread,1.,smoothstep(.34,.57,probeRough)))*(1.-smoothstep(${span/2-4}.,${span/2}.,edge));
    #endif
    value=mix(value,fill,mix(spread,1.,smoothstep(.34,.57,probeRough)));
    if(edge>${span/2-4}.)value=mix(value,probeSky(d),smoothstep(${span/2-4}.,${span/2}.,edge));
  }else value=probeSky(d);
  probeValue=value;
  return value;
}
`
}
