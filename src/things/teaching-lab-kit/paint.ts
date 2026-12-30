import {CanvasTexture,Mesh,MeshStandardMaterial,type Group} from 'three'
import {removable} from './stations.ts'

// Save the intact ranges once. Restoring a part never decodes or duplicates the assembly.
export function painter(group:Group,free:VoidFunction[]){
 const batches=group.children.flatMap(o=>{
  if(!(o instanceof Mesh)||!(o.material instanceof MeshStandardMaterial))return []
  const g=o.geometry,index=g.index,c=g.attributes.color,m=o.material
  const indices=index.array.slice(),colors=c.array.slice()
  let crack:CanvasTexture|undefined
  free.push(()=>crack?.dispose())
  return [(cp:Record<string,number>,fault:boolean,power:boolean,gone:Set<string>)=>{
   index.array.set(indices);c.array.set(colors)
   for(const {part,start,count} of o.userData.parts){
    const value=cp[part]
    if(gone.has(part)||!value&&removable(part)||part==='grip'&&cp.sash===0||part==='display'&&(fault||!power)||
       part==='pilot'&&!power&&!fault){
     index.array.fill(indices[start],start,start+count)
    }else if(part==='pilot'){
     m.emissive.set(fault?0xff8300:0x48ab83)
     if(fault)for(let i=start;i<start+count;i++)c.setXYZ(indices[i],1,.28,0)
    }else if(value<100){
     if(part==='pane'||part==='sash'){
      if(!crack){
       const canvas=document.createElement('canvas');canvas.width=canvas.height=512
       const ctx=canvas.getContext('2d')!
       ctx.fillStyle='white';ctx.fillRect(0,0,512,512)
       ctx.strokeStyle='#281c19';ctx.lineWidth=4
       for(let i=0;i<11;i++){
        const a=i*2.4,r=54+i*11
        ctx.beginPath();ctx.moveTo(256,256)
        for(let j=1;j<=5;j++)ctx.lineTo(256+Math.cos(a)*j*r/5+5*Math.sin(i+j),256+Math.sin(a)*j*r/5+6*Math.cos(j))
        ctx.stroke()
       }
       crack=new CanvasTexture(canvas)
       g.computeBoundingBox()
       const {min,max}=g.boundingBox,p=g.attributes.position,uv=g.attributes.uv
       for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-min.x)/(max.x-min.x),(p.getY(i)-min.y)/(max.y-min.y))
       uv.needsUpdate=true
      }
      m.map=crack;m.needsUpdate=true
     }else for(let i=start;i<start+count;i++){
      const v=indices[i]
      if(value<25||i<start+6)c.setXYZ(v,.12,.08,.047)
     }
    }else if(crack){m.map=null;m.needsUpdate=true}
   }
   index.needsUpdate=c.needsUpdate=true
  }]
 })
 return (cp:Record<string,number>,fault:boolean,power:boolean,gone:Set<string>)=>batches.forEach(f=>f(cp,fault,power,gone))
}
