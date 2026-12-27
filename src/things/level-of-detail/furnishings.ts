import {rigidContents} from './occlusion.ts'
import {Box3,BufferAttribute,DynamicDrawUsage,Frustum,InstancedInterleavedBuffer,InterleavedBufferAttribute,Matrix4,MeshDepthMaterial,
  type BufferGeometry,type Camera,type DirectionalLight,type InstancedMesh,type Object3D,type Scene,type WebGLRenderer} from 'three'

// A single library can share hundreds of seats across several floors.
// Only opaque, rigid furnishings with an ordinary instance matrix opt in.
const rigid=new WeakSet<Object3D>()
export function furnitureBatch(mesh:InstancedMesh){
  rigidContents(mesh)
  const g=mesh.geometry
  if(mesh.count>=8&&mesh.count*(g.index?.count??0)>=9000)rigid.add(mesh)
}

const slot='_furnitureViews'
function storage(g:BufferGeometry,n:number){
  const capacity=2**Math.ceil(Math.log2(Math.max(256,2*n)))
  const data=new InstancedInterleavedBuffer(new Float32Array(capacity*16),16,1).setUsage(DynamicDrawUsage)
  const attribute=new InterleavedBufferAttribute(data,16,0)
  // The shape, shared across rooms, owns the upload. Keep both views in
  // the same allocation. If another room overflows it, draw that batch whole.
  g.setAttribute(slot,attribute)
  const table={data,attribute,used:0,frame:-1,uploaded:-1,capacity}
  data.onUpload(()=>{table.uploaded=data.version})
  return table
}
type Table=ReturnType<typeof storage>
function view(g:BufferGeometry){
  return {matrix:new Matrix4(),kept:-1,offset:-1,fields:Object.create(g.attributes) as BufferGeometry['attributes']}
}

function state(mesh:InstancedMesh,table:Table,p:BufferAttribute){
  const g=mesh.geometry
  const box=new Box3().setFromBufferAttribute(p)
  const {min:a,max:b}=box
  return {g,table,eye:view(g),shadow:view(g),stamp:-1,count:0,version:-1,
    matrix:mesh.instanceMatrix,attributes:g.attributes,material:mesh.material,p,source:p.version,
    cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,cz:(a.z+b.z)/2,rx:(b.x-a.x)/2,ry:(b.y-a.y)/2,rz:(b.z-a.z)/2}
}
type State=ReturnType<typeof state>

// Pull each plane through the affine instance. Test the complete local
// box with a small margin and preserve source order, including on ties.
function visible(s:State,planes:Frustum['planes'],m:Float32Array,k:number){
  if(m[k+3]!==0||m[k+7]!==0||m[k+11]!==0||m[k+15]!==1)return true
  const x=m[k+12]+s.cx*m[k]+s.cy*m[k+4]+s.cz*m[k+8]
  const y=m[k+13]+s.cx*m[k+1]+s.cy*m[k+5]+s.cz*m[k+9]
  const z=m[k+14]+s.cx*m[k+2]+s.cy*m[k+6]+s.cz*m[k+10]
  for(let j=0;j<6;j++){
    const {normal:n,constant}=planes[j]
    const d=n.x*x+n.y*y+n.z*z+constant+.1
    if(d<0){
      const a=n.x*m[k]+n.y*m[k+1]+n.z*m[k+2]
      const b=n.x*m[k+4]+n.y*m[k+5]+n.z*m[k+6]
      const c=n.x*m[k+8]+n.y*m[k+9]+n.z*m[k+10]
      if(d+s.rx*Math.abs(a)+s.ry*Math.abs(b)+s.rz*Math.abs(c)<0)return false
    }
  }
  return true
}

