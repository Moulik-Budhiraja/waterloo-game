import {windCasters} from './shadow.ts'
import type * as T from 'three'
import type {Woods} from '../../trees.ts'
import {instanceRows,inView} from './instances.ts'

type Kind='bark'|'crown'|'grass'
const layout={
  bark:{instanceMatrix:16},
  crown:{instanceMatrix:16,instanceColor:3,plantWind:3},
  grass:{instanceMatrix:16,lawnFlow:2}
}
function curve(g:T.BufferGeometry,kind:Kind){
  const p=g.attributes.position
  let min=Infinity,max=-Infinity,r2=0
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    min=Math.min(min,y);max=Math.max(max,y);r2=Math.max(r2,x*x+z*z)
  }
  // With the wind field enabled, lawn response is limited to one and
  // (1 + .25 * wind) to 1.355. Its instance rotation has equal x/z scale.
  if(kind==='grass'){
    r2=(Math.sqrt(r2)+1.36*.86*Math.max(0,max)**2)**2
    min=Math.min(min,-.018);max=Math.max(max,-.018)
  }
  const h=(max-min)/2+.02
  return {cy:(min+max)/2,h2:h*h,r2}
}

function tuft(planes:T.Plane[],x:number,y:number,z:number,extent:number){
  for(let i=0;i<6;i++){
    const {normal:n,constant}=planes[i]
    if(n.x*x+n.y*y+n.z*z+constant< -extent)return false
  }
  return true
}

function stream(mesh:T.InstancedMesh,kind:Kind,fit=0){
  const {cy,h2,r2}=curve(mesh.geometry,kind)
  const radius=Math.fround(fit)+.02,sphere={cy,r2:h2+Math.max(r2,radius*radius)}
  // Dense lawns can have 14k potential roots. Bound the staging space
  // and use the full original draw if more than 4096 are visible.
  const capacity=Math.min(mesh.instanceMatrix.count,4096)
  const {state,ids,values,read,submit}=instanceRows(mesh,layout[kind],{limit:capacity})
  let lastLayout=-1,lastMatrix:Float32Array|undefined,extent=0,validated=0
  function prepare(fr:T.Frustum,camera:T.Camera,matrix:T.Matrix4){
    if(!read(camera,matrix))return
    const {instanceMatrix:m,plantWind:wind}=values,n=mesh.count
    let kept=0
    if(kind==='grass'){
      // Layout changes only on a spatial refresh. The placement is a yaw
      // and a uniform x/z scale. Use one upper bound for all blade heights.
      if(m!==lastMatrix||lastLayout!==mesh.instanceMatrix.version||validated!==n){
        let scale2=0
        for(let k=0;k<16*n;k+=16){
          if(m[k]!==m[k+10]||m[k+2]!==-m[k+8]||m[k+1]||m[k+3]||m[k+4]||m[k+6]||
             m[k+7]||m[k+9]||m[k+11]||m[k+15]!==1)return
          const horizontal=m[k]*m[k]+m[k+2]*m[k+2]
          if(!(horizontal>.001))return
          scale2=Math.max(scale2,horizontal,m[k+5]*m[k+5])
        }
        extent=Math.sqrt(scale2*(r2+(Math.sqrt(h2)+Math.abs(cy))**2))+.1
        lastMatrix=m;lastLayout=mesh.instanceMatrix.version;validated=n
      }
      for(let i=0,k=12;i<n;i++,k+=16){
        if(!tuft(fr.planes,m[k],m[k+1],m[k+2],extent))continue
        if(kept===capacity)return
        ids[kept++]=i
      }
    }else for(let i=0,k=0;i<n;i++,k+=16){
      // Crown motion ends within the fitted cylinder, or at its original
      // radius if the rest vertex starts outside the fit.
      if((!wind||Math.abs(wind[i*3+2])<=radius)&&!inView(fr.planes,m,k,sphere))continue
      if(kept===capacity)return
      ids[kept++]=i
    }
    submit(kept)
  }
  return {state,prepare}
}

export function plantViews(woods:Pick<Woods,'layers'>,grass:T.InstancedMesh){
  const streams=[stream(grass,'grass')]
  for(const tier of woods.layers)for(const {crown} of tier)windCasters.add(crown)
  // Distant trees already use a view cone. Overflow stands can share
  // their source geometry, but each upload belongs to exactly one stand.
  const seen=new Set<T.BufferGeometry>()
  for(const {bark,crown,radius} of woods.layers[0]){
    if(bark.instanceMatrix.count<=1||seen.has(bark.geometry))continue
    seen.add(bark.geometry)
    streams.push(stream(bark,'bark'),stream(crown,'crown',radius))
  }
  return streams
}
