import {referenceDraw} from './reference.ts'
import {armLand} from '../ground-surfaces/masks.ts'
import {facets,facetVersion} from './facets.ts'
import {coverage,hiddenContents,occlusion,type Coverage} from './occlusion.ts'
import {Box3,BufferAttribute,DynamicDrawUsage,Frustum,Matrix4,MeshDepthMaterial,SkinnedMesh,StaticDrawUsage,
  type BufferGeometry,type Material,type WebGLRenderer} from 'three'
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
  let planesAt:Float64Array
  function visit(node:number,from:number,to:number,mask:number,cover:number){
    if(from>=high||to<=low)return
    const b=6*node
    for(let bits=mask;bits;bits&=bits-1){
      const bit=bits&-bits,i=31-Math.clz32(bit)
      const {normal:{x,y,z},constant}=planes[i]
      if(x*boxes[x>0?b+3:b]+y*boxes[y>0?b+4:b+1]+z*boxes[z>0?b+5:b+2]+constant<0)return
      if(node<leaves&&x*boxes[x>0?b:b+3]+y*boxes[y>0?b+1:b+4]+z*boxes[z>0?b+2:b+5]+constant>=0)mask^=bit
    }
    if(cover){
      // At four spans we keep straddling blocks whole. Only a fully
      // hidden box can change the draw, so stop on the first crossing.
      cover=occlusion(boxes,b,cover,planesAt,to-from<=span*4)
      if(cover===-1)return
    }
    if((mask||cover)&&node<leaves){
      const mid=(from+to)/2
      visit(node*2,from,mid,mask,cover)
      visit(node*2+1,mid,to,mask,cover)
      return
    }
    const start=Math.max(low,from),end=Math.min(high,to)
    if(selected[selected.length-1]===start)selected[selected.length-1]=end
    else selected.push(start,end)
  }
  return (view:View,matrix:Matrix4,start:number,end:number,cover?:Coverage)=>{
    if(start===view.low&&end===view.high&&view.cover===cover&&view.projection.equals(matrix))return
    view.cover=cover
    if(cover)planesAt=cover.planes
    frustum.setFromProjectionMatrix(view.projection.copy(matrix))
    low=view.low=start;high=view.high=end
    selected.length=0
    visit(1,0,leaves*span,63,cover?.mask??0)
    const previous=view.ranges
    if(previous.length===selected.length&&previous.every((v,i)=>v===selected[i]))return
    let count=0
    for(let i=0;i<selected.length;i+=2)count+=selected[i+1]-selected[i]
    // Allow a few out-of-view triangles to keep a large buffer in place.
    // Never extend the original draw range or drop a selected triangle.
    if(count>=16384){
      const extra=Math.floor(count/12)
      if(view.resident&&view.count>=count&&view.count<=count+extra&&previous[0]>=start&&
        previous[previous.length-1]<=end&&contains(previous,selected))return
      const last=selected[selected.length-1]
      if(selected.length>2&&last-selected[0]<=count+extra){
        count=last-selected[0]
        selected.length=2
        selected[1]=last
        if(previous.length===2&&previous[0]===selected[0]&&previous[1]===last)return
      }
    }
    view.ranges=selected
    selected=previous
    view.resident=false
    view.count=count
  }
}

function contains(previous:number[],next:number[]){
  let j=0
  for(let i=0;i<next.length;i+=2){
    while(j<previous.length&&previous[j+1]<=next[i])j+=2
    if(j===previous.length||previous[j]>next[i]||previous[j+1]<next[i+1])return false
  }
  return true
}

function view(){
  return {cover:undefined as Coverage|undefined,projection:new Matrix4(),low:-1,high:-1,ranges:[] as number[],resident:false,start:0,count:0}
}
type View=ReturnType<typeof view>
type Stream={
  array:ArrayIndex,position:BufferAttribute,version:number,source:number,upload:number,
  select:ReturnType<typeof blocks>,eye:View,shadow:View,packed:boolean,slots:ArrayIndex,locations:ArrayIndex,
  reset:boolean,owner:object,stage?:ReturnType<typeof staging>,staged?:ArrayIndex,descriptor:PropertyDescriptor
}
const streams=new WeakMap<BufferAttribute,Stream>()
// WebGL tracks streaming uploads with the attribute's version. An upload
// alone doesn't change which triangles provide weather cover.
export function sourceVersion(index:BufferAttribute|null){
  const entry=index&&streams.get(index)
  return entry&&entry.upload===index?.version?entry.source:facetVersion(index)
}

