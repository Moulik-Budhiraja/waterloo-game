import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {Batch,STEEL,type V} from './mesh.ts'
import {local} from './geo.ts'
import type {Room} from './room.ts'
import type {Walker} from './physics.ts'
import {presentationOwner} from './presentation-owner.ts'

const pairs=['round frames','blue frames','sunglasses']
const chosen=new WeakMap<object,number>()
const models=new WeakMap<object,T.Object3D>()
const holder=new WeakMap<T.Bone,T.Mesh>()
const samples:T.BufferGeometry[]=[]
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.115})
export const wearingFrames=(p:object)=>chosen.has(p)
export const removeFrames=(p:object)=>chosen.delete(p)

// The student's eyes are at x ±.037, y .145, z −.110 in the head's bind
// frame. The arms sweep back over the ears. Keep the pupils visible through
// the two clear pairs without a second blend pass on the face.
export function spectacleModel(kind:number){
  if(samples[kind])return samples[kind]
  const m=new Batch(),metal=[0xbd813e,0x193c66,0x1c1715][kind]
  const r=[.0021,.0031,.0042][kind]
  for(const s of [-1,1]){
    const rim=(i:number):V=>{
      const a=i*Math.PI/12
      const u=Math.cos(a),v=Math.sin(a)
      const shape=(t:number)=>kind===0?t:Math.sign(t)*Math.pow(Math.abs(t),kind===1?.616:.76)
      return [s*(.037+shape(u)*(kind?.032:.029)),.144+shape(v)*(kind===1?.021:.025)+(kind===2?.004:.002)*u,
        -.128+.007*u]
    }
    for(let i=0;i<24;i++){
      m.tube(rim(i),rim(i+1),r,r,metal,6,STEEL,false)
      if(kind===2){
        const centre:V=[s*.037,.144,-.129]
        const c=i>1&&i<6?0x303943:0x16191e
        if(s<0)m.tri(centre,rim(i),rim(i+1),c)
        else m.tri(centre,rim(i+1),rim(i),c)
      }
    }
    m.tube(rim(1),[s*.083,.152,-.117],r,.004,metal,6)
    m.tube([s*.083,.152,-.117],[s*.097,.154,-.016],.004,.003,metal,7)
    m.tube([s*.097,.154,-.016],[s*.094,.148,.009],.003,.003,metal,7)
    m.tube([s*.094,.148,.009],[s*.09,.128,.028],.003,.003,metal,6)
    m.tube([s*.013,.15,-.135],[0,.154,-.136],r,r,metal,6)
  }
  return samples[kind]=m.mesh(finish).geometry
}

// The garment belongs to the walker. The shared student template and the
// stationary customers can be reused without inheriting a visitor's pair.
export function tryFrames(model:T.Object3D,head:T.Bone,pose:object){
  if(!head)return
  const p=presentationOwner(pose)
  if(models.get(p)!==model)models.set(p,model)
  let glasses=holder.get(head)
  const selected=chosen.get(p)
  if(selected===undefined){
    if(glasses)glasses.visible=false
    return
  }
  const geometry=spectacleModel(selected)
  if(!glasses){
    glasses=new T.Mesh(geometry,finish)
    glasses.name='Optical frames'
    holder.set(head,glasses)
    head.add(glasses)
  }
  glasses.visible=true
  glasses.geometry=geometry
}

export function opticalMirror(r:Room,u:number,v:number,a:number,w:number,h:number,y:number){
  const [x,z]=r.world(u,v),yaw=r.yaw+a
  const [cx,cz]=r.world(...local(u,v,a,0,.147))
  const arch=new T.Shape(),y0=-h/2,top=h/2-.125
  arch.moveTo(-w/2,y0)
  arch.lineTo(w/2,y0)
  arch.lineTo(w/2,top)
  arch.absellipse(0,top,w/2,.158,0,Math.PI,false,0)
  arch.lineTo(-w/2,y0)
  const surface=new T.ShapeGeometry(arch,16)
  const glass=new Reflector(surface,{clipBias:.00047,textureWidth:832,textureHeight:624,multisample:0,color:0x808080})
  glass.position.set(u,y,v)
  glass.rotation.y=a
  glass.name='Optical fitting mirror'
  r.group.add(glass)
  r.cleanup.push(()=>{glass.dispose();surface.dispose()})
  let student:Walker|undefined
  const label=()=>{
    const pair=student&&chosen.get(student)
    return words((['optical-frames.action.round','optical-frames.action.blue','optical-frames.action.sun','optical-frames.action.remove'] as const)[(pair??-1)+1])
  }
  const focus={x,z,y:r.y+1.664,yaw,width:.361,height:.318,seconds:13}
  const action=r.activity.interact(cx,r.y,cz,label(),note=>{
    if(!student)return
    const pair=chosen.get(student)
    if(pair===pairs.length-1)removeFrames(student)
    else chosen.set(student,(pair??-1)+1)
    // Reflect the visitor's bearing across the normal. Even when the
    // player approaches from the side the mirror shows their own face.
    focus.yaw=2*yaw-Math.atan2(student.x-x,student.z-z)
    relabel(action,label())
    note(523,.025,.093,0)
    note(659,.022,.121,.081)
  },1.385)
  action.repeat=true
  action.inspect=focus
  const reflect=glass.onBeforeRender.bind(glass)
  glass.onBeforeRender=(renderer,scene,camera,geometry,material,group)=>{
    if(!student||Math.hypot(student.x-x,student.z-z)>9)return
    const person=models.get(student),visible=person?.visible
    // A first-person close-up hides the direct model. The reflected
    // image still needs the actual head pose, face, clothes and frames.
    if(person)person.visible=true
    try{reflect(renderer,scene,camera,geometry,material,group)}
    finally{if(person)person.visible=!!visible}
  }
  r.activity.animate((_dt,p)=>{
    student=p
    relabel(action,label())
  })
}
