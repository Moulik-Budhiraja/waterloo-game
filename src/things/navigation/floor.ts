import {Grid,bounds,distSq,inRing,type Ring} from '../../geo.ts'
import {distance,type Point,type Edge} from './search.ts'

type Wall={a:Point,b:Point,r:number}
export type Floor={outer:Ring[],holes:Ring[],walls:Wall[],radius:number,edge:Edge,step?:number}
function crosses(a:Point,b:Point,c:Point,d:Point){
 const side=(a:Point,b:Point,c:Point)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
}
export function touches(a:Point,b:Point,w:Wall,r:number){
 const d=(w.r+r)**2
 return distSq(...a,w.a,w.b)<=d||distSq(...b,w.a,w.b)<=d||distSq(...w.a,a,b)<=d||
  distSq(...w.b,a,b)<=d||crosses(a,b,w.a,w.b)
}
// Search lazily when the straight line between two openings hits furniture.
// Every shortcut is tested as a capsule against the original barrier segments.
export function detour({edge,outer,holes,walls,radius,step=Math.min(.25,radius)}:Floor){
 const {a,b}=edge,grid=new Grid<Wall>(2)
 for(const ring of [...outer,...holes])ring.forEach((p,i)=>walls.push({a:p,b:ring[(i+1)%ring.length],r:0}))
 for(const w of walls)grid.addBox(w,bounds([w.a,w.b]),w.r+radius)
 const inside=(p:Point)=>outer.some(r=>inRing(...p,r))&&!holes.some(r=>inRing(...p,r))
 const clear=(p:Point,q:Point)=>{
  for(const w of grid.around((p[0]+q[0])/2,(p[1]+q[1])/2,distance(p,q)/2))
   if(touches(p,q,w,radius))return false
  return true
 }
 if(!inside(a)||!inside(b)||!clear(a,a)||!clear(b,b))return []
 type State={p:Point,x:number,z:number,g:number,f:number,parent?:State}
 const queue:State[]=[{p:a,x:0,z:0,g:0,f:distance(a,b)}],seen=new Set<string>()
 while(queue.length){
  const u=queue.pop()!,id=u.x+','+u.z
  if(seen.has(id))continue
  seen.add(id)
  if(distance(u.p,b)<step*2&&clear(u.p,b)){
   const path=[b]
   let cur=b
   for(let v:State|undefined=u;v;v=v.parent){
    if(v.parent&&clear(cur,v.parent.p))continue
    if(distance(cur,v.p)>1e-8)path.push(v.p)
    cur=v.p
   }
   path.reverse()
   return path.slice(1).map((p,i)=>({...edge,id:edge.id+':bend:'+i,a:path[i],b:p,start:0,end:distance(path[i],p),oneWay:false}))
  }
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const x=u.x+dx,z=u.z+dz
   if(seen.has(x+','+z))continue
   const p:Point=[a[0]+step*x,a[1]+step*z]
   if(!clear(u.p,p))continue
   const g=u.g+distance(u.p,p),f=g+distance(p,b)
   let lo=0,hi=queue.length
   while(lo<hi){const m=(lo+hi)>>1;if(queue[m].f>f)lo=m+1;else hi=m}
   queue.splice(lo,0,{x,z,p,g,f,parent:u})
  }
 }
 return []
}
