import {Vector3,Quaternion} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Point} from './index.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'

// Clip each resident triangle to the requested footprint, including
// its height at new vertices. A missing strip cannot pass an area test.
export function grass(ctx:Pick<Context,'ground'|'physics'>,solver:PhysicsService,
  point:Point,facing:Point,kind:'seat'|'lie'){
  const [x,y,z]=point,sheet=ctx.ground.surfaces
  const length=Math.hypot(facing[0],facing[2])
  if(!length||![...point,...facing].every(Number.isFinite))throw Error('invalid ground frame')
  if(!sheet)return null
  const f=new Vector3(facing[0]/length,0,facing[2]/length),across=new Vector3(f.z,0,-f.x)
  const d=kind==='lie'?.9:.3,r=Math.hypot(.3,d)
  const region=sheet.groundRegion([x-r,z-r,x+r,z+r])
  const at=(u:number,v:number)=>new Vector3(x,y,z).addScaledVector(across,u).addScaledVector(f,v)
  let area=0
  const parts=new Set<string>()
  for(const face of region.polygons){
    let polygon=face.points.map(q=>{
      const p=new Vector3(q[0]-x,q[1]-y,q[2]-z)
      return [p.dot(across),p.y,p.dot(f)]
    })
    for(const [k,limit] of [[0,.3],[2,d]])for(const sign of [-1,1]){
      const next=[]
      for(let i=0;i<polygon.length;i++){
        const a=polygon[i],b=polygon[(i+1)%polygon.length],u=limit-sign*a[k],v=limit-sign*b[k]
        if(u>=0)next.push(a)
        if(u*v<0)next.push(a.map((n,j)=>n+(b[j]-n)*u/(u-v)))
      }
      polygon=next
    }
    const contribution=Math.abs(polygon.reduce((n,a,i)=>{
      const b=polygon[(i+1)%polygon.length]
      return n+a[0]*b[2]-a[2]*b[0]
    },0))/2
    if(contribution<1e-12)continue
    if(face.code!==1||polygon.some(([u,h,v])=>{
      const p=at(u,v)
      return Math.abs(h)>.05||ctx.physics.wet(p.x,p.z)
    }))return null
    area+=contribution
    parts.add(face.part)
  }
  if(Math.abs(area-1.2*d)>1e-7||ctx.physics.wet(x,z))return null
  const rotation=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),Math.atan2(f.x,f.z))
  const height=kind==='lie'?.6:1.74
  const hits=solver.overlap({kind:'box',half:[.3,height/2,d]},
    {position:[x,y+height/2,z],orientation:rotation.toArray()},{actors:true,sensors:false})
  if(hits.some(h=>!(h.body.owner==='world'&&h.body.id.startsWith('terrain/')&&parts.has(h.part)&&Math.abs(h.point[1]-y)<=.05)))return null
  return freeze({kind,point:[...point],facing:f.toArray(),parts:[...parts].sort(),revision:region.revision,
    polygon:[at(-.3,-d),at(-.3,d),at(.3,d),at(.3,-d)].map(p=>p.toArray())})
}
