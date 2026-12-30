import {uploadRows} from '../../texture-rows.ts'
import {Matrix4,Vector3,type InstancedMesh,type Mesh,type Object3D,type WebGLRenderer} from 'three'
import {sole} from '../character-animation/rig.ts'
import type {Person} from '../../people.ts'
import {half,span,width,cells,height,type Atlas} from './atlas.ts'
import type {Point} from './index.ts'

export const actors=new WeakMap<Object3D,Person>()
export type Segment={a:Vector3,b:Vector3,r:number}
export function separation(p:Point,segments:Segment[]){
  let d=.24
  for(const {a,b,r} of segments){
    const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
    const t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y+(p.z-a.z)*z)/(x*x+y*y+z*z||1)))
    const elevation=a.y+y*t
    if(elevation>=p.y-.002)d=Math.min(d,Math.hypot(Math.max(0,Math.hypot(a.x+x*t-p.x,a.z+z*t-p.z)-r),elevation-p.y))
  }
  return d
}

// Rebuild the compact 2 m bins from the live foot and tyre transforms.
// All coordinates are relative to the bin to preserve millimetre precision
// in binary16. Only dirty rows are uploaded, including vacated bins.
const bins=span/2,start=(width+cells)*width
export function contactWriter(){
  const byCell:Segment[][]=[],counts=new Uint32Array(bins*bins)
  const matrix=new Matrix4()
  const centre=new Vector3(),size=new Vector3(),scale=new Vector3()
  // Don't overwrite the current CPU sample until the next upload succeeds.
  const buffers=[{pool:[] as Segment[],all:[] as Segment[]},{pool:[] as Segment[],all:[] as Segment[]}]
  let next=0
  return (atlas:Atlas,people:Person[],vehicles:InstancedMesh[],paws:Mesh[],renderer?:WebGLRenderer)=>{
    const {x,z}=atlas
    const {pool,all}=buffers[next]
    let used=0
    counts.fill(0)
    function segment(){
      return pool[used]??={a:new Vector3(),b:new Vector3(),r:0}
    }
    function add(s:Segment,r:number){
      const {a,b}=s,edge=r+.24
      const left=Math.max(0,Math.floor((Math.min(a.x,b.x)-x-edge)/2)),right=Math.min(bins-1,Math.floor((Math.max(a.x,b.x)-x+edge)/2))
      const top=Math.max(0,Math.floor((Math.min(a.z,b.z)-z-edge)/2)),bottom=Math.min(bins-1,Math.floor((Math.max(a.z,b.z)-z+edge)/2))
      if(left>right||bottom<top)return
      s.r=r
      all[used++]=s
      for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
        const k=i+j*bins,items=byCell[k]??=[]
        items[counts[k]++]=s
      }
    }
    for(const {bones,model,group} of people){
      if(!model.visible)continue
      for(let side=0;side<2;side++){
        const foot=side?bones.FootR:bones.FootL
        if(!foot)continue
        foot.updateWorldMatrix(true,false)
        const s=segment(),dx=side ? .004 : -.004
        s.a.set(dx,-.094,sole[0]-.035).applyMatrix4(foot.matrixWorld)
        s.b.set(dx,-.094,sole[2]+.035).applyMatrix4(foot.matrixWorld)
        add(s,.053*group.scale.x)
      }
    }
    for(const paw of paws){
      paw.updateWorldMatrix(true,false)
      if(!paw.geometry.boundingBox)paw.geometry.computeBoundingBox()
      const box=paw.geometry.boundingBox!,s=segment()
      box.getCenter(centre);box.getSize(size)
      s.a.set(centre.x,box.min.y,centre.z-size.z*.18).applyMatrix4(paw.matrixWorld)
      s.b.set(centre.x,box.min.y,centre.z+size.z*.18).applyMatrix4(paw.matrixWorld)
      add(s,.5*size.x*scale.setFromMatrixScale(paw.matrixWorld).x)
    }
    for(const mesh of vehicles){
      const {axle,moving}=mesh.geometry.userData.contactAxle as {axle:number,moving:boolean}
      const travel=mesh.geometry.getAttribute('_travel')
      mesh.updateWorldMatrix(true,false)
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld)
        const e=matrix.elements
        if(e[12]<x-3||e[12]>x+span+3||e[14]<z-3||e[14]>z+span+3)continue
        for(let side=0;side<2;side++)for(let end=0;end<2;end++){
          const s=segment(),u=side ? .776 : -.776,v=end?axle:-axle
          // The vehicle shader applies suspension only to detailed wheels,
          // in rear-left, rear-right, front-left, front-right order.
          const height=moving?travel.getComponent(i,(v<0?0:2)+side):0
          s.a.set(u-.052,height,v).applyMatrix4(matrix)
          s.b.set(u+.052,height,v).applyMatrix4(matrix)
          add(s,.075)
        }
      }
    }
    pack(atlas,byCell,counts,renderer)
    all.length=used
    next^=1
    return all
  }
}

// Standalone probes keep ownership of their returned segment list.
export function moving(atlas:Atlas,people:Person[],vehicles:InstancedMesh[],paws:Mesh[]=[],renderer?:WebGLRenderer){
  return contactWriter()(atlas,people,vehicles,paws,renderer)
}

function pack(atlas:Atlas,byCell:Segment[][],counts:Uint32Array,renderer?:WebGLRenderer){
  const {x,z,data,map}=atlas
  let cursor=bins*bins,first=height,end=0
  function write(k:number,u:number,v:number,w:number,r:number){
    const offset=(start+k)*4
    let changed=false
    // One conversion site lets V8 inline Three's half-float conversion
    // without allocating temporary numbers for the contact coordinates.
    for(let c=0;c<4;c++){
      const n=half(c===0?u:c===1?v:c===2?w:r)
      if(data[offset+c]!==n){data[offset+c]=n;changed=true}
    }
    if(changed){
      const row=Math.floor((start+k)/width)
      first=Math.min(first,row);end=Math.max(end,row+1)
    }
  }
  for(let i=0;i<counts.length;i++){
    if(!counts[i]){
      const k=(start+i)*4
      if(data[k]||data[k+1]||data[k+2]||data[k+3])write(i,0,0,0,0)
      continue
    }
    const items=byCell[i],count=Math.min(counts[i],Math.floor(((height-width-cells)*width-cursor)/2))
    write(i,cursor%width,Math.floor(cursor/width),count,0)
    const X=x+2*(i%bins),Z=z+2*Math.floor(i/bins)
    for(let j=0;j<count;j++){
      const {a,b,r}=items[j]
      write(cursor++,a.x-X,a.y,a.z-Z,r)
      write(cursor++,b.x-X,b.y,b.z-Z,0)
    }
  }
  if(end>first){
    if(renderer)uploadRows(renderer,map,first,end)
    else map.needsUpdate=true
  }
}
