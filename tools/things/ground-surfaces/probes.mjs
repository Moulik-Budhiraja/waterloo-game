import {bounds,inRing} from '../../../src/geo.ts'
import {unionWorld} from '../../../src/union-plan.ts'
import {qWorld} from '../../../src/quantum-plan.ts'
import {pits} from '../../../src/excavation.ts'
import {boardwalkSpans} from '../../../src/park-boardwalk.ts'
import {lakeCrossings} from '../../../src/park-lake-plan.ts'

export function probes(index,data){
 const points=new Map(),counts={}
 function add(kind,x,z,level='ground',y=null){
  const key=Math.floor(x/256)+'_'+Math.floor(z/256)
  if(!points.has(key))points.set(key,[])
  points.get(key).push({kind,x,z,y,level})
 }
 for(const b of data.blocks)if(b.visit){
  const [x,z,u,v]=bounds(b.p)
  for(let i=Math.floor(2*x);i<2*u;i++)for(let j=Math.floor(2*z);j<2*v;j++){
   const a=i*.5+.25,c=j*.5+.25
   if(inRing(a,c,b.p)&&!b.holes?.some(r=>inRing(a,c,r)))add('floor',a,c)
  }
 }
 for(const [f,x,z] of [[unionWorld,-18,-1],[unionWorld,-80,-9],[qWorld,-32,-22],[qWorld,4,-18]])add('stair',...f(x,z))
 for(const pit of pits)for(let x=pit.x+.1;x<pit.u;x+=.2)for(let z=pit.z+.1;z<pit.v;z+=.2)
  if(pit.walls.every(w=>w([x,0,z])>0))add('excavation',x,z)
 for(const p of index.ring.links.values())for(const [i,a] of p.entries()){
  add('crossing',...a)
  if(i)add('crossing',(a[0]+p[i-1][0])/2,(a[1]+p[i-1][1])/2)
 }
 for(const [i,q] of lakeCrossings.entries())for(const span of boardwalkSpans(q))for(let j=0;j<span.count;j++){
  const [a,b,c,d]=span.panel(j)
  for(const p of [b,d]){
   const [x,y,z]=[0,1,2].map(k=>(a[k]+p[k]+c[k])/3)
   add('deck',x,z,'deck-'+i,y)
  }
 }
 return {counts,check(key){
  for(const {kind,x,z,y,level} of points.get(key)??[]){
   const hit=index.groundAt(x,z,level)
   const stat=counts[kind]??={samples:0,unexpected:0}
   stat.samples++
   if(kind==='crossing'?!hit:kind==='deck'?!hit||Math.abs(hit.y-y)>.001:!!hit)stat.unexpected++
  }
  points.delete(key)
 },remaining:()=>points.size}
}
