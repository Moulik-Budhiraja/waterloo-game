import {kerbs,kerb,north,south,riser,tread,stepTop,stepWalk} from '../../arts-steps.ts'
import {boardingFloor,busArea} from '../../terminal-plan.ts'
import {alLocal} from '../../arts-plan.ts'
import {onStair,stairLength,type Physics,type Walker} from '../../physics.ts'
import type {Filter,Hit,PhysicsService,Vec} from '../physics-and-ragdoll/service.ts'
import {capsule,cast,groundFace,solid} from './cast.ts'
import {length,scale,type Vector} from './drive.ts'

export const stepLimit=.2+1e-9
export const walkable=(ny:number)=>ny>=Math.cos(40*Math.PI/180)-1e-12
const up:Vec=[0,1,0],r=capsule.radius
const ball={kind:'sphere',radius:r} as const
export type Floor={
  y:number,sole:number,normal:Vec,hit:Hit|null,terrain:boolean,flight:boolean,approach?:boolean,
  contact?:Hit,edge?:Hit,invalid?:boolean,stone?:number
}
export const steep=(q:Floor)=>q.normal[1]>1e-8&&!walkable(q.normal[1])
export const pitch=(n:Vec,v:Vector)=>-(n[0]*v.x+n[2]*v.z)/n[1]
export function alongPlane(n:Vec,v:Vector){
  const speed=length(v)
  return speed?scale(v,speed/Math.hypot(speed,pitch(n,v))):v
}
export function roof(phys:Physics,x:number,y:number,z:number){
  return Math.min(phys.roof(x,z,y),phys.soffit?.(x,z,y)??Infinity)
}
export function same(a:Hit,b:Hit){
  return a.body.id===b.body.id&&a.body.owner===b.body.owner&&a.body.generation===b.body.generation&&a.part===b.part
}
export function filter(terrain:boolean):Filter{
  return {test:b=>b.owner!=='world'||!groundFace(b.id)||terrain&&b.id.startsWith('terrain/')}
}

// Use the authored walking ramp down the run, but never smooth the
// transverse boundary into another flight. Measure each side locally.
export function artsSide(x:number,z:number){
  if(x< -17||x>1.5||z<96||z>116.5)return
  const i=z<105?0:1,[u,v]=alLocal(x,z),s=i?-v:x
  const k=kerbs[i],d=(i?south-u:z-north)-kerb.w/2
  if(s<k.a||s>k.b||Math.abs(d)>r+.01)return
  const base=stepTop(...k.at(s,i?-.001:.001))
  if(base===undefined)return
  const a=k.at(s,0),b=k.at(s,i?-1:1)
  return {d,top:k.top(s),base,n:{x:b[0]-a[0],z:b[1]-a[1]}}
}

// The first riser projects past the start of the walking ramp. The
// capsule meets it before its centre crosses the line. At the other
// end it meets the landing while still climbing the last tread.
export function stairEnd(phys:Physics,x:number,y:number,z:number,approach=false){
  const lip=.022 // 21.5 mm of trim on the front of the riser
  for(const s of phys.stairs){
    const rise=s.entryRiser
    if(!rise||rise<=0||rise>stepLimit)continue
    const upper=!approach&&y>=s.y+s.rise-stepLimit&&y<=s.y+s.rise+.011
    if(!upper&&(y<s.y-.01||y>s.y+rise+.01))continue
    const [u,v]=upper?s.top:s.bottom,dx=x-u,dz=z-v
    if(Math.abs(dx)>s.width/2+r+lip||Math.abs(dz)>s.width/2+r+lip)continue
    const length=stairLength(s),span=length-s.landing
    if(!walkable(span/Math.hypot(span,s.rise)))continue
    const a=(s.top[0]-s.bottom[0])/length,b=(s.top[1]-s.bottom[1])/length
    if(Math.abs(dx*b-dz*a)>s.width/2)continue
    const d=dx*a+dz*b
    // During overlap the reported contact can fall just outside the face.
    if(approach?d>=-r-lip&&d<=0:d>=(upper?0:-2*lip)&&d<=r)return true
  }
  return false
}

