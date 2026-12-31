import {sourceVersion} from '../level-of-detail/clip.ts'
import {Grid} from '../../geo.ts'
import {Box3,BufferAttribute,BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute,Matrix4,Mesh,InstancedMesh,Vector3,Object3D,type InterleavedBufferAttribute} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {sampleRoomLight} from '../../lighting.ts'
import type {Terrain} from '../../terrain.ts'
import {liveScene} from '../perception/scene.ts'
import type {Environment} from './index.ts'
import {ground,type Point,type Site} from './local.ts'

export type World={terrain:Terrain,groups:Set<Object3D>,grass:Object3D}
export const worlds=new WeakMap<object,World>()
const identity=new Matrix4()
const cloneBox=Box3.prototype.clone,cloneMatrix=Matrix4.prototype.clone,copyMatrix=Matrix4.prototype.copy

const {getX,getY,getZ}=BufferAttribute.prototype
const {getMatrixAt}=InstancedMesh.prototype
function buffer(a:BufferAttribute){return Object.getOwnPropertyDescriptor(a,'array')?.value}
// Accessor properties can run code on each read. Keep Three's original
// interleaving for those and for subclasses with their own component readers.
function ordinary(a:BufferAttribute,width:number,prototype:object){
  const type=Object.getPrototypeOf(a)
  return (type===BufferAttribute.prototype||type===prototype)&&!Object.hasOwn(a,'getX')&&
    (width===1||!Object.hasOwn(a,'getY')&&!Object.hasOwn(a,'getZ'))&&
    Object.getOwnPropertyDescriptor(a,'itemSize')?.value===width&&
    Object.getOwnPropertyDescriptor(a,'normalized')?.value===false
}
function readable(p:BufferAttribute,i:BufferAttribute){
  return ordinary(p,3,Float32BufferAttribute.prototype)&&ordinary(i,1,Uint16BufferAttribute.prototype)&&
    p.getX===getX&&p.getY===getY&&p.getZ===getZ&&i.getX===getX&&
    buffer(p) instanceof Float32Array&&buffer(i) instanceof Uint16Array
}
// Walking repacks distant bikes, racks and bins even when they stay in
// place. Keep a bounded copy of small, ordinary batches and compare it
// at the first query after an upload. The arrays can still change between
// the survey and that query, even without another version bump.
function repack(mesh:Mesh){
  if(!(mesh instanceof InstancedMesh)||mesh.count<2||!Number.isSafeInteger(mesh.count))return
  const g=mesh.geometry,p=g.attributes.position,i=g.index,m=mesh.instanceMatrix,n=mesh.count
  if(!(p instanceof BufferAttribute)||!i)return
  const standard=()=>mesh.getMatrixAt===getMatrixAt&&p.getX===getX&&p.getY===getY&&p.getZ===getZ&&i.getX===getX&&
    p.itemSize===3&&!p.normalized&&i.itemSize===1&&!i.normalized&&
    buffer(p) instanceof Float32Array&&p.count*3===p.array.length&&buffer(i) instanceof Uint16Array&&i.count===i.array.length&&
    buffer(m) instanceof Float32Array&&m.array.length>=16*n
  if(!standard()||p.array.byteLength+i.array.byteLength+n*64>65536)return
  const vertices=new Float32Array(p.array),indices=new Uint16Array(i.array)
  const poses=m.array.slice(0,16*n),world=mesh.matrixWorld.elements.slice()
  const {start,count}=g.drawRange
  const unchanged=()=>mesh.geometry===g&&g.attributes.position===p&&g.index===i&&g.drawRange.start===start&&g.drawRange.count===count&&
    mesh.instanceMatrix===m&&mesh.count===n&&standard()&&p.array.length===vertices.length&&i.array.length===indices.length&&
    same(world,mesh.matrixWorld.elements)&&same(poses,m.array)&&same(vertices,p.array)&&same(indices,i.array)
  return {vertices,indices,unchanged,readable:()=>readable(p,i)}
}
function same(snapshot:ArrayLike<number>,current:ArrayLike<number>){
  for(let i=0;i<snapshot.length;i++)if(!Object.is(snapshot[i],current[i]))return false
  return true
}

