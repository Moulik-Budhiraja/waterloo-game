import * as T from 'three'
import {effects} from './effects.ts'
import {crosses} from '../perception/scene.ts'
import {distSq} from '../../geo.ts'
import {world,type Source} from '../night-light-rendering/photometry.ts'
import {through,type Optics} from '../night-light-rendering/occlusion.ts'
import type {Physics} from '../../physics.ts'

// Match the existing glow order without extending the packed lighting page.
export function headsFor(geometry:T.BufferGeometry,sources:readonly Source[],mobile:boolean){
  const heads:number[]=[]
  let index=0
  for(const s of sources)if(s.world===world&&s.halo&&s.enabled&&s.candela*s.dimmer>0){
    if(!mobile&&s.owner==='air'&&s.kind==='spot'&&s.level===0)heads.push(index)
    index++
  }
  geometry.userData.streetHeads=heads
  const halo=geometry.getAttribute('fogHalo')
  if(!halo)geometry.setAttribute('fogHalo',new T.BufferAttribute(new Float32Array(geometry.getAttribute('position').count),1))
  else {halo.array.fill(0);halo.needsUpdate=true}
}
export function halos(points:T.Points,physics:Physics,optics:Optics){
  const view=new T.Matrix4(),head=new T.Vector3(),clip=new T.Vector3()
  function blocked(eye:T.Vector3){
    // Visit cells along the ray instead of enumerating its entire bounding square.
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(head.x-eye.x),Math.abs(head.z-eye.z))/12))
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,x=eye.x+t*(head.x-eye.x),z=eye.z+t*(head.z-eye.z)
      for(const bounds of [physics.walls,physics.headers,physics.outdoor])for(const w of bounds.grid.around(x,z,6)){
        if(!crosses(eye,head,w))continue
        if(distSq(eye.x,eye.z,w.a,w.b)<=w.r*w.r&&eye.y>=w.base&&eye.y<=w.top)continue
        if(!through(eye,head,optics.wall(w)))return true
      }
    }
    return false
  }
  function prepare(renderer:T.WebGLRenderer,camera:T.Camera){
    const geometry=points.geometry
    const halo=effects(renderer).halo
    const attr=geometry.getAttribute('fogHalo'),position=geometry.getAttribute('position')
    const eligible:number[]=geometry.userData.streetHeads??[]
    let changed=false
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    for(const i of eligible){
      let h=0
      if(halo){
        head.fromBufferAttribute(position,i)
        clip.copy(head).applyMatrix4(view)
        if(Math.abs(clip.x)<=1&&Math.abs(clip.y)<=1&&Math.abs(clip.z)<=1){
          if(!blocked(camera.position))h=halo(camera.position,head)
        }
      }
      if(attr.getX(i)!==Math.fround(h)){attr.setX(i,h);changed=true}
    }
    if(changed)attr.needsUpdate=true
  }
  function hook(world:T.Scene){
    // Three uploads geometry before object.onBeforeRender. Prepare per-eye
    // values at scene entry, including the borrowed flight geometry.
    const previous=world.onBeforeRender
    const before:typeof previous=function(this:T.Scene,...args){
      previous.apply(this,args)
      if(points.visible)prepare(args[0],args[2])
    }
    world.onBeforeRender=before
    return ()=>{if(world.onBeforeRender===before)world.onBeforeRender=previous}
  }
  return hook
}