function writeBlockOrder(order:ArrayIndex,ranges:number[],at:number){
  for(let i=0;i<ranges.length;i+=2){
    for(let j=Math.floor(ranges[i]/span);j*span<ranges[i+1];j++)order[at++]=j
  }
  return at
}

// Each destination slot holds a source block, including the two partly
// visible ends. Slide the selection to reuse blocks at either edge.
// On a large tile a turn can change both edges while leaving a long
// run in the middle untouched.
function packing(){
  let order=new Uint32Array(0)
  const probes=new Int32Array(7)
  return (s:Stream,index:BufferAttribute,current:View)=>{
    const {ranges}=current,other=current===s.eye?s.shadow:s.eye
    if(!s.packed&&ranges.length===2){
      current.start=ranges[0]
      current.resident=true
      return
    }
    const slots=s.slots,skip=ranges[0]%span
    if(order.length<slots.length)order=new Uint32Array(slots.length)
    const width=writeBlockOrder(order,ranges,0)
    const last=Math.floor((index.count-current.count-skip)/span)
    // Keep both views if they fit, including an identical shared span.
    const left=other.resident?Math.floor(other.start/span):slots.length
    const right=other.resident?Math.ceil((other.start+other.count)/span):slots.length
    // Only the last slot can be shorter than a full source block.
    const before=width*span+other.start%span+other.count<=index.count
    const after=right-left<=last
    const forward=before===after?current===s.eye:before
    let first=forward?0:last,lo=0,hi=width,keep=!other.resident
    // Charge 48 blocks (18 or 36 KiB) for an extra bufferSubData call.
    // Only consider splitting when there is room for three such runs.
    const penalty=48,middle=width>>1,quarter=width>>2
    const split=!s.reset&&width>=3*penalty
    let cost=width,from=0,to=0
    // Try to line up either edge with a copy already on the GPU. For
    // long spans, also try the three interior quarter points. Displaced
    // and duplicate copies can leave stale offsets. Check the slots
    // themselves before reusing any indices.
    const at=s.locations
    probes[0]=at[order[0]]
    probes[1]=at[order[width-1]]-(width-1)
    let n=2
    if(split){
      probes[n++]=at[order[middle]]-middle
      probes[n++]=at[order[quarter]]-quarter
      probes[n++]=at[order[width-quarter]]-(width-quarter)
    }
    if(other.resident){
      probes[n++]=first
      probes[n++]=last-first
    }
    trial:for(let i=0;i<n;i++){
      const start=probes[i]
      if(start<0||start>last)continue
      for(let j=0;j<i;j++)if(probes[j]===start)continue trial
      let safe=true
      if(other.resident){
        const end=Math.min(right,start+width)
        let p=Math.max(left,start)
        while(p<end&&slots[p]===order[p-start])p++
        safe=p>=end
        if(!safe&&(keep||before||after))continue
      }
      let a=0,b=width
      while(a<b&&slots[start+a]===order[a])a++
      while(b>a&&slots[start+b-1]===order[b-1])b--
      let midLo=0,midHi=0,saved=0
      if(split&&b-a>penalty)for(let j=0;j<3;j++){
        const anchor=j===0?middle:j===1?quarter:width-quarter
        if(anchor<=a||anchor>=b||anchor>=midLo&&anchor<midHi||slots[start+anchor]!==order[anchor])continue
        let l=anchor,r=l+1
        while(l>a&&slots[start+l-1]===order[l-1])l--
        while(r<b&&slots[start+r]===order[r])r++
        if(r-l>saved+penalty){midLo=l;midHi=r;saved=r-l-penalty}
      }
      if(safe&&!keep||b-a-saved<cost){
        cost=b-a-saved;from=midLo;to=midHi
        lo=a;hi=b;first=start;keep=safe
        if(lo===hi)break
      }
    }
    if(!keep)other.resident=false
    if(lo<hi){
      for(let i=lo;i<hi;i++){
        const key=order[i]
        slots[first+i]=key
        s.locations[key]=first+i
      }
      s.packed=true
      index.clearUpdateRanges()
      if(to>from){
        index.addUpdateRange((first+lo)*span,(from-lo)*span)
        lo=to
      }
      const begin=(first+lo)*span
      if(!s.reset)index.addUpdateRange(begin,Math.min(index.count,(first+hi)*span)-begin)
      index.needsUpdate=true
      s.upload=index.version
    }
    current.start=first*span+skip
    current.resident=true
  }
}

