import {Float32BufferAttribute,Uint8BufferAttribute,type BufferGeometry} from 'three'

// Clipping emits a separate vertex per fragment. Share only bit-identical
// uploads, preserving the index order used by contacts, sides and draw runs.
export function writeGround(g:BufferGeometry,x:number,z:number,indices:number[],pos:number[],nor:number[],uv:number[],codes:number[]){
 const positions=new Float32Array(pos),normals=new Float32Array(nor),texture=new Float32Array(uv)
 const p=new Uint32Array(positions.buffer),n=new Uint32Array(normals.buffer),t=new Uint32Array(texture.buffer)
 const remap=new Uint32Array(codes.length)
 let size=1
 while(size<2*codes.length)size*=2
 const table=new Uint32Array(size),mask=size-1
 let count=0
 for(let i=0;i<codes.length;i++){
  const a=3*i,u=2*i
  // The seam verifier reads the border vertices in their original order.
  if(positions[a]!==x&&positions[a]!==x+256&&positions[a+2]!==z&&positions[a+2]!==z+256){
   const hash=Math.imul(p[a],0x9e3779b1)^Math.imul(p[a+1],0x85ebca77)^Math.imul(p[a+2],0xc2b2ae3d)
   let slot=(hash^hash>>>16)&mask
   while(table[slot]){
    const j=table[slot]-1,b=3*j,v=2*j
    if(p[a]===p[b]&&p[a+1]===p[b+1]&&p[a+2]===p[b+2]&&codes[i]===codes[j]&&
       n[a]===n[b]&&n[a+1]===n[b+1]&&n[a+2]===n[b+2]&&t[u]===t[v]&&t[u+1]===t[v+1])break
    slot=(slot+1)&mask
   }
   if(table[slot]){remap[i]=table[slot]-1;continue}
   table[slot]=count+1
  }
  const b=count*3,v=count*2
  p[b]=p[a];p[b+1]=p[a+1];p[b+2]=p[a+2]
  n[b]=n[a];n[b+1]=n[a+1];n[b+2]=n[a+2]
  t[v]=t[u];t[v+1]=t[u+1];codes[count]=codes[i]
  remap[i]=count++
 }
 for(let i=0;i<indices.length;i++){
  const id=remap[indices[i]]
  if(id===undefined)throw Error('Invalid ground vertex')
  indices[i]=id
 }
 codes.length=count
 g.setIndex(indices)
 g.setAttribute('position',new Float32BufferAttribute(positions.subarray(0,count*3),3))
 g.setAttribute('normal',new Float32BufferAttribute(normals.subarray(0,count*3),3))
 g.setAttribute('uv',new Float32BufferAttribute(texture.subarray(0,count*2),2))
 g.setAttribute('surface',new Uint8BufferAttribute(codes,1))
}
