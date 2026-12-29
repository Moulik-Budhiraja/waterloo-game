import type {Batch} from './mesh.ts'
import type {Portal} from './links.ts'
import {Envelope} from './things/audio-system/panes.ts'

// Clip triangles in the wall plane. Retain the facade modules, texture
// coordinates and bevels even when the entrance crosses a window mullion.
export function aperture(m:Batch,start:number,port:Pick<Portal,'x'|'z'|'w'|'y'|'yaw'>,range=Infinity,height=2.821){
  const {x,z,y,yaw,w}=port,c=Math.cos(yaw),s=Math.sin(yaw)
  const idx=m.indices
  const signed=(i:number,axis:number)=>{
    if(axis>=2){
      const h=m.positionComponent(i,1)-y
      return axis===2?h+.061:height-h
    }
    const u=(m.positionComponent(i,0)-x)*c-(m.positionComponent(i,2)-z)*s
    return w/2+(axis===0?u:-u)
  }
  const faces=idx.splice(start)
  // Most triangles miss the opening. Check the original indices before
  // allocating a polygon and the lists needed to split it.
  function missesOpening(from:number,end:number){
    if(range<Infinity){
      let k=from
      while(k<end){
        const i=faces[k]
        const distance=Math.abs((m.positionComponent(i,0)-x)*s+(m.positionComponent(i,2)-z)*c)
        if(!(distance>range))break
        k++
      }
      if(k===end)return true
    }
    for(let axis=0;axis<4;axis++){
      let k=from
      while(k<end&&signed(faces[k],axis)<0)k++
      if(k===end)return true
    }
    return false
  }
  for(let j=0;j<faces.length;j+=3){
    const end=Math.min(j+3,faces.length)
    if(missesOpening(j,end)){
      for(let k=j;k<end;k++)idx.push(faces[k])
      continue
    }
    let poly=faces.slice(j,end)
    for(let axis=0;axis<4&&poly.length>=3;axis++){
      const inside:number[]=[],outside:number[]=[]
      for(let a=0,b=poly.length-1;a<poly.length;b=a++){
        const u=poly[b],v=poly[a],d=signed(u,axis),e=signed(v,axis)
        if((d>0)!==(e>0)){
          const k=m.splitEdge(u,v,d/(d-e))
          inside.push(k);outside.push(k)
        }
        if(e>0)inside.push(v)
        else outside.push(v)
      }
      for(let i=2;i<outside.length;i++)idx.push(outside[0],outside[i-1],outside[i])
      poly=inside
    }
  }
  if(m instanceof Envelope)m.open(start,port,range,height)
}