// Three doesn't read the index on a cache hit. A fresh buffer, including
// one recreated after context loss, needs the complete resident selections.
function staging(){
  let buffer=new ArrayBuffer(0)
  return ({array,eye,shadow}:Stream)=>{
    if(buffer.byteLength<array.byteLength)buffer=new ArrayBuffer(2**Math.ceil(Math.log2(array.byteLength)))
    const out=array instanceof Uint16Array?new Uint16Array(buffer,0,array.length):new Uint32Array(buffer,0,array.length)
    for(const view of [eye,shadow]){
      if(!view.resident)continue
      let offset=Math.floor(view.start/span)*span
      const {ranges}=view
      for(let j=0;j<ranges.length;j+=2){
        const a=Math.floor(ranges[j]/span)*span,b=Math.ceil(ranges[j+1]/span)*span
        out.set(array.subarray(a,Math.min(b,a+array.length-offset)),offset)
        offset+=b-a
      }
    }
    return out
  }
}
// WebGLAttributes consumes update ranges on bufferSubData only. On a
// full upload the staging buffer has no valid data outside the two views.
function retainViews({slots,eye,shadow}:Stream){
  slots.fill(-1)
  if(eye.resident)writeBlockOrder(slots,eye.ranges,Math.floor(eye.start/span))
  if(shadow.resident)writeBlockOrder(slots,shadow.ranges,Math.floor(shadow.start/span))
}

const staged={get(this:BufferAttribute){
  const s=streams.get(this)!
  return s.staged??=s.stage!(s)
}}

// Short rigid meshes still need to pass the wall test. Reject the
// complete position buffer or keep the original draw, with no index uploads.
const pieces=new WeakMap<BufferAttribute,{version:number,array:BufferAttribute['array'],bounds:Float32Array,box:Box3}>()
export function hiddenPiece(p:BufferAttribute,c:Coverage|undefined,frustum:Frustum){
  let cached=pieces.get(p)
  if(!cached||cached.version!==p.version||cached.array!==p.array){
    const box=new Box3().setFromBufferAttribute(p).expandByScalar(.5)
    const bounds=new Float32Array(6)
    box.min.toArray(bounds)
    box.max.toArray(bounds,3)
    pieces.set(p,cached={version:p.version,array:p.array,bounds,box})
  }
  return !frustum.intersectsBox(cached.box)||c&&occlusion(cached.bounds,0,c.mask,c.planes)===-1
}

