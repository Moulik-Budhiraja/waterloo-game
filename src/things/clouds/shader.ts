import * as T from 'three'
import {byte,type Field} from './field.ts'
import {ambient,gain,type Model} from '../sky-and-atmosphere/transport.ts'
import {diffuse} from '../sky-and-atmosphere/diffuse.ts'
import {sunlight,type RGB} from '../sky-and-atmosphere/optics.ts'

export function uniforms(){
  return {
    vapourNoise:{value:null as T.Data3DTexture|null},vapourCover:{value:new T.Vector4()},
    vapourWeather:{value:new T.Vector4()},vapourAxis:{value:new T.Vector2()},vapourMotion:{value:new T.Vector4()},
    vapourSun:{value:new T.Vector3()},vapourLight:{value:new Float32Array(36)},
    vapourExtra:{value:new T.Vector3()},vapourSlab:{value:-1},vapourActive:{value:0},vapourAir:{value:0}
  }
}
export type Uniforms=ReturnType<typeof uniforms>
export function volume(seed:number){
  const data=new Uint8Array(128**3)
  for(let i=0;i<data.length;i++)data[i]=byte(seed,i)
  const tex=new T.Data3DTexture(data,128,128,128)
  tex.format=T.RedFormat
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.generateMipmaps=false;tex.needsUpdate=true
  return tex
}
export function upload(un:Uniforms,f:Field,model:Model,extra:RGB){
  const {sun,m,table}=model,g=gain(sun[1]),floor=ambient(model),w=f.weights
  un.vapourAir.value=m
  un.vapourSun.value.fromArray(sun)
  un.vapourMotion.value.set(...f.offset,...f.wind)
  un.vapourCover.value.set(w.deck,w.cumulus,w.rows,w.cirrus)
  un.vapourWeather.value.set(f.C,f.B,f.R,f.elapsed/480%1)
  un.vapourAxis.value.fromArray(w.axis)
  un.vapourExtra.value.fromArray(extra)
  un.vapourSlab.value=f.slab?f.fixed??1:-1
  for(const [j,h] of [1750,900+4800*f.B,650,7200,3350,260].entries()){
    const L=sunlight(h,sun[1],m),A=diffuse(table,h,sun[1])
    for(let c=0;c<3;c++){
      un.vapourLight.value[6*j+c]=L[c]*g[c]
      un.vapourLight.value[6*j+c+3]=A[c]*g[c]+floor[c]
    }
  }
}

