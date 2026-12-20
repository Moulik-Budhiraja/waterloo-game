import {Vector3} from 'three'
import type {Face} from './trace.ts'
import type {Point} from './index.ts'

// A compact acceleration structure for coherent page rays. Trace cells in
// order, stopping at the first occupied segment, even at negative coordinates.
export function indexFaces(faces:Face[],centre:Point,radius:number){
  const w=radius*2,h=56,X=centre.x-radius,Z=centre.z-radius,Y=centre.y-16
  const heads=new Int32Array(w*w*h)
  let links=new Int32Array(1<<21),count=0
  const edge=new Vector3(),span=edge.clone(),n=edge.clone(),p=edge.clone(),t=edge.clone(),q=edge.clone()
  for(let k=0;k<faces.length;k++){
    const {a,b,c}=faces[k]
    const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x)-X)),x1=Math.min(w-1,Math.floor(Math.max(a.x,b.x,c.x)-X))
    const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y)-Y)),y1=Math.min(h-1,Math.floor(Math.max(a.y,b.y,c.y)-Y))
    const z0=Math.max(0,Math.floor(Math.min(a.z,b.z,c.z)-Z)),z1=Math.min(w-1,Math.floor(Math.max(a.z,b.z,c.z)-Z))
    n.crossVectors(edge.subVectors(b,a),span.subVectors(c,a))
    const half=(Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z))*.50001
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){
      const fixed=(y+Y+.5-a.y)*n.y+(z+Z+.5-a.z)*n.z
      for(let x=x0;x<=x1;x++){
        if(Math.abs(fixed+(x+X+.5-a.x)*n.x)>half)continue
        const cell=(y*w+z)*w+x
        count+=2
        if(count>=links.length){
          const next=new Int32Array(count*2)
          next.set(links);links=next
        }
        links[count]=k;links[count+1]=heads[cell];heads[cell]=count
      }
    }
  }
  function first(o:Point,d:Vector3,limit=32,min=0){
    let x=Math.floor(o.x-X),y=Math.floor(o.y-Y),z=Math.floor(o.z-Z)
    const sx=d.x<0?-1:1,sy=d.y<0?-1:1,sz=d.z<0?-1:1
    const dx=1/Math.abs(d.x||1e-24),dy=1/Math.abs(d.y||1e-24),dz=1/Math.abs(d.z||1e-24)
    let ax=(sx>0?x+1+X-o.x:o.x-x-X)*dx,ay=(sy>0?y+1+Y-o.y:o.y-y-Y)*dy,az=(sz>0?z+1+Z-o.z:o.z-z-Z)*dz
    let best:Face|undefined
    while(x>=0&&y>=0&&z>=0&&x<w&&y<h&&z<w){
      for(let j=heads[(y*w+z)*w+x];j;j=links[j+1]){
        const face=faces[links[j]]
        edge.subVectors(face.b,face.a);span.subVectors(face.c,face.a)
        p.crossVectors(d,span)
        const det=edge.dot(p)
        if(Math.abs(det)<1e-12)continue
        t.copy(o).sub(face.a)
        const u=t.dot(p)/det
        if(u<0||u>1)continue
        q.crossVectors(t,edge)
        const v=d.dot(q)/det
        if(v<0||u+v>1)continue
        const distance=span.dot(q)/det
        if(distance<=min||distance>limit||face.covered&&!face.covered(u,v))continue
        if(distance===limit&&best&&(face.part>best.part||face.part===best.part&&face.primitive>=best.primitive))continue
        best=face;limit=distance
      }
      if(Math.min(ax,ay,az)>=limit)break
      if(ax<=ay&&ax<=az){ax+=dx;x+=sx}
      else if(ay<=az){ay+=dy;y+=sy}
      else{az+=dz;z+=sz}
    }
    return best?{distance:limit,face:best}:undefined
  }
  return {first}
}
