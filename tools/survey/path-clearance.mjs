// A vertical ray through each tread misses the vertical face of a beam,
// and stops before the turn through a landing. Trace a moving body along
// the entire route, including the wall surfaces drawn for other levels.
// Use the same local points as walk() for paths within a single building.
import {Vector3,Box3} from 'three'
import {geometry,shell} from './sight.mjs'
import {floor,SimulatedRooms} from '../../tests/routes.mjs'
import {where,phys,labels} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'

const tidy=p=>p.toArray().map(x=>+x.toFixed(3))
export function pathClearance(ref,routes,{step=.092,width=.176,head=1.859,foot=.242}={}){
  const l=where(ref),rooms=storeys(l).map(n=>floor(l,n))
  const w=Object.create(phys),s=new SimulatedRooms(w,labels)
  const volume=new Box3(),legs=[]
  for(const [id,path] of routes.entries()){
    const start=path.find(p=>p[2]===ref)
    if(!start||path.some(p=>p[2]&&p[2]!==ref))throw Error('Expected a single building in route '+id)
    let r=floor(l,start[3])
    s.live.set(l,r)
    s.enter(r)
    w.walkY=r.y
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j],d=Math.hypot(x-u,z-v),count=Math.ceil(d/step)
      if(!count)continue
      const samples=[]
      for(let i=0;i<=count;i++){
        const m=i/count,a=x+(u-x)*m,b=z+(v-z)*m
        const [X,Z]=r.world(a,b),h=w.height(X,Z)
        const run=w.flightAt(X,Z,h)
        if(run){
          const {stair:q,t}=run,n=q.level??(t>.5?q.upper??q.lower+1:q.lower)
          if(n!==r.level){r=floor(l,n);s.enter(r)}
        }
        w.walkY=h
        samples.push([a,h,b])
        volume.expandByPoint(new Vector3(a,h+foot,b))
        volume.expandByPoint(new Vector3(a,h+head,b))
      }
      legs.push({id,j,samples,dx:(z-v)*width/d,dz:(u-x)*width/d})
    }
  }
  if(!legs.length)return []
  const trace=geometry([...rooms,...shell(rooms[0],true)],volume.expandByScalar(width+.047))
  const hits=new Map()
  for(const {id,j,samples,dx,dz}of legs){
    for(const offset of [-1,0,1]){
      let previous
      for(const [a,h,b]of samples){
        const x=a+dx*offset,z=b+dz*offset
        let hit=trace(new Vector3(x,h+foot,z),new Vector3(x,h+head,z),.001)
        if(previous){
          const [X,H,Z]=previous
          for(const q of [Math.max(foot,.295),.53,.81,1.03,1.42,1.687,head-.019]){
            if(q>=head||q<foot||hit)continue
            hit=trace(new Vector3(X,H+q,Z),new Vector3(x,h+q,z),.0001)
          }
        }
        previous=[x,h,z]
        if(!hit)continue
        const {p,triangle:{kind,level,mid}}=hit
        const key=[id,j,kind,level,...tidy(mid)].join()
        if(!hits.has(key))hits.set(key,{route:id,leg:j,offset,level,kind,at:tidy(p),height:+(p.y-h).toFixed(3),mid:tidy(mid)})
      }
    }
  }
  return [...hits.values()]
}
