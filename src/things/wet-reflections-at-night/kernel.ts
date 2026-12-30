import type {Source} from '../night-light-rendering/photometry.ts'

// Air's original street heads have no face tag. Doors share their owner.
export function lamp(s:Source){
  return s.kind!=='rectangle'&&!s.projection&&(s.face==='lamp'||
    (!s.face&&s.owner==='air'&&s.kind==='spot'&&s.evidence.kind!=='door'))
}
export const reach=(s:Source)=>lamp(s)?Math.max(24,s.rangeM):s.rangeM

// Both the linear readback and the city shader use this plane construction.
// A pixel's two tangent differentials also give the footprint of the intercept
// relative to the sample, since the world intercept is fixed on a plane.
export const kernel=`
float wetEdge(vec2 q){
  float t=max(0.,1.-dot(q,q));
  return t*t;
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
  if(max(span.x,span.y)<.04)return wetEdge(q);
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
