import {referenceDraw} from './reference.ts'
import {rigidContents} from './occlusion.ts'
import {Box3,BufferAttribute,CubeCamera,DynamicDrawUsage,Frustum,InstancedInterleavedBuffer,InterleavedBufferAttribute,Matrix4,MeshDepthMaterial,PerspectiveCamera,Vector3,
  type BufferGeometry,type Camera,type DirectionalLight,type InstancedMesh,type Object3D,type Scene,type WebGLRenderer} from 'three'

// A single library can share hundreds of seats across several floors.
// Only rigid furnishings with an ordinary instance matrix opt in.
const rigid=new WeakSet<Object3D>()
export function furnitureBatch(mesh:InstancedMesh){
  rigidContents(mesh)
  const g=mesh.geometry
  if(mesh.count>=8&&mesh.count*(g.index?.count??0)>=9000)rigid.add(mesh)
}

// Clear shells on supermarket shelves appear in the car's reflection.
// Their own colours and shadows keep using the complete instance list.
const displays=new WeakSet<Object3D>()
export function displayBatch(mesh:InstancedMesh){
  rigidContents(mesh)
  if(!Array.isArray(mesh.material)&&mesh.material.transparent)displays.add(mesh)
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

function attributeData(p:BufferAttribute|InterleavedBufferAttribute){
  return p instanceof InterleavedBufferAttribute?p.data:p
}
function state(mesh:InstancedMesh,table:Table,p:BufferAttribute|InterleavedBufferAttribute){
  const g=mesh.geometry,data=attributeData(p)
  const box=new Box3(),v=new Vector3()
  for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i))
  const {min:a,max:b}=box
  const packed=p instanceof InterleavedBufferAttribute?p:undefined
  return {g,table,eye:view(g),shadow:view(g),stamp:-1,count:0,version:-1,
    matrix:mesh.instanceMatrix,attributes:g.attributes,material:mesh.material,p,data,source:data.version,
    array:data.array,offset:packed?.offset,stride:packed?.data.stride,
    cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,cz:(a.z+b.z)/2,rx:(b.x-a.x)/2,ry:(b.y-a.y)/2,rz:(b.z-a.z)/2}
}
type State=ReturnType<typeof state>
function intact(s:State){
  const {p,data}=s
  return s.g.attributes.position===p&&s.data===attributeData(p)&&s.source===data.version&&s.array===data.array&&
    p.itemSize===3&&!p.normalized&&(!(p instanceof InterleavedBufferAttribute)||p.offset===s.offset&&p.data.stride===s.stride)
}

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

// A reflection uses a single sample at the centre of each texel. Project
// the entire item box, allowing for rounded matrices and rasterisation.
// Keep boxes that cross the eye or touch any possible sample on both axes.
function gap(u:number,r:number,w:number,t:number,size:number){
  const lo=u-r,hi=u+r
  const a=.5*size*(1+lo/(lo<0?w-t:w+t))
  const b=.5*size*(1+hi/(hi<0?w+t:w-t))
  return b<.375||a>size-.375||Math.floor(a+.375)===Math.floor(b+.625)
}
function misses(s:State,e:Matrix4['elements'],width:number,height:number){
  const {cx:x,cy:y,cz:z,rx,ry,rz}=s
  const w=e[3]*x+e[7]*y+e[11]*z+e[15]
  const t=Math.abs(e[3])*rx+Math.abs(e[7])*ry+Math.abs(e[11])*rz+.02
  if(!(w>t))return false
  for(let i=0;i<2;i++){
    const a=e[i],b=e[4+i],c=e[8+i]
    const u=a*x+b*y+c*z+e[12+i]
    const r=Math.abs(a)*rx+Math.abs(b)*ry+Math.abs(c)*rz+.02*Math.hypot(a,b,c)
    if(gap(u,r,w,t,i?height:width))return true
  }
  return false
}

