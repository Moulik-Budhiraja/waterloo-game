import {bankShader} from '../fog-and-mist/column.ts'

// A single camera-independent sky in world directions. The square root warp
// gives the densest spacing at the horizon and the end columns share a seam.
export const sampleSky=`
uniform float physicalSky,airFold;
uniform vec2 airBasis;
vec2 atmosphereUV(vec3 dir){
  vec2 local=vec2(dot(dir.xz,airBasis),dot(dir.xz,vec2(-airBasis.y,airBasis.x)));
  float longitude=dot(dir.xz,dir.xz)<1.e-12?0.:atan(local.y,local.x);
  float latitude=asin(clamp(dir.y,-1.,1.))*.6366197724;
  vec2 unitUV=vec2(.5+longitude*.1591549431,.28+sqrt(abs(latitude))*(latitude<0.?-.28:.72));
  if(airFold>.5)unitUV.x=abs(longitude)*.3183098862;
  vec2 dim=vec2(airFold>.5?96.:191.,108.);
  return (unitUV*(dim-1.)+.5)/dim;
}
`

export const solarPath=`
uniform float airHeight,airM;
const float planet=6360000.;
const vec3 airR=vec3(.000005802,.000013558,.0000331);
float radial(float h,float u,float d){
  float r=planet+h,q=d*(2.*r*u+d);
  return max(0.,h+q/(r+sqrt(max(0.,r*r+q))));
}
float slantDepth(float h,float u,float H){
  float a=sqrt(max(0.,(1.-u*u)*H/(2.*(planet+h))));
  float x=abs(u),t=a/(a+.16379555*x),v=a/max(1.e-9,x);
  float fit=t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+1.061405429*t))));
  float outward=H*exp(-h/H)*(x>10.*a?(1.-v*v*(2.-12.*v*v))/x:.886226925*fit/a);
  if(u>=0.)return outward;
  float tangent=radial(h,u,-u*(planet+h));
  return sqrt(6.283185307*(planet+tangent)*H)*exp(-tangent/H)-outward;
}
vec3 sunlightAt(float h,float u){
  float b=(planet+h)*u;
  if(b<0.&&b*b>h*(2.*planet+h))return vec3(0.);
  return exp(-min(vec3(80.),airR*slantDepth(h,u,8000.)+airM*slantDepth(h,u,1200.)));
}
`
export const scatter=solarPath+bankShader+`
uniform vec3 airGain,airFill,airGround;
uniform vec2 species;
uniform sampler2D airDiffuse;
vec3 indirectAir(float h,float u){
  vec2 at=vec2(.5+.5*sign(u)*sqrt(abs(u)),sqrt(max(0.,h)*.00001));
  return texture2D(airDiffuse,(at*31.+.5)/32.).rgb;
}
vec2 airPhase(float mu){
  return vec2(.05968310366*(1.+mu*mu),.02864788976/pow(1.64-1.6*mu,1.5));
}
float airDistance(float h,float y,out bool ground){
  float b=(planet+h)*y;
  float inner=h*(2.*planet+h),disc=b*b-inner;
  ground=b<0.&&disc>0.;
  if(ground)return inner/(sqrt(disc)-b);
  float q=(100000.-h)*(2.*planet+100000.+h);
  float root=sqrt(max(0.,b*b+q));
  return b>0.?q/(root+b):root-b;
}
vec2 airDensity(float z){
  return z>100000.?vec2(0.):exp(-max(z,0.)/vec2(8000.,1200.));
}
// Exact mean exponential density between world elevations, including
// flat rays through the dry quay below the optical datum.
vec2 meanDensity(float a,float b){
  if(abs(a-b)<.01)return airDensity(.5*(a+b));
  float lo=min(a,b),hi=max(a,b);
  vec2 H=vec2(8000.,1200.);
  vec2 v=vec2(clamp(hi,0.,100000.)-clamp(lo,0.,100000.))/H;
  vec2 k=mix(1.-exp(-v),v*(1.-.5*v),lessThan(v,vec2(.001)));
  return (max(0.,min(0.,hi)-lo)+H*airDensity(lo)*k)/(hi-lo);
}
void airColumn(vec3 dir,float h,float len,bool sky,out vec3 T,out vec3 I){
  float mu=clamp(dot(dir,toSun),-1.,1.);
  vec2 phase=airPhase(mu);
  bool ground=false;
  if(sky)len=airDistance(h,dir.y,ground);
  I=vec3(0.);
  T=vec3(1.);
  float a=0.;
  if(bankStrength>0.){
    vec2 span=bankSpan(bankEye,dir,0.,len);
    if(span.y>span.x){
      vec3 ext=airR+airM;
      vec3 base=(sunlightAt(0.,toSun.y)*(airR*phase.x+.9*airM*phase.y)
        +indirectAir(0.,toSun.y)*(airR+.9*airM))*airGain/ext+airFill;
      T=exp(-ext*span.x);
      I=(1.-T)*base;
      bankMarch(bankEye,dir,span,ext,base,T,I);
      a=span.y;
    }
  }
  float begin=a;
  for(int j=1;j<=64;j++){
    float f=float(j)/64.;
    float b=begin+(len-begin)*(sky?f*f*f:f),d=.5*(a+b);
    float z=sky?radial(h,dir.y,d):max(0.,h+d*dir.y);
    float u=sky?clamp(((planet+h)*toSun.y+d*mu)/(planet+z),-1.,1.):toSun.y;
    vec2 rho=sky?airDensity(z):meanDensity(h+dir.y*a,h+dir.y*b);
    vec3 ext=airR*rho.x+airM*rho.y;
    vec3 mol=airR*rho.x*species.x;
    float dust=.9*airM*rho.y*species.y;
    vec3 direct=sunlightAt(z,u)*(mol*phase.x+dust*phase.y);
    vec3 indirect=indirectAir(z,u)*(mol+dust);
    vec3 tau=min(vec3(80.),ext*(b-a)),pass=exp(-tau);
    vec3 integral=mix((1.-pass)/max(ext,vec3(1.e-30)),(b-a)*(1.-.5*tau),lessThan(tau,vec3(.001)));
    I+=T*((direct+indirect)*airGain+ext*airFill)*integral;
    T*=pass;
    a=b;
  }
  T=max(T,vec3(1.8048514e-35));
  if(sky){
    I+=T*(ground?airGround:airFill);
  }
}
vec3 openSky(vec3 dir){
  vec3 T,I;
  airColumn(dir,max(0.,airHeight),0.,true,T,I);
  float shoulder=1.-.75*smoothstep(.01,.4,toSun.y);
  return min(I,vec3(.55))+shoulder*(1.-exp(-max(vec3(0.),I-.55)/shoulder));
}
`
export const tableFragment=`
uniform vec3 toSun;
uniform float airFold;
uniform vec2 airBasis;
`+scatter+`
void main(){
  float row=(gl_FragCoord.y-.5)/107.;
  float lon=(gl_FragCoord.x-(airFold>.5?.5:95.5))*(3.141592654/95.);
  float q=(row-.28)/(row<.28?.28:.72);
  float lat=1.570796327*q*abs(q);
  vec2 hor=airBasis*cos(lon)+vec2(-airBasis.y,airBasis.x)*sin(lon);
  vec3 dir=vec3(hor.x*cos(lat),sin(lat),hor.y*cos(lat));
  gl_FragColor=vec4(openSky(dir),1.);
}`
export const screenVertex=`
void main(){gl_Position=vec4(position.xy,0.,1.);}`
