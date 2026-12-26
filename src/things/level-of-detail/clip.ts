import {BufferAttribute,Frustum,Matrix4,MeshDepthMaterial,SkinnedMesh,type BufferGeometry,type Material,type WebGLRenderer} from 'three'
import {outsidePose} from './skin.ts'

// Only the city and ground materials promise that their vertices remain
// inside the source bounds. A shadow camera uses the same geometry but a
// different frustum. Keep the full index available to every CPU reader.
const rigid=new WeakSet<Material>()
export function rigidSurface(material:Material){rigid.add(material)}

const span=64*3
type ArrayIndex=Uint16Array|Uint32Array
function blocks(index:ArrayIndex,position:BufferAttribute){
  const last=Math.ceil(index.length/span)
  let leaves=1
  while(leaves<last)leaves*=2
  const boxes=new Float32Array(leaves*2*6)
  const p=position.array
  for(let i=leaves;i<leaves+last;i++){
    const start=(i-leaves)*span,end=Math.min(index.length,start+span)
    let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
    for(let j=start;j<end;j++){
      const k=index[j]*3
      x=Math.min(x,p[k]);X=Math.max(X,p[k])
      y=Math.min(y,p[k+1]);Y=Math.max(Y,p[k+1])
      z=Math.min(z,p[k+2]);Z=Math.max(Z,p[k+2])
    }
    const a=i*6
    boxes[a]=x-.5;boxes[a+1]=y-.5;boxes[a+2]=z-.5
    boxes[a+3]=X+.5;boxes[a+4]=Y+.5;boxes[a+5]=Z+.5
  }
  for(let i=leaves-1;i;i--){
    const a=6*i,b=a*2
    for(let j=0;j<3;j++){
      boxes[a+j]=Math.min(boxes[b+j],boxes[b+6+j])
      boxes[a+3+j]=Math.max(boxes[b+3+j],boxes[b+9+j])
    }
  }
  const frustum=new Frustum(),planes=frustum.planes
  let low=0,high=0,selected:number[]=[]
  function visit(node:number,from:number,to:number,mask:number){
    if(from>=high||to<=low)return
    const b=6*node
    for(let i=0;i<6;i++){
      if(!(mask&(1<<i)))continue
      const {normal:{x,y,z},constant}=planes[i]
      if(x*boxes[x>0?b+3:b]+y*boxes[y>0?b+4:b+1]+z*boxes[z>0?b+5:b+2]+constant<0)return
      if(x*boxes[x>0?b:b+3]+y*boxes[y>0?b+1:b+4]+z*boxes[z>0?b+2:b+5]+constant>=0)mask&=~(1<<i)
    }
    if(mask&&node<leaves){
      const mid=(from+to)/2
      visit(node*2,from,mid,mask)
      visit(node*2+1,mid,to,mask)
      return
    }
    const start=Math.max(low,from),end=Math.min(high,to)
    if(selected[selected.length-1]===start)selected[selected.length-1]=end
    else selected.push(start,end)
  }
  return (view:View,matrix:Matrix4,start:number,end:number)=>{
    if(start===view.low&&end===view.high&&view.projection.equals(matrix))return
    frustum.setFromProjectionMatrix(view.projection.copy(matrix))
    low=view.low=start;high=view.high=end
    selected.length=0
    visit(1,0,leaves*span,63)
    const previous=view.ranges
    if(previous.length===selected.length&&previous.every((v,i)=>v===selected[i]))return
    view.ranges=selected
    selected=previous
    view.resident=false
    view.count=0
    for(let j=0;j<view.ranges.length;j+=2)view.count+=view.ranges[j+1]-view.ranges[j]
  }
}

function view(){
  return {projection:new Matrix4(),low:-1,high:-1,ranges:[] as number[],resident:false,start:0,count:0}
}
type View=ReturnType<typeof view>
type Stream={
  array:ArrayIndex,position:BufferAttribute,version:number,source:number,upload:number,
  select:ReturnType<typeof blocks>,eye:View,shadow:View,packed:boolean
}
const streams=new WeakMap<BufferAttribute,Stream>()
// WebGL tracks streaming uploads with the attribute's version. An upload
// alone doesn't change which triangles provide weather cover.
export function sourceVersion(index:BufferAttribute|null){
  const entry=index&&streams.get(index)
  return entry&&entry.upload===index?.version?entry.source:index?.version
}

