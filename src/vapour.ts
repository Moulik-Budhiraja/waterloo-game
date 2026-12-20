import * as T from 'three'
import {clamp,random} from './geo.ts'
import {stack} from './district.ts'
import type {Air} from './horizon.ts'
import type {Conditions} from './weather.ts'

// The changing shape of condensed vapour is illustrative. Use reported
// wind in m/s and make it much shorter on warm days.
export const condensation=(c:Conditions)=>clamp((17-c.celsius)/19,0,1)*(.874+.126*c.cloud)
export function steam(air:Air,mobile:boolean,time:{value:number}){
  const count=mobile?60:114,rand=random(288)
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
  geo.setIndex([0,1,2,2,1,3])
  geo.setAttribute('seeds',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},(_,i)=>i%4===0?Math.floor(i/4)/count:rand()),4))
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,9,0),128)
  geo.instanceCount=count
  const material=new T.ShaderMaterial({
    uniforms:{time,wind:air.wind,twilight:air.twilight,toSun:air.toSun,lowSky:air.lowSky,
      strength:{value:0},gain:{value:114/count}},
    vertexShader:`
      attribute vec4 seeds;
      #ifdef LOCAL_WIND
        attribute vec2 plumeWind;
      #endif
      uniform float time,strength,gain;
      uniform vec2 wind;
      uniform vec3 toSun;
      varying vec2 st;
      varying float alpha,bright;
      varying vec3 offset;
      void main(){
        float span=3.7+strength*6.2;
        float age=fract(seeds.x+time/span);
        float t=age*span;
        float loft=(1.-exp(-t*.32))*15.4+t*.48;
        #ifdef LOCAL_WIND
          vec2 drift=plumeWind;
        #else
          vec2 drift=wind*(t-1.45*(1.-exp(-t*.69)));
        #endif
        vec3 centre=vec3(drift.x,loft,drift.y);
        centre+=vec3(sin(t*.94+seeds.z*6.28),seeds.w-.5,cos(t*.76+seeds.z*6.28))*(.5+.323*t);
        centre.xz+=vec2(sin(time*1.2-t*.85),cos(time*1.1-t*.955))*min(t*.26,2.);
        float extent=(2.355+t*.844)*(.779+.561*seeds.y);
        vec4 p=modelViewMatrix*vec4(centre,1.);
        p.xy+=position.xy*extent;
        gl_Position=projectionMatrix*p;
        float fade=1.-smoothstep(341.,637.,-p.z);
        alpha=strength*gain*.181*fade*(1.-smoothstep(.31,1.,age))*smoothstep(0.,.026,age);
        bright=.86+.15*seeds.y+.06*position.y;
        float a=seeds.y*6.28+(time*.154)*(seeds.w-.5);
        st=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;
        offset=seeds.yzw*34.+vec3(t*.24,-t*.147,0.);
      }`,
    fragmentShader:`
      uniform float twilight;
      uniform vec3 lowSky;
      varying vec2 st;
      varying float alpha,bright;
      varying vec3 offset;
      float hash(vec2 p){
        vec3 a=fract(p.xyx*.1031);
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float grain(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
      }
      void main(){
        vec2 d=st*3.5+offset.xy;
        float n=grain(d)*.62+grain(d*2.213)*.265+grain(d*5.7)*.115;
        float plume=1.-smoothstep(.011,.902,dot(st,st)+(.49-n)*.543);
        vec3 col=mix(vec3(.905,.937,.948),lowSky,.26)*(.84+n*.373)*bright;
        col=mix(col,lowSky*.689+.053,twilight);
        gl_FragColor=vec4(col,plume*alpha);
        #include <colorspace_fragment>
      }`,transparent:true,depthWrite:false
  })
  const mesh=new T.Mesh(geo,material)
  mesh.position.set(stack.x,stack.y,stack.z)
  mesh.renderOrder=2
  return mesh
}
