import type {Context} from '../feature-modules/index.ts'
import type {Navigation} from '../navigation/index.ts'
import type {Figure} from './gauge.ts'
import {trunkRadius} from '../../canopy.ts'
import {inRing} from '../../geo.ts'
import {along,distance,heading,type Point,type Refuge} from './escape.ts'
export type Panel={axis:'x'|'z',at:number,lo:number,hi:number}
export type Provider<T>={id:string,near:(x:number,z:number,r:number)=>readonly T[]}
export function crossing(p:Panel,a:Point,b:Point,r=0){
 const axis=p.axis,other=axis==='x'?'z':'x'
 if(Math.min(a[axis],b[axis])>p.at+r||Math.max(a[axis],b[axis])<p.at-r)return false
 const f=Math.max(0,Math.min(1,(p.at-a[axis])/(b[axis]-a[axis]||1)))
 const u=a[other]+f*(b[other]-a[other])
 return u>=p.lo-r&&u<=p.hi+r
}
export function terrain(ctx:Context,a:Figure,panels:Panel[],occupied:Set<string>,providers:Set<Provider<Refuge>>){
 const nav=ctx.get<Navigation>('navigation'),radius=a.r.length*.28
 const floor=(x:number,z:number)=>ctx.plan.floor(x,z)
 const supplied=()=>[...providers].flatMap(p=>p.near(a.x,a.z,25))
 function sites(){
  const kinds=a.r.refuge
  const list=supplied().filter(s=>kinds.includes(s.kind))
  if(kinds.includes('trunk'))for(const [i,tree] of ctx.plan.data.trees.entries()){
   const [x,z,h]=tree
   if(h>=5&&Math.hypot(a.x-x,a.z-z)<=25)list.push({kind:'trunk',id:'tree:'+i,x,z,radius:trunkRadius(tree)+radius+.02})
  }
  for(const area of ctx.plan.data.areas){
   const water=area.type==='water'
   if(!(water?kinds.includes('water'):area.type==='wood'&&kinds.includes('cover')))continue
   let best=water?15:25,bank:Point|undefined
   for(let i=0;i<area.p.length;i++){
    const [x,z]=area.p[i],[u,v]=area.p[(i+1)%area.p.length]
    const dx=u-x,dz=v-z,f=Math.min(1,Math.max(0,((a.x-x)*dx+(a.z-z)*dz)/(dx*dx+dz*dz||1)))
    const p={x:x+dx*f,z:z+dz*f},d=distance(a,p)
    if(d<=best){best=d;bank=p}
   }
   if(!bank)continue
   const p=along(bank,heading(a,bank),water?8:4)
   if(inRing(p.x,p.z,area.p)&&(!water||ctx.physics.wet(p.x,p.z)))list.push({...p,id:area.type+':'+area.p[0],kind:water?'water':'cover'})
  }
  return list
 }
 function clear(from:Point,to:Point,kind:string,height:number){
  if(panels.some(p=>crossing(p,from,to,radius)))return false
  const d=distance(from,to)
  if(kind!=='air'&&kind!=='water')return nav.clear([from.x,from.z],[to.x,to.z],{mode:'walk',radius,height:a.r.height,pace:a.r.sprint})
  const n=Math.max(1,Math.ceil(d/.08))
  for(let i=1;i<=n;i++){
   const {x,z}=along(from,heading(from,to),d*i/n)
   const y=floor(x,z)+height+(kind==='air'&&d>1?Math.min(i,n-i)*d/n*Math.tan(35*Math.PI/180):0)
   if(ctx.physics.blocked(x,y+.05,z,radius,a.r.height)||ctx.physics.roof(x,z,y)<y+a.r.height)return false
  }
  return kind!=='air'||height>0||!ctx.physics.wet(to.x,to.z)
 }
 return {sites,clear,floor,taken:(s:Refuge)=>occupied.has(s.id)||supplied().some(v=>v.id===s.id&&v.taken)}
}
