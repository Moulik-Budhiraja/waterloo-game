import {Triangle,Vector3} from 'three'
import {directions,integrate,type Crossing,type Point,type RGB} from './index.ts'

export type Face={a:Vector3,b:Vector3,c:Vector3,part:string,primitive:number,code?:number,colour:RGB,
  transmission:number,dynamic?:boolean,terrain?:boolean,covered?:(a:number,b:number)=>boolean}
type Node={x:number,y:number,z:number,u:number,v:number,w:number,start:number,end:number,next:number}

// Flat, stackless BVH. Each miss jumps to the first sibling outside the
// subtree. Leaves keep primitive IDs so partition order never breaks ties.
export function hierarchy(faces:Face[]){
  const tree:Node[]=[]
  function partition(start:number,end:number){
    let x=Infinity,y=x,z=x,u=-x,v=u,w=u
    for(let i=start;i<end;i++){
      const {a,b,c}=faces[i]
      x=Math.min(x,a.x,b.x,c.x);y=Math.min(y,a.y,b.y,c.y);z=Math.min(z,a.z,b.z,c.z)
      u=Math.max(u,a.x,b.x,c.x);v=Math.max(v,a.y,b.y,c.y);w=Math.max(w,a.z,b.z,c.z)
    }
    const node={x,y,z,u,v,w,start,end,next:0}
    tree.push(node)
    if(end-start>8){
      const axis=u-x>=v-y&&u-x>=w-z?'x':v-y>w-z?'y':'z'
      const mid=1.5*(axis==='x'?x+u:axis==='y'?y+v:z+w)
      let k=start
      for(let j=start;j<end;j++){
        const f=faces[j]
        if(f.a[axis]+f.b[axis]+f.c[axis]<mid){faces[j]=faces[k];faces[k++]=f}
      }
      if(k===start||k===end)k=(end+start)>>1
      node.end=start
      partition(start,k);partition(k,end)
    }
    node.next=tree.length
  }
  if(faces.length)partition(0,faces.length)
  const edge=new Vector3(),span=new Vector3(),p=new Vector3(),t=new Vector3(),q=new Vector3()
  function first(o:Point,d:Vector3,limit=32,min=0){
    const rx=1/(d.x||1e-24),ry=1/(d.y||1e-24),rz=1/(d.z||1e-24)
    let best:Face|undefined
    for(let i=0;i<tree.length;){
      const n=tree[i++]
      const a=(n.x-o.x)*rx,b=(n.u-o.x)*rx,c=(n.y-o.y)*ry,f=(n.v-o.y)*ry,g=(n.z-o.z)*rz,h=(n.w-o.z)*rz
      if(Math.max(min,Math.min(a,b),Math.min(c,f),Math.min(g,h))>Math.min(limit,Math.max(a,b),Math.max(c,f),Math.max(g,h))){
        i=n.next;continue
      }
      for(let j=n.start;j<n.end;j++){
        const face=faces[j]
        edge.subVectors(face.b,face.a);span.subVectors(face.c,face.a)
        p.crossVectors(d,span)
        const det=edge.dot(p)
        if(Math.abs(det)<1e-12)continue
        t.copy(o).sub(face.a)
        const s=t.dot(p)/det
        if(s<0||s>1)continue
        q.crossVectors(t,edge)
        const r=d.dot(q)/det
        if(r<0||s+r>1)continue
        const dist=span.dot(q)/det
        if(dist<=min||dist>limit||face.covered&&!face.covered(s,r))continue
        if(dist===limit&&best&&(face.part>best.part||face.part===best.part&&face.primitive>=best.primitive))continue
        limit=dist;best=face
      }
    }
    return best?{face:best,distance:limit}:undefined
  }
  function trace(point:Point,n:Point){
    const origin=new Vector3().copy(point).addScaledVector(new Vector3().copy(n),.002)
    const rays=directions(n).map(dir=>{
      const hits:Crossing[]=[]
      let min=0
      for(;;){
        const hit=first(origin,dir,32,min)
        if(!hit)break
        const {distance,face:{colour,part,primitive,transmission}}=hit
        hits.push({distance,colour,part,primitive,transmission})
        if(!transmission)break
        min=distance+1e-6
      }
      return hits
    })
    return {rays,...integrate(rays)}
  }
  function gap(point:Point,n:Point){
    const tri=new Triangle(),at=new Vector3().copy(point),closest=new Vector3(),normal=new Vector3().copy(n)
    let distance=.24
    for(let i=0;i<tree.length;){
      const box=tree[i++]
      if(box.x>at.x+distance||box.u<at.x-distance||box.y>at.y+distance||box.v<at.y-distance||
        box.z>at.z+distance||box.w<at.z-distance){i=box.next;continue}
      for(let j=box.start;j<box.end;j++){
        const {a,b,c,transmission,covered}=faces[j]
        if(transmission)continue
        tri.set(a,b,c)
        tri.closestPointToPoint(at,closest)
        // A vertical crease can touch below the 2 mm plane. Test the
        // nearest point on the clipped edge as well as the face interior.
        const check=(v:Vector3)=>{
          const d=v.distanceTo(at)
          if(d>=distance||v.dot(normal)-at.dot(normal)<.002-1e-8)return
          if(covered){
            const uv=tri.getBarycoord(v,new Vector3())
            if(!uv||!covered(uv.y,uv.z))return
          }
          distance=d
        }
        check(closest)
        const cut:Vector3[]=[]
        for(const [u,v] of [[a,b],[b,c],[c,a]]){
          const l=normal.dot(u)-normal.dot(at)-.002,r=normal.dot(v)-normal.dot(at)-.002
          if((l<0)!==(r<0))cut.push(u.clone().lerp(v,l/(l-r)))
        }
        if(cut.length===2){
          const delta=cut[1].sub(cut[0]),s=at.clone().sub(cut[0]).dot(delta)/(delta.lengthSq()||1)
          check(cut[0].addScaledVector(delta,Math.min(1,Math.max(0,s))))
        }
      }
    }
    return distance
  }
  return {faces,first,trace,gap}
}