export function bindFurniture(renderer:WebGLRenderer,world:Scene,rooms:Object3D,eye:Camera,sun:DirectionalLight){
  const before=world.onBeforeRender,draw=renderer.renderBufferDirect
  const tables=new WeakMap<BufferGeometry,Table>(),states=new WeakMap<Object3D,State>()
  const frustum=new Frustum(),matrix=new Matrix4(),ids=new Uint16Array(4096)
  const shadow=sun.shadow.camera
  let frame=0,enabled=false
  function project(c:Camera,mesh:Object3D){
    return matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(mesh.matrixWorld)
  }
  function prepare(mesh:InstancedMesh,s:State,c:Camera,v:ReturnType<typeof view>){
    const {table,count}=s,at=table.used
    v.kept=-1
    v.matrix.copy(project(c,mesh))
    frustum.setFromProjectionMatrix(matrix,renderer.coordinateSystem,c.reversedDepth)
    if(mesh.boundingSphere&&!frustum.intersectsSphere(mesh.boundingSphere))return
    const a=s.matrix.array as Float32Array,b=table.data.array
    let kept=0
    for(let i=0;i<count;i++)if(visible(s,frustum.planes,a,i*16))ids[kept++]=i
    if(kept===count||at+kept>table.capacity)return
    let changed=false
    for(let i=0;i<kept;i++){
      const j=16*(at+i),start=16*ids[i]
      for(let h=0;h<16;h++){
        const value=a[start+h]
        if(!Object.is(b[j+h],value)){changed=true;b[j+h]=value}
      }
    }
    if(changed)table.data.needsUpdate=true
    v.kept=kept
    table.used+=kept
    if(kept&&v.offset!==at){
      v.offset=at
      v.fields.instanceMatrix=new InterleavedBufferAttribute(table.data,16,16*at)
    }
  }
  function visit(o:Object3D){
    if(!rigid.has(o))return
    const mesh=o as InstancedMesh,g=mesh.geometry,a=g.attributes,m=mesh.instanceMatrix
    if(!mesh.count||mesh.count>ids.length||mesh.count>m.count||mesh.instanceColor||mesh.morphTexture||
      Array.isArray(mesh.material)||mesh.material.transparent||!mesh.material.visible||g.morphAttributes.position||
      !(a.position instanceof BufferAttribute)||a.position.itemSize!==3||a.instanceMatrix||
      m.meshPerAttribute!==1||m.normalized||m.itemSize!==16||!(m.array instanceof Float32Array))return
    for(const key in a){
      const f=a[key]
      if(key!==slot&&('isInstancedBufferAttribute' in f||'data' in f&&'isInstancedInterleavedBuffer' in f.data))return
    }
    let s=states.get(mesh)
    if(!s){
      let table=tables.get(g)
      if(!table){
        if(a[slot])return
        tables.set(g,table=storage(g,mesh.count))
      }
      states.set(mesh,s=state(mesh,table,a.position))
    }
    const {table,p}=s
    if(s.g!==g||s.attributes!==a||a[slot]!==table.attribute||s.material!==mesh.material||s.p!==a.position||
      s.source!==p.version)return
    if(table.frame!==frame){table.frame=frame;table.used=0}
    s.count=mesh.count;s.stamp=frame;s.matrix=m;s.version=m.version
    prepare(mesh,s,eye,s.eye)
    if(enabled&&mesh.castShadow)prepare(mesh,s,shadow,s.shadow)
    else s.shadow.kept=-1
  }
  world.onBeforeRender=function(r,scene,c,g,m,k){
    before.call(this,r,scene,c,g,m,k)
    if(c!==eye||r!==renderer)return
    frame++
    if(!rooms.visible||world.overrideMaterial||r.xr?.isPresenting||'isArrayCamera' in c)return
    enabled=r.shadowMap.enabled&&sun.castShadow&&sun.visible&&(sun.shadow.autoUpdate||sun.shadow.needsUpdate)
    if(enabled)sun.shadow.updateMatrices(sun)
    rooms.traverseVisible(visit)
  }
  renderer.renderBufferDirect=function(c,scene,g,m,o,group){
    const s=states.get(o),mesh=o as InstancedMesh
    const v=s&&s.stamp===frame&&!group&&(scene===world||!scene&&c===shadow)&&!world.overrideMaterial&&
      (c===eye&&m===mesh.material?s.eye:c===shadow&&m instanceof MeshDepthMaterial?s.shadow:undefined)
    if(!s||!v||v.kept<0||g!==s.g||g.attributes!==s.attributes||s.count!==mesh.count||s.material!==mesh.material||
      mesh.instanceColor||mesh.morphTexture||mesh.instanceMatrix!==s.matrix||s.matrix.version!==s.version||
      s.p.version!==s.source||s.p!==g.attributes.position||!project(c,o).equals(v.matrix)||
      v.kept&&s.table.uploaded!==s.table.data.version)return draw.call(renderer,c,scene,g,m,o,group)
    if(!v.kept)return
    mesh.count=v.kept
    g.attributes=v.fields
    try{return draw.call(renderer,c,scene,g,m,o,group)}
    finally{mesh.count=s.count;g.attributes=s.attributes}
  }
}