function planAt(phys:Physics,p:Walker,x:number,z:number):Floor{
  const y=p.support?.top??phys.height(x,z)
  const flat:Floor={sole:y,y,normal:up,hit:null,terrain:false,flight:false}
  if(p.support)return flat
  const run=phys.stairs?.length?phys.flightAt(x,z,p.y):undefined
  if(run&&Math.abs(run.y-y)<1e-6){
    const {stair:s}=run
    const span=stairLength(s)-s.landing
    const valid=span>0&&walkable(span/Math.hypot(span,s.rise))&&(!s.treads||Math.abs(s.rise)/s.treads<=stepLimit)
    if(!valid)return {...flat,invalid:true}
    // stairProgress (via flightAt) already selected the connected return.
    // Recover its tangent on either straight or curved runs, keeping the
    // split landing level. The registered ramp remains the chase height.
    const split=s.split??.5
    const d=run.t*span+(run.t>split?s.landing:0)
    const a=onStair(s,d-.001),b=onStair(s,d+.001)
    const rise=s.landing&&Math.abs(run.t-split)<1e-9?0:s.rise
    const k=1/Math.hypot(span,rise)
    const normal:Vec=[(a[0]-b[0])*rise*k/.002,span*k,(a[1]-b[1])*rise*k/.002]
    return {...flat,flight:true,normal}
  }
  if(!phys.current&&x> -17&&x<1.5&&z>96&&z<116.5){
    const walk=stepWalk(x,z),side=artsSide(x,z)
    if(side){
      const {base,top,d}=side,sole=d<=0?top:base
      const lift=d<=0||d>r||top-base>stepLimit?sole:Math.max(base,top-r+Math.sqrt(r*r-d*d))
      return {...flat,y:lift,sole,stone:sole,flight:true}
    }
    if(walk!==undefined&&Math.abs(walk-y)<1e-5){
      const stone=stepTop(x,z),valid=riser<=stepLimit&&walkable(tread/Math.hypot(tread,riser))
      const dx=((stepWalk(x-.001,z)??y)-(stepWalk(x+.001,z)??y))/.002
      const dz=((stepWalk(x,z-.001)??y)-(stepWalk(x,z+.001)??y))/.002
      const k=1/Math.hypot(dx,1,dz)
      return {...flat,flight:valid,invalid:!valid,stone,normal:[dx*k,k,dz*k]}
    }
  }
  if(phys.current||phys.upper!==undefined||phys.passage)return flat
  if(phys.riding||busArea(x,z)){
    const deck=phys.riding?phys.carFloor:(u:number,v:number)=>boardingFloor(u,v,phys.walkY)
    if(deck&&Math.abs((deck(x,z)??Infinity)-y)<1e-6){
      // Differentiate the same cabin level on both sides. Never form a
      // slope between an upper aisle and the deck below it.
      const sample=(u:number,v:number)=>{
        const h=deck(u,v)??y
        return Math.abs(h-y)>.002?y:h
      }
      const dx=(sample(x-.001,z)-sample(x+.001,z))/.002
      const dz=(sample(x,z-.001)-sample(x,z+.001))/.002
      const k=1/Math.hypot(dx,1,dz)
      return {...flat,normal:[dx*k,k,dz*k],flight:true,invalid:!walkable(k)}
    }
  }
  const surfaces=phys.plan.terrain.surfaces
  const face=surfaces?.supportsAt(x,z).find(q=>Math.abs(q.y-y)<.001)
  if(!face)return flat
  // The full raised strip (gutter, lip, bevel, crest, back) is one
  // discontinuity. A steep triangle elsewhere is a bank.
  const curb=face.part.startsWith('curb-')
  return {...flat,terrain:face.level==='ground',normal:curb?up:face.normal.toArray()}
}

// Select the actual top below the axis independently of the lower cap.
// Contact with a convex edge need not put the sole on the upper level.
export function floorAt(phys:Physics,service:PhysicsService,p:Walker,x=p.x,z=p.z):Floor{
  const q=planAt(phys,p,x,z)
  if(!q.flight&&!p.support&&phys.stairs?.length&&stairEnd(phys,x,q.y,z,true))q.approach=true
  const support=(h:Hit)=>h.normal[1]>1e-7&&(!q.approach||h.body.owner!=='world'||h.part!=='room'||
    h.point[1]<=q.y+.01||!stairEnd(phys,...h.point))
  const from=p.y+.062,to=Math.max(Math.min(p.y-.001,q.y-.002),p.y-1.8)
  const local:Filter={...solid,test:(b,id)=>b.owner!=='world'||id==='room'&&!q.flight}
  const selectTop=()=>{
    const hit=service.ray([x,from,z],[x,to,z],local).find(support)
    if(hit&&hit.point[1]>q.sole+1e-7){
      q.sole=q.y=hit.point[1];q.normal=hit.normal;q.hit=hit
      q.terrain=q.flight=q.invalid=false;q.stone=undefined
    }
  }
  // The swept lower sphere encloses the support ray on ordinary
  // terrain. Ask for the ray only when a local body or room actually
  // enters that broad phase. No results survive this query.
  const terrain=q.terrain&&Math.abs(p.y-q.y)<=stepLimit
  if(!terrain)selectTop()
  if(q.flight||q.invalid||q.y<p.y-1.8)return q
  // Cast the actual lower hemisphere. On an infinite plane this gives
  // r*(1/ny-1). At a finite edge the witness moves onto the nosing.
  let nearby=false
  const high=Math.max(p.y,q.y)+r+.002,low=q.y-.002
  const hits=cast(service,[x,high+r,z],[x,low+r,z],{...local,test:(b,id)=>{
    if(local.test!(b,id)){nearby=true;return true}
    return q.terrain&&b.id.startsWith('terrain/')
  }},ball)
  if(terrain&&nearby)selectTop()
  const foot=hits.find(h=>support(h)&&(q.terrain||!h.body.id.startsWith('terrain/')||h.body.owner!=='world'))
  if(foot){
    const bottom=high+(low-high)*foot.fraction
    if(Math.abs(bottom-q.y)<1e-8)q.contact=foot
    if(bottom>q.y+1e-8){
      const n=q.normal,m=foot.normal
      const edge=Math.hypot(m[0]-n[0],m[1]-n[1],m[2]-n[2])>1e-5
      if(!edge||foot.point[1]-q.sole<=stepLimit){
        q.y=bottom;q.contact=foot
        if(edge)q.edge=foot
      }
    }
  }
  return q
}
