import * as T from 'three'
import type {Physics} from '../../physics.ts'
import {bind,scope} from '../performance-budget/index.ts'
import {pack,width,type Field} from './field.ts'
import {uniforms} from './material.ts'
import type {Source} from './photometry.ts'

export const id='night-light-rendering'

export function texture(field:Field){
  const data=new T.DataTexture(field.data,width,field.height,T.RGBAFormat,T.FloatType)
  data.needsUpdate=true
  return data
}

function glow(values:ReturnType<typeof uniforms>){
  const scale={value:1},fog={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{...values,nightScale:scale,nightFog:fog},
    vertexShader:`
      attribute vec3 tint;
      attribute vec2 controls;
      uniform float nightGate,nightScale,nightFog;
      varying vec3 energy;
      varying float pixel;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float z=max(.001,-p.z);
        float size=clamp(.5*nightScale*projectionMatrix[1][1]/z,3.,48.);
        gl_PointSize=size;pixel=.5/size;
        float gate=mix(1.,nightGate,controls.y);
        energy=.35*controls.x*gate*tint*exp(-nightFog*nightFog*z*z);
      }`,
    fragmentShader:`
      varying vec3 energy;
      varying float pixel;
      float coverage(vec2 p){
        float f=max(0.,1.-4.*dot(p,p));return f*f;
      }
      void main(){
        vec2 p=gl_PointCoord-.5,v=vec2(pixel*.5);
        float w=.25*(coverage(p+v)+coverage(p-v)+coverage(p+vec2(v.x,-v.y))+coverage(p+vec2(-v.x,v.y)));
        gl_FragColor=vec4(energy*w,1.);
        #include <colorspace_fragment>
      }`,
    blending:T.AdditiveBlending,transparent:true,depthTest:true,depthWrite:false
  })
  const points=new T.Points(new T.BufferGeometry(),material)
  points.name='Night light lenses'
  points.renderOrder=5
  points.frustumCulled=false
  const viewport=new T.Vector4()
  points.onBeforeRender=(renderer,scene)=>{
    scale.value=renderer.getCurrentViewport(viewport).w*.5
    fog.value=scene.fog instanceof T.FogExp2?scene.fog.density:0
  }
  return points
}

export function renderBinding(scene:T.Scene,physics:Physics,renderer:T.WebGLRenderer){
  const values=uniforms(),points=glow(values)
  let field:Field|undefined,version=0,control=false,active=false
  function present(){
    const night=values.nightGate.value>0
    points.visible=active&&!control&&!!field?.glows.length&&(night||field.switchedGlow)
    values.nightEnabled.value=active&&!control&&(night||field?.switched)?1:0
  }
  function stage(sources:readonly Source[]){
    const next=scope(id,'index',()=>pack(sources,physics))
    const tex=texture(next)
    const geometry=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(next.glows,8)
    geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
    geometry.setAttribute('tint',new T.InterleavedBufferAttribute(buffer,3,3))
    geometry.setAttribute('controls',new T.InterleavedBufferAttribute(buffer,2,6))
    geometry.boundingSphere=new T.Sphere(new T.Vector3(),Infinity)
    return ()=>{
      const old=values.nightData.value,oldGeometry=points.geometry
      values.nightData.value=tex
      values.nightGrid.value.fromArray(next.grid)
      values.nightCell.value=next.cell
      values.nightHeaders.value=next.headers
      field=next
      points.geometry=geometry
      old?.dispose()
      oldGeometry.dispose()
      version++
      present()
    }
  }
  function apply(twilight:number){
    values.nightGate.value=twilight
    present()
  }
  function resources(){
    if(!active||!field||control)return
    bind(id,values.nightData.value!,'pools')
    bind(id,points,'glows')
    bind(id,points.geometry,'glows')
  }
  function resume(){
    active=true
    if(values.nightData.value)values.nightData.value.needsUpdate=true
    scene.add(points)
    resources()
    present()
  }
  function suspend(){
    active=false
    points.removeFromParent()
    points.geometry.dispose()
    points.material.dispose()
    values.nightData.value?.dispose()
  }
  return {stage,values,apply,resume,suspend,resources,
    ready(){
      if(!active||!values.nightData.value||renderer.getContext().isContextLost())throw Error('Night lighting unavailable')
      renderer.initTexture(values.nightData.value)
    },
    control(){
      control=true
      present()
      return ()=>{control=false;present()}
    },
    active:()=>field?.ids??[],
    stats(){
      const bytes=(field?.data.byteLength??0)+(field?.glows.byteLength??0)
      return {version,bindings:+active,samples:field?.samples??0,barriers:field?.barriers??0,
        links:field?.links??0,points:points.visible?(field?.glows.length??0)/8:0,bytes,cpuCopy:bytes}
    }
  }
}
export type Rendering=ReturnType<typeof renderBinding>
