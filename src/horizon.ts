import {shader as clouds} from './things/clouds/shader.ts'
import {lunarShader,lunarUniforms} from './things/moon-and-moonlight/shader.ts'
import * as T from 'three'
import {sampleSky,scatter,solarPath} from './things/sky-and-atmosphere/shader.ts'

export type Fitting=[x:number,y:number,z:number,range:number,strength:number,halo:boolean,role?:'door'|number]
// All colours used by the dome and by the reflected sky are linear.
export class Air {
  projectedSky?:string
  discMask?:()=>boolean
  skyChanged?:()=>void
  reflectionKey=''
  reflectionPass?:(position:T.Vector3,render:()=>void)=>void
  reflectionPlane={value:-1.e6}
  physicalSky={value:0}
  airFold={value:0}
  airBasis={value:new T.Vector2(1,0)}
  reflectionMap:{value:T.Texture|null}={value:null}
  localDate={year:2026,month:7,day:6,hour:12}
  twilight={value:0}
  roofCentre={value:new T.Vector2(-2500,-2500)}
  roofs:{value:T.Texture|null}={value:null}
  wetness={value:0}
  snowpack={value:0}
  toSun={value:new T.Vector3(69,58,72).normalize()}
  toMoon={value:new T.Vector3(0,1,0)}
  lunar=lunarUniforms()
  moonPhase={value:.5}
  wind={value:new T.Vector2()}
  lowSky={value:new T.Color(0xb4cbde)}
  highSky={value:new T.Color(0x5e8ec9)}
  sunGlow={value:new T.Color(0xffdca1)}
  cloudiness={value:.45}
  flash={value:0}
  cityLights={value:new T.DataTexture()}
  // One texel per 1.5 m. Each pool includes the source elevation so it
  // cannot be projected through a tall building onto its roof.
  private fallback?:Uint8Array
  readonly fittings:Fitting[]=[]
  sources:number[]=[]
  transport?:{add:(row:Fitting)=>void,illumination:(x:number,z:number)=>number}
  get lights(){
    if(!this.fallback){
      this.fallback=new Uint8Array(2048*2048*2)
      for(const [x,y,z,r,strength] of this.fittings)this.paint(x,y,z,r,strength)
    }
    return this.fallback
  }
  add(x:number,y:number,z:number,r:number,strength:number,halo=false,role?:'door'|number){
    const row:Fitting=[x,y,z,r,strength,halo,role]
    this.transport?.add(row)
    this.fittings.push(row)
    if(halo)this.sources.push(x,y,z)
    if(this.fallback)this.paint(x,y,z,r,strength)
  }
  private paint(x:number,y:number,z:number,r:number,strength:number){
    const a=(x-90)/1.5+1023.5,b=z/1.5+1023.5,spread=r/1.5
    for(let i=Math.max(0,Math.floor(a-spread));i<=Math.min(2047,a+spread);i++)
      for(let j=Math.max(0,Math.floor(b-spread));j<=Math.min(2047,b+spread);j++){
        const dd=((a-i)**2+(b-j)**2)/(spread*spread)
        if(dd>1)continue
        const k=(j*2048+i)*2
        const energy=strength*255*(1-dd)**2/(1+dd*4)
        if(energy>this.lights[k])this.lights[k+1]=Math.max(0,Math.min(255,Math.round((y+27)*3)))
        this.lights[k]=Math.min(255,Math.max(energy,this.lights[k])+.22*Math.min(this.lights[k],energy))
      }
  }
  illumination(x:number,z:number){
    if(this.transport)return this.transport.illumination(x,z)
    const X=(x-90)/1.5+1023.5,Z=z/1.5+1023.5,i=Math.floor(X),j=Math.floor(Z)
    if(i<0||j<0||i>=2047||j>=2047)return 0
    const fx=X-i,fz=Z-j,k=2*(j*2048+i),v=this.lights
    return ((v[k]*(1-fx)+v[k+2]*fx)*(1-fz)+(v[k+4096]*(1-fx)+v[k+4098]*fx)*fz)/255
  }
  person(x:number,z:number){
    // Bound actors receive local colour on their actual shaded fragments.
    return this.twilight.value*(.36+(this.transport?0:1.49*this.illumination(x,z)))
  }
  bake(){
    this.cityLights.value.dispose()
    if(this.transport){
      this.fallback=undefined
      this.cityLights.value=new T.DataTexture()
      return
    }
    const tex=new T.DataTexture(this.lights,2048,2048,T.RGFormat)
    tex.magFilter=tex.minFilter=T.LinearFilter
    tex.needsUpdate=true
    this.cityLights.value=tex
  }
  get uniforms(){
    const {toSun,toMoon,moonPhase,wind,lowSky,highSky,sunGlow,cloudiness,twilight,wetness,snowpack,cityLights,flash}=this
    return {airFold:this.airFold,airBasis:this.airBasis,physicalSky:this.physicalSky,roofCentre:this.roofCentre,roofs:this.roofs,toSun,toMoon,moonPhase,wind,lowSky,highSky,sunGlow,cloudiness,twilight,wetness,snowpack,cityLights,flash}
  }
}

