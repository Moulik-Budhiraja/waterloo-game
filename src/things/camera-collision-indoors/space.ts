import {Vector3} from 'three'
import {local} from '../../geo.ts'
import {grabPoles,coach,onboardBus,type Layover} from '../../terminal-plan.ts'
import {lengths,widths,roofs} from '../../road-contact.ts'
import type {Car} from '../../stalls.ts'
import type {Physics} from '../../physics.ts'
import type {Crowd} from '../../crowd.ts'
import type {Person} from '../../people.ts'
import type {contact} from './sweep.ts'

export type Body={id:string,x:number,z:number,base:number,top:number,r:number}
type Hit=ReturnType<typeof contact>

// Clip a line to a finite vertical cylinder. Expanded flat caps conservatively
// enclose the rounded ends of the actor capsule and the swept near plane.
export function cylinder(a:Vector3,b:Vector3,p:Body,r:number,hit:Hit){
  const x=a.x-p.x,z=a.z-p.z,u=b.x-a.x,v=b.z-a.z,h=b.y-a.y
  const k=u*u+v*v,m=x*u+z*v,n=x*x+z*z-(p.r+r)**2
  const disc=m*m-k*n
  if(disc<0||(!k&&n>0))return
  let lo=0,hi=1
  if(k){const d=Math.sqrt(disc);lo=Math.max(0,(-m-d)/k);hi=Math.min(1,(d-m)/k)}
  const bottom=p.base-r-a.y,top=p.top+r-a.y
  if(h){
    lo=Math.max(lo,(h>0?bottom:top)/h)
    hi=Math.min(hi,(h>0?top:bottom)/h)
  }else if(bottom>0||top<0)return
  if(lo>hi||lo>=hit.fraction)return
  hit.fraction=lo;hit.part=p.id
  hit.normal.set(x+lo*u,0,z+lo*v).normalize()
}

export function occupants(crowd:Crowd,anchor:Vector3,fixtures:Person[]){
  const bodies:Body[]=[]
  function add(person:Person,id:string){
    const {x,y,z}=person.group.position
    if(!person.group.visible||!person.model.visible||Math.abs(x-anchor.x)>10||Math.abs(z-anchor.z)>10)return
    const top=person.bones?.Head?.localToWorld(new Vector3(0,.25,0)).y??y+1.74
    bodies.push({x,z,base:y,top,r:.30,id})
  }
  for(const actor of crowd.pool)if(actor.used)add(actor.person,'resident/'+actor.id)
  fixtures.forEach((p,i)=>add(p,'passenger/'+i))
  return bodies
}

export function cabinAt(anchor:Vector3){
  const bus=onboardBus(anchor.x,anchor.z)
  if(bus&&anchor.y>bus.y&&anchor.y<bus.y+(bus.go?coach.high:2.958))return bus
}

type Frame=Pick<Layover,'x'|'y'|'z'|'angle'|'code'|'w'|'go'>&{rail?:{offset:number,grade:number}}
export const riderFrames=new WeakMap<Physics,Frame>()
export class Space {
  bodies:Body[]
  bus?:Frame
  upper:boolean
  vehicle?:Car
  origin=0
  private indexed?:Body[]
  constructor(bodies:Body[]=[],bus?:Frame,upper=false){
    this.bodies=bodies;this.bus=bus;this.upper=upper
  }
  // The player's car is exempt only from the interior of its own boom.
  // Return the fraction where that ray leaves its oriented body.
  exit(a:Vector3,b:Vector3,r:number){
    const c=this.vehicle
    if(!c)return 0
    const shape=c.build??c.parking
    const [x,z]=local(0,0,-c.a,a.x-c.x,a.z-c.z)
    const [u,v]=local(0,0,-c.a,b.x-c.x,b.z-c.z)
    const half=(shape?.half??widths[c.body])+r,len=(shape?.len??lengths[c.body])+r
    const roof=c.y+(shape?.top??roofs[c.body])+r
    if(Math.abs(x)>half||Math.abs(z)>len||a.y>roof||a.y<c.y-r)return 0
    return Math.min(1,u===x?Infinity:(Math.sign(u-x)*half-x)/(u-x),
      v===z?Infinity:(Math.sign(v-z)*len-z)/(v-z),
      b.y===a.y?Infinity:((b.y>a.y?roof:c.y-r)-a.y)/(b.y-a.y))
  }
  poles(){
    const t=this.bus
    if(!t||t.rail)return []
    if(this.indexed)return this.indexed
    const front=(t.go?[1]:[-1,1]).map(k=>{
      const [x,z]=local(t.x,t.z,t.angle,t.go?t.w-3.308:2.521,k*.616)
      return {x,z,base:t.y+.289,top:t.y+.289+(t.go?1.742:2.661),r:.024,id:t.code+'/front/'+k}
    })
    if(t.go)return this.indexed=front
    return this.indexed=grabPoles.map(([u,v],i)=>{
      const [x,z]=local(t.x,t.z,t.angle,u,v)
      return {x,z,base:t.y+.259,top:t.y+2.946,r:.023,id:t.code+'/grab/'+i}
    }).concat(front)
  }
  cast(a:Vector3,b:Vector3,r:number,hit:Hit){
    for(const p of this.bodies)cylinder(a,b,p,r,hit)
    const t=this.bus
    if(!t)return hit
    const [x,z]=local(0,0,-t.angle,a.x-t.x,a.z-t.z)
    const [u,v]=local(0,0,-t.angle,b.x-t.x,b.z-t.z)
    const stair=t.go&&v<coach.rail&&u>coach.top&&u<coach.foot
    const roof=t.rail?t.y+2.51+u*t.rail.grade:t.y+(t.go?(this.upper||stair?coach.high:coach.upper)-.061:2.958)
    const floor=t.rail?t.y+.31+u*t.rail.grade:t.y+(this.upper&&!stair?coach.upper:0)
    const clip=(start:number,end:number,bound:number,id:string,nx:number,ny:number,nz:number)=>{
      if(end<=bound-r)return
      const f=end>start?Math.max(0,(bound-r-start)/(end-start)):0
      if(f>=hit.fraction)return
      hit.fraction=f;hit.part=t.code+'/'+id
      const [i,j]=local(0,0,t.angle,nx,nz)
      hit.normal.set(i,ny,j)
    }
    for(const s of [-1,1]){
      clip(x*s,u*s,t.rail?t.w-s*t.rail.offset:t.w-.113,'end',-s,0,0)
      clip(z*s,v*s,t.rail?1.25:1.286,'side',0,0,-s)
    }
    clip(a.y,b.y,roof,'roof',0,-1,0)
    clip(-a.y,-b.y,-floor,'floor',0,1,0)
    return hit
  }
}

// Static deck revisions are synchronous today. The resident list stays
// readable while a replacement is being prepared or if its build fails.
export class SpanIndex {
  private key?:string
  private revision=0
  private resident?:Body[]
  private stopped=false
  read(space:Space){
    const b=space.bus
    if(!b||b.rail||this.stopped){
      this.reset()
      return []
    }
    const key=[b.code,b.x,b.y,b.z,b.angle].join('/')
    if(key!==this.key){
      this.reset()
      this.key=key
      this.resident=space.poles()
    }
    return this.resident??space.poles()
  }
  stage(){
    const revision=++this.revision
    return (rows?:Body[])=>{
      if(this.stopped||revision!==this.revision||!rows)return false
      this.revision++
      this.resident=rows
      return true
    }
  }
  reset(){this.revision++;this.key=this.resident=undefined}
  stop(){this.stopped=true;this.reset()}
}