export function clipSurfaces(renderer:WebGLRenderer,lens?:{readonly localContacts:boolean}){
  const volume=new Frustum(),pose=new Matrix4().makeScale(0,0,0)
  const draw=renderer.renderBufferDirect,matrix=new Matrix4(),stage=staging(),refresh=packing(),owner={}
  renderer.renderBufferDirect=function(camera,scene,g:BufferGeometry,material,o,group){
    // The ambient field masks the fallback shadow under feet and cars
    // only while it covers the current view. Keep depth and stencil passes.
    if(!material.depthWrite&&!material.stencilWrite&&o.userData.contactPlane&&
      (!material.colorWrite||lens?.localContacts&&(o as import('three').Mesh).material===material))return
    if(referenceDraw.has(renderer)){
      // A previously packed GPU index can differ from its CPU array.
      // Restore source order on the first full draw, keeping the source
      // revision stable for lighting and terrain caches.
      const part=facets.get(g)
      if(part)return part(renderer,draw,camera,scene,g,material,o,group)
      const index=g.index,stream=index&&streams.get(index)
      if(index&&stream&&(stream.packed||stream.reset)){
        if(stream.upload!==index.version)stream.source=index.version
        index.clearUpdateRanges();index.needsUpdate=true
        stream.upload=index.version
        stream.packed=stream.reset=false
        stream.eye.resident=stream.shadow.resident=false
        for(let i=0;i<stream.slots.length;i++)stream.slots[i]=stream.locations[i]=i
      }
      return draw.call(renderer,camera,scene,g,material,o,group)
    }
    if(o instanceof SkinnedMesh&&outsidePose(o,camera))return
    if(!group&&(material.transparent||'isInstancedMesh' in o)&&hiddenContents(renderer,scene,camera,o,g,material))return
    const part=facets.get(g)
    if(part)return part(renderer,draw,camera,scene,g,material,o,group)
    const index=g.index,position=g.attributes.position,range=g.drawRange
    const start=range.start,end=index?Math.min(index.count,start+range.count):0
    const stream=index&&streams.get(index)
    const mesh=o as import('three').Mesh
    if(!index||!mesh.isMesh||Array.isArray(mesh.material)||!rigid.has(mesh.material)||group||
      'isInstancedMesh' in o||'isSkinnedMesh' in o||'isBatchedMesh' in o||g.morphAttributes.position||
      !(position instanceof BufferAttribute)||!(position.array instanceof Float32Array)||position.itemSize!==3||position.normalized||
      !(index.array instanceof Uint16Array||index.array instanceof Uint32Array)||index.itemSize!==1||(index.count<4096&&stream)||
      start<0||start%3||end%3||('wireframe' in material&&material.wireframe)){
      if(index&&stream){
        streams.delete(index)
        if(stream.packed||stream.reset||stream.owner!==owner){index.clearUpdateRanges();index.needsUpdate=true}
      }
      return draw.call(renderer,camera,scene,g,material,o,group)
    }
    if(index.count<4096){
      const covered=coverage(renderer,scene,camera,mesh,material)
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld)
      if(!pose.equals(matrix))volume.setFromProjectionMatrix(pose.copy(matrix))
      if(position.count>0&&hiddenPiece(position,covered,volume))return
      return draw.call(renderer,camera,scene,g,material,o,group)
    }
    let s=stream
    if(!s||s.owner!==owner||s.position!==position||s.version!==position.version||s.array!==index.array||s.upload!==index.version){
      const source=sourceVersion(index)!
      const descriptor=Object.getOwnPropertyDescriptor(index,'array')
      if(!descriptor?.configurable||!descriptor.writable){
        if(s){streams.delete(index);index.clearUpdateRanges();index.needsUpdate=true}
        return draw.call(renderer,camera,scene,g,material,o,group)
      }
      // A different renderer or a source edit can leave a packed buffer
      // with an unrelated layout. Replace it on the first nonempty draw.
      const reset=!!s||index.version!==0||index.updateRanges.length>0
      if(reset){index.clearUpdateRanges();index.needsUpdate=true}
      const n=Math.ceil(index.count/span)
      const slots=n<65536?new Uint16Array(n):new Uint32Array(n)
      for(let i=0;i<n;i++)slots[i]=i
      s={array:index.array,position,version:position.version,source,upload:index.version,
        select:blocks(index.array,position),eye:view(),shadow:view(),packed:false,owner,slots,locations:slots.slice(),reset,descriptor}
      streams.set(index,s)
    }
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld)
    const current=material instanceof MeshDepthMaterial?s.shadow:s.eye
    s.select(current,matrix,start,end,coverage(renderer,scene,camera,mesh,material))
    if(!current.count)return
    if(!current.resident)refresh(s,index,current)
    const count=range.count,usage=index.usage
    if(s.packed){
      s.stage=stage
      Object.defineProperty(index,'array',staged)
    }
    const partial=index.updateRanges.length>0&&index.onUploadCallback===BufferAttribute.prototype.onUploadCallback
    g.setDrawRange(current.start,current.count)
    let mask:ReturnType<typeof armLand>
    try{
      // Three reads this hint when it creates or restores the GL buffer.
      // The clipped index stream changes as the camera turns.
      if(usage===StaticDrawUsage)index.setUsage(DynamicDrawUsage)
      mask=armLand(mesh,material,g,s,span,renderer.properties??renderer)
      const result=draw.call(renderer,camera,scene,g,material,o,group)
      if(s.staged&&(!partial||index.updateRanges.length)){
        retainViews(s)
        if(partial)index.clearUpdateRanges()
      }
      // A skipped submission must not lose its pending bytes when the
      // next selection replaces the update range.
      s.reset=!s.staged&&(s.reset||index.updateRanges.length>0)
      if(s.reset)index.clearUpdateRanges()
      return result
    }catch(error){
      index.clearUpdateRanges()
      index.needsUpdate=true
      s.upload=index.version
      s.reset=true
      throw error
    }finally{
      if(mask)mask.sample=undefined
      if(usage===StaticDrawUsage)index.setUsage(usage)
      if(s.packed){
        Object.defineProperty(index,'array',s.descriptor)
        s.stage=s.staged=undefined
      }
      g.setDrawRange(start,count)
    }
  }
}