export const daylight=`
uniform vec3 toSun,lowSky,highSky,sunGlow;
uniform vec2 wind;
uniform float twilight,wetness,snowpack,cloudiness,flash;
vec2 skyUv(vec3 dir){
  #ifdef REFLECT_SKY
    if(physicalSky>.5)return atmosphereUV(dir);
  #endif
  float bearing=dot(dir.xz,dir.xz)<1.e-12?0.:atan(dir.z,dir.x);
  return vec2(bearing*.15915494+.5,asin(clamp(dir.y,-.9999,.9999))*.31831+.5);
}
vec3 horizon(vec3 dir) {
  #ifdef REFLECT_SKY
    if(physicalSky>.5)return texture2D(skyTex,atmosphereUV(dir)).rgb;
  #endif
  float up=max(dir.y,0.);
  float s=max(dot(dir,toSun),0.);
  vec3 col=mix(lowSky,highSky,sqrt(smoothstep(.0,.8,up)));
  vec3 sun=sunGlow*(.08*pow(s,3.)+.57*pow(s,16.)+.57*pow(s,140.)+1.8*pow(s,1520.));
  return col+sun+vec3(.65,.76,1.)*flash;
}
`
export const pools=`
uniform sampler2D cityLights;
float poolAt(vec3 p){
  vec2 h=texture2D(cityLights,(p.xz-vec2(90.,0.))/3072.+.5).rg;
  float y=h.g*85.-27.-p.y;
  return twilight*h.r*smoothstep(-1.,1.,y)*(1.-smoothstep(12.,22.,y));
}
`
export function firmament(air:Air,sky:T.Texture,time:{value:number}){
  const shader=new T.ShaderMaterial({
    uniforms:{discMask:{get value(){return Number(air.discMask?.()??false)}},...air.uniforms,...air.lunar,skyTex:{value:sky},time,isolateSky:{value:0},replaceClouds:{value:0}},
    side:T.BackSide,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec3 skyRay;
      void main(){
        skyRay=position;
        #if defined(AIR_TABLE) || defined(AIR_ANALYTIC)
          // Centre on each actual pass eye, including 330 m cube faces.
          gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
          gl_Position.z=gl_Position.w;
        #else
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #endif
      }`,
    fragmentShader:daylight+`
      #ifdef AIR_TABLE
        ${sampleSky}
        ${solarPath}
        uniform sampler2D airTable;
      #endif
      #ifdef AIR_ANALYTIC
        ${scatter}
      #endif
      #if defined(AIR_TABLE) || defined(AIR_ANALYTIC)
        ${clouds}
      #endif
      uniform float isolateSky,replaceClouds,discMask;
      uniform sampler2D skyTex;
      uniform float time,moonPhase;
      uniform vec3 toMoon;
      varying vec3 skyRay;
      ${lunarShader}
      float sparkle(vec2 p){
        vec3 k=fract(vec3(p.xyx)*vec3(.1291,.11369,.13187));
        k+=dot(k,k.yzx+21.227);
        return fract((k.x+k.y)*k.z);
      }
      void main(){
        vec3 r=normalize(skyRay);
        #ifdef AIR_TABLE
          vec3 col=texture2D(airTable,atmosphereUV(r)).rgb;
        #elif defined(AIR_ANALYTIC)
          vec3 col=openSky(r);
        #else
          vec3 col=horizon(r);
        #endif
        #if defined(AIR_TABLE) || defined(AIR_ANALYTIC)
          col+=vec3(.65,.76,1.)*flash;
        #endif
        vec3 clearAir=col;
        float opacity=1.;
        if(isolateSky<.5){
        float h=max(0.,r.y),vis=smoothstep(.005,.202,h);
        float cloud=smoothstep(.06,.51,cloudiness);
        float blanket=smoothstep(.48,1.,cloudiness)*(1.-replaceClouds);
        vec3 windDir=vec3(wind.x,0.,wind.y);
        // Slowly advect the high and low cloud layers at different rates.
        // Crossfade two advection passes. At each wrap the outgoing
        // sample coincides with the initial phase of the new pass.
        float t=fract(time/480.);
        float f=smoothstep(.0,1.,t);
        vec3 low=.0576*h*windDir;
        vec3 photo=mix(texture2D(skyTex,skyUv(normalize(r-low*t))).rgb,
          texture2D(skyTex,skyUv(normalize(r+low*(1.-t)))).rgb,f);
        float shape=smoothstep(.19,.64,photo.r+.06-photo.b*.09);
        vec3 high=.0336*h*windDir;
        float layers=mix(texture2D(skyTex,skyUv(normalize(r-high*t))+vec2(.421,0.)).r,
          texture2D(skyTex,skyUv(normalize(r+high*(1.-t)))+vec2(.421,0.)).r,f);
        float density=mix(shape*cloud,.68+.39*layers+.26*shape,blanket)*(1.-replaceClouds);
        float s=dot(r,toSun);
        vec3 overcast=mix(lowSky,highSky*.864,sqrt(h));
        overcast*=.54+.45*layers+.46*photo.r;
        vec3 wool=mix(vec3(.658,.689,.749)*(.36+.85*photo.r),vec3(.029,.041,.078)*(.493+.45*photo.r),twilight);
        wool+=sunGlow*(.055+pow(max(0.,s),8.)*.47)*(1.22-shape*.69);
        col=mix(col,mix(wool,overcast,blanket),vis*clamp(density,0.,1.));
        float rim=smoothstep(.99992,.999985,s)*smoothstep(-.02,.019,toSun.y);
        vec3 discColor=vec3(1.,.885,.657);
        #if defined(AIR_TABLE) || defined(AIR_ANALYTIC)
          // The finite disc sets edge first. Preserve the legacy rim but
          // attenuate each ray independently, including planet occlusion.
          if(rim>0.){
            vec3 direct=sunlightAt(max(0.,airHeight),r.y);
            discColor*=pow(min(vec3(1.),80000.*direct),vec3(.2));
          }
        #endif
        float through=(1.-min(density,.994))*(1.-blanket);
        // HDR lens only. Normal source-over blending multiplies the remaining
        // opening through panes, before the scene's multisample resolve.
        if(discMask>.5)opacity=1.-(replaceClouds>.5?1.:through);
        col+=discColor*rim*(1.-min(density,.994))*(1.-blanket)*2.;
        vec3 lunar=vec3(0.);
        bool bound=false;
        #if defined(AIR_TABLE) || defined(AIR_ANALYTIC)
          vec3 dx=dFdx(r),dy=dFdy(r);
          bound=lunarRadius>0.;
          if(bound&&lunarOutput!=1.)lunar=lunarFace(r,dx,dy,blanket);
          if(lunarOutput==2.){gl_FragColor=vec4(lunar,1.);return;}
          col+=lunarTint*lunar.z;
        #endif
        if(twilight>.03&&r.y>.007){
          vec2 p=skyUv(r)*vec2(1392.,696.);
          float dice=sparkle(floor(p));
          float star=smoothstep(.994,1.,dice)*(1.-smoothstep(.04,.32,length(fract(p)-.5)));
          col+=vec3(.56,.74,.94)*star*(1.-lunar.x)*vis*twilight*(1.-cloudiness*(1.-replaceClouds))*.73;
          if(!bound){
            vec3 ax=normalize(cross(toMoon,abs(toMoon.y)>.99999?vec3(1.,0.,0.):vec3(0.,1.,0.)));
            vec2 circle=vec2(dot(r,ax),dot(r,cross(ax,toMoon)))/.0132;
            float d=length(circle);
            if(d<5.&&dot(r,toMoon)>.9){
              vec3 face=circle.x*ax+circle.y*cross(ax,toMoon)-toMoon*sqrt(max(0.,1.-d*d));
              float lit=smoothstep(-.045,.045,dot(face,toSun));
              float disc=(1.-smoothstep(.88,1.,d))*(.034+.8*lit);
              col+=vec3(.746,.843,.95)*(disc+.05*exp(-d))*(1.-density)*twilight*vis;
            }
          }
        }
        #if !defined(AIR_TABLE) && !defined(AIR_ANALYTIC)
          col=mix(lowSky,col,smoothstep(-.012,.068,h));
        #endif
        }
        #if defined(AIR_TABLE) || defined(AIR_ANALYTIC)
          if(vapourActive>.5&&isolateSky<.5){
            vec4 layer=vapourRay(cameraPosition,r,1.e7,true,clearAir);
            col=layer.rgb+layer.a*col;
            if(discMask>.5)opacity=1.-layer.a;
          }
        #endif
        gl_FragColor=vec4(col,opacity);
        #include <colorspace_fragment>
      }`
  })
  const dome=new T.Mesh(new T.SphereGeometry(1100,62,36),shader)
  dome.frustumCulled=false
  dome.renderOrder=-10
  return dome
}