// Keep one integer per triangle reference, shared with the drawing geometry.
// A height bound answers most outdoor queries without touching any vertices.
type Layout={left:number,front:number,cols:number,size:number,top:Float64Array}
type Table={offsets:Uint32Array,ids:Uint16Array|Uint32Array}
type Part=Layout&{pose:Matrix4,table?:Table}
type Batch={vertices:Float32Array,indices:Uint16Array,start:number,end:number,parts:Part[]}
type Hit=((x:number,y:number,z:number)=>boolean)&{repacked?:()=>boolean,batch?:Batch}
type IndexWork={triangles:number}
function index(mesh:Mesh,bounds:Box3,work?:IndexWork,previous?:Batch):Hit{
  const geometry=mesh.geometry,position=geometry.attributes.position,ix=geometry.index
  const repacked=repack(mesh)
  const {start,count}=geometry.drawRange,end=Math.min(ix?.count??position.count,start+count)
  const perInstance=Math.max(0,Math.floor((end-start)/3))
  const {min,max}=bounds
  const spacing=Math.max(4,(max.x-min.x)/128,(max.z-min.z)/128)
  const cell=(n:number)=>Math.floor(n/spacing)
  const left=cell(min.x),front=cell(min.z)
  const cols=cell(max.x)-left+1,rows=cell(max.z)-front+1
  const size=cols*rows,top=new Float64Array(size)
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),matrix=new Matrix4()
  const instances=mesh instanceof InstancedMesh?mesh.count:1
  const transforms:Matrix4[]=[]
  // The terrain and most building batches already store world coordinates.
  // Custom, normalized and interleaved attributes keep their readers.
  const direct=!(mesh instanceof InstancedMesh)&&mesh.matrixWorld.equals(identity)&&
    position instanceof BufferAttribute&&position.itemSize===3&&!position.normalized&&
    position.array instanceof Float32Array&&position.getX===BufferAttribute.prototype.getX&&
    position.getY===BufferAttribute.prototype.getY&&position.getZ===BufferAttribute.prototype.getZ&&
    (!ix||!ix.normalized&&ix.itemSize===1&&ix.getX===BufferAttribute.prototype.getX)
  function raw(v:Vector3,i:number){
    const k=3*i,xyz=position.array
    v.set(xyz[k],xyz[k+1],xyz[k+2])
  }
  function vertex(v:Vector3,i:number){
    if(direct)raw(v,ix?ix.array[i]:i)
    else v.fromBufferAttribute(position,ix?ix.getX(i):i).applyMatrix4(matrix)
  }
  function face(i:number){vertex(a,i);vertex(b,i+1);vertex(c,i+2)}
  // A single batch of racks or benches can surround a whole block.
  // Use each instance box to bound the height of the cells it touches.
  // Only batches with a snapshot can defer indexing. Build from those
  // original vertices and indices even if the live buffers change.
  let footprints:Float64Array|undefined
  let owners:Uint16Array|undefined,batch:Batch|undefined
  function coverage(){
    if(!repacked||!(mesh instanceof InstancedMesh)||perInstance<8||repacked.vertices.length>perInstance*9||
      start<0||!Number.isSafeInteger(start)||!repacked.readable()||
      Object.getPrototypeOf(mesh)!==InstancedMesh.prototype||Object.hasOwn(mesh,'getMatrixAt'))return
    const local=new Box3().setFromArray(repacked.vertices),box=new Box3()
    if(!Number.isFinite(local.min.x+local.min.y+local.min.z+local.max.x+local.max.y+local.max.z))return
    top.fill(-Infinity)
    const poses:Matrix4[]=[]
    let boxes=spacing===4&&perInstance>=32?new Float64Array(4*instances):undefined
    // Separate small fixtures only if their four-metre cells are disjoint.
    // A local 2x2 table then has one owner even at a cell boundary.
    let cells=boxes?new Uint16Array(size):undefined
    const parts:Part[]=[]
    for(let n=0;n<instances;n++){
      const pose=new Matrix4()
      mesh.getMatrixAt(n,pose);pose.premultiply(mesh.matrixWorld)
      const e=pose.elements
      // Only affine transforms keep the extrema at box corners.
      if(e[3]!==0||e[7]!==0||e[11]!==0||e[15]!==1)return
      box.copy(local).applyMatrix4(pose)
      const x0=cell(box.min.x)-left,x1=cell(box.max.x)-left
      const z0=cell(box.min.z)-front,z1=cell(box.max.z)-front
      if(!(0<=x0&&x0<=x1&&x1<cols&&0<=z0&&z0<=z1&&z1<rows))return
      if((x1-x0+1)*(z1-z0+1)>4*perInstance)return
      if(x1-x0>1||z1-z0>1)cells=undefined
      for(let z=z0;z<=z1;z++)for(let k=z*cols+x0;k<=z*cols+x1;k++){
        top[k]=Math.max(top[k],box.max.y)
        if(cells){
          if(cells[k])cells=undefined
          else cells[k]=n+1
        }
      }
      if(cells)parts.push({pose,left:x0+left,front:z0+front,cols:2,size:4,top:new Float64Array(4)})
      if(boxes){
        const {min,max}=box
        if(!(max.x-min.x<=4&&max.z-min.z<=4))boxes=undefined
        else{
          // A tested face shares a four-metre cell with the point, has
          // edges at most four metres per axis and |det| >= 1e-9. Even
          // near cancellation the two weights can move the reconstructed
          // point by less than 1 mm. Leave a full centimetre at the edges.
          boxes[4*n]=min.x-.01;boxes[4*n+1]=max.x+.01
          boxes[4*n+2]=min.z-.01;boxes[4*n+3]=max.z+.01
        }
      }
      poses.push(pose)
    }
    if(boxes&&cells){
      const {vertices,indices}=repacked
      if(previous&&previous.start===start&&previous.end===end&&previous.vertices.length===vertices.length&&
        previous.indices.length===indices.length&&same(previous.vertices,vertices)&&same(previous.indices,indices)){
        for(let n=0;n<instances;n++){
          const old=previous.parts[n]
          if(old?.table&&same(old.pose.elements,parts[n].pose.elements))parts[n]=old
        }
      }
      owners=cells
      batch={vertices,indices,start,end,parts}
    }
    footprints=boxes
    transforms.push(...poses)
    return true
  }
  const deferred=coverage()
  const whole:Layout={left,front,cols,size,top}
  function build(layout=whole,first=0,limit=instances){
    const {left,front,cols,size,top}=layout
    top.fill(-Infinity)
    if(work)work.triangles+=(limit-first)*perInstance
    const offsets=new Uint32Array(size+1)
    // Store each cell rectangle so the second pass can fill
    // contiguous spans without transforming any vertex twice.
    const rectangles=new Uint32Array((limit-first)*perInstance)
    function indexTriangle(id:number,ax:number,ay:number,az:number,bx:number,by:number,bz:number,cx:number,cy:number,cz:number){
      const det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)
      if(Math.abs(det)<1e-9)return
      const x0=cell(Math.min(ax,bx,cx))-left,x1=cell(Math.max(ax,bx,cx))-left
      const z0=cell(Math.min(az,bz,cz))-front,z1=cell(Math.max(az,bz,cz))-front
      // One-based final column reserves zero for a vertical or degenerate face.
      rectangles[id]=x0|((x1+1)<<8)|(z0<<16)|(z1<<24)
      const y=Math.max(ay,by,cy)
      for(let z=z0;z<=z1;z++)for(let k=z*cols+x0;k<=z*cols+x1;k++){
        top[k]=Math.max(top[k],y)
        offsets[k+1]++
      }
    }
    function stage(n:number,xyz:Float32Array|Float64Array,order:Uint16Array|Uint32Array){
      for(let j=0,i=start;j<perInstance;j++,i+=3){
        const p=3*order[i],q=3*order[i+1],r=3*order[i+2]
        indexTriangle((n-first)*perInstance+j,xyz[p],xyz[p+1],xyz[p+2],xyz[q],xyz[q+1],xyz[q+2],xyz[r],xyz[r+1],xyz[r+2])
      }
    }
    const world=deferred&&repacked&&new Float64Array(repacked.vertices.length)
    for(let n=first;n<limit;n++){
      if(world&&repacked){
        // Transform shared vertices once per instance, recycling one
        // double-precision column across the batch.
        const v=repacked.vertices,e=transforms[n].elements
        for(let i=0;i<v.length;i+=3){
          const x=v[i],y=v[i+1],z=v[i+2]
          world[i]=e[0]*x+e[4]*y+e[8]*z+e[12]
          world[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13]
          world[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
        }
        stage(n,world,repacked.indices)
        continue
      }
      if(mesh instanceof InstancedMesh){mesh.getMatrixAt(n,matrix);matrix.premultiply(mesh.matrixWorld)}
      else matrix.copy(mesh.matrixWorld)
      transforms.push(matrix.clone())
      if(direct&&ix){
        const xyz=buffer(position),order=buffer(ix)
        if(xyz instanceof Float32Array&&(order instanceof Uint16Array||order instanceof Uint32Array)){
          stage(n,xyz,order)
          continue
        }
      }
      for(let j=0;j<perInstance;j++){
        face(start+3*j)
        indexTriangle(n*perInstance+j,a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
      }
    }
    for(let i=1;i<=size;i++)offsets[i]+=offsets[i-1]
    return {offsets,rectangles,layout,base:first*perInstance}
  }
  function finish({rectangles,offsets,layout,base}:ReturnType<typeof build>){
    const {size,cols}=layout
    const ids=base+rectangles.length<=65536?new Uint16Array(offsets[size]):new Uint32Array(offsets[size])
    const cursor=offsets.slice()
    for(let i=0;i<rectangles.length;i++){
      const rect=rectangles[i]
      if(!rect)continue
      const x0=rect&255,endX=(rect>>>8)&255,z0=(rect>>>16)&255,z1=rect>>>24
      for(let z=z0;z<=z1;z++)for(let k=z*cols+x0;k<z*cols+endX;k++)ids[cursor[k]++]=base+i
    }
    return {offsets,ids}
  }
  // The terrain often clears every query by height alone. Keep its original
  // rectangles until a cell really needs triangle references, provided they
  // fit in the same space. Never rescan live attributes to finish the table.
  let staged=deferred?undefined:build()
  let data:Table|undefined
  if(staged){
    const {rectangles,offsets}=staged
    const bytes=rectangles.length<=65536?2:4
    if(!direct||rectangles.byteLength>offsets[size]*bytes){
      data=finish(staged)
      staged=undefined
    }
  }
  // Include the edge tolerance of the barycentric test in height rejection.
  const slack=(max.y-min.y)*2e-8+1e-8
  function above(x:number,y:number,z:number,ax:number,ay:number,az:number,bx:number,by:number,bz:number,cx:number,cy:number,cz:number){
    // Two weights at most can be negative by 1e-8 each. Bound that
    // overshoot with room for rounding, using the live heights.
    const scale=1+Math.abs(ay)+Math.abs(by)+Math.abs(cy)
    if(scale<Number.MAX_VALUE/4&&Math.max(ay,by,cy)+scale*1e-7<=y)return false
    const u=bx-ax,v=bz-az,w=cx-ax,t=cz-az,det=u*t-v*w
    const dx=x-ax,dz=z-az
    const r=dx*(t/det)+dz*(-w/det)
    // Even the smallest admissible s must satisfy the final sum test.
    if(r< -1e-8||r-1e-8>1.00000001)return false
    const s=dx*(-v/det)+dz*(u/det)
    if(s< -1e-8||r+s>1.00000001)return false
    return ay+r*(by-ay)+s*(cy-ay)>y
  }
  const hit:Hit=(x,y,z)=>{
    const col=cell(x)-left,row=cell(z)-front
    if(col<0||col>=cols||row<0||row>=rows)return false
    let k=row*cols+col
    if(top[k]+slack<=y)return false
    let table:Table|undefined=data
    if(owners&&batch){
      const n=owners[k]-1
      if(n<0)return false
      const part=batch.parts[n]
      table=part.table??=finish(build(part,n,n+1))
      k=(row+front-part.front)*2+col+left-part.left
      if(part.top[k]+slack<=y)return false
    }else if(!table){
      // The exact cell height can be lower than the instance box.
      table=data=finish(staged??build())
      staged=undefined
      if(top[k]+slack<=y)return false
    }
    const {offsets,ids}=table
    const first=offsets[k],last=offsets[k+1]
    if(first===last)return false
    if(direct&&ix){
      // Re-read dense cells' live buffers on each query. Either reader
      // can replace the other array, so only hold on to ordinary views.
      const xyz=last-first>=8?buffer(position):undefined
      const order=xyz&&buffer(ix)
      const simple=xyz instanceof Float32Array&&ArrayBuffer.isView(xyz)&&
        (order instanceof Uint16Array||order instanceof Uint32Array)&&ArrayBuffer.isView(order)
      const indices=simple?order:undefined,coords=simple?xyz:undefined
      // Inline the same test as above to avoid boxing nine coordinates
      // per face during startup. Keep each index read next to its vertex.
      for(let i=first;i<last;i++){
        const j=start+3*ids[i]
        const p=3*(indices??ix.array)[j],a=coords??position.array,ax=a[p],ay=a[p+1],az=a[p+2]
        const q=3*(indices??ix.array)[j+1],b=coords??position.array,bx=b[q],by=b[q+1],bz=b[q+2]
        const h=3*(indices??ix.array)[j+2],c=coords??position.array,cx=c[h],cy=c[h+1],cz=c[h+2]
        // The height bound cannot reject a triangle with a higher vertex.
        if(ay<=y&&by<=y&&cy<=y){
          const scale=1+Math.abs(ay)+Math.abs(by)+Math.abs(cy)
          if(scale<Number.MAX_VALUE/4&&Math.max(ay,by,cy)+scale*1e-7<=y)continue
        }
        const u=bx-ax,v=bz-az,w=cx-ax,t=cz-az,det=u*t-v*w
        const dx=x-ax,dz=z-az
        // The first weight can exceed 1 by at most the two edge tolerances.
        // Skip division only for a clear miss. Bound rounding by both
        // products because subtracting nearly equal terms can lose precision.
        const a1=dx*t,a2=dz*w,area=Math.abs(det)
        if(Math.abs(a1-a2)>area+(1+Math.abs(a1)+Math.abs(a2)+area)*1e-7)continue
        const r=dx*(t/det)+dz*(-w/det)
        if(r< -1e-8||r-1e-8>1.00000001)continue
        const s=dx*(-v/det)+dz*(u/det)
        if(s< -1e-8||r+s>1.00000001)continue
        if(ay+r*(by-ay)+s*(cy-ay)>y)return true
      }
      return false
    }
    // In-place edits can replace either reader. For ordinary buffers,
    // apply the captured poses in the same order as Vector3.applyMatrix4.
    if(ix&&(repacked?repacked.readable():last-first>=96&&position instanceof BufferAttribute&&readable(position,ix))){
      const xyz=position.array,order=ix.array
      // Cell lists keep the original instance order. A dense row of
      // small fixtures can share a cell without covering the same point.
      // Use their original boxes only while both live buffers still match.
      const boxes=repacked&&footprints&&8*(last-first)>=repacked.vertices.length+repacked.indices.length&&
        ArrayBuffer.isView(xyz)&&ArrayBuffer.isView(order)&&
        same(repacked.vertices,xyz)&&same(repacked.indices,order)?footprints:undefined
      let next=0
      for(let i=first;i<last;i++){
        const id=ids[i],n=instances===1?0:Math.floor(id/perInstance),j=start+3*(id-n*perInstance)
        if(boxes&&id>=next){
          next=(n+1)*perInstance
          const k=n*4
          if(x<boxes[k]||x>boxes[k+1]||z<boxes[k+2]||z>boxes[k+3]){
            while(i+1<last&&ids[i+1]<next)i++
            continue
          }
        }
        const e=transforms[n].elements,p=3*order[j],q=3*order[j+1],r=3*order[j+2]
        const ax=xyz[p],ay=xyz[p+1],az=xyz[p+2],bx=xyz[q],by=xyz[q+1],bz=xyz[q+2],cx=xyz[r],cy=xyz[r+1],cz=xyz[r+2]
        const aw=1/(e[3]*ax+e[7]*ay+e[11]*az+e[15])
        const bw=1/(e[3]*bx+e[7]*by+e[11]*bz+e[15])
        const cw=1/(e[3]*cx+e[7]*cy+e[11]*cz+e[15])
        if(above(x,y,z,
          (e[0]*ax+e[4]*ay+e[8]*az+e[12])*aw,(e[1]*ax+e[5]*ay+e[9]*az+e[13])*aw,(e[2]*ax+e[6]*ay+e[10]*az+e[14])*aw,
          (e[0]*bx+e[4]*by+e[8]*bz+e[12])*bw,(e[1]*bx+e[5]*by+e[9]*bz+e[13])*bw,(e[2]*bx+e[6]*by+e[10]*bz+e[14])*bw,
          (e[0]*cx+e[4]*cy+e[8]*cz+e[12])*cw,(e[1]*cx+e[5]*cy+e[9]*cz+e[13])*cw,(e[2]*cx+e[6]*cy+e[10]*cz+e[14])*cw))return true
      }
      return false
    }
    let previous=-1
    for(let i=first;i<last;i++){
      const id=ids[i],n=instances===1?0:Math.floor(id/perInstance)
      if(n!==previous){matrix.copy(transforms[n]);previous=n}
      face(start+3*(id-n*perInstance))
      if(above(x,y,z,a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z))return true
    }
    return false
  }
  if(repacked)hit.repacked=repacked.unchanged
  if(batch)hit.batch=batch
  return hit
}

