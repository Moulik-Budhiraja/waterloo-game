import * as T from 'three'
import type {Atmosphere} from '../../atmosphere.ts'
import {count} from './profile.ts'

export function batch(drops:Atmosphere['drops']){
  const {geometry:old,material:original}=drops
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',old.attributes.position.clone())
  geometry.setIndex(old.index!.clone())
  const instance=()=>new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
  const tip=instance(),motion=instance()
  geometry.setAttribute('tip',tip)
  geometry.setAttribute('motion',motion)
  // Inspection tools and the original wind binding retain these identities.
  for(const key of ['seeds','fallingWind'])if(old.hasAttribute(key))geometry.setAttribute(key,old.getAttribute(key))
  const density={value:0},nearPlane={value:0}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{...original.uniforms,density,nearPlane},
    vertexShader:`
      attribute vec4 tip,motion;
      uniform float density,nearPlane,wetness;
      varying vec2 st;
      varying float strength;
      void main(){
        float w=tip.w;
        vec3 a=(viewMatrix*vec4(tip.xyz,1.)).xyz;
        float d=length(a);
        vec3 vel=vec3(motion.x,-11.-4.*w,motion.y);
        vec3 b=a-mat3(viewMatrix)*normalize(vel)*motion.z;
        if(max(-a.z,-b.z)<nearPlane){gl_Position=vec4(2.,2.,2.,1.);return;}
        if(-a.z<nearPlane)a=mix(a,b,(-nearPlane-a.z)/(b.z-a.z));
        if(-b.z<nearPlane)b=mix(b,a,(-nearPlane-b.z)/(a.z-b.z));
        vec2 delta=a.xy/(-a.z)-b.xy/(-b.z);
        float span=length(delta);
        vec2 along=span>1e-7?delta/span:vec2(0.,1.);
        float width=(.007+.00048*d)*(.5+.5*density);
        vec3 centre=(a+b)*.5;
        float radius=width/(-centre.z);
        vec3 p=mix(b,a,position.y*.5+.5);
        if(span<2.*radius){
          p=centre;
          p.xy+=along*position.y*width;
        }
        p.xy+=vec2(along.y,-along.x)*position.x*width;
        gl_Position=projectionMatrix*vec4(p,1.);
        st=position.xy;
        strength=motion.w*wetness*smoothstep(.8,2.,d)*(1.-smoothstep(14.,21.,d))*(.077+.15*w);
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float strength;
      uniform float twilight,flash;
      void main(){
        vec2 edge=fwidth(st)*.25;
        vec4 r=vec4(dot(st-edge,st-edge),dot(st+edge,st+edge),
          dot(st+vec2(edge.x,-edge.y),st+vec2(edge.x,-edge.y)),
          dot(st+vec2(-edge.x,edge.y),st+vec2(-edge.x,edge.y)));
        float alpha=1.-dot(smoothstep(.26,1.,r),vec4(.25));
        gl_FragColor=vec4(vec3(.834,.914,.977)*(1.-.38*twilight)*(1.+clamp(flash,0.,1.)),strength*alpha);
        #include <colorspace_fragment>
      }`
  })
  let calls=0,triangles=0
  let before=drops.onBeforeRender
  function restore(){
    if(drops.geometry!==geometry)return
    // The original shader consumes the full wind field again, even on
    // a redraw before the next simulation update.
    const flow=old.getAttribute('fallingWind')
    if(flow)flow.needsUpdate=true
    drops.geometry=old
    drops.material=original
    drops.onBeforeRender=before
  }
  return {tip,motion,restore,geometry,
    display(n:number,D:number,cam:T.Camera){
      density.value=D
      nearPlane.value=(cam as T.PerspectiveCamera).near
      geometry.instanceCount=n
      // An empty update range would send the entire backing array.
      if(n)for(const attr of [tip,motion]){
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,n*4)
        attr.needsUpdate=true
      }
      // Snow can finish staging after this batch. Borrow its current hook
      // only at handoff so restoring flakes retains the active generation.
      if(drops.geometry!==geometry)before=drops.onBeforeRender
      drops.geometry=geometry
      drops.material=material
      drops.onBeforeRender=function(...args){
        // Reflection and cube cameras borrow the scene, never the shower.
        geometry.instanceCount=args[2]===cam?n:0
        before.apply(this,args)
        if(geometry.instanceCount){calls++;triangles+=geometry.instanceCount*2}
      }
    },
    stats:()=>({calls,triangles,bytes:tip.array.byteLength+motion.array.byteLength,instances:drops.geometry===geometry?geometry.instanceCount:0}),
    dispose(){
      restore()
      geometry.deleteAttribute('seeds')
      geometry.deleteAttribute('fallingWind')
      geometry.dispose()
      material.dispose()
    }
  }
}
