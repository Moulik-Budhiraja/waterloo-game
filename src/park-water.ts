import {receiver} from './things/night-light-rendering/material.ts'
import {sampleSky} from './things/sky-and-atmosphere/shader.ts'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {distSq,inRing,random,segments,smooth,type Ring} from './geo.ts'
import {Air,daylight} from './horizon.ts'
import {silverLevel} from './park-lake-plan.ts'
import {fallHeight,weirName} from './park-weir-plan.ts'
import type {Plan} from './layout.ts'

const shader={
  name:'Silver Lake',
  uniforms:{
    tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()},color:{value:null},
    swimmer:{value:new T.Vector4()},swimBeat:{value:0},surfaceNoise:{value:null},cube:{value:null},clock:{value:0},planar:{value:0}
  },
  vertexShader:`
    #ifdef LOCAL_WIND
      attribute vec4 waterFlow;
      varying vec4 surfaceFlow;
    #endif
    uniform mat4 textureMatrix;
    varying vec4 uvProject;
    varying vec3 world;
    void main(){
      #ifdef LOCAL_WIND
        surfaceFlow=waterFlow;
      #endif
      world=(modelMatrix*vec4(position,1.)).xyz;
      uvProject=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:sampleSky+daylight+`
    uniform sampler2D reflectionMap;
    #include <common>
    #ifdef LOCAL_WIND
      varying vec4 surfaceFlow;
    #endif
    uniform sampler2D tDiffuse;
    uniform samplerCube cube;
    uniform sampler2D surfaceNoise;
    uniform float clock,planar,swimBeat;
    uniform vec4 swimmer;
    uniform float moonPhase;
    uniform vec3 toMoon;
    varying vec4 uvProject;
    varying vec3 world;

    // Low waves travel across the wind. Mipmapped noise avoids the
    // comb-like stripes made by periodic ripples at grazing angles.
    vec2 ripples(vec2 p,float time,float detail){
      #ifdef LOCAL_WIND
        vec2 drift=vec2(.009,.021)*time+surfaceFlow.zw;
      #else
        vec2 drift=(vec2(.009,.021)-wind*.0019)*time;
      #endif
      vec2 q=mat2(.87,-.49,.49,.87)*p;
      vec2 swell=texture2D(surfaceNoise,q*vec2(.0035,.009)+.296*drift).rg-.5;
      vec2 wind=texture2D(surfaceNoise,q*vec2(.015,.044)+drift+.028*swell).gr-.5;
      vec2 crossWind=texture2D(surfaceNoise,p*vec2(.022,.029)-drift.yx-.021*swell).gr-.5;
      vec2 shortWave=texture2D(surfaceNoise,q*vec2(.037,.113)+1.35*drift+.023*wind).rg-.5;
      return vec2(.77,.96)*(.573*swell+1.119*wind+.673*crossWind+detail*1.088*shortWave);
    }
    void main(){
      vec3 toEye=cameraPosition-world;
      float d=length(toEye);
      vec3 eye=toEye/max(.01,d);
      vec2 n=ripples(world.xz-vec2(1111.,422.),clock,1.-smoothstep(6.,48.,d));
      float foam=0.;
      if(swimmer.w>0.){
        vec2 delta=world.xz-swimmer.xy,back=vec2(sin(swimmer.z),cos(swimmer.z));
        float trail=dot(delta,back),side=dot(delta,vec2(back.y,-back.x));
        float spread=abs(side)-.28-.32*trail;
        float wake=smoothstep(-.65,.38,trail)*(1.-smoothstep(.3,3.8,trail))*exp(-8.*abs(spread+.115*n.y));
        float splash=exp(-5.*abs(length(delta)-.57))*(.5+.5*cos(swimBeat*2.+side*4.));
        foam=swimmer.w*(wake+.59*splash)*smoothstep(-.32,.22,n.x+n.y);
        n+=delta*foam*.86;
      }
      #ifdef LOCAL_WIND
        float amplitude=.055+.0016*min(12.,length(surfaceFlow.xy))+.024*wetness;
      #else
        float amplitude=.055+.0016*min(12.,length(wind))+.024*wetness;
      #endif
      vec3 N=normalize(vec3(n.x*amplitude,1.,n.y*amplitude));
      vec3 R=reflect(-eye,N);
      float grazing=pow(1.-clamp(dot(eye,N),0.,1.),3.5);
      vec3 sky=textureCube(cube,vec3(R.x,max(.012,R.y),R.z)).rgb;
      #ifdef VIEW_COLUMN
        vec3 refl=sky;
      #else
        vec3 refl=mix(horizon(R),sky,.61);
      #endif
      if(planar>.001&&uvProject.w>.01&&world.y> -6.44){
        vec2 coord=uvProject.xy/uvProject.w;
        vec2 edge=min(coord,1.-coord);
        float valid=smoothstep(.007,.044,min(edge.x,edge.y));
        vec2 wobble=vec2(.005*n.x,.024*n.y)*(1.2-.63*smoothstep(16.,108.,d));
        vec3 image=texture2D(tDiffuse,coord+wobble).rgb;
        refl=mix(refl,image,valid*planar);
      }
      float sun=pow(max(dot(toSun,R),0.),705.);
      float moon=pow(max(dot(toMoon,R),0.),487.);
      float phase=.5-.5*cos(moonPhase*6.283185);
      float brightness=1.-.981*twilight-.035*cloudiness;
      vec3 body=mix(vec3(.047,.068,.057),vec3(.06,.089,.086),.5+.36*n.x);
      body*=max(.04,brightness)+.32*flash;
      vec3 water=mix(body,refl*vec3(.804,.851,.885),.121+.678*grazing);
      water=mix(water,vec3(.71,.84,.85)*max(.08,brightness),clamp(foam*.74,0.,1.));
      water+=sunGlow*sun*1.75*(1.-cloudiness);
      water+=vec3(.506,.618,.853)*moon*.83*phase*twilight*(1.-cloudiness);
      // The misting trees' coloured light is visible as short broken
      // streaks even on devices that only render the environment probe.
      vec3 jets=vec3(1088.92,-.914,389.577)-world;
      float sheen=pow(max(dot(normalize(jets),R),0.),66.);
      vec3 hue=.546+.454*cos(vec3(.21,2.78,4.391)+clock*.923);
      #ifdef NIGHT_LIGHTS
      water+=nightLens(world+jets,8,12.).rgb*sheen*68./(36.+dot(jets,jets));
      #else
      water+=twilight*hue*sheen*68./(36.+dot(jets,jets));
      #endif
      #ifdef VIEW_COLUMN
        gl_FragColor=vec4(water,1.);
      #else
        float haze=1.-exp(-.00000821*d*d);
        gl_FragColor=vec4(mix(water,lowSky,haze),1.);
      #endif
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}
export function silverView(rim:Ring,eye:T.Vector3,direction:T.Vector3){
  const {x,y,z}=eye
  if(x<892||x>1364||z<285||z>578||y<silverLevel+.11)return false
  if(inRing(x,z,rim))return true
  let near=false,ahead=false
  for(const [a,b] of segments(rim,true)){
    if(!near&&distSq(x,z,a,b)<60*60)near=true
    if(!ahead){
      const u=a[0]-x,v=a[1]-z
      ahead=u*direction.x+v*direction.z+(silverLevel-y)*direction.y>.543*Math.hypot(u,v,y-silverLevel)
    }
    if(near&&ahead)return true
  }
  return false
}

