import * as T from 'three'
import {graphicsDetail} from './graphics-quality.ts'
import type {Presentation,NearLens} from './things/exposure-and-tonemapping/index.ts'

// Depth-based contact shadows fill in fine details below the sun shadow
// texel size. The reduced-resolution gather is resolved against full depth.
const vertexShader=`
varying vec2 st;
void main() { st=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }
`
const common=`
varying vec2 st;
uniform sampler2D zBuffer;
uniform vec2 texel,extent,clipPlane;
uniform float indoor;
float depthZ(vec2 p){
  float d=texture2D(zBuffer,p).x;
  return clipPlane.x/((1.-d)+clipPlane.y*d);
}
vec3 pos(vec2 p){return vec3(extent*(p*2.-1.),-1.)*depthZ(p);}
float grain(vec2 p){return fract(52.982*.5*fract(dot(p,vec2(.06711056,.00583715))));}
`
const gather=common+`
void main(){
  vec3 p=pos(st);
  if(p.z < -79.) {gl_FragColor=vec4(1.);return;}
  vec3 l=p-pos(st-vec2(texel.x,0.)),r=pos(st+vec2(texel.x,0.))-p;
  vec3 d=p-pos(st-vec2(0.,texel.y)),u=pos(st+vec2(0.,texel.y))-p;
  vec3 dx=abs(l.z)<abs(r.z)?l:r;
  vec3 dy=abs(u.z)<abs(d.z)?u:d;
  vec3 n=normalize(cross(dx,dy));
  float depth=-p.z;
  float noise=grain(floor(gl_FragCoord.xy));
  float rad=.55+min(1.98,depth*.061);
  vec2 scale=vec2(rad/(2.*depth))/extent;
  float angle=6.283185*noise;
  vec2 t=vec2(cos(angle),sin(angle));
  float sum=0.;
  for(int i=0;i<16;i++){
    float f=(float(i)+.45+noise*.39)*.0625;
    vec2 delta=t*scale*(.02+f*f);
    vec3 diff=pos(st+delta)-p;
    float len2=dot(diff,diff)+.000012;
    float w=max(0.,1.-len2/(rad*rad));
    float horizon=(dot(diff,n)-.0027-depth*.00064)*inversesqrt(len2);
    sum+=max(horizon-.064,0.)*w;
    t=mat2(-.737369,.67549,-.67549,-.737369)*t;
  }
  float ao=exp(-sum*(.268+indoor*.072)*(1.-smoothstep(39.,79.,depth)));
  gl_FragColor=vec4(vec3(ao),1.);
}`
export const contact=common+`
uniform sampler2D contactImage;
uniform vec2 radius;
uniform float occlusion;
vec3 contactFactor(float z){
  if(occlusion>0.&&z<80.){
    float ao=0.,count=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 offset=vec2(float(i),float(j)),q=st+offset*radius*1.253;
      float depth=depthZ(q);
      float weight=exp2(-abs(depth-z)*25./max(1.,z*.23)-.377*dot(offset,offset));
      ao+=texture2D(contactImage,q).r*weight;
      count+=weight;
    }
    ao=clamp(ao/max(.001,count),.283,1.);
    return mix(vec3(1.),vec3(ao*ao,ao*ao,ao),occlusion*.753);
  }
  return vec3(1.);
}`
export const edges=`
uniform float edgeFilter;
// On a single-sample target, smooth high-contrast silhouettes along their
// tangent. Work in the existing resolve pass, before the colour grade.
vec3 resolveEdge(vec3 centre){
  vec2 d=texel*.5;
  vec3 a=texture2D(baseImage,st-d).rgb;
  vec3 b=texture2D(baseImage,st+vec2(d.x,-d.y)).rgb;
  vec3 c=texture2D(baseImage,st+vec2(-d.x,d.y)).rgb;
  vec3 e=texture2D(baseImage,st+d).rgb;
  vec3 luma=vec3(.299,.587,.114);
  vec4 l=vec4(dot(a,luma),dot(b,luma),dot(c,luma),dot(e,luma));
  float lo=min(min(l.x,l.y),min(l.z,l.w)),hi=max(max(l.x,l.y),max(l.z,l.w));
  // Reuse the four taps to restore texture contrast lost in upsampling.
  // Limit the boost in shadows and leave strong silhouettes to the filter.
  vec3 detail=centre-.25*(a+b+c+e),limit=.16*centre;
  vec3 sharp=centre+clamp(detail*edgeFilter,-limit,limit);
  float contrast=(hi-lo)/max(.075,hi);
  if(contrast<.14)return sharp;
  vec2 dir=vec2(l.z+l.w-l.x-l.y,l.x+l.z-l.y-l.w);
  dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.03125*dot(l,vec4(1.))+.003),-4.,4.)*texel;
  vec3 inner=.5*(texture2D(baseImage,st-dir/6.).rgb+texture2D(baseImage,st+dir/6.).rgb);
  vec3 outer=.5*inner+.25*(texture2D(baseImage,st-dir*.5).rgb+texture2D(baseImage,st+dir*.5).rgb);
  float v=dot(outer,luma);
  return mix(sharp,v<lo||v>hi?inner:outer,.8*smoothstep(.14,.5,contrast));
}
`
const finish=contact+`
uniform sampler2D baseImage;
uniform float grade;
`+edges+`
vec3 finishLight(vec3 c,float sky){
  float l=dot(c,vec3(.2126,.7152,.0722));
  vec3 gray=vec3(l);
  vec3 deep=vec3(.003,.008,.016)*(1.-smoothstep(.01,.23,l));
  c=mix(gray,c,1.025-.103*indoor);
  c=max(c+deep,vec3(0.));
  c*=mix(vec3(1.03,1.033,1.055),vec3(1.017,1.004,.976),indoor);
  vec3 high=(vec3(1.)-c);
  vec3 s=c*(.75+.707*c)/(vec3(.944)+c*.536);
  c=mix(s,c,.22+sky*.5);
  vec2 at=st-.5;
  float vignette=dot(at,at);
  c*=1.044-.23*vignette-.191*vignette*vignette;
  return c;
}
void main(){
  vec3 c=texture2D(baseImage,st).rgb;
  if(edgeFilter>0.)c=resolveEdge(c);
  float z=depthZ(st);
  float sky=smoothstep(225.,770.,z);
  c*=contactFactor(z);
  c=mix(c,finishLight(c,sky),grade);
  gl_FragColor=vec4(max(vec3(0.),c),1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(grain(floor(gl_FragCoord.xy))-.5)*.008;
}`
export class Lens {
  screen:T.WebGLRenderTarget
  occlusion=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false,format:T.RedFormat})
  camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  pass:T.Mesh<T.BufferGeometry,T.ShaderMaterial>
  obscurance:T.ShaderMaterial
  grade:T.ShaderMaterial
  size=new T.Vector2(1,1)
  enabled=true
  localContacts=false
  exposure?:NearLens
  presentation?:Presentation
  mobile:boolean
  constructor(renderer:T.WebGLRenderer,mobile:boolean,inside:{value:number}){
    this.mobile=mobile
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
    this.screen=new T.WebGLRenderTarget(1,1,{
      depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
      colorSpace:T.SRGBColorSpace,
      samples:Math.min(mobile?2:4,renderer.capabilities.maxSamples)
    })
    this.samples=this.screen.samples
    this.screen.depthTexture!.minFilter=this.screen.depthTexture!.magFilter=T.NearestFilter
    const uniforms={
      baseImage:{value:this.screen.texture},zBuffer:{value:this.screen.depthTexture},
      contactImage:{value:this.occlusion.texture},clipPlane:{value:new T.Vector2()},
      texel:{value:new T.Vector2()},extent:{value:new T.Vector2()},radius:{value:new T.Vector2()},
      indoor:inside,occlusion:{value:.91},grade:{value:1},edgeFilter:{value:0}
    }
    const make=(fragmentShader:string)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false})
    this.obscurance=make(gather)
    this.grade=make(finish)
    this.pass=new T.Mesh(geo,this.grade);this.pass.frustumCulled=false
    renderer.info.autoReset=false
  }
  private scale=1
  samples:number
  resize(renderer:T.WebGLRenderer,scale=this.scale,samples=this.samples){
    this.scale=scale
    this.samples=Math.min(samples,renderer.capabilities.maxSamples)
    const s=renderer.getDrawingBufferSize(this.size)
    const ratio=this.mobile?.406:.542
    if(!s.x||!s.y)return
    s.multiplyScalar(scale).floor()
    s.set(Math.max(s.x,1),Math.max(s.y,1))
    // The HDR binding validates the supported colour/depth sample counts
    // before swapping targets. Never dispose its currently selected screen.
    if(this.exposure)this.exposure.resize(s.x,s.y)
    else if(this.screen.samples!==this.samples){
      this.screen.dispose()
      this.screen.samples=this.samples
    }
    this.screen.setSize(s.x,s.y)
    this.occlusion.setSize(Math.max(1,Math.ceil(s.x*ratio)),Math.max(1,Math.ceil(s.y*ratio)))
    const u=this.grade.uniforms
    u.edgeFilter.value=this.samples?0:Math.min(.8,.2+2.4*(1-scale))
    u.texel.value.set(1/s.x,1/s.y)
    u.radius.value.set(1/this.occlusion.width,1/this.occlusion.height)
    u.baseImage.value=this.screen.texture
    u.zBuffer.value=this.screen.depthTexture
  }
  async warmLanding(renderer:T.WebGLRenderer,scene:T.Scene,cam:T.PerspectiveCamera,draw:()=>void){
    const target=renderer.getRenderTarget()
    renderer.setRenderTarget(this.screen)
    try{draw()}finally{renderer.setRenderTarget(target)}
    // The draw linked the visible materials with their ambient lighting.
    // Compiling after those bindings are gone visits even hidden buildings
    // and selects canvas variants. Only a direct canvas view uses them.
    if(!this.enabled)await renderer.compileAsync(scene,cam)
  }
  draw(renderer:T.WebGLRenderer,scene:T.Scene,cam:T.PerspectiveCamera,output:T.WebGLRenderTarget|null=null){
    if(!this.size.x||!this.size.y)return
    if(this.enabled&&this.exposure?.draw(scene,cam,output,this.presentation))return
    renderer.info.reset()
    if(!this.enabled){renderer.setRenderTarget(output);renderer.render(scene,cam);return}
    this.scenePass(renderer,scene,cam)
    const u=this.grade.uniforms
    renderer.setRenderTarget(output)
    this.pass.material=this.grade
    const prior=u.occlusion.value
    try{
      if(this.localContacts||!graphicsDetail().contacts)u.occlusion.value=0
      renderer.render(this.pass,this.camera)
    }finally{u.occlusion.value=prior}
  }
  scenePass(renderer:T.WebGLRenderer,scene:T.Scene,cam:T.PerspectiveCamera){
    const u=this.grade.uniforms,f=Math.tan(cam.fov*Math.PI/360)
    u.clipPlane.value.set(cam.near,cam.near/cam.far)
    u.extent.value.set(f*cam.aspect,f)
    renderer.setRenderTarget(this.screen)
    renderer.render(scene,cam)
    if(!this.localContacts&&graphicsDetail().contacts){
      renderer.setRenderTarget(this.occlusion)
      this.pass.material=this.obscurance
      renderer.render(this.pass,this.camera)
    }
  }
}
