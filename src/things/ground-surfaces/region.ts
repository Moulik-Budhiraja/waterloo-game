import type {Rect,Pt} from '../../geo.ts'
import type {Surfaces} from './index.ts'

// Clip in three dimensions so the exported rim inherits the exact grade.
// Holes are absent cells in this subdivision, never filled exterior loops.
function clip(input:number[][],[x,z,u,v]:Rect){
 let ring=input
 for(const [axis,bound,d] of [[0,x,1],[2,z,1],[0,u,-1],[2,v,-1]]){
  const next:number[][]=[]
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   const A=d*(a[axis]-bound),B=d*(b[axis]-bound)
   if(A>=0)next.push(a)
   if(A*B<0)next.push(a.map((q,k)=>q+(b[k]-q)*A/(A-B)))
  }
  ring=next
 }
 return ring
}
export function region(index:Surfaces,box:Rect,level:string){
 const [x,z,u,v]=box
 if(!box.every(Number.isFinite)||u<=x||v<=z)throw Error('Invalid ground bounds')
 const inside=([a,b]:Pt)=>a>=x&&a<=u&&b>=z&&b<=v
 const links=Array.from(index.ring?.links??[]).filter(([,p])=>p.some(inside))
 const polygons=[],seen=new Set<string>()
 if(level==='ground')for(let i=Math.floor(x/2);i<=Math.floor(u/2);i++)for(let j=Math.floor(z/2);j<=Math.floor(v/2);j++){
  const key=Math.floor(i/128)+'_'+Math.floor(j/128)
  for(const face of index.tiles.get(key)?.get(i+256*j)??[]){
   const triangle=key+'/'+face.id
   if(seen.has(triangle))continue
   seen.add(triangle)
   const points=clip(face.v.map(p=>p.slice(0,3)),box)
   if(points.length<3)continue
   const [a,b,c]=face.v,dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1]
   const nx=dy*(c[2]-a[2])-dz*(c[1]-a[1]),nz=dx*(c[1]-a[1])-dy*(c[0]-a[0])
   const norm=Math.hypot(nx,nz)||1
   const {id,code,rank}=face.part
   polygons.push({triangle,owner:'ground-surfaces',part:id,code,rank:rank??0,level,points,downhill:[nx/norm,nz/norm]})
  }
 }
 polygons.sort((a,b)=>a.rank-b.rank)
 return {revision:index.revision,level,bounds:box,polygons,links}
}
