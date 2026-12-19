import {Vector3,Plane} from 'three'

// Called only for closed, consistently wound shells. A bounding box around a
// bent support can obstruct a real opening. Keep exact convex islands instead.
export function solids(geo){
  const p=geo.attributes.position,index=geo.index,points=new Map(),faces=[]
  const parent=new Map()
  function root(a){
    while(parent.get(a)!==a)a=parent.get(a)
    return a
  }
  for(let i=0;i<(index?.count??p.count);i+=3){
    const tri=[0,1,2].map(k=>{
      const v=new Vector3().fromBufferAttribute(p,index?index.getX(i+k):i+k)
      const key=v.toArray().join(',')
      if(!points.has(key)){points.set(key,v);parent.set(v,v)}
      return points.get(key)
    })
    for(const v of tri)parent.set(root(v),root(tri[0]))
    faces.push(tri)
  }
  const groups=new Map()
  for(const t of faces){
    const key=root(t[0])
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(t)
  }
  const shapes=[]
  for(const triangles of groups.values()){
    const vertices=[...new Set(triangles.flat())]
    if(vertices.length>64||vertices.length<4)continue
    const planes=triangles.map(t=>new Plane().setFromCoplanarPoints(...t))
    if(planes.some(plane=>vertices.some(v=>plane.distanceToPoint(v)>1e-7)))continue
    const center=vertices.reduce((a,b)=>a.add(b),new Vector3()).divideScalar(vertices.length)
    // Probe both sides of each supporting plane at the face centroid.
    if(!triangles.every((tri,i)=>{
      const point=tri.reduce((a,b)=>a.add(b),new Vector3()).divideScalar(3)
      const inside=d=>planes.every(plane=>plane.distanceToPoint(point.clone().addScaledVector(planes[i].normal,d))<=1e-7)
      return inside(-.001)&&!inside(.001)
    }))continue
    shapes.push({type:'hull',center:center.toArray(),rotation:[0,0,0,1],vertices:vertices.map(v=>v.clone().sub(center).toArray())})
  }
  return {shapes,islands:groups.size}
}
