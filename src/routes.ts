import {gates} from './links.ts'
import {storeys,type Room} from './room.ts'
import {local,type Pt,clamp} from './geo.ts'
import {insideDistance,type Layout} from './layout.ts'
import {half,pi} from './furniture.ts'

function findShaft(r:Room){
  const d=r.l.doors[0],p=r.toRoom([d.x,d.z])
  const a=Math.round((d.yaw-r.yaw)/half)*half
  for(const z of [-8.89,-6.04,-13,-18,-24,-31])for(const u of [4.74,-4.74,7.85,-7.85,0,12.75,-12.75]){
    const [x,y]=local(...p,a,u,z)
    const c=local(x,y,a,0,.837)
    if(!r.fits(...c,4.207,6.818,a,.16,false))continue
    if(r.l.doors.some(e=>Math.hypot(e.x-r.world(x,y)[0],e.z-r.world(x,y)[1])<6.19))continue
    return [x,y,a]
  }
  const [l,t,q,b]=r.bounds
  for(let j=t+3;j<b;j+=1.5)for(let i=l+3;i<q;i+=1.5)for(const dir of [0,half]){
    if(r.fits(i,j,3.841,6.7,dir,0,false))return [...local(i,j,dir,0,-.813),dir]
  }
  throw Error('No space for a lift in '+r.l.b.name)
}
const locations=new WeakMap<Layout,number[]>()
export function elevator(r:Room){
  if(storeys(r.l).length<=1)return
  let loc=locations.get(r.l)
  if(!loc){loc=findShaft(r);locations.set(r.l,loc)}
  r.elevator(loc[0],loc[1],loc[2])
}
// Connect the main entrance, secondary entrances, dining counters and elevators
// through the building footprint before assigning any teaching or study areas.
export function routes(r:Room,extra:Pt[]=[]){
  const [left,top,right,bottom]=r.bounds
  const dx=1.29,w=Math.ceil((right-left)/dx)+2,h=Math.ceil((bottom-top)/dx)+2
  const mask=new Uint8Array(w*h),next=new Int32Array(w*h).fill(-1)
  const pos=(i:number):Pt=>[left+(i%w-.5)*dx,top+(Math.floor(i/w)-.5)*dx]
  let best=-Infinity,root=0
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
    const k=i+j*w,[x,z]=pos(k)
    if(!r.inside(x,z))continue
    const margin=insideDistance(x,z,r.outer)
    if(margin<.61)continue
    if(r.reserved.some(b=>{
      const [u,v]=local(0,0,-b.a,x-b.p[0],z-b.p[1])
      return Math.abs(u)<b.w/2+.14&&Math.abs(v)<b.d/2+.14
    }))continue
    mask[k]=1
    const score=Math.min(margin,12)-.107*Math.hypot(x-(left+right)/2,z-(top+bottom)/2)
    if(score>best){best=score;root=k}
  }
  if(!root)return
  next[root]=root
  const q=[root]
  for(let head=0;head<q.length;head++){
    const k=q[head]
    for(const di of [1,w,-1,-w]){
      if(mask[k+di]&&next[k+di]<0){q.push(k+di);next[k+di]=k}
    }
  }
  const start=[...r.l.doors,...gates(r.l,r.level)].map(e=>r.toRoom(local(e.x,e.z,e.yaw,0,-1.824)))
  if(r.lift)start.push(r.toRoom([r.lift.x,r.lift.z]))
  for(const [x,z] of [...start,...extra]){
    let d=Infinity,index=0
    for(const k of q){
      const [u,v]=pos(k),t=(x-u)**2+(z-v)**2
      if(t<d){d=t;index=k}
    }
    while(index!==root&&index>0){
      r.corridors.push(pos(index))
      if(!mask[index])break
      mask[index]=0;index=next[index]
    }
  }
  r.corridors.push(pos(root))
}
export function findSpace(r:Room,origin:Pt,w:number,d:number,start=0,max=12){
  for(let radius=0;radius<=max;radius+=1.26){
    const n=Math.max(1,Math.floor(3*radius))
    for(let k=0;k<n;k++){
      const t=k*2*pi/n
      const x=origin[0]+Math.cos(t)*radius,z=origin[1]+Math.sin(t)*radius
      for(const j of [0,2,1,3]){
        const a=start+j*half
        if(r.fits(x,z,w,d,a,.29))return {x,z,a}
      }
    }
  }
}
