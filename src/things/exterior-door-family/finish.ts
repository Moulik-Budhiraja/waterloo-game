// Damage is evaluated in the struck member's original metre coordinates.
// Vary the crack length and the peeled coating with CP. Reuse the existing
// colour pass and the original depth-tested optical sheet.
export const vertex=`
attribute vec4 doorMark;
varying vec4 hit;
`
export const fragment=`
varying vec4 hit;
float tear(vec2 p,float depth){
  float r=length(p);
  float a=atan(p.y,p.x);
  float kink=sin(135.*r+7.*a)*.24+sin(38.*r-4.*a)*.37;
  float ray=abs(sin(a*6.+kink))*r*.16;
  float lengthLimit=depth*(.62+.38*sin(2.*a+3.*sin(a*5.)));
  return (1.-smoothstep(lengthLimit*.52,lengthLimit,r))*(1.-smoothstep(.0007,.0035,ray));
}
`
export const crazing=`
if(hit.w!=0.){
  vec2 p=hit.xy;
  float s=abs(hit.w);
  float cracks=tear(p,.19+s*.71);
  float ring=abs(length(p)-.057-.009*cos(atan(p.y,p.x)*5.));
  cracks=max(cracks,(1.-smoothstep(.0006,.003,ring))*s);
  if(s>.25)cracks=max(cracks,tear(p+vec2(.054,-.023),.29*s));
  if(s>.75)cracks=max(cracks,tear(p-vec2(.077,.119),.47*s));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.98,1.),cracks);
  diffuseColor.a=mix(diffuseColor.a,.96,cracks);
}
`
export const scuff=`
if(hit.w!=0.){
  float s=abs(hit.w);
  vec2 p=hit.xy;
  vec2 d=vec2(p.x-.28*p.y,p.y);
  float r=length(d*vec2(.81,1.21));
  float scrape=sin(1240.*d.y+3.*sin(d.x*89.)+cos(64.*d.y));
  float gouge=1.-smoothstep(.004,.017+s*.068,r+.008*scrape);
  float cracks=tear(p,.035+s*.19);
  float edge=1.-smoothstep(.001,.007,abs(r-.047*s+.002*scrape));
  vec3 core=hit.w<0.?vec3(.025,.016,.012):mix(vec3(.11,.057,.029),vec3(.42,.31,.19),step(.46,scrape));
  diffuseColor.rgb=mix(diffuseColor.rgb,core,gouge*.84);
  diffuseColor.rgb*=1.-max(cracks*.87,edge*.36);
}
`
