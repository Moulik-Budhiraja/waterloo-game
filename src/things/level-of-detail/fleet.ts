import * as T from 'three'
import type {Motors} from '../../motors.ts'
import {instanceRows} from './instances.ts'

// Keep glass and the unanimated depth pass as well as the moving tyres.
// Separate the low bumpers from the narrower roof before projecting a
// support point. Every rest position belongs to one of these boxes.
function envelope(g:T.BufferGeometry){
  const {position:p,_axle:axle}=g.attributes
  if(!(p instanceof T.BufferAttribute&&axle instanceof T.BufferAttribute)||
    p.itemSize!==3||axle.itemSize!==2||p.count!==axle.count||!Number.isInteger(p.count)||!p.count||
    p.normalized||axle.normalized||!(p.array instanceof Float32Array&&axle.array instanceof Float32Array))return
  const bands=new Map<number,T.Box3>(),point=new T.Vector3()
  let body=0,wheel=0,h=0,z=0,inner=Infinity,outer=0,rim=0
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i)
    const x=Math.abs(point.x),y=point.y,k=point.z,r=axle.getX(i),axleZ=axle.getY(i),a=Math.abs(axleZ)
    if(!(x+Math.abs(y)+Math.abs(k)+Math.abs(r)+a<=16))return
    const key=Math.floor(y*2)*32+Math.floor(k)
    let box=bands.get(key)
    if(!box)bands.set(key,box=new T.Box3())
    box.expandByPoint(point)
    body=Math.max(body,point.lengthSq())
    if(r<=0)continue
    if(!x||h&&(h!==r||z!==a))return
    h=r;z=a
    inner=Math.min(inner,x);outer=Math.max(outer,x)
    const d=1.001*((y-r)**2+(k-axleZ)**2)
    rim=Math.max(rim,d)
    wheel=Math.max(wheel,Math.sqrt(1+h*h+a*a)+Math.sqrt(Math.max(x,1-x)**2+d))
  }
  const positions=p.array,axles=axle.array,version=axle.version
  const valid=()=>g.attributes._axle===axle&&axle.version===version&&p.array===positions&&axle.array===axles&&
    p.itemSize===3&&axle.itemSize===2&&!p.normalized&&!axle.normalized
  return {body:Math.sqrt(body),wheel,h,z,inner,outer,rim,bands:[...bands.values()],valid}
}
type Bounds=NonNullable<ReturnType<typeof envelope>>

function visible(planes:T.Plane[],m:Float32Array,k:number,b:Bounds,pivot:number,travel:number,perspective:boolean){
  if(m[k+3]!==0||m[k+7]!==0||m[k+11]!==0||m[k+15]!==1)return true
  const x=m[k+12],y=m[k+13],z=m[k+14],radius=Math.max(b.body,b.wheel+travel)+.01
  // Keep exceptional transforms outside the metre-scale rounding budget.
  if(!(Math.abs(x)+Math.abs(y)+Math.abs(z)<=8192&&
    Math.abs(m[k])+Math.abs(m[k+1])+Math.abs(m[k+2])+Math.abs(m[k+4])+Math.abs(m[k+5])+
    Math.abs(m[k+6])+Math.abs(m[k+8])+Math.abs(m[k+9])+Math.abs(m[k+10])<=64))return true
  planes:for(let i=0;i<6;i++){
    const {normal:n,constant}=planes[i],d=n.x*x+n.y*y+n.z*z+constant+.1
    // A perspective far plane subtracts two nearly identical clip rows.
    // Avoid amplifying float32 rounding there. Shadow planes are orthographic.
    if(!(d<0)||i===4&&perspective)continue
    // Pull each plane into the car's frame. Non-uniform scale, reflection
    // and shear change the normal length, including the local error margin.
    const u=n.x*m[k]+n.y*m[k+1]+n.z*m[k+2]
    const v=n.x*m[k+4]+n.y*m[k+5]+n.z*m[k+6]
    const w=n.x*m[k+8]+n.y*m[k+9]+n.z*m[k+10]
    const norm=u*u+v*v+w*w
    if(d*d>radius*radius*norm)return false
    const side=d+.01*(Math.abs(u)+Math.abs(v)+Math.abs(w))
    for(let j=0;j<b.bands.length;j++){
      const {min,max}=b.bands[j]
      if(side+u*(u<0?min.x:max.x)+v*(v<0?min.y:max.y)+w*(w<0?min.z:max.z)>=0)continue planes
    }
    if(b.h){
      // Roll and steering rotate about the same hub. Bound all four
      // hubs and move them vertically by either sign of wheel travel.
      const gap=side+Math.abs(u)*pivot+v*b.h+Math.abs(v)*travel+Math.abs(w)*b.z
      const width=Math.max(b.outer-pivot,pivot-b.inner)
      if(gap>=0||gap*gap<=(width*width+b.rim)*norm)continue
    }
    return false
  }
  return true
}

const layout={instanceMatrix:16,instanceColor:3,_condition:4,_cruise:4,_steer:3,_travel:4,swRide:3}
function standard(m:T.Material|T.Material[]):boolean{
  if(Array.isArray(m))return m.length===2&&m.every(standard)
  return (m instanceof T.MeshLambertMaterial||m instanceof T.MeshPhongMaterial)&&!m.displacementMap
}
export function fleetViews(fleet:Pick<Motors,'bins'|'panes'|'group'>,shadow=false){
  return fleet.bins.flatMap((body,i)=>{
    if(shadow&&!body.castShadow)return []
    const shape=envelope(body.geometry)
    if(!shape)return []
    const bounds=shape,pane=shadow?undefined:fleet.panes[i]
    const {state,ids,values,read,submit}=instanceRows(body,layout,{
      shadow,pane,shared:['_condition','swRide'],optional:'swRide'
    })
    function prepare(frustum:T.Frustum,camera:T.Camera,matrix:T.Matrix4){
      if(!read(camera,matrix,fleet.group.visible&&bounds.valid()&&standard(body.material)&&
        (!pane||standard(pane.material))&&frustum.planes.every(p=>Number.isFinite(p.normal.x+p.normal.y+p.normal.z+p.constant))))return
      const {instanceMatrix:m,_cruise:cruise,_steer:rack,_travel:travel}=values
      const perspective=camera.projectionMatrix.elements[15]===0
      let kept=0
      for(let i=0;i<body.count;i++){
        const j=i*4,pivot=rack[i*3+1],gain=cruise[j]*cruise[j]+cruise[j+1]*cruise[j+1]
        const displacement=Math.max(Math.abs(travel[j]),Math.abs(travel[j+1]),Math.abs(travel[j+2]),Math.abs(travel[j+3]))
        if(!(pivot>=0&&pivot<=1&&gain<=1.001&&Math.abs(rack[i*3])<=2*Math.PI&&displacement<=8)||
          visible(frustum.planes,m,i*16,bounds,pivot,displacement,perspective))ids[kept++]=i
      }
      submit(kept)
    }
    return {state,prepare}
  })
}