export const shader=`
#ifndef CLOUD_VOLUME
#define CLOUD_VOLUME
uniform highp sampler3D vapourNoise;
uniform vec4 vapourCover,vapourWeather,vapourMotion;
uniform vec2 vapourAxis;
uniform vec3 vapourSun,vapourExtra,vapourLight[12];
uniform float vapourActive,vapourSlab,vapourAir;
float puff(vec3 p){return texture(vapourNoise,(p+.5)/128.).r;}
float puffRank(vec2 p,float j){return min(.999999,smoothstep(.06,.94,puff(vec3(p,j*17.))));}
float fibre(vec3 p,float j){
  vec3 c=vec3(0.,0.,17.*j);
  return .5*puff(p/128.+c)+.3*puff(p/32.+c)+.2*puff(p/8.+c);
}
float cloudK(vec3 p,int j){
  if(vapourSlab>=0.)return p.y>=400.&&p.y<=900.?.006*vapourSlab:0.;
  float C=vapourWeather.x,B=vapourWeather.y,R=vapourWeather.z,t=vapourWeather.w;
  vec2 x=p.xz-vapourMotion.xy;
  vec2 uv=vec2(dot(x,vapourAxis),dot(x,vec2(-vapourAxis.y,vapourAxis.x)));
  vec2 ir=vapourCover.wz/max(C,1.e-8);
  vec2 warped=x+360.*(vec2(puff(vec3(x/380.,34.)),puff(vec3(x.yx/380.,51.)))-.5)
    +110.*(vec2(puff(vec3(x/125.,68.)),puff(vec3(x.yx/125.,85.)))-.5);
  float r=puffRank(warped*(1.-ir.x-ir.y)/850.+uv*(ir.x/vec2(2900.,115.)+ir.y/vec2(185.,150.)),0.);
  float h=p.y,D=vapourCover.x,U=D+vapourCover.y;
  if((C<1.&&r>=C)||(j==0&&(r<D||r>=U))||(j==4&&(r<U||r>=U+vapourCover.z))||
     (j==3&&r<U+vapourCover.z)||((j==2||j==1||j==5)&&r>=D))return 0.;
  float edge=C==1.?1.:smoothstep(0.,min(.08,C*.1),C-r);
  vec3 q=vec3(x,h),shift=vec3(vapourMotion.zw*32.*((j==3||j==4)?.0336:.0576),0.);
  float m=mix(fibre(q-shift*t,float(j)),fibre(q-shift*(t-1.),float(j)),smoothstep(0.,1.,t));
  float lo,hi,k;
  if(j==2||j==1){
    float shaft=smoothstep(0.,.04,.2*B-puffRank(x/2100.,1.));
    if(j==1){
      float y=(h-900.)/(9600.*B);
      float cap=smoothstep(.8,.9,y)*smoothstep(0.,.06,.42*B-puffRank((x-1300.*vapourAxis)/2100.,1.));
      float fold=.65*puff(q/440.+vec3(0.,0.,17.))+.35*m;
      float stem=shaft*smoothstep(0.,.06,.2*B-puffRank(x/2100.,1.)+.13*(fold-.4));
      return .008*B*max(stem,cap)*smoothstep(0.,.05,1.-y)*(.45+.55*m)*edge*smoothstep(0.,.06,D-r);
    }
    lo=400.+30.*puff(vec3(x/510.,34.));
    hi=780.+120.*puff(vec3(x/380.,34.));
    return .006*edge*smoothstep(0.,25.,h-lo)*max(shaft,smoothstep(0.,25.,hi-h))*(.45+.275*(m+puff(q/750.+vec3(0.,0.,34.))));
  }else if(j==5){
    lo=170.+70.*m;hi=280.+70.*m;k=.01*R*smoothstep(0.,.05,.35*R-puffRank(uv/vec2(360.,105.),5.))*m;
  }else if(j==0){
    lo=1100.+60.*puff(vec3(x/460.,0.));
    float core=clamp((C-r)/max(.001,vapourCover.y),0.,1.);
    float lobe=.55*puff(q/310.)+.45*m;
    hi=1600.+800.*clamp(.65*core+.95*lobe-.32,0.,1.);
    float y=(h-1320.)/1080.;
    edge*=smoothstep(0.,.18,core+.52*(lobe-.5)-.45*y*y+.02);
    k=.006*(.38+.62*m);
  }else if(j==4){
    float roll=cos(uv.y*.028+puff(vec3(x/570.,68.))*4.)*cos(uv.x*.026+puff(vec3(x/390.,68.))*4.);
    lo=3200.;hi=3370.+110.*roll+20.*m;k=.004*(.5+.5*m);
  }else{
    lo=7000.;hi=7400.;k=.0006*(.25+.75*puff(vec3(uv/vec2(336.,42.),h/42.+51.)))*(.5+.5*m);
  }
  return k*edge*smoothstep(0.,.05*(hi-lo),min(h-lo,hi-h));
}
vec2 vapourBand(int j){
  if(j==0)return vec2(1100.,2400.);
  if(j==1)return vec2(900.,900.+9600.*vapourWeather.y);
  if(j==2)return vec2(400.,900.);
  if(j==3)return vec2(7000.,7400.);
  if(j==4)return vec2(3200.,3500.);
  return vec2(170.,350.);
}
float puffHit(float h,float up,float y,bool rising){
  float b=(6360000.+h)*up,q=(y-h)*(12720000.+y+h);
  float root=sqrt(max(0.,b*b+q));
  if(!rising)root=-root;
  return abs(b+root)>.001?q/(b+root):root-b;
}
// RGB is premultiplied inscatter. Alpha is residual transmission.
vec4 vapourRay(vec3 o,vec3 dir,float end,bool sky,vec3 clearAir){
  vec4 beam=vec4(0.,0.,0.,1.);
  if(vapourActive<.5||(vapourWeather.x<=0.&&vapourSlab<0.))return beam;
  end=min(end,64000./max(.00001,length(dir.xz)));
  if(sky&&dir.y<0.&&pow(-(6360000.+o.y)*dir.y,2.)>o.y*(12720000.+o.y))
    end=min(end,puffHit(max(0.,o.y),dir.y,0.,false));
  float mu=clamp(dot(dir,vapourSun),-1.,1.),phase=.02864789/pow(1.64-1.6*mu,1.5);
  float turn=sky?-(6360000.+o.y)*dir.y:(dir.y<0.?end:0.);
  const int order[6]=int[6](5,2,1,0,4,3);
  for(int b=0;b<12;b++){
    bool rising=b>=6;
    if((rising&&turn>=end)||(!rising&&turn<=0.))continue;
    int j=order[rising?b-6:5-b];
    float area=j==0?vapourCover.y:j==3?vapourCover.w:j==4?vapourCover.z:
      vapourCover.x*(j==5?vapourWeather.z:j==1?vapourWeather.y:1.);
    if(vapourSlab>=0.?j!=2:area<=0.)continue;
    vec2 band=vapourBand(j),span=rising?band:band.yx;
    vec2 range=sky?vec2(puffHit(o.y,dir.y,span.x,rising),puffHit(o.y,dir.y,span.y,rising)):
      (span-o.y)/(abs(dir.y)<.000001?.000001:dir.y);
    float a=max(range.x,rising?max(0.,turn):0.),z=min(range.y,rising?end:min(turn,end));
    if(z<=a)continue;
    // A fixed number per shell keeps samples continuous as the camera
    // turns. A long path from inside the deck needs finer steps at the eye.
    float count=j==3||j==4?32.:48.;
    float bias=clamp((z-a-2000.)/12000.,0.,1.);
    for(int i=0;i<48;i++){
      if(float(i)>=count||beam.a<.0001)break;
      float s=float(i)/count,e=(float(i)+1.)/count;
      float ta=mix(s,s*s,bias),tb=mix(e,e*e,bias);
      float t=a+.5*(ta+tb)*(z-a),dt=(tb-ta)*(z-a);
      vec3 p=o+t*dir;
      if(sky)p.y+=t*t*(1.-dir.y*dir.y)/12720000.;
      float k=cloudK(p,j)*(1.-smoothstep(48000.,64000.,t*length(dir.xz)));
      if(k<=0.)continue;
      float l=min(1800.,(vapourSun.y<0.?p.y-band.x:band.y-p.y)/max(.08,abs(vapourSun.y)));
      float J=exp(-max(0.,l)*.333333*(cloudK(p+vapourSun*l*.166667,j)+
        cloudK(p+vapourSun*l*.5,j)+cloudK(p+vapourSun*l*.833333,j)));
      vec3 Q=vapourSlab>=0.?vec3(1.):.995*(vapourLight[2*j]*J*phase+vapourLight[2*j+1]*(.35+.65*sqrt(J)));
      float pass=exp(-min(80.,k*dt));
      Q+=vapourExtra;
      if(sky){
        // Estimate the foreground air by its midpoint optical depth.
        // Celestial discs are terminal lights, never local scattering.
        float h=max(0.,.5*(o.y+p.y));
        vec3 airT=exp(-t*(vec3(.000005802,.000013558,.0000331)*exp(-h/8000.)+vapourAir*exp(-h/1200.)));
        float shoulder=1.-.75*smoothstep(.01,.4,vapourSun.y);
        Q=min(Q,vec3(.55))+shoulder*(1.-exp(-max(vec3(0.),Q-.55)/shoulder));
        Q=mix(clearAir,Q,airT);
      }
      beam.rgb+=beam.a*(1.-pass)*Q;
      beam.a*=pass;
    }
  }
  return beam;
}
vec4 vapourRay(vec3 o,vec3 d,float end,bool sky){return vapourRay(o,d,end,sky,vec3(0.));}
vec3 vapourSky(vec3 skyColour,vec3 origin,vec3 dir,vec3 clearAir){
  vec4 layer=vapourRay(origin,dir,1.e7,true,clearAir);
  return layer.rgb+layer.a*skyColour;
}
vec3 vapourSky(vec3 skyColour,vec3 origin,vec3 dir){return vapourSky(skyColour,origin,dir,skyColour);}
#endif
`