// Pack the street and sun selections from opposite ends of the existing
// buffer. A small shadow needn't evict a whole building between every two
// player draws. If they overlap, only the current selection stays resident.
function refresh(s:Stream,index:BufferAttribute,current:View){
  const other=current===s.eye?s.shadow:s.eye
  const fits=current.count+other.count<=index.count
  const packed=current.ranges.length>2||fits&&other.ranges.length>2
  if(!packed){
    current.start=current.ranges[0]
    other.resident=other.ranges.length===2
    if(other.resident)other.start=other.ranges[0]
    if(s.packed){
      index.clearUpdateRanges()
      index.needsUpdate=true
    }
  }else{
    const keep=other.resident&&s.packed&&fits
    other.resident=fits&&other.count>0
    s.eye.start=0
    s.shadow.start=index.count-s.shadow.count
    index.clearUpdateRanges()
    index.addUpdateRange(current.start,current.count)
    if(other.resident&&!keep)index.addUpdateRange(other.start,other.count)
    index.needsUpdate=true
  }
  current.resident=true
  s.packed=packed
  s.upload=index.version
}

// WebGL copies the submitted bytes synchronously. Keep one staging buffer
// per renderer, not a spare full-sized element array for every city block.
function staging(){
  let buffer=new ArrayBuffer(0)
  return ({array,eye,shadow}:Stream)=>{
    if(buffer.byteLength<array.byteLength)buffer=new ArrayBuffer(2**Math.ceil(Math.log2(array.byteLength)))
    const out=array instanceof Uint16Array?new Uint16Array(buffer,0,array.length):new Uint32Array(buffer,0,array.length)
    for(const view of [eye,shadow]){
      if(!view.resident)continue
      const {ranges}=view
      let offset=view.start
      for(let j=0;j<ranges.length;j+=2){
        out.set(array.subarray(ranges[j],ranges[j+1]),offset)
        offset+=ranges[j+1]-ranges[j]
      }
    }
    return out
  }
}

export function clipSurfaces(renderer:WebGLRenderer){
  const draw=renderer.renderBufferDirect,matrix=new Matrix4(),stage=staging()
  renderer.renderBufferDirect=function(camera,scene,g:BufferGeometry,material,o,group){
    if(o instanceof SkinnedMesh&&outsidePose(o,camera))return
    const index=g.index,position=g.attributes.position,range=g.drawRange
    const start=range.start,end=index?Math.min(index.count,start+range.count):0
    const stream=index&&streams.get(index)
    const mesh=o as import('three').Mesh
    if(!index||!mesh.isMesh||Array.isArray(mesh.material)||!rigid.has(mesh.material)||group||
      'isInstancedMesh' in o||'isSkinnedMesh' in o||'isBatchedMesh' in o||g.morphAttributes.position||
      !(position instanceof BufferAttribute)||!(position.array instanceof Float32Array)||position.itemSize!==3||position.normalized||
      !(index.array instanceof Uint16Array||index.array instanceof Uint32Array)||index.count<4096||
      start<0||start%3||end%3||('wireframe' in material&&material.wireframe)){
      if(index&&stream){
        streams.delete(index)
        if(stream.packed){index.clearUpdateRanges();index.needsUpdate=true}
      }
      return draw.call(renderer,camera,scene,g,material,o,group)
    }
    let s=stream
    if(!s||s.position!==position||s.version!==position.version||s.array!==index.array||s.upload!==index.version){
      const source=sourceVersion(index)!
      if(s?.packed){index.clearUpdateRanges();index.needsUpdate=true}
      s={array:index.array,position,version:position.version,source,upload:index.version,
        select:blocks(index.array,position),eye:view(),shadow:view(),packed:false}
      streams.set(index,s)
    }
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld)
    const current=material instanceof MeshDepthMaterial?s.shadow:s.eye
    s.select(current,matrix,start,end)
    if(!current.count)return
    if(!current.resident)refresh(s,index,current)
    const count=range.count
    if(s.packed)index.array=stage(s)
    g.setDrawRange(current.start,current.count)
    try{return draw.call(renderer,camera,scene,g,material,o,group)}
    finally{index.array=s.array;g.setDrawRange(start,count)}
  }
}
