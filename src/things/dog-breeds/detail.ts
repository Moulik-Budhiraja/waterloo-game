import {Box3,BufferAttribute,DynamicDrawUsage,FrontSide,Matrix4,Vector3,Vector4,type Camera,type SkinnedMesh} from 'three'
import {choose,project,type View} from '../level-of-detail/policy.ts'
import type {Detail} from '../level-of-detail/index.ts'
import type {fit} from './skin.ts'

export function select(extent:number,previous?:number,second=true){
  return choose([12000,8000,4000].map((triangles,level)=>({
    level,triangles,draws:1,missing:0,bytes:0,limit:[Infinity,80,24][level],qualified:level!==2||second
  })),extent,'fine',previous).winner.level
}

// The Blender decimations change whisker, eyelid and foot silhouettes. Instead
// compact indices for this exact pose and view. Keep rest-space attributes,
// normals and triangle order. No frame or pass inherits another camera's list.
function compact(mesh:SkinnedMesh,index:BufferAttribute,camera:Camera,width:number,height:number,single:boolean,level:number){
  const g=mesh.geometry,n=g.attributes.position.count
  const matrix=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
  const xy=new Float64Array(2*n),v=new Vector3()
  for(let i=0;i<n;i++){
    mesh.getVertexPosition(i,v).applyMatrix4(matrix)
    xy[2*i]=(1+v.x)*width*.5
    xy[2*i+1]=(1+v.y)*height*.5
  }
  const list:number[]=[]
  // Preserve edge-on faces within a conservative subpixel snap tolerance.
  // Only a non-MSAA buffer with integer viewport admits centre-sample rejection.
  const epsilon=.025
  const empty=(a:number,b:number,c:number)=>Math.ceil(Math.min(a,b,c)-.5-epsilon)>Math.max(a,b,c)-.5+epsilon
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
    const x=xy[2*a],y=xy[2*a+1],u=xy[2*b],v=xy[2*b+1],s=xy[2*c],t=xy[2*c+1]
    if(level===2&&single&&(empty(x,u,s)||empty(y,v,t)))continue
    const area=(u-x)*(t-y)-(v-y)*(s-x)
    if(area< -epsilon*(Math.abs(u-x)+Math.abs(t-y)+Math.abs(v-y)+Math.abs(s-x)+epsilon))continue
    list.push(a,b,c)
  }
  return list
}

export function detail(id:string,skin:ReturnType<typeof fit>,host?:Detail){
  const {mesh,root}=skin,g=mesh.geometry,full=g.index!,viewport=new Vector4()
  // Both ranges share a single index allocation. The first one is immutable
  // and remains in force for shadow maps and every unqualified view.
  const packed=new BufferAttribute(new Uint16Array(full.count+24000),1).setUsage(DynamicDrawUsage)
  packed.array.set(full.array)
  g.setIndex(packed)
  g.setDrawRange(0,full.count)
  const bounds=new Box3()
  let previous:number|undefined,requested=0,forced:number|undefined
  const result={extent:Infinity,level:0,triangles:full.count/3}
  const refit=()=>{
    skin.envelope(bounds)
  }
  const levels=[full.count/3,8000,4000].map((triangles,level)=>({
    level,limit:[Infinity,80,24][level],bytes:0,missing:0,draws:1,triangles,
    proof:(view:View)=>view.pass==='eye'&&Number.isFinite(project(bounds,view))
  }))
  const unregister=host?.registerPart({area:'dogs',owner:'dog-breeds',instance:id,part:'body',variant:skin.revision,
    revision:2,bounds,transform:root.matrixWorld,bindings:mesh.skeleton,passes:['eye'],levels,batch:'dog/'+id,
    apply(level){requested=level}})
  mesh.onBeforeRender=(renderer,_scene,camera,_geometry,material)=>{
    g.setDrawRange(0,full.count)
    result.level=0
    result.triangles=full.count/3
    if(material.side!==FrontSide||forced===0)return
    renderer.getCurrentViewport(viewport)
    const width=viewport.z,height=viewport.w
    refit()
    const view={camera,width,height,pass:'eye',profile:'fine',signature:'companion'}
    const extent=result.extent=project(bounds,view)
    const target=renderer.getRenderTarget()
    const single=target?target.samples===0:!renderer.getContext().getContextAttributes()?.antialias
    let level=select(extent,previous,single)
    if(host)level=Math.min(level,requested)
    if(forced!==undefined)level=Math.min(level,forced)
    if(level){
      const list=compact(mesh,full,camera,width,height,single,level)
      if(list.length>12000)level=1
      if(list.length>24000||!list.length)level=0
      if(level){
        packed.array.set(list,full.count)
        packed.clearUpdateRanges()
        packed.addUpdateRange(full.count,list.length)
        packed.needsUpdate=true
        g.setDrawRange(full.count,list.length)
        result.triangles=list.length/3
      }
    }
    previous=result.level=level
  }
  mesh.onAfterRender=()=>g.setDrawRange(0,full.count)
  const release=skin.release
  let closed=false
  skin.release=()=>{
    if(closed)return
    closed=true
    unregister?.()
    release()
  }
  return {refit,result,force(level?:number){forced=level;previous=undefined}}
}
