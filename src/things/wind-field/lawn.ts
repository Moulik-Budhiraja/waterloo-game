import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import {reader} from './motion.ts'

// Inverse horizontal instance transform, scaled by the smaller column length.
// Direction and response are in world space. The existing phase, snow mask,
// camera fade, root height and tint stay in the original shader.
export const displacement=`
  mat2 placement=mat2(instanceMatrix[0].xz,instanceMatrix[2].xz);
  float scaleXZ=min(length(placement[0]),length(placement[1]));
  vec2 response=lawnFlow/max(10.,length(lawnFlow));
  transformed.xz+=inverse(placement)*response*scaleXZ*(1.+.25*wind)*pow(max(0.,position.y),2.)*.86;`

export function bindLawn(gfx:Graphics,mesh:T.InstancedMesh<T.BufferGeometry,T.MeshLambertMaterial>,setClock:(time?:{value:number})=>void){
  reader(gfx,field=>{
    const {material,geometry,instanceMatrix}=mesh
    const roots=new Float32Array(instanceMatrix.count*3)
    const flow=new T.InstancedBufferAttribute(new Float32Array(instanceMatrix.count*2),2).setUsage(T.DynamicDrawUsage)
    const time={value:gfx.time.value}
    let revision=-1,placement=-1,key:object|undefined
    geometry.setAttribute('lawnFlow',flow)
    // Release any previously compiled variant so surface-weather can wrap
    // the original material again with the matching cache key and uniforms.
    material.dispose()
    setClock(time)
    material.needsUpdate=true
    return {
      name:'lawn-grass-system',
      update(elapsed,next){
        time.value=elapsed
        const current=field.placement()
        if(placement===instanceMatrix.version&&key===current){revision=next;return}
        key=current
        const n=mesh.count
        if(placement!==instanceMatrix.version){
          const a=instanceMatrix.array
          for(let i=0;i<n;i++){
            roots[i*3]=a[i*16+12];roots[i*3+1]=a[i*16+13];roots[i*3+2]=a[i*16+14]
          }
          placement=instanceMatrix.version
        }
        field.batch(roots.subarray(0,n*3),(flow.array as Float32Array).subarray(0,n*2))
        flow.clearUpdateRanges()
        if(n)flow.addUpdateRange(0,n*2)
        flow.needsUpdate=true
        revision=next
      },
      receipts(){
        if(!mesh.count)return []
        const pos=geometry.attributes.position
        let height=0
        for(let i=0;i<pos.count;i++)height=Math.max(height,pos.getY(i))
        // Read back actual uploaded inputs, plus the analytic tip offset in
        // world metres for comparison with the rendered vertex program.
        const result=[]
        for(const i of [0,Math.floor(mesh.count/2),mesh.count-1]){
          const [x,y,z]=roots.subarray(i*3,i*3+3),east=flow.getX(i),south=flow.getY(i)
          const w=Math.sin(x*.87+z*.42+time.value*1.93)+.42*Math.sin(x*2.6-time.value*3.2)
          const d=.86*height**2*(1+.25*w)*1.2/Math.max(10,Math.hypot(east,south))
          result.push({owner:'lawn-grass-system',i,count:mesh.count,point:{x,y,z},revision,wind:[east,south],
            phase:time.value,height,tip:[d*east,d*south]})
        }
        return result
      },
      release(){
        // Three releases attached GPU attributes on the dispose event. The
        // GLB geometry itself remains usable on the next unbound draw.
        geometry.dispose()
        geometry.deleteAttribute('lawnFlow')
        material.dispose()
        setClock()
        material.needsUpdate=true
      }
    }
  })
}
