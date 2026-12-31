import {BufferAttribute,Matrix4,NoColorSpace,RGBAFormat,UnsignedByteType,
 type BufferGeometry,type Material,type Mesh,Texture} from 'three'

declare const __CLEAR_LAND__:string[]
const clear=new Set(typeof __CLEAR_LAND__==='undefined'?[]:__CLEAR_LAND__)
const original=new WeakMap<Texture,()=>boolean>()
type Field={sample?():boolean}
const fields=new WeakMap<Material,Field>()

// Reflection compaction and context loss evict only the GPU allocation.
// The terrain still owns the decoded bitmap until the tile retires.
const bitmaps=new WeakMap<Texture,{image:ImageBitmap,close:()=>void}>()
export function landBitmap(image:ImageBitmap){
 const texture=new Texture(image)
 texture.flipY=false
 texture.needsUpdate=true
 const close=()=>{
  texture.removeEventListener('dispose',close)
  bitmaps.delete(texture)
  image.close()
 }
 bitmaps.set(texture,{image,close})
 texture.addEventListener('dispose',close)
 return texture
}
export function dropLandUpload(texture:Texture){
 const bitmap=bitmaps.get(texture)
 if(!bitmap)return texture.dispose()
 texture.removeEventListener('dispose',bitmap.close)
 try{texture.dispose()}finally{texture.addEventListener('dispose',bitmap.close)}
}

// The streaming decoder has checked this digest against the actual image.
// Any replacement source or upload revision needs its own proof.
export function identifyLand(texture:Texture,digest:string,empty=clear){
 if(!empty.has(digest)||!texture.image)return
 const {source,version,image}=texture,revision=source.version,url=image.src
 const decoded=bitmaps.get(texture)?.image===image
 if(!decoded&&!url)return
 original.set(texture,()=>texture.source===source&&source.version===revision&&texture.version===version&&
  texture.image===image&&(decoded?bitmaps.get(texture)?.image===image:
   image.src===url&&!image.srcset&&(!image.currentSrc||image.currentSrc===url))&&
  image.width===1540&&image.height===1540&&texture.internalFormat==null&&
  texture.format===RGBAFormat&&texture.type===UnsignedByteType&&texture.colorSpace===NoColorSpace&&
  texture.generateMipmaps&&texture.mipmaps?.length===0)
}
export function fieldMask(material:Material,texture:Texture){
 const current=original.get(texture)
 if(!current)return {value:texture}
 const field:Field={}
 fields.set(material,field)
 let value:Texture|null=texture
 return {
  // Three reads the uniform after the compiler hooks but before binding
  // the index. If a hook has already read it, keep the real map.
  get value(){return field.sample?.()&&value===texture&&current()?null:value},
  set value(next:Texture|null){value=next}
 }
}

const identity=new Matrix4()
type Indices=Uint16Array|Uint32Array
type Stream={array:Indices,slots:Indices,staged?:Indices,packed:boolean,reset:boolean}
const surveyed=new WeakMap<BufferGeometry,(o:Mesh,m:Material,s:Stream,span:number,context:object)=>boolean>()

function outside(points:Float32Array,axis:number,sign:number){
 for(let i=axis;i<points.length;i+=3)if(!(points[i]*sign>500))return false
 return true
}

// The clipper uploads complete source blocks. On a partial replacement,
// check just the blocks feeding the changed slots in the GPU buffer.
function resolved(index:BufferAttribute,allowed:Uint8Array,s:Stream,span:number,full:boolean){
 const ix=s.array
 if(full||s.reset||!s.packed||index.updateRanges.length!==1){
  for(let i=0;i<ix.length;i++)if(!allowed[ix[i]])return false
 }else{
  const {start,count}=index.updateRanges[0]
  for(let at=start;at<start+count;at+=span){
   const a=s.slots[at/span]*span,end=Math.min(a+span,ix.length)
   if(!(a<end))return false
   for(let i=a;i<end;i++)if(!allowed[ix[i]])return false
  }
 }
 return true
}

