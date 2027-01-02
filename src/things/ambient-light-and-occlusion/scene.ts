import {panePasses} from '../../pane-passes.ts'
import {watch} from './source.ts'
import * as T from 'three'
import {readBatchAttribute} from '../../mesh-attributes.ts'
import {tracked} from '../material-library/world.ts'
import {surfaceAt} from '../material-library/index.ts'
import type {Point} from './index.ts'

type Finish=T.MeshLambertMaterial|T.MeshPhongMaterial|T.MeshStandardMaterial
export type Mesh=T.Mesh<T.BufferGeometry,Finish|[T.MeshPhongMaterial,T.MeshPhongMaterial]>
export function appearance(mesh:Mesh){
  const m=mesh.material
  return Array.isArray(m)?m[0]:m
}
export function eligible(o:T.Object3D):o is Mesh{
  if(!(o instanceof T.Mesh))return false
  const m=o.material
  return m instanceof T.MeshLambertMaterial||m instanceof T.MeshPhongMaterial||m instanceof T.MeshStandardMaterial||panePasses(o)
}
export function kindOf(mesh:Mesh){return tracked.get(mesh.material)?.kind}
export function fixed(mesh:Mesh){
  const kind=kindOf(mesh)
  return !mesh.geometry.attributes._cruise&&!mesh.geometry.attributes._travel&&!(mesh instanceof T.SkinnedMesh)&&
    (kind==='built'||kind==='door'||kind==='pane'||kind==='leaves'||kind==='fields'||kind==='rooms'&&!appearance(mesh).transparent)
}

type Mask={alpha:Uint8ClampedArray|Uint8Array,bits?:boolean,width:number,height:number,flip:boolean,cut:number}
const masks=new WeakMap<T.Texture,Mask>()
function coverage(material:Finish){
  const map=material.map
  if(!map||!material.alphaTest||!map.image?.width)return
  let mask=masks.get(map)
  if(!mask){
    const {width,height}=map.image
    // A printed texture already has its pixels at hand.
    let data:ArrayLike<number>|undefined=map instanceof T.DataTexture&&map.format===T.RGBAFormat&&map.type===T.UnsignedByteType?map.image.data!:undefined
    if(!data){
      const canvas=document.createElement('canvas')
      canvas.width=width;canvas.height=height
      const ctx=canvas.getContext('2d')!
      ctx.drawImage(map.image,0,0)
      data=ctx.getImageData(0,0,width,height).data
    }
    const cut=255*material.alphaTest,alpha=new Uint8Array(Math.ceil(width*height/8))
    for(let i=0;i<width*height;i++)if(data[i*4+3]>=cut)alpha[i>>3]|=1<<(i&7)
    mask={alpha,bits:true,width,height,flip:map.flipY,cut}
    masks.set(map,mask)
  }
  return mask
}
type Channel={data:T.TypedArray,stride:number,offset:number,scale:number,ids?:Uint8Array|Uint16Array}
function channel(a:T.BufferAttribute|T.InterleavedBufferAttribute):Channel{
  const packed=readBatchAttribute(a)
  if(packed)return {...packed,stride:a.itemSize,offset:0,scale:1}
  const scale=!a.normalized?1:a.array instanceof Uint8Array?1/255:1/65535
  return a instanceof T.InterleavedBufferAttribute?{data:a.data.array,stride:a.data.stride,offset:a.offset,scale}:
    {data:a.array,stride:a.itemSize,offset:0,scale}
}
export type Packet={
  revision?:number[]
  pos:Channel,ix?:T.TypedArray,tint:number[],col?:Channel,uv?:Channel,surface?:Channel,mask?:Mask,
  first:number,end:number,transform:number[],part:string,ground:boolean,room:boolean,metal:number,transmission:number,bounds:number[],dynamic?:boolean
}

// Snapshot the transforms, but retain the live read-only attributes here.
// Only the worker transport's private staging buffer crosses ownership.
export function snapshot(objects:Mesh[],centre:Point,radius:number,parked?:Map<Mesh,number>,dynamic?:Set<Mesh>,
  moving?:ReadonlyMap<Mesh,ReadonlySet<number>>,reuse=false){
  const packets:Packet[]=[]
  const area=new T.Box3().setFromCenterAndSize(new T.Vector3().copy(centre),new T.Vector3(radius*2,Math.max(80,radius*2),radius*2))
  const sphere=new T.Sphere(),matrix=new T.Matrix4(),instance=new T.Matrix4(),tint=new T.Color()
  for(const mesh of objects){
    const g=mesh.geometry,m=appearance(mesh),kind=kindOf(mesh)
    const {position:pos,color,surface,uv}=g.attributes,ix=g.index
    if(!pos||!m.visible||m.opacity<=0)continue
    if(kind==='rooms'&&mesh instanceof T.InstancedMesh)continue
    mesh.updateWorldMatrix(true,false)
    if(!g.boundingSphere)g.computeBoundingSphere()
    if(kind==='fields'&&g.boundingBox&&!area.intersectsBox(g.boundingBox))continue
    const family=surfaceAt({object:mesh}).family
    const mask=coverage(m)
    const skip=moving?.get(mesh)
    for(let index=0;index<(mesh instanceof T.InstancedMesh?(parked?.get(mesh)??mesh.count):1);index++){
      if(skip?.has(index))continue
      matrix.copy(mesh.matrixWorld);tint.copy(m.color)
      if(mesh instanceof T.InstancedMesh){
        mesh.getMatrixAt(index,instance)
        matrix.multiply(instance)
        if(mesh.instanceColor)tint.multiply(new T.Color().fromBufferAttribute(mesh.instanceColor,index))
      }
      if(!area.intersectsSphere(sphere.copy(g.boundingSphere!).applyMatrix4(matrix)))continue
      const packet={
        part:[mesh.name||kind||m.type,mesh.id,index].join('/'),ground:kind==='fields',room:kind==='rooms',
        dynamic:dynamic?.has(mesh),bounds:[...sphere.center.toArray(),sphere.radius],transform:matrix.toArray(),tint:tint.toArray(),transmission:m.transparent?1-m.opacity:0,
        metal:family==='metals'?1:'metalness' in m?m.metalness:0,
        pos:channel(pos),ix:ix?.array,col:color&&channel(color),surface:surface&&channel(surface),
        uv:mask&&uv?channel(uv):undefined,mask,first:g.drawRange.start,
        end:Math.min(ix?.count??pos.count,g.drawRange.start+g.drawRange.count)
      }
      packets.push(reuse?watch(packet,pos,ix??undefined,color,surface,mask?uv:undefined):packet)
    }
  }
  return packets
}
