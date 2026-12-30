import type {LightingSample} from './things/time-of-day-lighting/index.ts'
import * as T from 'three'
import {transport} from './things/wind-field/transport.ts'
import {viewWind} from './things/wind-field/motion.ts'
import {clamp,random} from './geo.ts'
import type {Plan} from './layout.ts'
import {steam,condensation} from './vapour.ts'
import {rainHeight,Shelter} from './shelter.ts'
import type {Conditions} from './weather.ts'
import type {Air} from './horizon.ts'
import type {Graphics} from './graphics.ts'
import {reduced} from './motion.ts'

const ramp=(a:number,b:number,x:number)=>{
  const q=clamp((x-a)/(b-a),0,1)
  return q*q*(3-2*q)
}
const tint=new T.Color()
const temp=new T.Vector3()

function lights(air:Air){
  const positions=new T.BufferGeometry()
  positions.setAttribute('position',new T.Float32BufferAttribute(air.sources,3))
  const material=new T.ShaderMaterial({
    uniforms:air.uniforms,
    vertexShader:`
      uniform float twilight,wetness;
      varying float weight;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        weight=twilight*(1.-smoothstep(165.,412.,-p.z));
        gl_PointSize=clamp((1300.+wetness*643.)/max(.05,-p.z),4.,194.);
      }`,
    fragmentShader:`
      varying float weight;
      void main(){
        float r=2.*length(gl_PointCoord-.5);
        float rim=exp(-5.84*r)*.493+max(0.,1.-r)*.041;
        gl_FragColor=vec4(1.,.658,.269,rim*weight);
        #include <colorspace_fragment>
      }`,
    depthWrite:false,transparent:true,blending:T.AdditiveBlending
  })
  const points=new T.Points(positions,material)
  points.frustumCulled=false
  points.renderOrder=5
  return points
}

