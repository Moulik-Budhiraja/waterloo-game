import {Vector3} from 'three'
import {cells,span} from './atlas.ts'
import type {Point} from './index.ts'
import {extent,type PageFaces} from './triangles.ts'
import type {Packet} from './scene.ts'

type Part={revision:number[],x0:number,x1:number,y0:number,y1:number,z0:number,z1:number}
export type Saved={
  centre:Point,parts:Map<string,Part>,anchors:Float32Array<ArrayBuffer>,
  values:Uint16Array,receivers?:Uint32Array<ArrayBuffer>
}
export const maxParts=1024
const maxBoxes=768,edge=span/2+32
function same(a:number[],b:number[]){
  if(a.length!==b.length)return false
  for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i]))return false
  return true
}

// A local fallback retains the upward field, heights, normals and part
// revisions. A transferable page also identifies wall and ceiling hits.
export function overlap(centre:Point,old?:Saved,bootstrap=false){
  const parts=new Map<string,Part>()
  let valid=span===cells&&Number.isSafeInteger(centre.x)&&Number.isSafeInteger(centre.z)&&Number.isFinite(centre.y)
  if(!valid||old&&(Math.abs(centre.x-old.centre.x)>=cells||Math.abs(centre.z-old.centre.z)>=cells))old=undefined
  const slots=new Uint16Array(old?edge*edge:0),boxes=new Float64Array(old?maxBoxes*6:0)
  const receivers=bootstrap?new Uint32Array(2*cells*cells):undefined
  const ids=receivers||old?.receivers?new Map<string,number>():undefined
  const output=receivers&&old?new Map<string,number>():ids
  let count=0,saved:Saved|undefined
  function trackRevision({part,revision}:Packet){
    if(!valid)return
    if(!revision||parts.size>=maxParts||parts.has(part)){valid=false;return}
    // Repack the structured clone so the history holds dense numbers.
    parts.set(part,{revision:revision.map(Number),x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity})
  }
  function box(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,slot:number){
    let at=count*6
    if(!slot){
      if(count===maxBoxes)return 0
      slot=++count
      boxes[at]=x0;boxes[at+1]=x1;boxes[at+2]=y0;boxes[at+3]=y1;boxes[at+4]=z0;boxes[at+5]=z1
    }else{
      at=(slot-1)*6
      boxes[at]=Math.min(boxes[at],x0);boxes[at+1]=Math.max(boxes[at+1],x1)
      boxes[at+2]=Math.min(boxes[at+2],y0);boxes[at+3]=Math.max(boxes[at+3],y1)
      boxes[at+4]=Math.min(boxes[at+4],z0);boxes[at+5]=Math.max(boxes[at+5],z1)
    }
    return slot
  }
  // The small-triangle cutoff moves with the camera even for a static
  // instance. Merge nearby changes by the 2 m tile of the first vertex.
  // The box always contains all three vertices, even across tile edges.
  function change(a:Point,b:Point,c:Point){
    if(!valid||count===maxBoxes)return
    const x=Math.floor((a.x-centre.x+edge)/2),z=Math.floor((a.z-centre.z+edge)/2)
    const index=x>=0&&z>=0&&x<edge&&z<edge?z*edge+x:-1
    const slot=box(Math.min(a.x,b.x,c.x),Math.max(a.x,b.x,c.x),Math.min(a.y,b.y,c.y),Math.max(a.y,b.y,c.y),
      Math.min(a.z,b.z,c.z),Math.max(a.z,b.z,c.z),index<0?0:slots[index])
    if(index>=0)slots[index]=slot
  }
  function changed(p:Part){
    if(p.x0<=p.x1)box(p.x0,p.x1,p.y0,p.y1,p.z0,p.z1,0)
  }
  function finish(faces:PageFaces){
    if(!valid)return
    for(const block of faces.blocks){
      const p=parts.get(block.part),v=block.extent??extent(block.positions)
      if(!p){valid=false;return}
      p.x0=Math.min(p.x0,v.x0);p.x1=Math.max(p.x1,v.x1)
      p.y0=Math.min(p.y0,v.y0);p.y1=Math.max(p.y1,v.y1)
      p.z0=Math.min(p.z0,v.z0);p.z1=Math.max(p.z1,v.z1)
      if(!Number.isFinite(p.x0+p.x1+p.y0+p.y1+p.z0+p.z1)){valid=false;return}
    }
    if(receivers){
      let order=0
      for(const id of parts.keys())output!.set(id,order++)
    }
    if(!old)return
    let order=0
    for(const [id,p] of old.parts){
      const next=parts.get(id)
      if(!next||!same(next.revision,p.revision)){changed(p);if(next)changed(next)}
      else ids?.set(id,order)
      order++
    }
    for(const [id,p] of parts)if(!old.parts.has(id))changed(p)
  }
  function key(id:number|undefined,primitive:number,axis:number){
    if(id!==undefined&&Number.isSafeInteger(primitive)&&primitive>=0){
      const n=1+axis+4*(id+maxParts*primitive)
      if(n<=0xffffffff)return n
    }
    return 0
  }
  // Compare against the last page's part order, but record this page's
  // order. A newly visible mesh can shift every subsequent ordinal.
  function receiver(index:number,layer:number,{part,primitive}:{part:string,primitive:number},axis=0){
    const prior=key(ids!.get(part),primitive,axis)
    if(receivers)receivers[index/2+layer-1]=output===ids?prior:key(output!.get(part),primitive,axis)
    return prior
  }
  function reader(anchors:Float32Array,vertical:Vector3[]){
    if(!valid||!old||count===maxBoxes)return
    const prior=old.centre,values=old.values,previous=old.anchors
    const tangent=new Vector3(),bitangent=new Vector3(),dir=new Vector3()
    const rays=new Float64Array(vertical.length*3),bounds=boxes
    const lowest=Math.min(...vertical.map(d=>d.y))-1e-6
    // Downward rays can leave the bottom of the grid. If that plane
    // moved, no geometry in either page may cross it.
    const low=Math.max(centre.y,prior.y)-15.99,high=Math.min(centre.y,prior.y)+35.99
    const recorded=old.receivers
    let clearFloor=!!recorded&&values.length===3*anchors.length
    if(clearFloor&&centre.y!==prior.y){
      for(const p of parts.values())if(p.y0<low)clearFloor=false
      for(const p of old.parts.values())if(p.y0<low)clearFloor=false
    }
    return (point:Vector3,normal:Vector3,data:Uint16Array,k:number,index:number,layer=0,key=0)=>{
      const x=layer?(index/4)%cells+centre.x-prior.x:point.x-prior.x+(cells-1)*.5
      const z=layer?Math.floor(index/(4*cells))+centre.z-prior.z:point.z-prior.z+(cells-1)*.5
      if(!Number.isInteger(x)||!Number.isInteger(z)||x<0||x>=cells||z<0||z>=cells)return false
      // Reuse only the same world rays within both grids. A wall can
      // be a metre away from its original floor sample.
      if(layer){
        if(!key||recorded?.[2*(x+cells*z)+layer-1]!==key||!(Math.abs(normal.lengthSq()-1)<1e-6))return false
        if(!clearFloor||Math.max(Math.abs(point.x-prior.x),Math.abs(point.x-centre.x),
          Math.abs(point.z-prior.z),Math.abs(point.z-centre.z))>(cells-1)*.5)return false
        // Bound the vertical reach of the tilted hemisphere below both
        // upper clipping planes, including the origin offset.
        const rise=normal.y<0?Math.sqrt(Math.max(0,1-normal.y*normal.y)):1
        if(point.y+rise*32.01>high)return false
      }else if(Math.abs(point.y-centre.y)>3||Math.abs(point.y-prior.y)>3||!(normal.y>=.95))return false
      const i=4*(x+cells*z)
      for(let d=0;d<4;d++)if(!Object.is(anchors[index+d],previous[i+d]))return false
      // The shallowest sample has local height sqrt(0.5/64). Bound the
      // effect of the receiver's tilt before testing individual directions.
      const slope=lowest*normal.y-Math.sqrt(Math.max(0,1-normal.y*normal.y))
      let ready=false
      for(let j=0;j<count*6;j+=6){
        // Expand by more than the 2 mm ray offset in every dimension.
        const y1=bounds[j+3]-point.y+.005
        if(!layer&&slope>=0&&y1<0)continue
        const x0=bounds[j]-point.x-.005,x1=bounds[j+1]-point.x+.005
        const z0=bounds[j+4]-point.z-.005,z1=bounds[j+5]-point.z+.005
        const u=Math.max(0,x0,-x1),v=Math.max(0,z0,-z1),distance=Math.sqrt(u*u+v*v)
        if(distance>32.01||slope>=0&&y1<slope*distance)continue
        const y0=bounds[j+2]-point.y-.005
        // Even the shallowest ray must project at least this far onto
        // the receiver normal before reaching the changed box.
        if(layer&&Math.max(x0*normal.x,x1*normal.x)+Math.max(y0*normal.y,y1*normal.y)+
          Math.max(z0*normal.z,z1*normal.z)<lowest*distance-.01)continue
        if(!ready){
          ready=true
          const flat=!layer&&normal.y>.999999
          if(!flat){
            tangent.set(1,0,0).projectOnPlane(normal)
            if(tangent.lengthSq()<1e-6)tangent.set(0,0,1).projectOnPlane(normal)
            tangent.normalize()
            bitangent.crossVectors(normal,tangent)
          }
          for(let l=0;l<vertical.length;l++){
            const ray=vertical[l]
            const d=flat?ray:dir.copy(normal).multiplyScalar(ray.y).addScaledVector(tangent,ray.x).addScaledVector(bitangent,-ray.z)
            d.toArray(rays,3*l)
          }
        }
        for(let l=0;l<rays.length;l+=3){
          const dy=rays[l+1]
          if(dy<0?dy*distance<y0:dy*distance>y1)continue
          const dx=rays[l],dz=rays[l+2]
          if(layer&&((dx<0?dx*distance<x0:dx*distance>x1)||(dz<0?dz*distance<z0:dz*distance>z1)))continue
          if(dx===0&&u>0||dz===0&&v>0||dy===0&&(y0>0||y1<0))continue
          const start=Math.max(0,dx===0?-Infinity:(dx<0?x1:x0)/dx,dy===0?-Infinity:(dy<0?y1:y0)/dy,dz===0?-Infinity:(dz<0?z1:z0)/dz)
          const stop=Math.min(32.01,dx===0?Infinity:(dx<0?x0:x1)/dx,dy===0?Infinity:(dy<0?y0:y1)/dy,dz===0?Infinity:(dz<0?z0:z1)/dz)
          if(start<=stop)return false
        }
      }
      for(let d=0;d<4;d++)data[k+d]=values[i+d+layer*anchors.length]
      return true
    }
  }
  function save(data:Uint16Array,start:number,stride:number,anchors:Float32Array<ArrayBuffer>){
    if(!valid)return
    const values=new Uint16Array(cells*cells*4)
    for(let j=0;j<cells;j++)values.set(data.subarray(start+j*stride,start+j*stride+4*cells),4*j*cells)
    saved={centre,parts,anchors,values,receivers}
  }
  return {trackRevision,change,finish,reader,save,receiver:ids?receiver:undefined,prior:old?.centre,get saved(){return saved}}
}
