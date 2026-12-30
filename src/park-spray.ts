import {surface} from './things/reach-and-press/surfaces.ts'
import {receiver} from './things/night-light-rendering/material.ts'
import {animated} from './things/night-light-rendering/anchors.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {local,random,smooth} from './geo.ts'
import type {V} from './mesh.ts'
import {fountain,plazaUV,plazaYaw,quay} from './park-lake-plan.ts'
import type {CampusProps} from './site.ts'
import {spray} from './things/wind-field/water.ts'
import {spraySeason} from './park-season.ts'

// Each nozzle produces many independent trajectories, updated on the
// GPU. Source coordinates are in the plaza frame, in metres and seconds.
const vertexShader=`
uniform float clock,burst,enabled,twilight;
uniform vec2 wind;
#ifdef LOCAL_WIND
attribute vec2 localJet;
#endif
attribute vec3 launch;
attribute vec4 effect;
attribute float nozzle;
varying vec3 water;
varying float opacity;
void main(){
  float seed=effect.x,kind=effect.y,size=effect.z,life=effect.w;
  float fan=.5+.5*sin(nozzle+clock*1.187);
  float scale=.78+.23*fan;
  float mist=1.;
  vec3 pos=position;
  if(kind==1.){
    // Fine fog blows across the pool while the jets run beneath it.
    float fraction=fract(seed+clock/life);
    vec3 drift=launch*(1.-exp(-5.*fraction));
    #ifdef LOCAL_WIND
      vec2 breeze=localJet;
    #else
      vec2 breeze=vec2(.825*wind.x-.566*wind.y,.566*wind.x+.825*wind.y);
    #endif
    pos+=drift+vec3(2.544+.813*sin(.348*clock)+breeze.x*.49,
      -.818+.654*cos(seed*143.),.946+breeze.y*.49)*fraction;
    size*=.45+fraction;
    mist=(1.-fraction)*(.637+.26*sin(clock*.704+nozzle*.148)+.291*burst);
    water=vec3(.717,.772,.839);
    opacity=.029*mist*enabled;
  }else if(kind==2.){
    float t=fract(seed+clock/life)*life;
    pos+=launch*t;
    pos.y-=4.905*t*t;
    water=mix(vec3(.436,.677,.765),vec3(.965,.994,1.),smoothstep(.18,.83,t/life));
    opacity=.564;
  }else{
    if(kind==3.){
      float wave=sin(clock*2.01+nozzle*1.364);
      float baseline=.74*smoothstep(-.842,.74,wave);
      scale=enabled*mix(baseline,1.+.206*wave,burst);
    }else if(kind==4.)scale=.926+.092*fan;
    vec3 vel=launch;
    vel.y*=scale;
    float cycle=2.*vel.y/9.81;
    float t=fract(seed+clock/life)*cycle;
    pos+=vel*t;pos.y-=4.905*t*t;
    float froth=clamp((pos.y-position.y)*2.,0.,1.);
    float light=clamp(1.22-(pos.y-position.y)*5.69,0.,1.);
    vec3 tint=.576+.425*cos(vec3(.21,2.78,4.391)+nozzle*.157+clock*.923);
    water=mix(vec3(.621,.738,.806),vec3(.896,.926,.944),froth);
    #ifndef NIGHT_LIGHTS
      water=mix(water,tint*1.713,light*(.53+.418*burst));
    #endif
    size*=.841+.34*froth;
    opacity=(kind==3.?.621:.837)*smoothstep(.024,.217,scale);
  }
  vec3 colour=.57+.43*cos(vec3(.21,2.78,4.391)+clock*.923+position.z*.045);
  #ifdef NIGHT_LIGHTS
    vec4 jet=nightLens((modelMatrix*vec4(position,1.)).xyz,8,1.);
    water=mix(water,water*jet.rgb*(kind==1.?.83:1.86),jet.a);
  #else
    water=mix(water,water*colour*(kind==1.?.83:1.86),twilight);
  #endif
  vec4 view=modelViewMatrix*vec4(pos,1.);
  float diameter=size*791.*projectionMatrix[1][1]/max(.06,-view.z);
  gl_PointSize=clamp(diameter,1.,kind==1.?136.:48.);
  opacity*=min(1.,diameter);
  gl_Position=projectionMatrix*view;
}`
const fragmentShader=`
varying vec3 water;
varying float opacity;
void main(){
  vec2 d=gl_PointCoord*2.-1.;
  float edge=dot(d,d);
  if(edge>1.)discard;
  gl_FragColor=vec4(water*(1.-.164*edge),opacity*(1.-smoothstep(.09,1.,edge)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export const controlUV=[3.395,32.604] as const
export const jetHeading=plazaYaw-.779
export const jetMark=local(...fountain(...controlUV),jetHeading,.28,-.49)
export class Spray {
  private pos:number[]=[]
  private velocities:number[]=[]
  private effects:number[]=[]
  private nozzles:number[]=[]
  private id=0
  private rnd=random(22497)
  private particle(p:V,v:V,type:number,r:number,life:number){
    this.pos.push(...p)
    this.velocities.push(...v)
    this.effects.push(this.rnd(),type,r,life)
    this.nozzles.push(this.id)
  }
  jet(p:V,height:number,type=0){
    const rnd=this.rnd
    const count=type===3?163:243
    for(let j=0;j<count;j++){
      const a=rnd()*Math.PI*2,w=(type===3?.134:.242)*rnd()**1.9
      const speed=Math.sqrt(19.62*height)*(.849+.183*rnd())
      this.particle(p,[Math.cos(a)*w,speed,Math.sin(a)*w],type,
        (type===3?.012:.021)*(.616+.714*rnd()),speed/4.905)
    }
    this.id++
  }
  fog(p:V,a:number){
    for(let j=0;j<16;j++){
      const scatter=a+(this.rnd()-.5)*.669,f=.74+.639*this.rnd()
      this.particle(p,[Math.cos(scatter)*f,this.rnd()-.409,Math.sin(scatter)*f],
        1,.336+.713*this.rnd(),2.63+1.414*this.rnd())
    }
    this.id++
  }
  fall(p:V,width:number,drop:number){
    for(let j=0;j<537;j++){
      const [x,y,z]=p
      this.particle([x+(this.rnd()-.5)*width,y,z],[0,this.rnd()*.074,.52+this.rnd()*.43],
        2,.017+.021*this.rnd(),Math.sqrt(drop/4.905))
    }
    this.id++
  }
  add(site:CampusProps){
    const g=new T.BufferGeometry()
    for(const [name,values,n] of [['position',this.pos,3],['launch',this.velocities,3],['effect',this.effects,4],['nozzle',this.nozzles,1]] as const)
      g.setAttribute(name,new T.Float32BufferAttribute(values,n))
    g.boundingSphere=new T.Sphere(new T.Vector3(0,-1,21),27)
    const uniforms={clock:{value:0},burst:{value:0},enabled:{value:1},
      twilight:site.gfx.air?.twilight??{value:0},wind:site.gfx.air?.wind??{value:new T.Vector2()}}
    const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,vertexShader,fragmentShader})
    const drops=new T.Points(g,mat)
    drops.rotation.y=plazaYaw
    drops.position.set(1067.435,0,358.537)
    if(site.gfx.air)receiver(site.gfx.air,mat,'spray')
    animated.set(drops,'spray')
    drops.name='Silver Lake jets and mist'
    drops.visible=false
    site.group.add(drops)
    spray(site.gfx,drops)
    let remaining=0,elapsed=0
    const [cx,cz]=local(...fountain(...controlUV),jetHeading,0,-.031)
    const pad=[cx,quay+1.269,cz] as const
    const control=site.interact(jetMark[0],quay,jetMark[1],words('park-spray.action.start-the-splash-jets'),note=>{
      remaining=21.25
      note?.(698,.023,.191,.255)
      note?.(1046,.019,.267,.381)
    },2.184,'push',jetHeading)
    surface(undefined,control,...pad,jetHeading+Math.PI,.087,.082,{effect:note=>{remaining=21;note(698,.023,.191,.005);note(1046,.019,.267,.131);return true}})
    site.animate((dt,p)=>{
      elapsed+=dt
      remaining=Math.max(0,remaining-dt)
      const active=(p.x-1080)**2+(p.z-379)**2<226**2
      drops.visible=active
      if(!active&&!site.gfx.air?.transport)return
      const [u,v]=plazaUV(p.x,p.z)
      const nearby=smooth(2.511,.842,Math.abs(u))*smooth(1.922,.674,Math.abs(v-33.053))
      const boost=smooth(21,20.611,remaining)*smooth(0,1.771,remaining)
      uniforms.clock.value=elapsed
      uniforms.burst.value=Math.max(nearby,.002,boost)
      uniforms.enabled.value=spraySeason(site.gfx.air?.localDate)?1:boost
    })
  }
}
