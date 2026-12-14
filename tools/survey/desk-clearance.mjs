// Find desk surfaces that run through the moulded backs of chairs. Centre
// distances alone miss these on stepped rows, where the following desk
// can be right at shoulder height. Use the same instances as the renderer.
import {Furnishings} from '../../src/furniture.ts'
import {UPHOLSTERY} from '../../src/mesh.ts'
import {storeys} from '../../src/levels.ts'
import {floor} from '../../tests/routes.mjs'
import {where} from '../../tests/world.mjs'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const cache=new Map()
function back(type){
  if(cache.has(type))return cache.get(type)
  const f=new Furnishings()
  f.add(type,0,0,0)
  let geometry
  f.populate({add:m=>{geometry=m.geometry;m.dispose()}})
  const p=geometry.attributes.position.array,idx=geometry.index?.array
  const edges=[]
  for(let k=0;k<(idx?.length??p.length/3);k+=3)for(let j=0;j<3;j++){
    const a=3*(idx?.[k+j]??k+j),b=3*(idx?.[k+(j+1)%3]??k+(j+1)%3)
    if(p[a+1]===p[b+1]||Math.max(p[a+1],p[b+1])<.54)continue
    if(Math.min(p[a+2],p[b+2])>-.06)continue
    edges.push([p[a],p[a+1],p[a+2],p[b],p[b+1],p[b+2]])
  }
  cache.set(type,edges)
  return edges
}
const id=(x,z)=>Math.floor(x)*8192+Math.floor(z)
function horizontalSurfaces(m){
  const {positions:p,indices:t,normals:n}=m,world=new Map()
  for(let k=0;k<t.length;k+=3){
    const a=3*t[k],b=3*t[k+1],c=3*t[k+2],y=p[a+1]
    if(n[a+1]<.997||Math.abs(y-p[b+1])>.002||Math.abs(y-p[c+1])>.002)continue
    const x=p[a],z=p[a+2],u=p[b]-x,v=p[b+2]-z,w=p[c]-x,d=p[c+2]-z
    const cross=u*d-v*w
    // A contrasting trim piece can sit directly on the chair itself.
    // Keep the broad surfaces, excluding thin strips and narrow trim.
    if(m.kinds[t[k]]===UPHOLSTERY)continue
    if(Math.abs(cross)<.032||Math.abs(cross)<.114*Math.max(Math.hypot(u,v),Math.hypot(w,d),Math.hypot(u-w,v-d)))continue
    const left=Math.min(x,x+u,x+w),right=Math.max(x,x+u,x+w)
    const top=Math.min(z,z+v,z+d),bottom=Math.max(z,z+v,z+d)
    const tri={x,z,u,v,w,d,cross,y,kind:m.kinds[t[k]],left,right,top,bottom}
    for(let i=Math.floor(left-.43);i<=right+.43;i++)for(let j=Math.floor(top-.43);j<=bottom+.43;j++){
      const key=id(i,j)
      if(!world.has(key))world.set(key,[])
      world.get(key).push(tri)
    }
  }
  return world
}
// Test actual shell edges at the height of each nearby table. Coplanar
// contact on its front edge is legal, so ignore a sub-millimetre sliver.
function crosses(e,edges,t){
  const y=(t.y-e[13])/e[5]
  if(y<.551||y>1.061)return
  for(const [a,b,c,d,f,g]of edges){
    const q=(y-b)/(f-b)
    if(q<0||q>1)continue
    const x=a+q*(d-a),z=c+q*(g-c)
    if(z>=-.057)continue
    const X=e[0]*x+e[8]*z+e[12]-t.x,Z=e[2]*x+e[10]*z+e[14]-t.z
    const u=(X*t.d-Z*t.w)/t.cross,v=(Z*t.u-X*t.v)/t.cross
    if(u>.001&&v>.001&&u+v<.999)return [X+t.x,t.y,Z+t.z]
  }
}
const mm=pt=>pt.map(q=>+q.toFixed(3))
export function deskClearance(r){
  const grid=horizontalSurfaces(r.m),hits=[],counts={}
  for(const [type,instances]of r.items.entries){
    if(!/^(?:chair-|dc-swivel|al-seat|al-tablet|auditorium|swivel|pas-|m3-chair)/.test(type))continue
    const edges=back(type)
    for(const matrix of instances){
      const e=matrix.elements,[x,y,z]=e.slice(12,15)
      const room=r.chairOwners.get(matrix)??r.l.b.ref+' '+r.level
      counts[room]=(counts[room]||0)+1
      for(const t of grid.get(id(x,z))??[]){
        if(x+.43<t.left||x-.43>t.right||z+.43<t.top||z-.43>t.bottom)continue
        const point=crosses(e,edges,t)
        if(!point)continue
        hits.push({room,type,level:r.level,chair:mm([x,y,z]),point:mm(point),surface:t.kind,
          extent:mm([t.left,t.top,t.right,t.bottom])})
        break
      }
    }
  }
  return {counts,hits}
}
export function collisions(keys){
  const report={counts:{},hits:[]}
  for(const ref of keys){
    const b=where(ref)
    for(const n of storeys(b)){
      const {counts,hits}=deskClearance(floor(b,n))
      for(const [k,v]of Object.entries(counts))report.counts[k]=(report.counts[k]||0)+v
      report.hits.push(...hits)
    }
  }
  return report
}
if(fileURLToPath(import.meta.url)===process.argv[1]){
  const [out,...keys]=process.argv.slice(2)
  const report=collisions(keys)
  writeFileSync(out,JSON.stringify(report))
  const rooms={}
  for(const {room}of report.hits)rooms[room]=(rooms[room]||0)+1
  console.log(Object.values(report.counts).reduce((a,b)=>a+b,0),'chairs,',report.hits.length,'possible collisions')
  for(const [key,n]of Object.entries(rooms).sort((a,b)=>b[1]-a[1]))console.log(key,n+'/'+report.counts[key])
}
