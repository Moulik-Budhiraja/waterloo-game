import {Vector3} from 'three'
import type {Face} from './trace.ts'
import type {Point} from './index.ts'
import {capacity,cursor,type PageFaces} from './triangles.ts'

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
  const bits=Math.min(8,Math.clz32(maxId-1)),mask=(1<<bits)-1
  let heads:Uint32Array,links:Uint32Array,octants:Uint8Array,previous=0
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
        const contiguous=(id&mask)!==0&&heads[previous+cell]===id
        heads[previous+cell]=id+1
        if(pass===1){
          if(!contiguous)heads[cell]+=2
        }else if(contiguous){
          // High bits are the last ID and low bits the run length minus one.
          links[heads[cell]-2]+=(1<<bits)+1
        }else{
          links[heads[cell]]=id<<bits
          heads[cell]+=2
        }
        if(pass===2){
          // Include both sides of each midplane at seams.
          const sides=(xMax<x+.49999?0x55:xMin>x+.50001?0xaa:255)&
            (yMax<y+.49999?0x33:yMin>y+.50001?0xcc:255)&(zMax<z+.49999?0x0f:zMin>z+.50001?0xf0:255)
          octants[(heads[cell]-2)>>1]|=sides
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
  // Convert run counts to offsets. Fill each list in source order, then
  // walk backwards to preserve the original order of the linked lists.
  let size=1
  for(let i=3;i<previous;i+=2){
    const count=heads[i]
    heads[i]=size;size+=count
    heads[previous+i]=0
  }
  heads[1]=1
  links=heads.length>=previous*2+size-1?heads.subarray(previous*2):new Uint32Array(size-1)
  octants=scratch&&scratch.octants.length>=(size>>1)?scratch.octants:new Uint8Array(size>>1)
  build(2)
  const recent=new Uint32Array(512),seen=new Uint32Array(512)
  let query=0
  let result:{distance:number,face:Face}|undefined
  function first(o:Point,d:Vector3,limit=32,min=0){
    let x=Math.floor(o.x-X),y=Math.floor(o.y-Y),z=Math.floor(o.z-Z)
    const sx=d.x<0?-1:1,sy=d.y<0?-1:1,sz=d.z<0?-1:1
    const dx=1/Math.abs(d.x||1e-24),dy=1/Math.abs(d.y||1e-24),dz=1/Math.abs(d.z||1e-24)
    let ax=(sx>0?x+1+X-o.x:o.x-x-X)*dx,ay=(sy>0?y+1+Y-o.y:o.y-y-Y)*dy,az=(sz>0?z+1+Z-o.z:o.z-z-Z)*dz
    const lo=(d.x<0?1:0)|(d.y<0?2:0)|(d.z<0?4:0),hi=lo^7
    query++
    let best=-1
    while(x>=0&&y>=0&&z>=0&&x<w&&y<h&&z<w){
      const column=z*w+x
      if(y>=lower[column]&&y<upper[column]){
        const cell=base[column]+2*y,end=heads[cell-2]
        // A ray can visit at most four octants, in the order it crosses
        // these midplanes. The test also covers hits beyond this cell.
        const tx=ax-.5*dx,ty=ay-.5*dy,tz=az-.5*dz
        const low=tx<ty?(tx<tz?1:4):(ty<tz?2:4)
        const high=tx>ty?(tx>tz?1:4):(ty>tz?2:4)
        const path=(1<<(lo^low))|(1<<(hi^high))|(Math.min(tx,ty,tz)>=min?1<<lo:0)|(Math.max(tx,ty,tz)<=limit?1<<hi:0)
        for(let j=heads[cell]-2;j>=end;j-=2){
          if(!(path&octants[j>>1]))continue
          // A long face can occur in many cells. An identical run only
          // needs one test per ray, since its distance limit only shrinks.
          const word=links[j],cache=Math.imul(word,0x9e3779b1)>>>23
          if(blocks&&seen[cache]===query&&recent[cache]===word)continue
          seen[cache]=query;recent[cache]=word
          const last=word>>>bits,begin=last-(word&mask)
          const block=blocks?.[Math.floor(last/capacity)]
          for(let id=last;id>=begin;id--){
            // Scalar Möller–Trumbore in the original cross/dot order.
            // Most candidates miss, so defer material and UV reads.
            let x0,y0,z0,ex,ey,ez,fx,fy,fz
            if(block){
              const xyz=block.positions,ix=block.indices,i=id%capacity*5
              const ia=3*ix[i],ib=3*ix[i+1],ic=3*ix[i+2]
              x0=xyz[ia];y0=xyz[ia+1];z0=xyz[ia+2]
              ex=xyz[ib]-x0;ey=xyz[ib+1]-y0;ez=xyz[ib+2]-z0
              fx=xyz[ic]-x0;fy=xyz[ic+1]-y0;fz=xyz[ic+2]-z0
            }else{
              const {a,b,c}=plain![id]
              x0=a.x;y0=a.y;z0=a.z
              ex=b.x-x0;ey=b.y-y0;ez=b.z-z0
              fx=c.x-x0;fy=c.y-y0;fz=c.z-z0
            }
            const px=d.y*fz-d.z*fy,py=d.z*fx-d.x*fz,pz=d.x*fy-d.y*fx
            const det=ex*px+ey*py+ez*pz
            if(Math.abs(det)<1e-12)continue
            const tx=o.x-x0,ty=o.y-y0,tz=o.z-z0
            const u=(tx*px+ty*py+tz*pz)/det
            if(u<0||u>1)continue
            const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex
            const v=(d.x*qx+d.y*qy+d.z*qz)/det
            if(v<0||u+v>1)continue
            const distance=(fx*qx+fy*qy+fz*qz)/det
            if(distance<=min||distance>limit)continue
            if(block?.mask||!block&&plain![id].covered){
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
      if(Math.min(ax,ay,az)>=limit)break
      if(ax<=ay&&ax<=az){ax+=dx;x+=sx}
      else if(ay<=az){ay+=dy;y+=sy}
      else{az+=dz;z+=sz}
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
