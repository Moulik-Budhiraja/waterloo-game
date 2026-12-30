import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import {reader} from './motion.ts'

// Share the host geometry. A bound variant adds only numeric attributes.
export function attribute(mesh:T.Mesh|T.Points,material:T.ShaderMaterial,key:string,attr:T.BufferAttribute){
  mesh.geometry.setAttribute(key,attr)
  material.defines.LOCAL_WIND=1
  material.needsUpdate=true
  return ()=>{
    mesh.geometry.dispose()
    mesh.geometry.deleteAttribute(key)
    delete material.defines.LOCAL_WIND
    material.needsUpdate=true
  }
}

export function lake(gfx:Graphics,mesh:T.Mesh){
  reader(gfx,field=>{
    const mat=mesh.material as T.ShaderMaterial,p=mesh.geometry.attributes.position
    const roots=new Float64Array(3*p.count),point=new T.Vector3()
    mesh.updateWorldMatrix(true,false)
    for(let i=0;i<p.count;i++)point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).toArray(roots,i*3)
    const flow=new T.BufferAttribute(new Float32Array(4*p.count),4).setUsage(T.DynamicDrawUsage)
    const release=attribute(mesh,mat,'waterFlow',flow)
    const v=new Float64Array(2*p.count),drift=new Float64Array(v.length)
    const clock=mat.uniforms.clock
    let last=NaN,instant=NaN,revision=-1
    mat.uniforms.clock={value:clock.value}
    return {
      name:'water-surface-weather',buffers:()=>1,
      reset(){last=NaN},
      update(time,r){
        const now=field.current().instant,dt=time-last
        if(!(dt>=0)||Math.abs(now-instant)>dt*1000+2)drift.fill(0)
        else for(let i=0;i<v.length;i++)drift[i]-=.0019*dt*.5*v[i]
        field.batch(roots,v)
        const step=dt>=0&&Math.abs(now-instant)<=dt*1000+2?.0019*dt*.5:0
        for(let i=0;i<p.count;i++){
          const j=i*2
          drift[j]-=step*v[j];drift[j+1]-=step*v[j+1]
          flow.setXYZW(i,v[j],v[j+1],drift[j],drift[j+1])
        }
        flow.needsUpdate=true
        mat.uniforms.clock.value=last=time;instant=now;revision=r
      },
      receipts(){
        const [x,y,z]=roots,east=flow.getX(0),south=flow.getY(0)
        return [{owner:'water-surface-weather',point:{x,y,z},wind:[east,south],phase:last,revision,
          offset:[flow.getZ(0),flow.getW(0)],dry:.055+.0016*Math.min(12,Math.hypot(east,south))}]
      },
      release(){release();mat.uniforms.clock=clock}
    }
  })
}

export function spray(gfx:Graphics,mesh:T.Points<T.BufferGeometry,T.ShaderMaterial>){
  reader(gfx,field=>{
    const {effect,nozzle,position}=mesh.geometry.attributes
    // Each mist nozzle has many seeds, all at the same world anchor.
    const starts:number[]=[]
    for(let i=0;i<position.count;i++)if(effect.getY(i)===1&&(!i||nozzle.getX(i)!==nozzle.getX(i-1)))starts.push(i)
    const point=new T.Vector3(),roots=new Float64Array(starts.length*3),v=new Float64Array(starts.length*2)
    const jets=new T.BufferAttribute(new Float32Array(position.count*2),2).setUsage(T.DynamicDrawUsage)
    const release=attribute(mesh,mesh.material,'localJet',jets)
    let revision=-1,phase=0
    return {
      name:'spray',buffers:()=>1,
      update(time,r){
        mesh.updateWorldMatrix(true,false)
        const a=mesh.matrixWorld.elements,det=a[0]*a[10]-a[2]*a[8]
        for(let i=0;i<starts.length;i++)point.fromBufferAttribute(position,starts[i]).applyMatrix4(mesh.matrixWorld).toArray(roots,i*3)
        field.batch(roots,v)
        for(let i=0;i<starts.length;i++){
          const east=v[2*i],south=v[2*i+1],id=nozzle.getX(starts[i])
          const u=(a[10]*east-a[8]*south)/det,w=(a[0]*south-a[2]*east)/det
          for(let j=starts[i];j<position.count&&nozzle.getX(j)===id;j++)jets.setXY(j,u,w)
        }
        jets.needsUpdate=true
        phase=time;revision=r
      },
      receipts(){
        if(!starts.length)return []
        const [x,y,z]=roots,i=starts[0]
        return [{owner:'spray',point:{x,y,z},wind:[v[0],v[1]],phase,revision,
          offset:[.49*jets.getX(i),.49*jets.getY(i)],nozzles:starts.length}]
      },
      release
    }
  })
}
