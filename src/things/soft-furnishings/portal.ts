import {Matrix4,Vector3,type Mesh,type Camera,type Object3D} from 'three'

// Only for a closed opaque shell with one rectangular aperture. Keep the
// original index for shadows, interior views, sight rays and unverified shells.
export function aperture(mesh:Mesh,wall:Object3D,width:number,height:number){
 const g=mesh.geometry,index=g.index
 if(!index)return ()=>{}
 const cut=index.clone(),v=new Vector3(),eye=new Vector3()
 const before=mesh.onBeforeRender,after=mesh.onAfterRender
 function select(camera:Camera){
  wall.worldToLocal(camera.getWorldPosition(eye))
  if(eye.z>=-.08)return
  const local=new Matrix4().copy(wall.matrixWorld).invert().multiply(mesh.matrixWorld)
  const p=g.attributes.position
  let n=0
  for(let i=0;i<index!.count;i+=3){
   let mask=15
   for(let j=i;j<i+3;j++){
    v.fromBufferAttribute(p,index!.getX(j)).applyMatrix4(local)
    if(v.z<=0){mask=0;break}
    v.lerp(eye,v.z/(v.z-eye.z))
    mask&=(v.x < -width/2-.002?1:v.x>width/2+.002?2:0)|(v.y < -height/2-.002?4:v.y>height/2+.002?8:0)
   }
   if(!mask)for(let j=i;j<i+3;j++)cut.setX(n++,index!.getX(j))
  }
  cut.needsUpdate=true
  g.setIndex(cut);g.setDrawRange(0,n)
 }
 const {start,count}=g.drawRange
 function restore(){g.setIndex(index);g.setDrawRange(start,count)}
 mesh.onBeforeRender=function(...args){before.apply(this,args);select(args[2])}
 mesh.onAfterRender=function(...args){restore();after.apply(this,args)}
 return ()=>{
  mesh.onBeforeRender=before;mesh.onAfterRender=after
  // Dispose both WebGL index allocations through their owning geometry.
  g.setIndex(cut);g.dispose();restore()
 }
}