export function bindFurniture(renderer:WebGLRenderer,world:Scene,rooms:Object3D,eye:Camera,sun:DirectionalLight){
  const before=world.onBeforeRender,draw=renderer.renderBufferDirect
  const tables=new WeakMap<BufferGeometry,Table>(),states=new WeakMap<Object3D,State>()
  const frustum=new Frustum(),matrix=new Matrix4(),ids=new Uint16Array(4096)
  const shadow=sun.shadow.camera
  const pose=new Matrix4(),product=new Matrix4()
  let frame=0,enabled=false,current=eye,width=0,height=0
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
    for(let i=0;i<count;i++){
      if(!visible(s,frustum.planes,a,i*16))continue
      if(width){
        pose.fromArray(a,i*16)
        const e=pose.elements
        if(!e[3]&&!e[7]&&!e[11]&&e[15]===1&&
          misses(s,product.multiplyMatrices(matrix,pose).elements,width,height))continue
      }
      ids[kept++]=i
    }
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
    if(!(width?displays:rigid).has(o))return
    const mesh=o as InstancedMesh,g=mesh.geometry,a=g.attributes,m=mesh.instanceMatrix
    if(!mesh.count||mesh.count>ids.length||mesh.count>m.count||mesh.instanceColor||mesh.morphTexture||
      Array.isArray(mesh.material)||mesh.material.transparent!==!!width||!mesh.material.visible||g.morphAttributes.position||
      !(a.position instanceof BufferAttribute||a.position instanceof InterleavedBufferAttribute)||
      a.position.itemSize!==3||a.position.normalized||a.instanceMatrix||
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
    const {table}=s
    if(s.g!==g||s.attributes!==a||a[slot]!==table.attribute||s.material!==mesh.material||!intact(s))return
    if(table.frame!==frame){table.frame=frame;table.used=0}
    s.count=mesh.count;s.stamp=frame;s.matrix=m;s.version=m.version
    prepare(mesh,s,current,s.eye)
    if(enabled&&mesh.castShadow)prepare(mesh,s,shadow,s.shadow)
    else s.shadow.kept=-1
  }
  function sameFace(c:Camera){
    const target=renderer.getRenderTarget(),p=target?.viewport
    return c.parent instanceof CubeCamera&&c.parent.renderTarget===target&&c.parent.activeMipmapLevel===0&&
      !target.samples&&p?.z===width&&p.w===height&&Number.isInteger(p.x)&&Number.isInteger(p.y)
  }
  world.onBeforeRender=function(r,scene,c,g,m,k){
    before.call(this,r,scene,c,g,m,k)
    if(r!==renderer)return
    frame++
    width=height=0
    if(c!==eye){
      const parent=c.parent
      if(!(parent instanceof CubeCamera)||!(c instanceof PerspectiveCamera)||c.near<1||c.far>512||
        parent.activeMipmapLevel!==0||parent.renderTarget!==r.getRenderTarget()||r.capabilities.precision!=='highp')return
      const target=parent.renderTarget,p=target.viewport
      if(target.samples||target.width>256||target.height>256||p.z<=0||p.w<=0||
        !Number.isInteger(p.z)||!Number.isInteger(p.w)||!Number.isInteger(p.x)||!Number.isInteger(p.y))return
      width=p.z;height=p.w
    }
    current=c
    if(referenceDraw.has(r)||!rooms.visible||world.overrideMaterial||r.xr?.isPresenting||'isArrayCamera' in c)return
    enabled=!width&&r.shadowMap.enabled&&sun.castShadow&&sun.visible&&(sun.shadow.autoUpdate||sun.shadow.needsUpdate)
    if(enabled)sun.shadow.updateMatrices(sun)
    rooms.traverseVisible(visit)
  }
  renderer.renderBufferDirect=function(c,scene,g,m,o,group){
    const s=states.get(o),mesh=o as InstancedMesh
    const v=s&&s.stamp===frame&&!group&&(scene===world||!scene&&c===shadow)&&!world.overrideMaterial&&
      (c===current&&m===mesh.material?s.eye:c===shadow&&m instanceof MeshDepthMaterial?s.shadow:undefined)
    if(!s||!v||v.kept<0||g!==s.g||g.attributes!==s.attributes||s.count!==mesh.count||s.material!==mesh.material||
      mesh.instanceColor||mesh.morphTexture||mesh.instanceMatrix!==s.matrix||s.matrix.version!==s.version||
      !intact(s)||!project(c,o).equals(v.matrix)||width&&!sameFace(c)||
      v.kept&&s.table.uploaded!==s.table.data.version)return draw.call(renderer,c,scene,g,m,o,group)
    if(!v.kept)return
    mesh.count=v.kept
    g.attributes=v.fields
    try{return draw.call(renderer,c,scene,g,m,o,group)}
    finally{mesh.count=s.count;g.attributes=s.attributes}
  }
}
