import {Vector3} from 'three'
import type {Face} from './trace.ts'
import type {Point} from './index.ts'
import {capacity,cursor,type PageFaces} from './triangles.ts'

// Clipping may change which cell first reports a tie. If two triangles can
// share both tie breakers, preserve the original discovery order as well.
function orderedParts(faces:PageFaces){
  const last=new Map<string,number>()
  for(const {part,first,indices} of faces.blocks){
    const prior=last.get(part)
    if(prior!==undefined&&first<=prior)return false
    last.set(part,first+3*indices[indices.length-1])
  }
  return true
}

// Keep the original metre cells and DDA order. Only store the occupied
// height interval of each column and coalesce consecutive triangle IDs.
export function indexFaces(faces:Face[]|PageFaces,centre:Point,radius:number,scratch?:{words:Uint32Array,octants:Uint8Array}){
  const w=radius*2,h=56,X=centre.x-radius,Z=centre.z-radius,Y=centre.y-16
  const plain=Array.isArray(faces)?faces:undefined,blocks=Array.isArray(faces)?undefined:faces.blocks
  const lower=new Uint8Array(w*w).fill(h),upper=new Uint8Array(w*w),base=new Int32Array(w*w)
  const a=new Vector3(),b=a.clone(),c=a.clone()
  const edge=new Vector3(),span=edge.clone(),n=edge.clone()
  const read=cursor()
  const get=(id:number)=>blocks?read(blocks[Math.floor(id/capacity)],id%capacity*5):plain![id]
  const maxId=blocks?blocks.length*capacity:faces.length
  // A typical page fits each run and its octant mask in a single word.
  // Keep the separate mask for larger scenes and object-based probes.
  const canPack=!!blocks&&maxId<=1<<21,wideBits=Math.min(8,Math.clz32(maxId-1))
  let countMask=canPack?7:(1<<wideBits)-1,needed=0
  const blockBits=Math.log2(capacity),clip=!Array.isArray(faces)&&orderedParts(faces)
  let heads:Uint32Array,links:Uint32Array,octants:Uint8Array|undefined,previous=0
  // Both arrays use odd words only. On an atlas these are the BA channels,
  // free between resolving floor contacts and writing the two volumes.
  function insert(id:number,pass:number){
    const xMin=Math.min(a.x,b.x,c.x)-X,xMax=Math.max(a.x,b.x,c.x)-X
    const yMin=Math.min(a.y,b.y,c.y)-Y,yMax=Math.max(a.y,b.y,c.y)-Y
    const zMin=Math.min(a.z,b.z,c.z)-Z,zMax=Math.max(a.z,b.z,c.z)-Z
    const x0=Math.max(0,Math.floor(xMin)),x1=Math.min(w-1,Math.floor(xMax))
    const y0=Math.max(0,Math.floor(yMin)),y1=Math.min(h-1,Math.floor(yMax))
    const z0=Math.max(0,Math.floor(zMin)),z1=Math.min(w-1,Math.floor(zMax))
    if(y0>y1)return
    if(pass===0){
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        const column=z*w+x
        lower[column]=Math.min(lower[column],y0)
        upper[column]=Math.max(upper[column],y1+1)
      }
      return
    }
    n.crossVectors(edge.subVectors(b,a),span.subVectors(c,a))
    const half=(Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z))*.50001
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){
      const fixed=(y+Y+.5-a.y)*n.y+(z+Z+.5-a.z)*n.z
      for(let x=x0;x<=x1;x++){
        if(Math.abs(fixed+(x+X+.5-a.x)*n.x)>half)continue
        const cell=base[z*w+x]+2*y
        if(pass===1){
          if(!(id&countMask)||heads[previous+cell]!==id){heads[cell]+=2;needed+=2}
          heads[previous+cell]=id+1
        }else{
          // An even offset marks an empty list. Once the cell has a run,
          // its last ID is already in the link, so pass two can reuse the
          // space that held the previous IDs for the counting pass.
          const j=heads[cell]
          if((j&1)&&(id&mask)&&((links[j-2]&wordMask)>>>bits)===id-1){
            links[j-2]+=(1<<bits)+1
          }else{
            links[j|1]=id<<bits
            heads[cell]=(j|1)+2
          }
          // Include both sides of each midplane at seams.
          const sides=(xMax<x+.49999?0x55:xMin>x+.50001?0xaa:255)&
            (yMax<y+.49999?0x33:yMin>y+.50001?0xcc:255)&(zMax<z+.49999?0x0f:zMin>z+.50001?0xf0:255)
          const at=heads[cell]-2
          if(octants)octants[at>>1]|=sides
          else links[at]|=sides<<24
        }
      }
    }
  }
  function build(pass:number){
    if(blocks){
      for(let k=0;k<blocks.length;k++){
        const {indices:ix,positions:v}=blocks[k]
        let id=k*capacity
        for(let i=0;i<ix.length;i+=5){
          a.fromArray(v,3*ix[i]);b.fromArray(v,3*ix[i+1]);c.fromArray(v,3*ix[i+2])
          insert(id++,pass)
        }
      }
    }else{
      for(let id=0;id<plain!.length;id++){
        const f=plain![id]
        a.copy(f.a);b.copy(f.b);c.copy(f.c)
        insert(id,pass)
      }
    }
  }
  build(0)
  previous=2
  for(let i=0;i<base.length;i++){
    base[i]=previous+1-2*lower[i]
    previous+=2*Math.max(0,upper[i]-lower[i])
  }
  heads=scratch&&scratch.words.length>=previous*2?scratch.words:new Uint32Array(previous*2)
  build(1)
  // Dense, overlapping sheets can have very long runs. Recount with the
  // wide format if shorter runs would force a separate link allocation.
  const packed=canPack&&previous+needed<=heads.length
  const bits=packed?3:wideBits,mask=(1<<bits)-1,wordMask=packed?0xffffff:0xffffffff
  if(canPack&&!packed){
    for(let i=1;i<previous*2;i+=2)heads[i]=0
    countMask=mask;needed=0
    build(1)
  }
  // Convert run counts to offsets. Fill each list in source order, then
  // walk backwards to preserve the original order of the linked lists.
  let size=1
  for(let i=3;i<previous;i+=2){
    const count=heads[i]
    heads[i]=size-1;size+=count
  }
  heads[1]=1
  links=heads.length>=previous+size-1?heads.subarray(previous):new Uint32Array(size-1)
  if(!packed)octants=scratch&&scratch.octants.length>=(size>>1)?scratch.octants:new Uint8Array(size>>1)
  build(2)
  for(let i=3;i<previous;i+=2)heads[i]|=1

  // The 64 rays at one receiver often visit the same triangles. Store the
  // original vertex and two exact edge vectors in the freed mask space.
  // A tag collision only causes another read from the immutable page.
  const bytes=9*8+2*4
  const spare=packed&&scratch&&scratch.octants.byteOffset%8===0&&scratch.octants.length>=8192*bytes?scratch.octants:undefined
  const slots=spare?8192:blocks?512:1,buffer=spare?.buffer??new ArrayBuffer(slots*bytes),offset=spare?.byteOffset??0
  const geometry=new Float64Array(buffer,offset,slots*9)
  const tags=new Uint32Array(buffer,offset+geometry.byteLength,slots).fill(0)
  const seen=new Uint32Array(buffer,tags.byteOffset+tags.byteLength,slots)
  let query=0
  let result:{distance:number,face:Face}|undefined
  function first(o:Point,d:Vector3,limit=32,min=0){
    let x=Math.floor(o.x-X),y=Math.floor(o.y-Y),z=Math.floor(o.z-Z)
    const sx=d.x<0?-1:1,sy=d.y<0?-1:1,sz=d.z<0?-1:1
    const dx=1/Math.abs(d.x||1e-24),dy=1/Math.abs(d.y||1e-24),dz=1/Math.abs(d.z||1e-24)
    let ax=(sx>0?x+1+X-o.x:o.x-x-X)*dx,ay=(sy>0?y+1+Y-o.y:o.y-y-Y)*dy,az=(sz>0?z+1+Z-o.z:o.z-z-Z)*dz
    const lo=(d.x<0?1:0)|(d.y<0?2:0)|(d.z<0?4:0),hi=lo^7
    const endX=o.x-X+limit*d.x,endY=o.y-Y+limit*d.y,endZ=o.z-Z+limit*d.z
    const bounded=clip&&min>=0&&endX>0&&endX<w&&endY>0&&endY<h&&endZ>0&&endZ<w
    query++
    let best=-1,entry=0
    while(x>=0&&y>=0&&z>=0&&x<w&&y<h&&z<w){
      const column=z*w+x
      if(y>=lower[column]&&y<upper[column]){
        const cell=base[column]+2*y,end=heads[cell-2],top=heads[cell]
        if(top!==end){
          // When the ray stays in the grid, the hit cell will be visited.
          // Otherwise a long triangle in this cell can hit beyond the grid,
          // so keep the full ray for those queries and for object probes.
          const tx=ax-.5*dx,ty=ay-.5*dy,tz=az-.5*dz
          const low=tx<ty?(tx<tz?1:4):(ty<tz?2:4)
          const high=tx>ty?(tx>tz?1:4):(ty>tz?2:4)
          const first=Math.min(tx,ty,tz),last=Math.max(tx,ty,tz)
          let path
          if(bounded){
            const start=Math.max(min,entry)-1e-6,stop=Math.min(limit,ax,ay,az)+1e-6
            const middle=Math.max(Math.min(tx,ty),Math.min(Math.max(tx,ty),tz))
            path=(first<=stop&&middle>=start?1<<(lo^low):0)|(middle<=stop&&last>=start?1<<(hi^high):0)|
              (first>=start?1<<lo:0)|(last<=stop?1<<hi:0)
          }else path=(1<<(lo^low))|(1<<(hi^high))|(first>=min?1<<lo:0)|(last<=limit?1<<hi:0)
          for(let j=top-2;j>=end;j-=2){
            const link=links[j]
            if(!(path&(octants?octants[j>>1]:link>>>24)))continue
            const word=link&wordMask
            const last=word>>>bits,begin=last-(word&mask)
            for(let id=last;id>=begin;id--){
              // Scalar Möller–Trumbore in the original cross/dot order.
              // Most candidates miss, so defer material and UV reads.
              let x0,y0,z0,ex,ey,ez,fx,fy,fz
              const slot=(id+Math.imul(id>>>blockBits,0x9e3779b1))&(slots-1),p=9*slot
              if(tags[slot]===id+1){
                // A triangle in several cells only needs one test. Its
                // distance limit can only shrink over the course of a ray.
                if(seen[slot]===query)continue
                x0=geometry[p];y0=geometry[p+1];z0=geometry[p+2]
                ex=geometry[p+3];ey=geometry[p+4];ez=geometry[p+5]
                fx=geometry[p+6];fy=geometry[p+7];fz=geometry[p+8]
              }else if(blocks){
                const block=blocks[id>>>blockBits]
                const xyz=block.positions,ix=block.indices,i=id%capacity*5
                const ia=3*ix[i],ib=3*ix[i+1],ic=3*ix[i+2]
                x0=xyz[ia];y0=xyz[ia+1];z0=xyz[ia+2]
                ex=xyz[ib]-x0;ey=xyz[ib+1]-y0;ez=xyz[ib+2]-z0
                fx=xyz[ic]-x0;fy=xyz[ic+1]-y0;fz=xyz[ic+2]-z0
                tags[slot]=id+1
                geometry[p]=x0;geometry[p+1]=y0;geometry[p+2]=z0
                geometry[p+3]=ex;geometry[p+4]=ey;geometry[p+5]=ez
                geometry[p+6]=fx;geometry[p+7]=fy;geometry[p+8]=fz
              }else{
                const {a,b,c}=plain![id]
                x0=a.x;y0=a.y;z0=a.z
                ex=b.x-x0;ey=b.y-y0;ez=b.z-z0
                fx=c.x-x0;fy=c.y-y0;fz=c.z-z0
              }
              seen[slot]=query
              const px=d.y*fz-d.z*fy,py=d.z*fx-d.x*fz,pz=d.x*fy-d.y*fx
              const det=ex*px+ey*py+ez*pz
              if(Math.abs(det)<1e-12)continue
              const tx=o.x-x0,ty=o.y-y0,tz=o.z-z0
              const u=(tx*px+ty*py+tz*pz)/det
              // Fast rejection of the common miss. Repeat the exact edge
              // test below in case subtraction rounded a tiny negative u.
              if(Math.abs(u-.5)>.5)continue
              const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex
              const v=(d.x*qx+d.y*qy+d.z*qz)/det
              if(v<0||u+v>1||u<0||u>1)continue
              const distance=(fx*qx+fy*qy+fz*qz)/det
              if(distance<=min||distance>limit)continue
              if(blocks?blocks[id>>>blockBits].mask:plain![id].covered){
                if(!get(id).covered!(u,v))continue
              }
              if(distance===limit&&best>=0){
                const {part,primitive}=get(id),prior=get(best)
                if(part>prior.part||part===prior.part&&primitive>=prior.primitive)continue
              }
              best=id;limit=distance
            }
          }
        }
      }
      if(ax<=ay&&ax<=az){if(ax>=limit)break;entry=ax;ax+=dx;x+=sx}
      else if(ay<=az){if(ay>=limit)break;entry=ay;ay+=dy;y+=sy}
      else{if(az>=limit)break;entry=az;az+=dz;z+=sz}
    }
    if(best<0)return
    if(plain)return {distance:limit,face:plain[best]}
    const face=get(best)
    result??={distance:limit,face}
    result.distance=limit
    return result
  }
  return {first}
}
