import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {Ground} from '../src/height.ts'
import {Plan,footprint} from '../src/layout.ts'
import {Physics} from '../src/physics.ts'
import {CampusProps} from '../src/site.ts'
import {Room} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {local,distSq,bounds,inRing,clamp} from '../src/geo.ts'

const asset=p=>readFileSync(new URL('../public/assets/'+p,import.meta.url))
export const data=JSON.parse(asset('campus.json'))
data.assembly=JSON.parse(asset('assembly.json'))
const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
export const ground=new Ground(bytes(asset('ground.bin')),bytes(asset('cover.bin')))
export const plan=new Plan(data,ground)
export const phys=new Physics(plan)
export const labels={poster:{sign(){}}}
export const site=new CampusProps(phys,labels,new Group())
export const venues=plan.layouts.filter(l=>l.b.visit)
export const where=key=>venues.find(l=>l.b.ref===key||l.b.shop===key||l.b.id===key)
export function interior(layout,level){
  const r=new Room(layout,plan,labels,level)
  buildInterior(r)
  return r
}
export function navigation(r,step=.3){
  const [left,top,right,bottom]=r.bounds
  const w=Math.ceil((right-left)/step)+2,h=Math.ceil((bottom-top)/step)+2
  const cell=(x,z)=>clamp(Math.round((z-top)/step)+1,0,h-1)*w+clamp(Math.round((x-left)/step)+1,0,w-1)
  const point=i=>[left+(i%w-1)*step,top+(Math.floor(i/w)-1)*step]
  const mask=new Int32Array(w*h)
  const world=r.l.b
  const paint=(a,b,rad)=>{
    const x0=clamp(Math.floor((Math.min(a[0],b[0])-rad-left)/step),0,w-1)
    const x1=clamp(Math.ceil((Math.max(a[0],b[0])+rad-left)/step)+1,1,w-1)
    const z0=clamp(Math.floor((Math.min(a[1],b[1])-rad-top)/step),0,h-1)
    const z1=clamp(Math.ceil((Math.max(a[1],b[1])+rad-top)/step)+1,1,h-1)
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const x=left+(i-1)*step,z=top+(j-1)*step
      if(distSq(x,z,a,b)<rad*rad)mask[i+j*w]=-1
    }
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!r.inside(...point(j*w+i)))mask[j*w+i]=-1
  const obs=new Set()
  for(const o of [r.barriers,phys.walls,phys.outdoor]){
    for(const e of o.grid.around(...r.world((left+right)*.5,(top+bottom)*.5),Math.hypot(right-left,bottom-top)*.5+1)){
      if(obs.has(e)||e.base>r.y+1.7||e.top<r.y+.14)continue
      obs.add(e)
      paint(r.toRoom(e.a),r.toRoom(e.b),e.r+.29)
    }
  }
  const visited=new Int32Array(mask.length),components=[0]
  for(let i=0;i<mask.length;i++){
    if(mask[i])continue
    const id=components.length
    let n=1
    visited[0]=i;mask[i]=id
    for(let head=0;head<n;head++){
      const u=visited[head]
      for(let k=0;k<4;k++){
        const q=u+(k===0?-1:k===1?1:k===2?-w:w)
        if(mask[q]===0){mask[q]=id;visited[n++]=q}
      }
    }
    components.push(n*step*step)
  }
  const component=(p,reach=0)=>{
    let id=mask[cell(...p)]
    if(reach===0)return id
    for(let a=-reach;a<=reach;a+=step)for(let b=-reach;b<=reach;b+=step){
      const k=mask[cell(p[0]+a,p[1]+b)]
      if(k>0&&(id<1||components[k]>components[id]))id=k
    }
    return id
  }
  const doors=r.ground?r.l.doors.map(d=>r.toRoom(local(d.x,d.z,d.yaw,0,-.794))):[]
  if(['EV1','EV2','EV3','C2','B1','B2','STC','NH'].includes(world.ref)){
    for(const d of [...r.l.joints||[],...r.l.outlets||[],...r.l.edges.filter(e=>e.link?.label==='PAS').map(e=>e.link)]){
      if(d.level===r.level)doors.push(r.toRoom(local(d.x,d.z,d.yaw,0,-.795)))
    }
  }
  const lift=r.lift&&r.toRoom([r.lift.x,r.lift.z])
  const targets=lift?[...doors,lift]:doors
  return {component,mask,components,targets,doors,lift,point,cell,w,h,step,main:component(targets[0],.28)}
}
