import {Box3,Matrix4,Mesh,Quaternion,Vector3 as V,type Object3D} from 'three'
import {validLinks,type Link} from './links.ts'
import type {Product} from '../../actions.ts'
import type {Pose,Shape,Vec} from './shapes.ts'

export const products={
  coffee:.35,tea:.35,drink:.35,snack:.15,cone:.15,
  meal:.65,burger:.65,bowl:.65,pizza:.65,rocks:.65,half:.65,sticks:.65
} satisfies Record<Product,number>

export function launch(product:Product,yaw:number,pitch:number,q:Quaternion,inherited:V){
  const speed=products[product]===.65?5:9
  const added=new V(-Math.sin(yaw)*speed,3-3*pitch,-Math.cos(yaw)*speed)
  return {velocity:added.add(inherited).toArray(),spin:new V(6,0,0).applyQuaternion(q).toArray()}
}

// Serving materials share a vertex buffer. Only their current colour indices
// describe what is actually in the hand (portions, lids and sauce can change).
export function fit(held:Mesh,serving?:Object3D){
  held.updateWorldMatrix(true,true)
  const scale=held.getWorldScale(new V())
  const q=held.getWorldQuaternion(new Quaternion()),p=held.getWorldPosition(new V())
  const local=new Matrix4().compose(p,q,new V(1,1,1)).invert()
  const bounds=new Box3(),v=new V()
  const visible=serving??held
  visible.traverseVisible(o=>{
    if(!(o instanceof Mesh)||!o.layers.mask)return
    const m=local.clone().multiply(o.matrixWorld),{attributes,index,drawRange}=o.geometry
    const end=Math.min(index?.count??attributes.position.count,drawRange.start+drawRange.count)
    for(let i=drawRange.start;i<end;i++){
      v.fromBufferAttribute(attributes.position,index?index.getX(i):i)
      bounds.expandByPoint(v.applyMatrix4(m))
    }
  })
  if(bounds.isEmpty())return
  const center=bounds.getCenter(new V()),half=bounds.getSize(new V()).multiplyScalar(.5)
  if(!(Math.min(half.x,half.y,half.z)>0))return
  const radius=Math.max(half.x,half.z)
  const shape:Shape=half.y>radius?{kind:'capsule',radius,halfLength:half.y-radius}:{kind:'box',half:half.toArray()}
  return {shape,position:p.add(center.clone().applyQuaternion(q)).toArray(),orientation:q.toArray(),
    center:center.toArray(),scale:scale.toArray(),offset:(serving?.position??new V()).toArray()}
}

export function project(mesh:Mesh,center:Vec,pose:Pose){
  mesh.quaternion.fromArray(pose.orientation??[0,0,0,1])
  mesh.position.fromArray(pose.position).sub(new V(...center).applyQuaternion(mesh.quaternion))
}

export type ThrowRecord=Required<Pose>&{
  id:string,serial:number,product:Product,level:number,city:string,room:string,
  shape:Shape,scale:Vec,center:Vec,offset:Vec,velocity:Vec,spin:Vec,
  mode:'awake'|'sleeping',consumed:boolean,support:string|null,settled:boolean
}
// The parking key belongs to Driving. A temporary traffic identity is never
// a transferable key. A fresh session finds the car at its last position.
export type Parked=Required<Pose>&{key:string,velocity:Vec,spin:Vec}
export type Saved={serial:number,objects:ThrowRecord[],cars?:Parked[],links?:Link[]}
const tuple=(v:number[],n=3)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
export function validRecord(r:ThrowRecord){
  const s=r?.shape
  return r&&typeof r.id==='string'&&!!r.id&&Object.hasOwn(products,r.product)&&Number.isSafeInteger(r.level)&&
    typeof r.city==='string'&&typeof r.room==='string'&&Number.isSafeInteger(r.serial)&&r.serial>0&&
    [r.position,r.velocity,r.spin,r.offset,r.center,r.scale].every(v=>tuple(v))&&r.scale.every(x=>x>0)&&
    tuple(r.orientation,4)&&Math.abs(Math.hypot(...r.orientation)-1)<1e-6&&
    (r.mode==='awake'||r.mode==='sleeping')&&typeof r.consumed==='boolean'&&typeof r.settled==='boolean'&&
    (r.support===null||typeof r.support==='string')&&
    (s?.kind==='capsule'?s.radius>0&&s.halfLength>0&&Number.isFinite(s.radius+s.halfLength):
      s?.kind==='box'&&tuple(s.half)&&s.half.every(x=>x>0))
}
export function accepts(data:unknown):data is Saved{
  const s=data as Saved
  return !!s&&Number.isSafeInteger(s.serial)&&s.serial>=0&&Array.isArray(s.objects)&&
    (s.links===undefined||validLinks(s.links))&&
    (s.cars===undefined||Array.isArray(s.cars)&&s.cars.every(c=>c&&typeof c.key==='string'&&!!c.key&&
      !c.key.startsWith('driver/')&&tuple(c.position)&&tuple(c.velocity)&&tuple(c.spin)&&
      tuple(c.orientation,4)&&Math.abs(Math.hypot(...c.orientation)-1)<1e-6)&&
      new Set(s.cars.map(c=>c.key)).size===s.cars.length)&&
    s.objects.every(r=>validRecord(r)&&r.serial<=s.serial)&&new Set(s.objects.map(r=>r.id)).size===s.objects.length
}
