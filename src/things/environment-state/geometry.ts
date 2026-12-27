import {sourceVersion} from '../level-of-detail/clip.ts'
import {Grid} from '../../geo.ts'
import {Box3,BufferAttribute,BufferGeometry,Matrix4,Mesh,InstancedMesh,Vector3,Object3D,type InterleavedBufferAttribute} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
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
  return ()=>mesh.geometry===g&&g.attributes.position===p&&g.index===i&&g.drawRange.start===start&&g.drawRange.count===count&&
    mesh.instanceMatrix===m&&mesh.count===n&&standard()&&p.array.length===vertices.length&&i.array.length===indices.length&&
    same(world,mesh.matrixWorld.elements)&&same(poses,m.array)&&same(vertices,p.array)&&same(indices,i.array)
}
function same(snapshot:ArrayLike<number>,current:ArrayLike<number>){
  for(let i=0;i<snapshot.length;i++)if(!Object.is(snapshot[i],current[i]))return false
  return true
}

// Keep one integer per triangle reference, shared with the drawing geometry.
// A height bound answers most outdoor queries without touching any vertices.
type Hit=((x:number,y:number,z:number)=>boolean)&{repacked?:()=>boolean}
function index(mesh:Mesh,bounds:Box3):Hit{
  const geometry=mesh.geometry,position=geometry.attributes.position,ix=geometry.index
  const repacked=repack(mesh)
  const {start,count}=geometry.drawRange,end=Math.min(ix?.count??position.count,start+count)
  const perInstance=Math.max(0,Math.floor((end-start)/3))
  const {min,max}=bounds
  const spacing=Math.max(4,(max.x-min.x)/128,(max.z-min.z)/128)
  const cell=(n:number)=>Math.floor(n/spacing)
  const left=cell(min.x),front=cell(min.z)
  const cols=cell(max.x)-left+1,rows=cell(max.z)-front+1
  const size=cols*rows,top=new Float64Array(size).fill(-Infinity)
  const offsets=new Uint32Array(size+1)
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),matrix=new Matrix4()
  const instances=mesh instanceof InstancedMesh?mesh.count:1
  const transforms:Matrix4[]=[]
  // The terrain and most building batches already store world coordinates.
  // Custom, normalized, interleaved and instanced attributes keep their readers.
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
  // Store the cell rectangle temporarily, so the second pass can fill
  // contiguous spans without transforming any vertex twice.
  const rectangles=new Uint32Array(instances*perInstance)
  for(let n=0;n<instances;n++){
    if(mesh instanceof InstancedMesh){mesh.getMatrixAt(n,matrix);matrix.premultiply(mesh.matrixWorld)}
    else matrix.copy(mesh.matrixWorld)
    transforms.push(matrix.clone())
    for(let j=0;j<perInstance;j++){
      face(start+3*j)
      const det=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)
      if(Math.abs(det)<1e-9)continue
      const x0=cell(Math.min(a.x,b.x,c.x))-left,x1=cell(Math.max(a.x,b.x,c.x))-left
      const z0=cell(Math.min(a.z,b.z,c.z))-front,z1=cell(Math.max(a.z,b.z,c.z))-front
      // One-based final column reserves zero for a vertical or degenerate face.
      rectangles[n*perInstance+j]=x0|((x1+1)<<8)|(z0<<16)|(z1<<24)
      const y=Math.max(a.y,b.y,c.y)
      for(let z=z0;z<=z1;z++)for(let k=z*cols+x0;k<=z*cols+x1;k++){
        top[k]=Math.max(top[k],y)
        offsets[k+1]++
      }
    }
  }
  for(let i=1;i<=size;i++)offsets[i]+=offsets[i-1]
  const ids=new Uint32Array(offsets[size]),cursor=offsets.slice()
  for(let i=0;i<rectangles.length;i++){
    const rect=rectangles[i]
    if(!rect)continue
    const x0=rect&255,endX=(rect>>>8)&255,z0=(rect>>>16)&255,z1=rect>>>24
    for(let z=z0;z<=z1;z++)for(let k=z*cols+x0;k<z*cols+endX;k++)ids[cursor[k]++]=i
  }
  // Include the edge tolerance of the barycentric test in height rejection.
  const slack=(max.y-min.y)*2e-8+1e-8
  function above(x:number,y:number,z:number){
    // Two weights at most can be negative by 1e-8 each. Bound that
    // overshoot with room for rounding, using the live heights.
    const scale=1+Math.abs(a.y)+Math.abs(b.y)+Math.abs(c.y)
    if(scale<Number.MAX_VALUE/4&&Math.max(a.y,b.y,c.y)+scale*1e-7<=y)return false
    const u=b.x-a.x,v=b.z-a.z,w=c.x-a.x,t=c.z-a.z,det=u*t-v*w
    const dx=x-a.x,dz=z-a.z
    const r=dx*(t/det)+dz*(-w/det)
    // Even the smallest admissible s must satisfy the final sum test.
    if(r< -1e-8||r-1e-8>1.00000001)return false
    const s=dx*(-v/det)+dz*(u/det)
    if(s< -1e-8||r+s>1.00000001)return false
    return a.y+r*(b.y-a.y)+s*(c.y-a.y)>y
  }
  const hit:Hit=(x,y,z)=>{
    const col=cell(x)-left,row=cell(z)-front
    if(col<0||col>=cols||row<0||row>=rows)return false
    const k=row*cols+col
    if(top[k]+slack<=y)return false
    const first=offsets[k],last=offsets[k+1]
    if(first===last)return false
    // World-space batches have a single transform. Keep live index and
    // vertex reads interleaved even when the buffers change in place.
    if(direct&&ix){
      matrix.copy(transforms[0])
      for(let i=first;i<last;i++){
        const j=start+3*ids[i]
        raw(a,ix.array[j]);raw(b,ix.array[j+1]);raw(c,ix.array[j+2])
        if(above(x,y,z))return true
      }
      return false
    }
    let previous=-1
    for(let i=first;i<last;i++){
      const id=ids[i],n=instances===1?0:Math.floor(id/perInstance)
      if(n!==previous){matrix.copy(transforms[n]);previous=n}
      face(start+3*(id-n*perInstance))
      if(above(x,y,z))return true
    }
    return false
  }
  if(repacked)hit.repacked=repacked
  return hit
}

