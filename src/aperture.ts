import type {Batch} from './mesh.ts'
import type {Portal} from './links.ts'
import {Envelope} from './things/audio-system/panes.ts'

// Clip triangles in the wall plane. Retain the facade modules, texture
// coordinates and bevels even when the entrance crosses a window mullion.
export function aperture(m:Batch,start:number,port:Pick<Portal,'x'|'z'|'w'|'y'|'yaw'>,range=Infinity,height=2.821){
  const {x,z,y,yaw,w}=port,c=Math.cos(yaw),s=Math.sin(yaw)
  const idx=m.indices,pos=m.positions,uv=m.uvs
  const signed=(i:number,axis:number)=>{
    const k=i*3
    if(axis>=2){
      const h=pos[k+1]-y
      return axis===2?h+.061:height-h
    }
    const u=(pos[k]-x)*c-(pos[k+2]-z)*s
    return w/2+(axis===0?u:-u)
  }
  function split(left:number,right:number,t:number){
    const i=m.kinds.length
    for(const attr of [pos,m.normals,m.colors]){
      for(let j=0;j<3;j++)attr.push(attr[3*left+j]*(1-t)+attr[3*right+j]*t)
    }
    for(let j=0;j<2;j++)uv.push(uv[left*2+j]*(1-t)+uv[right*2+j]*t)
    m.kinds.push(m.kinds[left])
    return i
  }
  const faces=idx.splice(start)
  for(let j=0;j<faces.length;j+=3){
    let poly=faces.slice(j,j+3)
    if(range<Infinity&&poly.every(i=>Math.abs((pos[3*i]-x)*s+(pos[i*3+2]-z)*c)>range)){
      idx.push(...poly)
      continue
    }
    if([0,1,2,3].some(axis=>poly.every(i=>signed(i,axis)<0))){
      idx.push(...poly)
      continue
    }
    for(let axis=0;axis<4&&poly.length>=3;axis++){
      const inside:number[]=[],outside:number[]=[]
      for(let a=0,b=poly.length-1;a<poly.length;b=a++){
        const u=poly[b],v=poly[a],d=signed(u,axis),e=signed(v,axis)
        if((d>0)!==(e>0)){
          const k=split(u,v,d/(d-e))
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
