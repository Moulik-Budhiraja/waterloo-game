import {readFileSync} from 'node:fs'
import {Woods} from '../../../../src/trees.ts'
import {plan} from '../../../../tests/world.mjs'
import {MeshLambertMaterial,PerspectiveCamera,Matrix4,Vector3} from 'three'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {align,strip} from './register.mjs'
const tex=await loadImage(readFileSync(new URL('../../../../public/assets/canopy.webp',import.meta.url)))
const ctx=createCanvas(tex.width,tex.height).getContext('2d')
ctx.drawImage(tex,0,0)
const alpha=ctx.getImageData(0,0,tex.width,tex.height).data
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial(),air:{}})
export const P=Number(process.env.VERGE_PPM||10),W=50*P,H=18*P
// Rasterize double-sided leaf triangles at sample centres. No bark, fog,
// moving air, mip bias or player cutout. Include the age-zero bend.
function render(mask,cards,geometry,matrix,cut){
  const {position:p,uv}=geometry.attributes
  const points=[],v=new Vector3(),t=matrix.elements[12]*1.4+matrix.elements[14]
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    const h=Math.min(1,Math.max(0,v.y*.1))
    v.x+=h*(Math.sin(t+v.x)*.045+Math.sin(t*.47+v.z)*.063)
    v.z+=h*Math.sin(t*1.13+v.y)*.039
    v.applyMatrix4(matrix)
    const [s,d]=strip(align([v.x,v.z]))
    points.push([s*P-.5,d*P-.5,uv.getX(i),1-uv.getY(i)])
  }
  const ix=geometry.index.array
  for(let i=0;i<ix.length;i+=3){
    const [x,y,u,v]=points[ix[i]],B=points[ix[i+1]],C=points[ix[i+2]]
    const dx=B[0]-x,dy=B[1]-y,ex=C[0]-x,ey=C[1]-y,det=dx*ey-dy*ex
    if(Math.abs(det)<1e-8)continue
    const x1=Math.min(W-1,Math.max(x,B[0],C[0])),y1=Math.min(H-1,Math.max(y,B[1],C[1]))
    for(let j=Math.max(0,Math.ceil(Math.min(y,B[1],C[1])));j<=y1;j++)
      for(let k=Math.max(0,Math.ceil(Math.min(x,B[0],C[0])));k<=x1;k++){
        if(mask[j*W+k])continue
        const f=((k-x)*ey-(j-y)*ex)/det,g=(dx*(j-y)-dy*(k-x))/det
        if(f<0||g<0||f+g>1)continue
        cards[j*W+k]=1
        const col=Math.floor(tex.width*(u+(B[2]-u)*f+(C[2]-u)*g))
        const row=Math.floor(tex.height*(v+(B[3]-v)*f+(C[3]-v)*g))
        if(alpha[4*(row*tex.width+col)+3]>=255*cut)mask[j*W+k]=1
      }
  }
}
export function cover(x,z){
  const camera=new PerspectiveCamera(65,1.6,.1,500)
  camera.position.set(x,20,z)
  camera.lookAt(-766,20,1054)
  woods.update(x,z,camera)
  const mask=new Uint8Array(W*H),cards=new Uint8Array(W*H),matrix=new Matrix4(),trees=[]
  for(const [lod,tier] of woods.layers.entries())for(const {crown} of tier)
    for(let i=0;i<crown.count;i++){
      crown.getMatrixAt(i,matrix)
      const [x,,z]=matrix.elements.slice(12),[s,d]=strip(align([x,z]))
      if(s< -22||s>72||d< -22||d>40)continue
      render(mask,cards,crown.geometry,matrix,crown.material.alphaTest)
      if(s>=0&&s<=50&&d>=0&&d<=18)trees.push([s,d,lod])
    }
  return {mask,cards,trees}
}