// The reflected eye is twice the height above water from the sky
// dome's centre. Looking down, the 1100 m dome starts crossing the
// 1250 m far plane at 75 m. Finish fading before that rim appears.
export function silverPlanarWeight(y:number){
  return 1-smooth(35,72,y-silverLevel)
}

// The existing reflection probe also lights the lake. Where frame time
// permits, supplement it with a perspective-correct reflection
// of the actual opposite shore. Refresh every moving frame.
export function silverMirror(plan:Plan,main:T.Camera,mobile:boolean,sky:T.Texture,time:{value:number},air=new Air()){
  const rim=plan.data.areas.find(q=>q.name==='Silver Lake')?.p
  if(!rim)return
  const tail=plan.data.areas.find(q=>q.name===weirName)?.p
  const shape=(p:Ring)=>new T.Shape(p.map(([x,z])=>new T.Vector2(x-1110,428-z)))
  // One draw for both water levels. Only the upper plane participates in
  // the planar reflection. The small moving pool uses the environment probe.
  const geometry=new T.ShapeGeometry(tail?[shape(rim),shape(tail)]:shape(rim))
  if(tail){
    const p=geometry.attributes.position
    for(let j=p.count-tail.length;j<p.count;j++)p.setZ(j,-fallHeight)
    geometry.clearGroups()
  }
  const surface=mobile?new T.Mesh(geometry,new T.ShaderMaterial({...shader,uniforms:T.UniformsUtils.clone(shader.uniforms)})):
    new Reflector(geometry,{textureWidth:512,textureHeight:288,multisample:0,clipBias:.00019,shader})
  receiver(air,surface.material as T.ShaderMaterial,'water')
  surface.name='Silver Lake'
  surface.position.set(1110,silverLevel,428)
  surface.rotation.x=-Math.PI*.5
  const uniforms=(surface.material as T.ShaderMaterial).uniforms
  Object.assign(uniforms,air.uniforms)
  uniforms.reflectionMap=air.reflectionMap
  const rnd=random(408491)
  const grain=new T.DataTexture(Uint8Array.from({length:128*128*2},()=>rnd()*256),128,128,T.RGFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.generateMipmaps=true
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.magFilter=T.LinearFilter
  grain.needsUpdate=true
  uniforms.surfaceNoise.value=grain
  uniforms.cube.value=sky
  uniforms.clock=time
  const data={clock:undefined as undefined|(()=>number),last:-Infinity,enabled:!mobile,frames:0,updates:0}
  surface.userData.reflections=data
  surface.userData.swim=(x:number,z:number,yaw:number,strength:number,phase:number)=>{
    uniforms.swimmer.value.set(x,z,yaw,strength)
    uniforms.swimBeat.value=phase
  }
  if(!mobile){
    const draw=surface.onBeforeRender.bind(surface),dir=new T.Vector3()
    const origin=new T.Vector3(),aim=new T.Quaternion()
    let previous=0,avg=16.67,blend=0,reflected=''
    surface.onBeforeRender=(renderer,scene,camera,buffer,mat,group)=>{
      if(camera!==main)return
      const now=data.clock?.()??performance.now(),dt=now-previous
      previous=now
      data.frames++
      const weight=silverPlanarWeight(main.position.y)
      if(!weight||!silverView(rim,main.position,main.getWorldDirection(dir))){
        uniforms.planar.value=blend=0
        data.last=-Infinity
        return
      }
      if(dt>1&&dt<250)avg+=.04*(dt-avg)
      // Hysteresis and a gradual blend avoid toggling between the cube
      // and planar scenes whenever the frame budget changes.
      if(avg>55)data.enabled=false
      else if(avg<27)data.enabled=true
      blend+=(+data.enabled-blend)*(1-Math.exp(-Math.min(50,dt)/260))
      if(blend<.005&&!data.enabled){uniforms.planar.value=0;return}
      const moved=origin.distanceToSquared(main.position)>1e-9||1-Math.abs(aim.dot(main.quaternion))>1e-9
      if(moved||now-data.last>=66||reflected!==air.reflectionKey){
        // The virtual camera sits below the plane. Only the real eye
        // pass should integrate the stretch from that plane to the eye.
        const prior=air.reflectionPlane.value
        // The main view already updated the scene for this frame.
        const auto=scene.matrixWorldAutoUpdate
        scene.matrixWorldAutoUpdate=false
        air.reflectionPlane.value=silverLevel
        try{draw(renderer,scene,camera,buffer,mat,group)}
        finally{
          air.reflectionPlane.value=prior
          scene.matrixWorldAutoUpdate=auto
        }
        reflected=air.reflectionKey
        origin.copy(main.position)
        aim.copy(main.quaternion)
        data.last=now
        data.updates++
      }
      uniforms.planar.value=blend*weight
    }
  }
  return surface
}
