import type {Ground} from '../../height.ts'
import type {Source} from '../night-light-rendering/photometry.ts'

// An unlabelled bay is inferred only from a loaded exterior aperture.
// Do not turn residential or room lighting into street fixtures.
export function lamp(s:Source,ground?:Ground){
  if(s.projection||s.circuit?.startsWith('room/')||/residential|vehicle|emergency|handheld/.test(s.owner))return false
  switch(s.face){
    case 'lamp':case 'signal':case 'sign':case 'neon':case 'display':return true
    case 'bulb':return !!s.circuit?.startsWith('exterior/')||s.key.startsWith('crossing/')
    case 'window':{
      if(s.evidence.use)return s.evidence.use==='commercial'
      const {x,y,z}=s.position
      if(!ground?.known(x,z)||!s.circuit?.startsWith('exterior/'))return false
      const lower=y-(s.height??0)*.5*Math.abs(s.up?.y??1)
      return lower-ground.at(x,z)<=3
    }
    default:return !s.face&&s.owner==='air'&&s.kind==='spot'&&s.evidence.kind!=='door'
  }
}
export const reach=(s:Source,eligible=lamp(s))=>eligible?Math.max(24,s.rangeM):s.rangeM

// Both the linear readback and the city shader use this plane construction.
// A pixel's two tangent differentials also give the footprint of the intercept
// relative to the sample, since the world intercept is fixed on a plane.
export const kernel=`
float wetEdge(vec2 q){
  float t=max(0.,1.-dot(q,q));
  return t*t;
}
// Green's theorem: the radial flux primitive for (1-r²)² inside
// the unit disk is 1/2-r²/2+r⁴/6 and outside is 1/(6r²).
// Integrate the polynomial on the chord and the angle on each outer arc.
float wetDet(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
float wetArc(vec2 a,vec2 b){return atan(wetDet(a,b),dot(a,b))/6.;}
float wetFlux(vec2 a,vec2 b){
  vec2 d=b-a;
  float dd=dot(d,d),crossing=wetDet(a,b);
  if(dd<1.e-12||abs(crossing)<1.e-10)return 0.;
  float disc=dd-crossing*crossing;
  if(disc<=0.)return wetArc(a,b);
  vec2 cuts=clamp((-dot(a,d)+vec2(-1.,1.)*sqrt(disc))/dd,0.,1.);
  if(cuts.x>=cuts.y)return wetArc(a,b);
  vec2 l=a+cuts.x*d,r=a+cuts.y*d,mid=.5*(l+r),v=.5*(r-l);
  float c=dot(mid,mid),u=dot(v,v),t=2.*dot(v,mid);
  float mean=.5-.5*(c+u/3.)+(c*c+(2.*c*u+t*t)/3.+u*u/5.)/6.;
  return wetDet(l,r)*mean+(cuts.x>0.?wetArc(a,l):0.)+(cuts.y<1.?wetArc(r,b):0.);
}
float wetKernel(vec3 e,vec3 l,vec3 n,vec3 dx,vec3 dy,out vec3 centre,out vec2 axes){
  float h=dot(e,n),k=dot(l,n);
  centre=vec3(0.);axes=vec2(0.);
  if(min(h,k)<=0.)return 0.;
  e-=h*n;l-=k*n;
  centre=(k*e+h*l)/(h+k);
  float d=length(l-e);
  axes=min(vec2(6.,.4),.2+vec2(.3,.01)*d);
  vec3 along=d>1.e-5?(l-e)/d:normalize(cross(n,abs(n.x)<.9?vec3(1,0,0):vec3(0,0,1)));
  vec3 across=cross(n,along);
  vec2 q=vec2(dot(centre,along),dot(centre,across))/axes;
  vec2 x=vec2(dot(dx,along),dot(dx,across))/axes;
  vec2 y=vec2(dot(dy,along),dot(dy,across))/axes;
  vec2 span=abs(x)+abs(y);
  if(any(greaterThan(abs(q),1.+.5*span)))return 0.;
  float area=wetDet(x,y);
  if(abs(area)>.01){
    vec2 a=q-.5*(x+y),b=a+x,c=b+y,d=a+y;
    return clamp((wetFlux(a,b)+wetFlux(b,c)+wetFlux(c,d)+wetFlux(d,a))/area,0.,1.);
  }
  if(max(span.x,span.y)<.015)return wetEdge(q);
  float sum=0.;
  for(int i=0;i<4;i++)for(int j=0;j<4;j++)
    sum+=wetEdge(q+((float(i)-1.5)*x+(float(j)-1.5)*y)*.25);
  return sum/16.;
}
float wetLiquid(vec4 w){return w.x*(1.-.52*w.y)*(1.-w.z)*(1.-w.w);}
float wetF(vec3 eye,vec3 n){
  float r=1.-clamp(dot(normalize(eye),n),0.,1.);
  return .055+.945*r*r*r;
}
float wetReach(float d){return clamp((24.-d)/8.,0.,1.);}
float wetPeak(float c){return 12.*(c/(c+12.));}
float wetBreak(float grain,float joint){return (.5+.5*grain)*(1.-.8*joint);}
`
