import {Matrix4,Vector3,Vector4} from 'three'
import {clamp,limits,rgb,type RGB} from '../sky-and-atmosphere/optics.ts'

export const kernel=(angle:number,radius:number)=>clamp(1-angle/radius)**2
export const radial=(d:number)=>.65*kernel(d,4)+.35*kernel(d,16)
const degrees=180/Math.PI
const angle=(a:Vector3,b:Vector3)=>Math.acos(clamp(a.dot(b),-1,1))*degrees
const core=Math.tan(Math.acos(.999985))
export function optics(view:Matrix4,projection:Matrix4,sun:RGB,T:RGB,cull=false){
  if(![...view.elements,...projection.elements,...sun,...T].every(Number.isFinite)||
    !view.determinant()||!projection.determinant())return
  const light=new Vector3(...sun)
  if(!light.length()||!Number.isFinite(light.length()))return
  light.normalize()
  const world=view.clone().invert(),inverse=projection.clone().invert()
  const eye=new Vector3().setFromMatrixPosition(world)
  const forward=new Vector3(0,0,-1).transformDirection(world)
  const b=angle(forward,light),a=Math.asin(clamp(light.y,-1,1))*degrees
  if(cull&&(a<=0||b>=40))return
  const H=clamp(a/2),F=.45+3.55*clamp(1-a/18)
  const top=Math.sqrt(clamp(Math.max(...T)))
  const Q=rgb(i=>H*(.4*top+.6*Math.sqrt(clamp(T[i]))))
  const scale=rgb(i=>Q[i]*F*kernel(b,40))
  const axis=new Vector3(0,1,0).cross(light)
  if(!axis.lengthSq())axis.set(1,0,0)
  axis.normalize()
  const up=light.clone().cross(axis)
  const rays=Array.from({length:32},(_,i)=>{
    const t=(i+.5)*Math.PI/4,r=core*Math.sqrt((Math.floor(i/8)+.5)/4)
    const ray=light.clone().addScaledVector(axis,r*Math.cos(t)).addScaledVector(up,r*Math.sin(t)).normalize()
    const clip=new Vector4(ray.x,ray.y,ray.z,0).applyMatrix4(view).applyMatrix4(projection)
    const visible=clip.w>0&&Math.abs(clip.x)<=clip.w&&Math.abs(clip.y)<=clip.w&&!limits(eye.y,ray.y).ground
    return {ray,uv:visible?[.5+.5*clip.x/clip.w,.5+.5*clip.y/clip.w]:[-1,-1]}
  })
  function pixel(u:number,v:number){
    const ray=new Vector3(2*u-1,2*v-1,0).applyMatrix4(inverse).transformDirection(world)
    return radial(angle(light,ray))
  }
  return {eye,light,forward,world,inverse,a,b,Q,F,scale,rays,pixel}
}
