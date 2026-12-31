// All three stages address drawing-buffer pixels, with no filtering of
// nonfinite inputs or sRGB interpolation across the bright-pass threshold.
const input=`
uniform highp sampler2D baseImage;
uniform highp sampler2D farImage;
uniform float sceneScale,farWeight;
vec3 nearSource(ivec2 p){
  ivec2 size=textureSize(baseImage,0);
  return texelFetch(baseImage,clamp(p,ivec2(0),size-1),0).rgb*sceneScale;
}
vec3 distant(ivec2 p){
  return texelFetch(farImage,clamp(p,ivec2(0),textureSize(farImage,0)-1),0).rgb;
}
vec3 source(ivec2 p){
  if(farWeight==1.)return distant(p);
  vec3 c=nearSource(p);
  if(farWeight>0.)c=mix(c,distant(p),farWeight);
  return c;
}
bool validPixel(vec3 v){return !any(isnan(v)) && !any(isinf(v));}
vec3 bounded(vec3 v){return validPixel(v)?clamp(v,0.,16.):vec3(0.);}
`
export const meter=input+`
uniform highp sampler2D previous;
uniform bool fresh,flash,manual;
uniform float seconds;
void main(){
  ivec2 size=textureSize(baseImage,0);
  float sum=0.,weight=0.;
  for(int j=0;j<18;j++)for(int i=0;i<32;i++){
    ivec2 p=(ivec2(i,j)*2+1)*size/ivec2(64,36);
    vec3 c=source(p);
    if(!validPixel(c))continue;
    float w=i>=8&&i<=23&&j>=4&&j<=13?2.:1.;
    float y=dot(bounded(c),vec3(.2126,.7152,.0722));
    sum+=w*log2(clamp(y/.18,.0625,4.));
    weight+=w;
  }
  // L below the six-stop window means no valid seed yet. Keep gain
  // defined even before the first finite, unflashed sample.
  vec4 old=fresh?vec4(-8.,0.,0.,1.):texelFetch(previous,ivec2(0),0);
  if(weight==0.||flash){gl_FragColor=old;return;}
  float L=sum/weight,T=clamp(-.5*L,-1.,1.5);
  float duration=(T>old.z?14.:7.)/30.;
  float E=old.x< -4.5?T:mix(T,old.z,pow(10.,-seconds/duration));
  if(manual)E=0.;
  gl_FragColor=vec4(L,T,E,exp2(E));
}`
const kernel=`
uniform highp sampler2D stateImage;
const float weights[5]=float[5](70.,56.,28.,8.,1.);
float gain(){return texelFetch(stateImage,ivec2(0),0).a;}
`
export const horizontal=input+kernel+`
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec3 sum=vec3(0.);
  float g=gain();
  for(int i=-4;i<=4;i++){
    vec3 c=bounded(source(p+ivec2(i,0)))*g;
    float m=max(c.r,max(c.g,c.b));
    if(m>1.25)sum+=c*((m-1.25)/m)*weights[abs(i)];
  }
  gl_FragColor=vec4(sum/256.,1.);
}`

export function display(contact:string,edges:string){
  return contact+input+edges+kernel+`
uniform highp sampler2D bloomImage,glareImage;
uniform bool hasGlare;
uniform float grade;
uniform bool bloomEnabled,showBloom;
void main(){
  // Metering and bloom use scene pixels. The final canvas can be larger
  // than the scene, so sample glare, contacts and bloom at the same UV.
  ivec2 size=textureSize(bloomImage,0);
  ivec2 p=clamp(ivec2(st*vec2(size)),ivec2(0),size-1);
  vec3 raw=source(p);
  if(edgeFilter>0.&&farWeight==0.)raw=resolveEdge(texture2D(baseImage,st).rgb)*sceneScale;
  vec3 c=bounded(raw);
  if(farWeight<1.){
    vec3 contact=contactFactor(depthZ(st));
    if(farWeight==0.)c*=contact;
    else c=mix(bounded(nearSource(p))*contact,bounded(distant(p)),farWeight);
  }
  if(grade>0.){
    vec3 sum=vec3(0.);
    if(bloomEnabled)for(int j=-4;j<=4;j++){
      ivec2 q=clamp(p+ivec2(0,j),ivec2(0),size-1);
      sum+=texelFetch(bloomImage,q,0).rgb*weights[abs(j)];
    }
    vec3 glow=(.08/256.)*sum;
    if(showBloom){gl_FragColor=vec4(glow,1.);return;}
    vec3 x=c*gain()+glow;
    if(hasGlare){
      vec3 extra=texelFetch(glareImage,p,0).rgb;
      if(validPixel(extra))x+=max(extra,vec3(0.));
    }
    x=min(x,vec3(48.775221));
    // Separate pale, evenly lit textures from middle grey without
    // shifting hue, lifting shadows or clipping specular highlights.
    float y=dot(x,vec3(.2126,.7152,.0722));
    float lift=.24*smoothstep(.18,.32,y)*(1.-smoothstep(.32,1.,y));
    x*=1.+lift/max(.18,y);
    c=x*(x+.12)/(x*(x+.70)+.08);
  }
  gl_FragColor=vec4(validPixel(raw)?c:vec3(0.),1.);
  #include <colorspace_fragment>
}`
}
