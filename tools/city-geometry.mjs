import {Grid,bounds} from '../src/geo.ts'

// Build a height query from the same triangles used by the near mesh.
// The source surveys and rendered structure can have different origins.
export function renderedTop(mesh){
  const grid=new Grid(3)
  const v=mesh.positions,t=mesh.indices
  for(let i=0;i<t.length;i+=3){
    const [a,c,d]=[3*t[i],3*t[i+1],3*t[i+2]]
    const x=v[a],z=v[a+2],y=v[a+1],dx=v[c]-x,dz=v[c+2]-z,ex=v[d]-x,ez=v[d+2]-z
    const det=dx*ez-dz*ex
    if(Math.abs(det)<1e-8)continue
    const p=[[x,z],[x+dx,z+dz],[x+ex,z+ez]]
    grid.addBox({x,z,y,dx,dz,ex,ez,dy:v[c+1]-y,ey:v[d+1]-y,det},bounds(p),.001)
  }
  return (x,z)=>{
    let y=-Infinity
    for(const q of grid.at(x,z)||[]){
      const dx=x-q.x,dz=z-q.z
      const s=(dx*q.ez-dz*q.ex)/q.det,t=(dz*q.dx-dx*q.dz)/q.det
      if(s<-.000001||t<-.000001||s+t>1.000001)continue
      y=Math.max(y,q.y+s*q.dy+t*q.ey)
    }
    return y
  }
}
