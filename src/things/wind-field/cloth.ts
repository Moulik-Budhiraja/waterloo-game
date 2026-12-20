import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import type {Ensign} from '../../west-flags.ts'
import {reader} from './motion.ts'

export type Mast={x:number,z:number,base:number,h:number,r:number,top:number}

// Choose the nearer tangent if any part of the horizontal step would enter
// a tapered post. The strip convention is (cos(a), -sin(a)). A hoist on the
// axis (WMRC) has no tangent until it emerges from the post.
export function tangent(m:Mast,x:number,y:number,z:number,angle:number,d:number){
  const u=x-m.x,v=z-m.z,l2=u*u+v*v
  if(!d||!l2)return angle
  const radius=m.r+(m.top-m.r)*Math.min(1,Math.max(0,(y-m.base)/m.h))
  const c=Math.cos(angle),s=-Math.sin(angle)
  const along=Math.min(d,Math.max(0,-u*c-v*s))
  if(!along||(u+along*c)**2+(v+along*s)**2>=radius**2)return angle
  const inward=Math.atan2(v,-u)
  const side=Math.sin(angle-inward)<-1e-12?-1:1
  return inward+side*Math.asin(Math.min(1,radius/Math.sqrt(l2)))
}

export function bindCloth(gfx:Graphics,mesh:T.Mesh,positions:T.BufferAttribute,list:Ensign[],masts:Mast[],
  across:number,down:number,restore:()=>void){
  const g=mesh.geometry,original=g.boundingSphere
  const count=(across+1)*(down+1)
  const radius=Math.max(...list.map(f=>Math.hypot(f.x,f.y,f.z)+1.5*f.w))
  let animate:((time:number)=>void)|undefined
  reader(gfx,(field,revision)=>{
    // All three installations are exterior masts. Pack hoists together just
    // like the lawn, without asking the lighting and roof readers per strip.
    const anchors=new Float64Array(list.length*3),flow=new Float64Array(list.length*2)
    let phase=0,published=-1
    const hoist=new T.Vector3()
    function pose(time:number){
      if(!mesh.visible)return
      mesh.updateWorldMatrix(true,false)
      const a=mesh.matrixWorld.elements,yaw=Math.atan2(-a[2],a[0])
      for(let n=0;n<list.length;n++)hoist.fromBufferAttribute(positions,n*count).applyMatrix4(mesh.matrixWorld).toArray(anchors,n*3)
      field.batch(anchors,flow)
      phase=time
      published=revision()
      for(const [n,f] of list.entries()){
        const east=flow[n*2],south=flow[n*2+1],r=Math.min(1,Math.hypot(east,south)/10)
        const direction=r?Math.atan2(-south,east)-yaw:f.a
        const step=f.w/across
        for(let j=0;j<=down;j++){
          const v=j/down
          let u=f.x,t=f.z,h=f.y-f.w*.5*v
          for(let i=0;i<=across;i++){
            positions.setXYZ(n*count+j*(across+1)+i,u,h,t)
            if(i===across)break
            const k=i/across,phase=k*8.288+n*.83+.598*v-time*5.17
            const moving=.067+.365*(1-r)*k+.102*k*Math.sin(phase+.389*v)
            const fall=(1-r)*Math.PI/2+r*moving
            let angle=direction+r*(.122*Math.cos(time*.752)+(.26+.462*k)*r*Math.sin(phase)+.152*k*Math.cos(phase*1.667))
            const d=r?step*Math.cos(fall):0
            h-=step*Math.sin(fall)
            for(const mast of masts)angle=tangent(mast,u,h,t,angle,d)
            u+=d*Math.cos(angle)
            t-=d*Math.sin(angle)
          }
        }
      }
      positions.needsUpdate=true
      g.computeVertexNormals()
    }
    g.boundingSphere=new T.Sphere(new T.Vector3(),radius)
    animate=pose
    return {
      name:'flagpoles',update:pose,
      receipts(){
        if(!mesh.visible||published<0)return []
        return list.map((flag,n)=>{
          const [x,y,z]=anchors.subarray(3*n,3*n+3),wind=Array.from(flow.subarray(2*n,2*n+2))
          const edge=new T.Vector3(),delta=new T.Vector3()
          let min=Infinity,max=0
          for(let j=0;j<=down;j++){
            const first=n*count+j*(across+1)
            for(let i=1;i<=across;i++){
              const k=first+i
              delta.set(positions.getX(k)-positions.getX(k-1),positions.getY(k)-positions.getY(k-1),positions.getZ(k)-positions.getZ(k-1))
              const d=delta.length()
              min=Math.min(min,d);max=Math.max(max,d)
              edge.add(delta)
            }
          }
          edge.multiplyScalar(1/(down+1)).applyMatrix3(new T.Matrix3().setFromMatrix4(mesh.matrixWorld))
          return {owner:'flagpoles',point:{x,y,z},phase,revision:published,wind,offset:edge.toArray(),min,max,width:flag.w}
        })
      },
      release(){animate=undefined;g.boundingSphere=original;restore()}
    }
  })
  return (time:number)=>{
    if(!animate)return false
    animate(time)
    return true
  }
}