// Only certify a newly constructed tile. Three uploads vertex attributes
// before onBeforeRender, then the index inside renderBufferDirect. Check
// the two separately so neither a refit nor a context restore can reuse a
// stale decision about the bytes supplied to GL.
export function surveyLand(mesh:Mesh<BufferGeometry,Material>){
 const {geometry:g,material}=mesh
 if(!fields.has(material))return
 const index=g.index,{position:p,surface:c}=g.attributes
 const noop=BufferAttribute.prototype.onUploadCallback
 if(!index||index.onUploadCallback!==noop||!(c instanceof BufferAttribute)||c.onUploadCallback!==noop||
    !(p instanceof BufferAttribute)||p.onUploadCallback!==noop||p.count!==c.count||
    !(c.array instanceof Uint8Array)||!(p.array instanceof Float32Array)||
    !(index.array.buffer instanceof ArrayBuffer)||!(p.array.buffer instanceof ArrayBuffer)||!(c.array.buffer instanceof ArrayBuffer))return
 const ix=index.array,points=p.array,codes=c.array,pc=p.version,cc=c.version
 const sx=points[0]<0?-1:1,sz=points[2]<0?-1:1
 // All additions of green and the mall paver selection are in the central
 // 1 km square. The entire tile must be beyond one edge of that square.
 const axis=outside(points,0,sx)?0:outside(points,2,sz)?2:-1
 if(axis<0)return
 const sign=axis===0?sx:sz
 let valid=true,allowed:Uint8Array|undefined,stream:Stream|undefined,upload=-1
 let owner:object|undefined,seen=0
 function positions(){
  valid&&=p.array===points&&points.length===3*p.count&&outside(points,axis,sign)
  seen|=1
 }
 function surfaces(){
  valid&&=c.array===codes&&codes.length===c.count
  if(!valid)return
  // Unused border points can be unresolved. Never admit more points on
  // restoration, in case another renderer still has the original data.
  allowed??=new Uint8Array(codes.length).fill(1)
  for(let i=0;i<codes.length;i++){
   const code=codes[i]
   if(!(code>=1&&code<=7||code>=11&&code<=17))allowed[i]=0
  }
  seen|=2
 }
 p.onUpload(positions)
 c.onUpload(surfaces)
 surveyed.set(g,(o,m,s,span,context)=>{
  if(o!==mesh||m!==material||mesh.geometry!==g||!valid||!allowed||
     g.index!==index||index.itemSize!==1||index.onUploadCallback!==noop||s.array!==ix||
     (s.packed?s.staged||!Object.getOwnPropertyDescriptor(index,'array')?.get:index.array!==ix)||
     p.normalized||p.itemSize!==3||
     g.attributes.position!==p||p.array!==points||p.version!==pc||p.onUploadCallback!==positions||
     g.attributes.surface!==c||c.array!==codes||c.version!==cc||c.normalized||c.itemSize!==1||
     c.onUploadCallback!==surfaces||!mesh.matrixWorld.equals(identity))return false
  // Three replaces its property store on context restoration. If an
  // attribute is swapped back after upload we must still see both callbacks.
  if(seen||context!==owner){
   if(seen!==3)return false
   owner=context;seen=0;stream=undefined
  }
  if(stream!==s||upload!==index.version||s.reset){
   if(stream===s&&!s.reset&&index.version>upload+1)return false
   if(!resolved(index,allowed,s,span,stream!==s))return false
   stream=s;upload=index.version
  }
  return true
 })
}

// Resolved faces replace all mask weights and ignore the alpha test.
// Before the reset, lawn selection checks r*g*b == 0. A green channel of
// zero stays zero at every mip, so the built-in empty texture works too.
export function armLand(mesh:Mesh,material:Material,g:BufferGeometry,s:Stream,span:number,context:object){
 const owner=mesh.material
 if(Array.isArray(owner))return
 const field=fields.get(owner)
 if(!field)return
 let read=false
 const check=()=>{
  if(!read&&mesh.material===owner&&!('displacementMap' in owner&&owner.displacementMap)&&
     surveyed.get(g)?.(mesh,owner,s,span,context)){
   read=true
   return true
  }
  fields.delete(owner)
  return false
 }
 // The shadow pass may also change which index blocks are resident.
 if(material!==owner){check();return}
 field.sample=check
 return field
}
