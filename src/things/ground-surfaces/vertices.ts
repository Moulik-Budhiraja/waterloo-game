import {Float32BufferAttribute,Uint8BufferAttribute,type BufferGeometry} from 'three'
import {batchAttribute} from '../../mesh-attributes.ts'

// Clipping and excavation discard entire triangles. Three still uses all
// positions for its box and sphere, so retain their extrema even in holes.
function referenced(positions:Float32Array,indices:number[]){
 const mark=new Uint32Array(positions.length/3)
 for(let i=0;i<indices.length;i++){
  const id=indices[i]
  if(!Number.isInteger(id)||id<0||id>=mark.length)throw Error('Invalid ground vertex')
  mark[id]=1
 }
 if(!mark.length)return mark
 const centre=[0,0,0]
 for(let k=0;k<3;k++){
  let lo=k,hi=k,low=positions[k],high=positions[k]
  for(let i=k+3;i<positions.length;i+=3){
   const value=positions[i]
   // Match the signed zeros from Box3's Math.min and Math.max.
   if(value<low||value===0&&low===0&&Object.is(value,-0)){lo=i;low=value}
   if(value>high||value===0&&high===0&&Object.is(value,0)){hi=i;high=value}
  }
  mark[(lo-k)/3]=mark[(hi-k)/3]=1
  centre[k]=(low+high)*.5
 }
 let farthest=0,radius=-1
 for(let i=0,a=0;i<mark.length;i++,a+=3){
  const x=positions[a]-centre[0],y=positions[a+1]-centre[1],z=positions[a+2]-centre[2]
  const d=x*x+y*y+z*z
  if(d>radius){farthest=i;radius=d}
  if(!Number.isFinite(d))mark[i]=1 // Staged tile validation must still see bad inputs.
 }
 mark[farthest]=1
 return mark
}

// Clipping emits a separate vertex per fragment. Share only bit-identical
// uploads, preserving the index order used by contacts, sides and draw runs.
export function writeGround(g:BufferGeometry,x:number,z:number,indices:number[],pos:number[],nor:number[],uv:number[],codes:number[]){
 const positions=new Float32Array(pos),normals=new Float32Array(nor),texture=new Float32Array(uv)
 const p=new Int32Array(positions.buffer),n=new Int32Array(normals.buffer),t=new Int32Array(texture.buffer)
 const remap=referenced(positions,indices)
 let size=1
 while(size<2*codes.length)size*=2
 const table=new Uint32Array(size),mask=size-1
 let count=0
 for(let i=0;i<codes.length;i++){
  const a=3*i,u=2*i
  // The seam verifier reads the border vertices in their original order.
  if(positions[a]!==x&&positions[a]!==x+256&&positions[a+2]!==z&&positions[a+2]!==z+256){
   if(!remap[i])continue
   // Several curb faces share a point but have different normals.
   const first=Math.imul(p[a]^n[a],0x85ebca77)
   const hash=Math.imul(first^p[a+1]^p[a+2]^n[a+2]^codes[i],0x9e3779b1)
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
 for(let i=0;i<indices.length;i++)indices[i]=remap[indices[i]]
 codes.length=count
 g.setIndex(indices)
 g.setAttribute('position',new Float32BufferAttribute(positions.subarray(0,count*3),3))
 g.setAttribute('normal',batchAttribute(normals.subarray(0,count*3),3))
 g.setAttribute('uv',batchAttribute(texture.subarray(0,count*2),2))
 g.setAttribute('surface',new Uint8BufferAttribute(codes,1))
}