type Patch={
  bounds:Box3,hit?:Hit,matrix:Matrix4,mesh:Mesh,
  position:BufferAttribute|InterleavedBufferAttribute,version:number,indices:BufferAttribute|null,order?:number,
  poses?:BufferAttribute,instances:number,count:number,start:number,length:number,glass:boolean,seen:number,owned:boolean
}
function recheck(p:Patch,previous:Hit,work?:IndexWork):Hit{
  return (x,y,z)=>{
    p.hit=previous.repacked?.()?previous:index(p.mesh,p.bounds,work,previous.batch)
    return p.hit(x,y,z)
  }
}
type Entry={node:Object3D,parent:Object3D|null,slot:number,children:number,flat:boolean,world:boolean,patch?:Patch}
// Reset both matrices in place even if a caller edited their elements.
// Keep the renderer dirty flag and preserve the order of Matrix4.copy.
function reset(m:Matrix4){
  if(Matrix4.prototype.copy!==copyMatrix){Matrix4.prototype.copy.call(m,identity);return}
  const e=m.elements
  e[0]=1;e[1]=0;e[2]=0;e[3]=0
  e[4]=0;e[5]=1;e[6]=0;e[7]=0
  e[8]=0;e[9]=0;e[10]=1;e[11]=0
  e[12]=0;e[13]=0;e[14]=0;e[15]=1
}
function plain(node:Object3D){
  return node.updateWorldMatrix===Object3D.prototype.updateWorldMatrix&&node.updateMatrix===Object3D.prototype.updateMatrix&&
    node.traverse===Object3D.prototype.traverse&&node.matrix.compose===Matrix4.prototype.compose&&
    node.matrixWorld.multiplyMatrices===Matrix4.prototype.multiplyMatrices
}
function untransformed(node:Object3D){
  const {position:p,quaternion:q,scale:s}=node
  return node.matrixAutoUpdate&&node.matrixWorldAutoUpdate===true&&
    Object.is(p.x,0)&&Object.is(p.y,0)&&Object.is(p.z,0)&&
    Object.is(q.x,0)&&Object.is(q.y,0)&&Object.is(q.z,0)&&q.w===1&&s.x===1&&s.y===1&&s.z===1
}
export function roofs(groups:Set<Object3D>,ignore?:Object3D,work?:IndexWork){
  const meshes=new Map<Mesh,Patch>(),regions=new Grid<Patch>(32)
  let spareBounds:Box3|undefined,spareMatrix:Matrix4|undefined
  let revision=0,cycle=0,seen=0,rebuild=false
  const d=96/448
  const offsets=[-d,d]
  const cell=(v:number)=>Math.floor(v/regions.size)
  function unchanged(p:Patch,m:Mesh,flat=false){
    const g=m.geometry,position=g.attributes.position
    if(p.position!==position||p.version!==('data' in position?position.data.version:position.version)||
      p.indices!==g.index||p.order!==sourceVersion(g.index)||p.start!==g.drawRange.start||p.length!==g.drawRange.count)return false
    if(m instanceof InstancedMesh){
      if(p.poses!==m.instanceMatrix||p.instances!==m.instanceMatrix.version||p.count!==m.count)return false
    }else if(p.poses)return false
    const glass=Array.isArray(m.material)?m.material.every(v=>v.transparent):m.material.transparent
    return p.glass===glass&&(flat||p.matrix.equals(m.matrixWorld))
  }
  function visit(m:Object3D){
    if(m===ignore||!(m instanceof Mesh)||!m.geometry.attributes.position)return
    const p=meshes.get(m),g=m.geometry,position=g.attributes.position
    if(p?.seen!==cycle)seen++
    if(p&&unchanged(p,m)){p.seen=cycle;return}
    const version='data' in position?position.data.version:position.version
    const poses=m instanceof InstancedMesh?m.instanceMatrix:undefined
    const instances=poses?.version??0,count=m instanceof InstancedMesh?m.count:1
    const glass=Array.isArray(m.material)?m.material.every(v=>v.transparent):m.material.transparent
    const source=m instanceof InstancedMesh?m:g
    if(poses&&(!p||p.position!==position||version!==p.version))g.computeBoundingBox()
    source.computeBoundingBox()
    // A swinging door usually stays in the same broad-phase cells. Replace
    // its bounds and triangle index without re-inserting every city mesh.
    // Only recycle our own copies. A custom clone can return a shared
    // object or run a hook, so always invoke it and keep its result separate.
    const box=source.boundingBox!
    const owned=box.constructor===Box3&&box.clone===cloneBox&&m.matrixWorld.clone===cloneMatrix&&Matrix4.prototype.copy===copyMatrix
    const oldBox=owned&&spareBounds,oldMatrix=owned&&spareMatrix
    if(owned){spareBounds=undefined;spareMatrix=undefined}
    const bounds=(oldBox?oldBox.copy(box):box.clone()).applyMatrix4(m.matrixWorld)
    if(!p||cell(p.bounds.min.x-d)!==cell(bounds.min.x-d)||cell(p.bounds.min.z-d)!==cell(bounds.min.z-d)||
      cell(p.bounds.max.x+d)!==cell(bounds.max.x+d)||cell(p.bounds.max.z+d)!==cell(bounds.max.z+d))rebuild=true
    const matrix=oldMatrix?oldMatrix.copy(m.matrixWorld):m.matrixWorld.clone()
    const indices=g.index,order=sourceVersion(g.index),start=g.drawRange.start,length=g.drawRange.count
    if(p){
      if(p.owned){spareBounds=p.bounds;spareMatrix=p.matrix}
      p.hit=poses&&p.hit?.repacked&&p.poses===poses&&p.instances!==instances&&p.count===count&&
        p.position===position&&p.version===version&&p.indices===indices&&p.order===order&&
        p.owned&&owned&&(p.hit.batch||p.bounds.equals(bounds))?recheck(p,p.hit,work):undefined
      p.bounds=bounds;p.matrix=matrix;p.owned=owned
      p.position=position;p.version=version;p.indices=indices;p.order=order
      p.poses=poses;p.instances=instances;p.count=count;p.glass=glass
      p.start=start;p.length=length;p.seen=cycle
    }else meshes.set(m,{mesh:m,bounds,matrix,owned,hit:undefined,
      position,version,indices,order,poses,instances,count,glass,start,length,seen:cycle})
    revision++
  }
  // Repeated projections usually see the same terrain and building batches.
  // Verify membership, order, transforms and every drawing input before
  // reusing the survey. Custom scene graph hooks retain Three's traversal.
  let roots:Object3D[]=[],entries:Entry[]=[],ready=false
  // Most entries are world-space batches. Check them separately from
  // roots and animated models, and hand a changed pose to Three immediately.
  function worldSpace(row:Entry,node:Object3D){
    if(node.parent!==row.parent||node.children.length!==row.children||row.parent!.children[row.slot]!==node||
      !plain(node))return false
    if(untransformed(node)){
      reset(node.matrix);reset(node.matrixWorld)
      node.matrixWorldNeedsUpdate=true
    }else row.flat=false
    return true
  }
  function stable(){
    if(!ready||groups.size!==roots.length)return false
    let i=0
    for(const root of groups){
      if(root!==roots[i++]||!plain(root))return false
      for(let p=root.parent;p;p=p.parent)if(!plain(p))return false
    }
    let first:Mesh|undefined,changed:Mesh[]|undefined
    for(let j=0;j<entries.length;j++){
      const row=entries[j],node=row.node,patch=row.patch
      if(row.flat){
        if(!worldSpace(row,node))return false
      }else if(node.parent!==row.parent||node.children.length!==row.children||
        row.slot>=0&&row.parent!.children[row.slot]!==node||!plain(node))return false
      if(!row.flat){
        node.updateWorldMatrix(row.slot<0,false)
        if(row.children&&node.matrixWorld.equals(identity)!==row.world)return false
      }
      if(node instanceof Mesh&&node!==ignore&&node.geometry.attributes.position){
        if(!patch)return false
        if(unchanged(patch,node,row.flat))continue
        if(node.geometry.computeBoundingBox!==BufferGeometry.prototype.computeBoundingBox||
          node instanceof InstancedMesh&&node.computeBoundingBox!==InstancedMesh.prototype.computeBoundingBox)return false
        if(!first)first=node
        else (changed??=[]).push(node)
      }else if(patch)return false
    }
    if(first)visit(first)
    if(changed)for(const mesh of changed)visit(mesh)
    return true
  }
  function survey(){
    ready=false
    roots=[...groups];entries=[]
    seen=0
    cycle++
    for(const root of groups){
      root.updateWorldMatrix(true,true)
      root.traverse(node=>{
        visit(node)
        const parent=node.parent,slot=node===root?-1:parent?.children.indexOf(node)??-1
        const world=node.matrixWorld.equals(identity)
        entries.push({node,parent,slot,world,children:node.children.length,
          flat:slot>=0&&world&&parent!.matrixWorld.equals(identity)&&untransformed(node),
          patch:node instanceof Mesh&&node.geometry.attributes.position&&node!==ignore?meshes.get(node):undefined})
      })
    }
    if(seen<meshes.size)for(const [m,p] of meshes)if(p.seen!==cycle){meshes.delete(m);revision++;rebuild=true}
    ready=entries.every(e=>plain(e.node))
  }
  function sync(){
    if(!stable())survey()
    if(rebuild){
      regions.cells.clear()
      for(const p of meshes.values()){
        const {min,max}=p.bounds
        regions.addBox(p,[min.x,min.z,max.x,max.z],d)
      }
      rebuild=false
    }
    return revision
  }
  // Every offset uses the same central bounds and clearance.
  function probe(candidates:Patch[],x:number,y:number,z:number,px:number,pz:number){
    let clear=0
    for(let i=0;i<candidates.length;i++){
      const p=candidates[i],{min,max}=p.bounds
      if(max.y<=y||x+d<min.x||x-d>max.x||z+d<min.z||z-d>max.z)continue
      if((p.hit??=index(p.mesh,p.bounds,work))(px,y,pz)){
        if(!p.glass)return 2
        clear=1
      }
    }
    return clear
  }
  function sample({x,y,z}:Point){
    const candidates=regions.at(x,z),height=y+.35
    if(candidates){
      const centre=probe(candidates,x,height,z,x,z)
      if(centre)for(const a of offsets){
        if(!probe(candidates,x,height,z,x+a,z))continue
        for(const b of offsets)if(probe(candidates,x,height,z,x,z+b)&&probe(candidates,x,height,z,x+a,z+b))
          return {exposure:'covered' as const,clearSky:centre===1}
      }
    }
    return {exposure:'open' as const,clearSky:true}
  }
  return {sync,sample,evict(){for(const p of meshes.values())p.hit=undefined},stop(){
    ready=false;entries=[];roots=[];meshes.clear();regions.cells.clear()
    spareBounds=undefined;spareMatrix=undefined
  }}
}
function roomSite(p:Point,r:Room,withSurface:boolean){
  const {x,y,z}=p,building=r.l.b.id,level=r.level
  const i=Math.floor(2*p.x),j=Math.floor(2*p.z)
  if(!withSurface)return
  const surface='room/'+building+'/'+level+'/'+i+'/'+j
  return {x,y,z,surface,enclosure:{exposure:'inside' as const}}
}
export function roomPoint(p:Point,r?:Room):Point{
  return r?roomSite(p,r,true)!:{x:p.x,y:p.y,z:p.z}
}
function atlas(ctx:Context,r:Room,p:Point){
  const image=ctx.gfx.lights.maps.get(r.l.b.id+'_'+r.level)?.sampler.value.image
  if(!(image instanceof HTMLImageElement))return 0
  const [x,z]=r.toRoom([p.x,p.z]),[u,v,U,V]=r.bounds
  return sampleRoomLight(image,(x-u)/(U-u),(z-v)/(V-v))
}
export function geometry(ctx:Context,w:World){
  const roof=roofs(w.groups,w.grass)
  // A line to the sun or a lamp can cross land that is not loaded. No terrain
  // is drawn there, so it blocks nothing until its page arrives.
  const loaded:Context=Object.create(ctx,{ground:{value:Object.create(ctx.ground,{
    at:{value:(x:number,z:number)=>ctx.ground.known(x,z)?ctx.ground.at(x,z):-Infinity}
  })}})
  const hits=(a:Point,b:Point)=>liveScene(loaded,ctx.clock.current()).hits(a,b)
  function indoor(r:Room,p:Point,shelterOnly:boolean):Site|undefined{
    if(p.y<r.y-.05||p.y>=r.y+r.h)return
    if(!r.inside(...r.toRoom([p.x,p.z]))){
      // Read live coordinates and room fields in order, but skip building
      // a surface string when a ground key can never match it.
      const id=p.surface
      const key=roomSite(p,r,typeof id==='string'&&id.startsWith('room/'))?.surface
      if(!key||id!==key)return
    }
    if(shelterOnly)return {exposure:'inside'}
    return {exposure:'inside',surface:roomPoint(p,r).surface,light:atlas(ctx,r,p)}
  }
  function locate(p:Point,shelterOnly:boolean):Site{
    for(const base of ctx.rooms.live.values()){
      const layers=base.layers
      if(layers){
        for(const r of layers){
          const result=indoor(r,p,shelterOnly)
          if(result)return result
        }
      }else{
        const result=indoor(base,p,shelterOnly)
        if(result)return result
      }
    }
    const {x,y,z}=p
    // During travel the old terrain can still be on screen after its
    // height page has retired. Sky lighting still needs the current weather.
    if(!w.terrain.tiles.has(Math.floor(x/256)+'_'+Math.floor(z/256))||!ctx.ground.known(x,z))
      return {exposure:'unknown'}
    const cover=roof.sample(p)
    // Drops and roots already carry a surface. The live shelter test is
    // identical, but needs neither the ground label nor the lamp field.
    if(shelterOnly)return cover
    const height=ctx.ground.at(x,z)
    return {...cover,surface:Math.abs(y-height)<=.65?ground(x,z):undefined,
      light:ctx.gfx.air.illumination(x,z)*ctx.gfx.air.twilight.value}
  }
  function shadow(p:Point,[east,up,south]:Environment['sun']){
    const {x,y,z}=p
    return up>0&&y>=ctx.ground.at(x,z)-.1&&
      hits({...p,y:y+.12},{x:x+east*40,y:y+.12+up*40,z:z+south*40}).some(h=>h.kind!=='clear'&&h.kind!=='open')
  }
  return {site:(p:Point)=>locate(p,false),shelter:(p:Point)=>locate(p,true),
    shadow,hits,version:roof.sync,evict:roof.evict,stop:roof.stop}
}
