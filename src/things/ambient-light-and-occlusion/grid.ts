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

// Project a metre cube and a triangle onto the three edge normals in
// one coordinate plane. A gap on any axis rules out this cell.
function separated(x:number,y:number,ex:number,ey:number,fx:number,fy:number,normal:number){
  const a=ex*y-ey*x,b=fx*y-fy*x,mid=normal*.5,radius=Math.abs(mid)
  return Math.abs(a-mid)>radius+.50001*(Math.abs(ex)+Math.abs(ey))||
    Math.abs(b+mid)>radius+.50001*(Math.abs(fx)+Math.abs(fy))||
    Math.abs(b-a+mid)>radius+.50001*(Math.abs(fx-ex)+Math.abs(fy-ey))
}

// For each horizontal quadrant, find the tallest occupied column ahead
// minus its Manhattan distance in two-metre tiles. The last plane first
// holds tile heights, then the full grid limit for shallower rays.
function horizons(w:number,h:number,upper:Uint8Array,spare?:Uint8Array){
  const across=Math.ceil(w/2),area=across*across
  if(!spare||spare.length<5*area||!Number.isInteger(w))return
  const caps=spare.subarray(0,5*area),top=caps.subarray(4*area)
  top.fill(0)
  for(let z=0;z<w;z++)for(let x=0;x<w;x++){
    const tile=(z>>1)*across+(x>>1)
    top[tile]=Math.max(top[tile],upper[z*w+x])
  }
  for(let q=0;q<4;q++){
    const sx=q&1?-1:1,sz=q&2?-1:1
    for(let z=sz<0?0:across-1;z>=0&&z<across;z-=sz){
      for(let x=sx<0?0:across-1;x>=0&&x<across;x-=sx){
        const tile=z*across+x,i=q*area+tile
        let high=top[tile]
        if(x+sx>=0&&x+sx<across)high=Math.max(high,caps[i+sx]-1)
        if(z+sz>=0&&z+sz<across)high=Math.max(high,caps[i+sz*across]-1)
        caps[i]=high
      }
    }
  }
  // From a Y crossing, a ray rising at least a metre per two metres
  // of horizontal travel can reach at most k+3 tiles away before leaving
  // row y+k. Allow the rest of that row and a partial tile on each axis.
  for(let i=0;i<4*area;i++)caps[i]=Math.min(h,caps[i]+3)
  top.fill(h)
  return caps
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
    // A triangle extending past the index can still be hit outside it.
    // Retain the full candidate lists for those and for unresolved ties.
    const refine=clip&&xMin>=0&&xMax<w&&yMin>=0&&yMax<h&&zMin>=0&&zMax<w&&
      (x1-x0+1)*(y1-y0+1)*(z1-z0+1)>4
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){
      const fixed=(y+Y+.5-a.y)*n.y+(z+Z+.5-a.z)*n.z
      for(let x=x0;x<=x1;x++){
        if(Math.abs(fixed+(x+X+.5-a.x)*n.x)>half)continue
        if(refine){
          const rx=x+X+.5-a.x,ry=y+Y+.5-a.y,rz=z+Z+.5-a.z
          if(separated(ry,rz,edge.y,edge.z,span.y,span.z,n.x)||
            separated(rz,rx,edge.z,edge.x,span.z,span.x,n.y)||
            separated(rx,ry,edge.x,edge.y,span.x,span.y,n.z))continue
        }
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
  // The first cell is common to a receiver's entire hemisphere. Filter it
  // once by the receiver plane and each ray's three direction signs. A
  // full list falls back to the unfiltered cell without discarding hits.
  const stride=1024,localWords=8*stride
  const local=spare&&spare.length>=slots*bytes+4*localWords?
    new Uint32Array(buffer,seen.byteOffset+seen.byteLength,localWords):undefined
  const across=Math.ceil(w/2),area=across*across
  const caps=horizons(w,h,upper,spare?.subarray(slots*bytes+4*localWords))
  const tops=new Uint16Array(8)
  function prepareHemisphere(o:Point,n:Point){
    if(!local||!clip||!blocks)return -1
    const x=Math.floor(o.x-X),y=Math.floor(o.y-Y),z=Math.floor(o.z-Z)
    if(x<0||x>=w||z<0||z>=w)return -1
    const column=z*w+x
    if(y<lower[column]||y>=upper[column])return -1
    const cell=base[column]+2*y,top=heads[cell],end=heads[cell-2]
    if(top===end)return -1
    for(let i=0;i<8;i++)tops[i]=i*stride+1
    for(let j=end;j<top;j+=2){
      const link=links[j],word=link&wordMask
      const last=word>>>bits,begin=last-(word&mask)
      const {indices:ix,positions:v}=blocks[last>>>blockBits]
      for(let id=begin,i=id%capacity*5;id<=last;id++,i+=5){
        const ia=3*ix[i],ib=3*ix[i+1],ic=3*ix[i+2]
        const ax=v[ia]-o.x,ay=v[ia+1]-o.y,az=v[ia+2]-o.z
        const bx=v[ib]-o.x,by=v[ib+1]-o.y,bz=v[ib+2]-o.z
        const cx=v[ic]-o.x,cy=v[ic+1]-o.y,cz=v[ic+2]-o.z
        if(ax*n.x+ay*n.y+az*n.z < -1e-6&&bx*n.x+by*n.y+bz*n.z < -1e-6&&
          cx*n.x+cy*n.y+cz*n.z < -1e-6)continue
        let signs=(Math.max(ax,bx,cx)<-1e-6?0x55:Math.min(ax,bx,cx)>1e-6?0xaa:255)&
          (Math.max(ay,by,cy)<-1e-6?0x33:Math.min(ay,by,cy)>1e-6?0xcc:255)&
          (Math.max(az,bz,cz)<-1e-6?0x0f:Math.min(az,bz,cz)>1e-6?0xf0:255)
        while(signs){
          const sign=31-Math.clz32(signs&-signs),at=tops[sign]
          signs&=signs-1
          if(at>=(sign+1)*stride)return -1
          local[at]=(link&0xff000000)|(id<<bits)
          tops[sign]=at+2
        }
      }
    }
    return cell
  }
  let query=0
  let result:{distance:number,face:Face}|undefined
  function first(o:Point,d:Vector3,limit=32,min=0,home=-1){
    const ox=o.x,oy=o.y,oz=o.z,vx=d.x,vy=d.y,vz=d.z
    let x=Math.floor(ox-X),y=Math.floor(oy-Y),z=Math.floor(oz-Z)
    const sx=vx<0?-1:1,sy=vy<0?-1:1,sz=vz<0?-1:1
    const dx=1/Math.abs(vx||1e-24),dy=1/Math.abs(vy||1e-24),dz=1/Math.abs(vz||1e-24)
    let ax=(sx>0?x+1+X-ox:ox-x-X)*dx,ay=(sy>0?y+1+Y-oy:oy-y-Y)*dy,az=(sz>0?z+1+Z-oz:oz-z-Z)*dz
    const lo=(vx<0?1:0)|(vy<0?2:0)|(vz<0?4:0),hi=lo^7
    const endX=ox-X+limit*vx,endY=oy-Y+limit*vy,endZ=oz-Z+limit*vz
    const bounded=clip&&min>=0&&endX>0&&endX<w&&endY>0&&endY<h&&endZ>0&&endZ<w
    if(!(x>=0&&y>=0&&z>=0&&x<w&&y<h&&z<w))return
    const steep=bounded&&limit<=32&&vy<=1&&2*vy>Math.abs(vx)+Math.abs(vz)+1e-6
    const sky=area*(steep?(lo&1)+((lo&4)>>1):4)
    const edgeX=sx<0?-1:Math.ceil(w),edgeZ=sz<0?-1:Math.ceil(w)
    query++
    let best=-1,entry=0
    for(;;){
      const column=z*w+x
      if(y>=lower[column]&&y<upper[column]){
        const cell=base[column]+2*y,same=cell===home
        const list=same?local!:links,end=same?hi*stride+1:heads[cell-2],top=same?tops[hi]:heads[cell]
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
            const link=list[j]
            if(!(path&(octants?octants[j>>1]:link>>>24)))continue
            const word=link&wordMask
            const last=word>>>bits,begin=last-(word&mask)
            const key=last>>>blockBits,salt=Math.imul(key,0x9e3779b1)
            for(let id=last;id>=begin;id--){
              // Scalar Möller–Trumbore in the original cross/dot order.
              // Most candidates miss, so defer material and UV reads.
              let x0,y0,z0,ex,ey,ez,fx,fy,fz
              const slot=(id+salt)&(slots-1),p=9*slot
              if(tags[slot]===id+1){
                // A triangle in several cells only needs one test. Its
                // distance limit can only shrink over the course of a ray.
                if(seen[slot]===query)continue
                x0=geometry[p];y0=geometry[p+1];z0=geometry[p+2]
                ex=geometry[p+3];ey=geometry[p+4];ez=geometry[p+5]
                fx=geometry[p+6];fy=geometry[p+7];fz=geometry[p+8]
              }else if(blocks){
                const block=blocks[key]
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
              const px=vy*fz-vz*fy,py=vz*fx-vx*fz,pz=vx*fy-vy*fx
              const det=ex*px+ey*py+ez*pz
              if(Math.abs(det)<1e-12)continue
              const tx=ox-x0,ty=oy-y0,tz=oz-z0
              const u=(tx*px+ty*py+tz*pz)/det
              // Fast rejection of the common miss. Repeat the exact edge
              // test below in case subtraction rounded a tiny negative u.
              if(Math.abs(u-.5)>.5)continue
              const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex
              const v=(vx*qx+vy*qy+vz*qz)/det
              if(v<0||u+v>1||u<0||u>1)continue
              const distance=(fx*qx+fy*qy+fz*qz)/det
              if(distance<=min||distance>limit)continue
              if(blocks?blocks[key].mask:plain![id].covered){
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
      // Only the axis just crossed can take the ray outside the grid.
      if(ax<=ay&&ax<=az){
        if(ax>=limit)break
        entry=ax;ax+=dx;x+=sx
        if(x===edgeX)break
      }else if(ay<=az){
        if(ay>=limit)break
        entry=ay;ay+=dy;y+=sy
        if(y<0||y>=(caps?caps[sky+(z>>1)*across+(x>>1)]:h))break
      }else{
        if(az>=limit)break
        entry=az;az+=dz;z+=sz
        if(z===edgeZ)break
      }
    }
    if(best<0)return
    if(plain)return {distance:limit,face:plain[best]}
    const face=get(best)
    result??={distance:limit,face}
    result.distance=limit
    return result
  }
  return {first,prepareHemisphere}
}
