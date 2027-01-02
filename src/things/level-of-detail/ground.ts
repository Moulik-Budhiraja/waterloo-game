import {originalGroundEdge} from '../ground-surfaces/vertices.ts'
import {Box3,BufferAttribute,Float32BufferAttribute,Frustum,Matrix4,Mesh,Uint16BufferAttribute,Uint32BufferAttribute,
  Vector3,type BufferGeometry,type Camera} from 'three'

// Read the same rounded triples that Three uses. A staged, interleaved or
// customized attribute must still be read through its own accessors.
function packed(g:BufferGeometry){
  const index=g.index!,p=g.attributes.position,read=BufferAttribute.prototype
  if(!p||Object.getPrototypeOf(p)!==Float32BufferAttribute.prototype||p.itemSize!==3||p.normalized||
    p.getX!==read.getX||p.getY!==read.getY||p.getZ!==read.getZ||
    index.itemSize!==1||index.normalized||index.getX!==read.getX||
    Object.getPrototypeOf(index)!==Uint16BufferAttribute.prototype&&Object.getPrototypeOf(index)!==Uint32BufferAttribute.prototype)return
  const xyz=Object.getOwnPropertyDescriptor(p,'array')?.value,ids=Object.getOwnPropertyDescriptor(index,'array')?.value
  if(xyz instanceof Float32Array&&(ids instanceof Uint16Array||ids instanceof Uint32Array))return {xyz,ids}
}

function enclose(box:Box3,xyz:Float32Array,ids:Uint16Array|Uint32Array,start:number,end:number){
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
  for(let i=start;i<end;i++){
    const j=3*ids[i],a=xyz[j],b=xyz[j+1],c=xyz[j+2]
    x=Math.min(x,a);y=Math.min(y,b);z=Math.min(z,c)
    X=Math.max(X,a);Y=Math.max(Y,b);Z=Math.max(Z,c)
  }
  box.min.set(x,y,z);box.max.set(X,Y,Z)
}

// Preserve the original order and every attribute. Only omit whole runs
// outside an eye clip plane. Shadow and reflection cameras use the source.
export function runs(g:BufferGeometry){
  const index=g.index!,p=g.attributes.position,v=new Vector3(),blocks=[],data=packed(g)
  for(let start=0;start<index.count;start+=768){
    const end=Math.min(start+768,index.count),box=new Box3()
    if(data)enclose(box,data.xyz,data.ids,start,end)
    else for(let i=start;i<end;i++)box.expandByPoint(v.fromBufferAttribute(p,index.getX(i)))
    blocks.push({start,end,box:box.expandByScalar(.5)})
  }
  return blocks
}
export function eyePlanes(eye:Camera){
  return new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
}
export function range(blocks:ReturnType<typeof runs>,eye:Camera,f=eyePlanes(eye)){
  const first=blocks.findIndex(b=>f.intersectsBox(b.box))
  if(first<0)return null
  let last=blocks.length-1
  while(last>first&&!f.intersectsBox(blocks[last].box))last--
  const start=blocks[first].start
  return {start,count:blocks[last].end-start}
}
type Edge=number[][]&{survey?:number[][]}
export function edge(g:BufferGeometry,x:number){
  const {position:p,normal:n,uv}=g.attributes
  const points=new Map<number,number[]>()
  for(let i=0;i<p.count;i++)if(p.getX(i)===x){
    const z=p.getZ(i)
    points.set(z,[x,p.getY(i),z,n.getX(i),n.getY(i),n.getZ(i),uv.getX(i)%1,uv.getY(i)])
  }
  const visible:Edge=[...points.values()].sort((a,b)=>a[2]-b[2])
  const survey=originalGroundEdge(g,x)
  if(survey)visible.survey=survey
  return visible
}
export function compatible(a:Edge,b:Edge){
  // The fine grid can have extra vertices along a coarse facet. Test the
  // union of knots in both directions. Normals are normalized per vertex,
  // so compare them exactly at common knots. Both levels use the very
  // same normal buffer at every extra knot.
  function follows(left:number[][],right:number[][]){
    let i=0
    return left.length>1&&right.length>1&&left.every((row,j)=>{
      if(row.length!==8||!row.every(Number.isFinite)||j&&row[2]<=left[j-1][2])return false
      while(i<right.length&&right[i][2]<row[2])i++
      if(i===right.length)return false
      const end=right[i]
      if(end[2]===row[2])return row.every((x,k)=>x===end[k])
      if(!i)return false
      const start=right[i-1],t=(row[2]-start[2])/(end[2]-start[2])
      return [0,1,6,7].every(k=>Math.abs(row[k]-start[k]-t*(end[k]-start[k]))<1e-6)
    })
  }
  if(!follows(a,b)||!follows(b,a))return false
  if(!a.survey&&!b.survey)return true
  const left=a.survey??a,right=b.survey??b
  return follows(left,right)&&follows(right,left)
}
type Clip={apply(eye:Camera):void,reset():void}
const clips=new WeakMap<Mesh,Clip&Pick<Mesh,'onBeforeRender'|'onAfterRender'>>()
// A depth pass can draw a mesh whose hooks do nothing but shorten its range.
// It has to use the same shorter range, or it hides what the colour pass
// leaves out. Any other hook, under these or around them, gets no answer.
export function eyeClip(mesh:Mesh):Clip|undefined{
  const own=clips.get(mesh)
  if(own&&mesh.onBeforeRender===own.onBeforeRender&&mesh.onAfterRender===own.onAfterRender)return own
}
export function tile(mesh:Mesh,camera:Camera){
  const g=mesh.geometry,blocks=runs(g),before=mesh.onBeforeRender,after=mesh.onAfterRender
  const original={...g.drawRange}
  const selected={enabled:false,span:null as ReturnType<typeof range>}
  function apply(eye:Camera){
    const s=selected.span
    if(eye===camera&&selected.enabled&&s)g.setDrawRange(s.start,s.count)
  }
  function reset(){g.setDrawRange(original.start,original.count)}
  mesh.onBeforeRender=function(...args){
    before.apply(this,args)
    apply(args[2])
  }
  mesh.onAfterRender=function(...args){
    reset()
    after.apply(this,args)
  }
  if(before===Mesh.prototype.onBeforeRender&&after===Mesh.prototype.onAfterRender)
    clips.set(mesh,{apply,reset,onBeforeRender:mesh.onBeforeRender,onAfterRender:mesh.onAfterRender})
  return {selected,update(planes?:Frustum){return selected.span=range(blocks,camera,planes)},dispose(){
    mesh.onBeforeRender=before;mesh.onAfterRender=after
  }}
}