function particles(air:Air,mobile:boolean,time:{value:number}){
  const count=mobile?8300:18600,rng=random(41210071)
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
  geo.setIndex([0,1,2,2,1,3])
  geo.setAttribute('seeds',new T.InstancedBufferAttribute(Float32Array.from({length:4*18600},()=>rng()),4))
  geo.instanceCount=count
  const material=new T.ShaderMaterial({
    uniforms:{...air.uniforms,time,wetness:{value:0},snowpack:{value:0}},
    vertexShader:`
      attribute vec4 seeds;
      #ifdef LOCAL_WIND
        attribute vec4 fallingWind;
      #endif
      uniform float time,twilight,wetness,snowpack;
      uniform vec2 wind;
      ${rainHeight}
      varying vec2 st;
      varying float strength;
      void main(){
        float flake=float(snowpack>0.),id=seeds.w;
        vec3 vel=vec3(wind.x*.234,-(11.+id*4.),wind.y*.234);
        vel=mix(vel,vec3(wind.x*.415,-.64-id*1.03,wind.y*.415),flake);
        #ifdef LOCAL_WIND
          vel.xz=fallingWind.zw;
          vec3 pos=seeds.xyz*vec3(43.,23.,43.)+vec3(fallingWind.x,time*vel.y,fallingWind.y);
        #else
          vec3 pos=seeds.xyz*vec3(43.,23.,43.)+time*vel;
        #endif
        pos.xz+=flake*vec2(sin(time*1.38+id*100.),cos(time*.97+seeds.y*50.))*.57;
        pos=cameraPosition+mod(pos-cameraPosition+vec3(21.5,8.,21.5),vec3(43.,23.,43.))-vec3(21.5,8.,21.5);
        vec4 p=viewMatrix*vec4(pos,1.);
        float d=length(p.xyz);
        float floorY=roofAt(pos.xz)+.05;
        strength=step(floorY,pos.y)*smoothstep(.8,2.,d)*(1.-smoothstep(14.,21.,d));
        strength*=mix((.077+.15*id)*wetness,(.42+.42*id)*snowpack,flake);
        st=position.xy;
        vec2 direction=normalize((viewMatrix*vec4(vel,0.)).xy+vec2(.000001,0.));
        vec2 offset=vec2(direction.y,-direction.x)*position.x*(.007+d*.00048)+direction*position.y*(.057+.076*id);
        p.xy+=mix(offset,position.xy*(.009+id*.018+d*.00048),flake);
        // snowfall:vertex
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float strength;
      uniform float twilight;
      void main(){
        float a=(1.-smoothstep(.26,1.,dot(st,st)))*strength;
        gl_FragColor=vec4(vec3(.834,.914,.977)*(1.-.38*twilight),a);
        // snowfall:fragment
        #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
  })
  const mesh=new T.Mesh(geo,material)
  mesh.frustumCulled=false
  mesh.renderOrder=6
  return mesh
}
export class Atmosphere {
  air:Air
  gfx:Graphics
  drops:ReturnType<typeof particles>
  flares:ReturnType<typeof lights>
  plume:ReturnType<typeof steam>
  roof:Shelter
  coatings:Graphics['surfaceStage']
  fog:T.FogExp2
  sun:T.DirectionalLight
  dome:T.HemisphereLight
  constructor(scene:T.Scene,plan:Plan,shelters:T.Object3D[],gfx:Graphics,sun:T.DirectionalLight,dome:T.HemisphereLight,mobile:boolean){
    this.gfx=gfx
    const a=this.air=gfx.air
    this.sun=sun
    this.dome=dome
    this.fog=scene.fog as T.FogExp2
    for(const l of plan.layouts)for(const door of l.doors)a.add(door.x,l.b.base+3.1,door.z,6.4,.81,false,'door')
    a.bake()
    this.coatings=gfx.surfaceStage
    this.roof=new Shelter(a,scene,shelters,mobile)
    this.drops=particles(a,mobile,gfx.time)
    this.flares=lights(a)
    this.plume=steam(a,mobile,gfx.time)
    scene.add(this.flares,this.drops,this.plume)
    transport(gfx,this.drops,this.plume)
  }
  lighting?:{
    (conditions:Conditions,flash:number,observer?:T.Vector3Like):boolean
    flight():LightingSample|undefined
  }
  set(c:Conditions,elapsed:number,observer?:T.Vector3Like){
    const {air:a,dome,sun,fog}=this
    const {altitude:alt,cloud,mist,moon}=c
    const night=1-ramp(-10,5,alt)
    const clear=1-ramp(.21,1.03,cloud)
    const warm=(1-ramp(2,31,alt))*ramp(-11,-1,alt)
    const day=ramp(-8,23,alt)
    const flash=c.storm&&!reduced()?Math.max(0,Math.cos(elapsed*.279))**1024*.132:0
    Object.assign(a.localDate,{year:c.year,month:c.month,day:c.day,hour:c.minute/60})
    a.toSun.value.set(c.east,c.up,c.south)
    a.toMoon.value.set(c.lunar.x,c.lunar.y,c.lunar.z)
    a.moonPhase.value=moon
    a.wind.value.set(c.windX,c.windZ)
    a.twilight.value=night
    a.cloudiness.value=cloud
    a.flash.value=flash
    a.projectedSky=c.wetness===undefined?undefined:c.sky
    const falling=this.drops.material.uniforms
    // Channel intensity already includes gain. Scale the floor and cap with it.
    const gain=c.presentation?.gain??1
    falling.wetness.value=c.rain?Math.min(gain,.24*gain+c.rain):0
    falling.snowpack.value=c.snow?Math.min(gain,.14*gain+c.snow):0
    a.wetness.value=c.wetness??falling.wetness.value
    a.snowpack.value=c.snowDepthM===undefined?falling.snowpack.value:Math.min(1,c.snowDepthM/.05)
    a.highSky.value.setHex(0x497fc4).lerp(tint.setHex(0x8c9aab),1-clear)
      .lerp(tint.setHex(0x485776),warm*.75).lerp(tint.setHex(0x0d1b38),night)
    a.lowSky.value.setHex(0xbdcfdf).lerp(tint.setHex(0xb2bdc7),1-clear)
      .lerp(tint.setHex(0xffb475),warm*(.29+.71*clear)).lerp(tint.setHex(0x304467),night)
      .lerp(tint.setHex(0x52536c),night*.56*(1-clear))
    a.sunGlow.value.setHex(0xffeed2).lerp(tint.setHex(0xff8743),warm).multiplyScalar((1-night)*(.086+clear*.989))
    a.highSky.value.multiplyScalar(1-.34*mist)
    a.lowSky.value.multiplyScalar(1-.281*mist)
    fog.color.copy(a.lowSky.value)
    fog.density=.00252+night*.00041+(1-clear)*.000732+mist*.0154
    if(!this.lighting?.(c,flash,observer)){
      sun.color.setHex(0xffefdb).lerp(tint.setHex(0xffb46e),warm).lerp(tint.setHex(0x9bbbea),night)
      const moonlight=ramp(-.04,.41,c.lunar.y)*(.5-.5*a.toSun.value.dot(a.toMoon.value))
      sun.intensity=(.53+2.91*clear)*ramp(-.84,13,alt)+night*(.115+.266*clear*moonlight)+flash
      dome.color.setHex(0xbdd8ff).lerp(tint.setHex(0xd7e3ed),1-clear).lerp(tint.setHex(0x91b1e1),night)
      dome.groundColor.setHex(0xf1d9cf).lerp(tint.setHex(0xd2d3d8),1-clear).lerp(tint.setHex(0x717698),night)
      dome.intensity=(.86+.712*day+.72*(1-clear))*(1-.77*night)+.244*night+flash
      // Match the lunar direction on clear nights and retain a dim skylight
      // in deep shade if the moon is below the horizon.
      temp.copy(night>.78?a.toMoon.value:a.toSun.value)
      temp.y=Math.max(temp.y,night>.78?.32:.032)
      sun.position.copy(temp).setLength(116).add(sun.target.position)
    }
    const vapour=condensation(c)
    this.plume.material.uniforms.strength.value=vapour
    this.plume.visible=vapour>.006
    this.drops.visible=!!(c.snow||c.rain)
    this.flares.visible=!a.transport&&night>.001
    a.skyChanged?.()
  }
  fallingEye?:T.Camera
  view(renderer:T.WebGLRenderer,camera:T.Camera,force=false){
    this.fallingEye=camera
    viewWind(this.gfx,camera)
    if(this.drops.visible||this.air.wetness.value||this.air.snowpack.value||this.coatings?.needsShelter?.())this.roof.update(renderer,camera,force)
  }
}
