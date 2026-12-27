import {BufferGeometry,BufferAttribute,Vector3} from 'three'

// Split the Blender solid at the advancing X plane. The left cap is one
// slice higher. Join the caps only over filled triangles, never over air.
export function deposition(source:BufferGeometry){
  const position=source.attributes.position,index=source.index!
  const triangles:Vector3[][]=[]
  for(let i=0;i<index.count;i+=3){
    triangles.push([0,1,2].map(j=>new Vector3().fromBufferAttribute(position,index.getX(i+j))))
  }
  const geometry=new BufferGeometry()
  const buffer=new BufferAttribute(new Float32Array(index.count*3*6),3)
  geometry.setAttribute('position',buffer)
  source.computeBoundingSphere()
  geometry.boundingSphere=source.boundingSphere!.clone()
  let last=-1
  function cut(complete:number,fraction:number){
    if(complete+fraction===last)return
    last=complete+fraction
    const x=.06*(fraction-.5),bottom=complete*.0002
    let i=0
    function vertex(p:Vector3,h:number){
      buffer.setXYZ(i++,p.x,p.y>.001?h:0,p.z)
    }
    function polygon(poly:Vector3[],h:number){
      if(!h)return
      for(let j=2;j<poly.length;j++){
        vertex(poly[0],h)
        vertex(poly[j-1],h)
        vertex(poly[j],h)
      }
    }
    for(const tri of triangles){
      if(!fraction||tri.every(v=>v.x>=x)){polygon(tri,bottom);continue}
      if(tri.every(v=>v.x<=x)){polygon(tri,bottom+.0002);continue}
      const left:Vector3[]=[],right:Vector3[]=[]
      let start:Vector3|undefined,end:Vector3|undefined
      for(let k=0;k<3;k++){
        const a=tri[k],b=tri[(k+1)%3]
        ;(a.x<x?left:right).push(a)
        if((a.x<x)===(b.x<x))continue
        const cross=a.clone().lerp(b,(x-a.x)/(b.x-a.x))
        left.push(cross)
        right.push(cross)
        if(a.x<x)start=cross
        else end=cross
      }
      polygon(left,bottom+.0002)
      polygon(right,bottom)
      if(start&&end&&tri.every(v=>v.y>.001)){
        vertex(end,bottom+.0002);vertex(start,bottom+.0002);vertex(start,bottom)
        vertex(start,bottom);vertex(end,bottom);vertex(end,bottom+.0002)
      }
    }
    geometry.setDrawRange(0,i)
    buffer.needsUpdate=true
    geometry.computeVertexNormals()
  }
  return {geometry,cut}
}
