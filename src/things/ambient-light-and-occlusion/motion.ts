import {uploadRows} from '../../texture-rows.ts'
import {Matrix4,Vector3,type InstancedMesh,type Mesh,type Object3D,type WebGLRenderer} from 'three'
import {sides,sole} from '../character-animation/rig.ts'
import type {Person} from '../../people.ts'
import {half,span,width,cells,height,type Atlas} from './atlas.ts'
import type {Point} from './index.ts'

export const actors=new WeakMap<Object3D,Person>()
export type Segment={a:Vector3,b:Vector3,r:number}
export function separation(p:Point,segments:Segment[]){
  let d=.24
  const at=new Vector3().copy(p),delta=new Vector3(),v=new Vector3()
  for(const {a,b,r} of segments){
    delta.subVectors(b,a)
    const t=Math.max(0,Math.min(1,v.subVectors(at,a).dot(delta)/(delta.lengthSq()||1)))
    const q=v.copy(a).addScaledVector(delta,t)
    if(q.y>=p.y-.002)d=Math.min(d,Math.hypot(Math.max(0,Math.hypot(q.x-p.x,q.z-p.z)-r),q.y-p.y))
  }
  return d
}

// Rebuild the compact 2 m bins from the live foot and tyre transforms.
// All coordinates are relative to the bin to preserve millimetre precision
// in binary16. Only dirty rows are uploaded, including vacated bins.
const bins=span/2,start=(width+cells)*width
export function moving(atlas:Atlas,people:Person[],vehicles:InstancedMesh[],paws:Mesh[]=[],renderer?:WebGLRenderer){
  const {x,z,data,map}=atlas
  const byCell=new Map<number,Segment[]>(),all:Segment[]=[]
  function add(a:Vector3,b:Vector3,r:number){
    const edge=r+.24
    const left=Math.max(0,Math.floor((Math.min(a.x,b.x)-x-edge)/2)),right=Math.min(bins-1,Math.floor((Math.max(a.x,b.x)-x+edge)/2))
    const top=Math.max(0,Math.floor((Math.min(a.z,b.z)-z-edge)/2)),bottom=Math.min(bins-1,Math.floor((Math.max(a.z,b.z)-z+edge)/2))
    if(left>right||bottom<top)return
    const s={a,b,r}
    all.push(s)
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const k=i+j*bins,items=byCell.get(k)
      if(items)items.push(s)
      else byCell.set(k,[s])
    }
  }
  for(const {bones,model,group} of people){
    if(!model.visible)continue
    for(const side of sides){
      const foot=bones['Foot'+side]
      if(!foot)continue
      foot.updateWorldMatrix(true,false)
      const point=(s:number)=>new Vector3(side==='L'?-.004:.004,-.094,s).applyMatrix4(foot.matrixWorld)
      add(point(sole[0]-.035),point(sole[2]+.035),.053*group.scale.x)
    }
  }
  for(const paw of paws){
    paw.updateWorldMatrix(true,false)
    if(!paw.geometry.boundingBox)paw.geometry.computeBoundingBox()
    const box=paw.geometry.boundingBox!
    const centre=box.getCenter(new Vector3()),size=box.getSize(new Vector3())
    const point=(sign:number)=>new Vector3(centre.x,box.min.y,centre.z+sign*size.z*.18).applyMatrix4(paw.matrixWorld)
    add(point(-1),point(1),.5*size.x*new Vector3().setFromMatrixScale(paw.matrixWorld).x)
  }
  const matrix=new Matrix4()
  for(const mesh of vehicles){
    const {axle,moving}=mesh.geometry.userData.contactAxle as {axle:number,moving:boolean}
    const travel=mesh.geometry.getAttribute('_travel')
    mesh.updateWorldMatrix(true,false)
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld)
      const e=matrix.elements
      if(e[12]<x-3||e[12]>x+span+3||e[14]<z-3||e[14]>z+span+3)continue
      for(const u of [-.776,.776])for(const v of [-axle,axle]){
        // The vehicle shader applies suspension only to detailed wheels,
        // in rear-left, rear-right, front-left, front-right order.
        const height=moving?travel.getComponent(i,(v<0?0:2)+(u<0?0:1)):0
        add(new Vector3(u-.052,height,v).applyMatrix4(matrix),new Vector3(u+.052,height,v).applyMatrix4(matrix),.075)
      }
    }
  }
  let cursor=bins*bins,first=height,end=0
  const write=(k:number,u:number,v:number,w:number,r:number)=>{
    const offset=(start+k)*4
    if(data[offset]===u&&data[offset+1]===v&&data[offset+2]===w&&data[offset+3]===r)return
    const row=Math.floor((start+k)/width)
    first=Math.min(first,row);end=Math.max(end,row+1)
    data[offset]=u;data[offset+1]=v;data[offset+2]=w;data[offset+3]=r
  }
  for(let i=0;i<bins*bins;i++){
    const items=byCell.get(i)
    if(!items){write(i,0,0,0,0);continue}
    const count=Math.min(items.length,Math.floor(((height-width-cells)*width-cursor)/2))
    write(i,half(cursor%width),half(Math.floor(cursor/width)),half(count),0)
    const X=x+2*(i%bins),Z=z+2*Math.floor(i/bins)
    for(let j=0;j<count;j++){
      const {a,b,r}=items[j]
      write(cursor++,half(a.x-X),half(a.y),half(a.z-Z),half(r))
      write(cursor++,half(b.x-X),half(b.y),half(b.z-Z),0)
    }
  }
  if(end>first){
    if(renderer)uploadRows(renderer,map,first,end)
    else map.needsUpdate=true
  }
  return all
}