type Patch={
  bounds:Box3,hit?:Hit,matrix:Matrix4,mesh:Mesh,
  position:BufferAttribute|InterleavedBufferAttribute,version:number,indices:BufferAttribute|null,order?:number,
  poses?:BufferAttribute,instances:number,count:number,start:number,length:number,glass:boolean,seen:number,owned:boolean
}
function recheck(p:Patch,previous:Hit):Hit{
  return (x,y,z)=>{
    p.hit=previous.repacked?.()?previous:index(p.mesh,p.bounds)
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
export function roofs(groups:Set<Object3D>,ignore?:Object3D){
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
        p.owned&&owned&&p.bounds.equals(bounds)?recheck(p,p.hit):undefined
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
  function sample({x,y,z}:Point){
    const candidates=regions.at(x,z)
    function hit(px:number,pz:number){
      let clear=0
      if(candidates)for(const p of candidates){
        const {min,max}=p.bounds
        if(max.y<=y+.35||x+d<min.x||x-d>max.x||z+d<min.z||z-d>max.z)continue
        if((p.hit??=index(p.mesh,p.bounds))(px,y+.35,pz)){
          if(!p.glass)return 2
          clear=1
        }
      }
      return clear
    }
    const centre=hit(x,z)
    if(centre)for(const a of offsets){
      if(!hit(x+a,z))continue
      for(const b of offsets)if(hit(x,z+b)&&hit(x+a,z+b))return {exposure:'covered' as const,clearSky:centre===1}
    }
    return {exposure:'open' as const,clearSky:true}
  }
  return {sync,sample,evict(){for(const p of meshes.values())p.hit=undefined},stop(){
    ready=false;entries=[];roots=[];meshes.clear();regions.cells.clear()
    spareBounds=undefined;spareMatrix=undefined
  }}
}
export function roomPoint(p:Point,r?:Room):Point{
  if(!r)return {x:p.x,y:p.y,z:p.z}
  return {x:p.x,y:p.y,z:p.z,surface:'room/'+r.l.b.id+'/'+r.level+'/'+Math.floor(2*p.x)+'/'+Math.floor(2*p.z),enclosure:{exposure:'inside'}}
}
const atlases=new WeakMap<object,ImageData>()
function atlas(ctx:Context,r:Room,p:Point){
  const image=ctx.gfx.lights.maps.get(r.l.b.id+'_'+r.level)?.sampler.value.image
  if(!(image instanceof HTMLImageElement))return 0
  let pixels=atlases.get(image)
  if(!pixels){
    const canvas=document.createElement('canvas')
    canvas.width=image.width;canvas.height=image.height
    const g=canvas.getContext('2d')!
    g.drawImage(image,0,0)
    pixels=g.getImageData(0,0,image.width,image.height)
    atlases.set(image,pixels)
  }
  const [x,z]=r.toRoom([p.x,p.z]),[u,v,U,V]=r.bounds
  const i=Math.floor((x-u)/(U-u)*pixels.width),j=Math.floor((z-v)/(V-v)*pixels.height)
  return (pixels.data[(j*pixels.width+i)*4]??0)/255
}
export function geometry(ctx:Context,w:World){
  const roof=roofs(w.groups,w.grass)
  // A line to the sun or a lamp can cross land that is not loaded. No terrain
  // is drawn there, so it blocks nothing until its page arrives.
  const loaded:Context=Object.create(ctx,{ground:{value:Object.create(ctx.ground,{
    at:{value:(x:number,z:number)=>ctx.ground.known(x,z)?ctx.ground.at(x,z):-Infinity}
  })}})
  const hits=(a:Point,b:Point)=>liveScene(loaded,ctx.clock.current()).hits(a,b)
  function site(p:Point):Site{
    for(const base of ctx.rooms.live.values())for(const r of base.layers??[base]){
      if(p.y<r.y-.05||p.y>=r.y+r.h)continue
      if(!r.inside(...r.toRoom([p.x,p.z]))&&p.surface!==roomPoint(p,r).surface)continue
      return {exposure:'inside',surface:roomPoint(p,r).surface,light:atlas(ctx,r,p)}
    }
    const {x,y,z}=p
    // During travel the old terrain can still be on screen after its
    // height page has retired. Sky lighting still needs the current weather.
    if(!w.terrain.tiles.has(Math.floor(x/256)+'_'+Math.floor(z/256))||!ctx.ground.known(x,z))
      return {exposure:'unknown'}
    const cover=roof.sample(p)
    const height=ctx.ground.at(x,z)
    return {...cover,surface:Math.abs(y-height)<=.65?ground(x,z):undefined,
      light:ctx.gfx.air.illumination(x,z)*ctx.gfx.air.twilight.value}
  }
  function shadow(p:Point,[east,up,south]:Environment['sun']){
    const {x,y,z}=p
    return up>0&&y>=ctx.ground.at(x,z)-.1&&
      hits({...p,y:y+.12},{x:x+east*40,y:y+.12+up*40,z:z+south*40}).some(h=>h.kind!=='clear'&&h.kind!=='open')
  }
  return {site,shadow,hits,version:roof.sync,evict:roof.evict,stop:roof.stop}
}
