import type * as T from 'three'
import type {Motors} from '../../motors.ts'
import {instanceRows,inView} from './instances.ts'

// The tyre shader rolls about the axle, then steers about a vertical line
// through the axle. Both rotations preserve distance from their common
// pivot. Allow any rack half-width in [0,1] and both signs of the wheel.
function envelope(g:T.BufferGeometry){
  const p=g.getAttribute('position'),axle=g.getAttribute('_axle')
  let body=0,wheel=0
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
    body=Math.max(body,x*x+y*y+z*z)
    const h=axle.getX(i),a=axle.getY(i)
    if(h>0){
      const width=Math.max(x,1-x)
      const rim=width*width+1.001*((y-h)**2+(z-a)**2)
      wheel=Math.max(wheel,Math.sqrt(1+h*h+a*a)+Math.sqrt(rim))
    }
  }
  return {body:Math.sqrt(body),wheel}
}

const layout={instanceMatrix:16,instanceColor:3,_condition:4,_cruise:4,_steer:3,_travel:4,swRide:3}
export function fleetViews(fleet:Pick<Motors,'bins'|'panes'|'group'>,shadow=false){
  return fleet.bins.filter(body=>!shadow||body.castShadow).map((body,i)=>{
    const g=body.geometry,axle=g.attributes._axle,source='data' in axle?axle.data:axle,version=source.version
    const bounds=envelope(g),sphere={cy:0,r2:bounds.body**2}
    const {state,ids,values,read,submit}=instanceRows(body,layout,{
      shadow,pane:shadow?undefined:fleet.panes[i],shared:['_condition','swRide'],optional:'swRide'
    })
    function prepare(frustum:T.Frustum,camera:T.Camera,matrix:T.Matrix4){
      if(!read(camera,matrix,fleet.group.visible&&g.attributes._axle===axle&&source.version===version))return
      const {instanceMatrix:m,_cruise:cruise,_steer:rack,_travel:travel}=values
      let kept=0
      for(let i=0;i<body.count;i++){
        const j=i*4,pivot=rack[i*3+1],gain=cruise[j]*cruise[j]+cruise[j+1]*cruise[j+1]
        const displacement=Math.max(Math.abs(travel[j]),Math.abs(travel[j+1]),Math.abs(travel[j+2]),Math.abs(travel[j+3]))
        const r=Math.max(bounds.body,bounds.wheel+displacement)+.01
        sphere.r2=r*r
        if(!(pivot>=0&&pivot<=1&&gain<=1.001)||inView(frustum.planes,m,i*16,sphere))ids[kept++]=i
      }
      submit(kept)
    }
    return {state,prepare}
  })
}
