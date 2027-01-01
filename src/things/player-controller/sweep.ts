import {brake,type Drift} from '../moving-platform-riding/momentum.ts'
import {CENTER,clamp,edgeRadius,RADIUS} from '../../geo.ts'
import type {Physics,Walker} from '../../physics.ts'
import type {Hit,PhysicsService,Vec} from '../physics-and-ragdoll/service.ts'
import {dot,hitTime,length,project,scale,segment,type Vector} from './drive.ts'
import {capsule,cast,span,type Posture,type Contact} from './cast.ts'
import {alongPlane,artsSide,filter,floorAt,pitch,roof,same,stairEnd,steep,stepLimit,walkable,type Floor} from './support.ts'
export {capsule,cast,height,solid,type Contact} from './cast.ts'
export {floorAt} from './support.ts'

const epsilon=1e-9
export function fence(phys:Physics,p:Walker,move:Vector){
  // Someone already past the edge, after a shove, may only come back.
  const edge=phys.loaded
  if(edge){
    const stop=(at:number,by:number,low:number,high:number)=>{
      const to=clamp(at+by,Math.min(low,at),Math.max(high,at))
      return to===at+by?by:to-at
    }
    const x=stop(p.x,move.x,edge[0],edge[2]),z=stop(p.z,move.z,edge[1],edge[3])
    if(x!==move.x||z!==move.z)move={x,z}
  }
  const x=p.x+move.x,z=p.z+move.z
  const r=Math.hypot(x-CENTER[0],z-CENTER[1])
  // The radial fence bounds the published Waterloo survey. A separately
  // loaded district (e.g. a Kitchener interior) owns its own page edges.
  // A step from inside can never cross the radial fence to enter it.
  const outside=r>RADIUS&&r>edgeRadius(x,z)
  if(outside&&!(phys.bodies?.regions?.ready(p.x,p.z)&&
      Math.hypot(p.x-CENTER[0],p.z-CENTER[1])>edgeRadius(p.x,p.z)+1e-6)){
    let a=0,b=1
    for(let i=0;i<24;i++){
      const t=(a+b)/2,u=p.x+t*move.x,v=p.z+t*move.z
      if(Math.hypot(u-CENTER[0],v-CENTER[1])>edgeRadius(u,v))b=t
      else a=t
    }
    return scale(move,a)
  }
  if(phys.wet(x,z)&&!phys.wet(p.x,p.z)&&!phys.swimmable(x,z)){
    if(!phys.wet(p.x,z))return {x:0,z:move.z}
    if(!phys.wet(x,p.z))return {x:move.x,z:0}
    return {x:0,z:0}
  }
  return move
}

function horizontal(hit:Hit){
  const [x,,z]=hit.normal
  return scale({x,z},1/(Math.hypot(x,z)||1))
}

// The preview consumes no drive. Do not skip an intervening face or
// borrow clearance from the next riser. The head must clear the whole
// rise at the approach, through the crossing and at the far support.
function preview(phys:Physics,service:PhysicsService,p:Walker,q:Floor,hit:Hit,shape:Posture){
  const height=span(shape)
  const n=horizontal(hit),[x,top,z]=hit.point
  if(hit.normal[1]<=0||top-q.sole>stepLimit||top<=q.sole+epsilon)return false
  const terrain=hit.body.owner==='world'&&hit.body.id.startsWith('terrain/')
  const room=hit.body.owner==='world'&&hit.part==='room'
  if(hit.body.owner==='world'&&!terrain&&!room)return false
  const u=x-n.x*.00001,w=z-n.z*.00001
  const scout=Object.assign(Object.create(p),{y:top}) as Walker
  const far=floorAt(phys,service,scout,u,w)
  if(steep(far)||far.sole-q.sole>stepLimit||Math.abs(far.sole-top)>.002)return false
  if(!terrain&&!room){
    if(!far.hit||!same(hit,far.hit))return false
    // A single line or rail beneath the cap is not a load-bearing top.
    const pivot=floorAt(phys,service,scout,x-n.x*.08,z-n.z*.08)
    if(!pivot.hit||!same(hit,pivot.hit)||steep(pivot))return false
  }
  const high=Math.max(top,far.y)
  if(high+height>Math.min(roof(phys,p.x,p.y,p.z),roof(phys,u,top,w))+epsilon)return false
  const a:Vec=[p.x,p.y,p.z],b:Vec=[p.x,high,p.z],c:Vec=[u,high,w]
  const mask=filter(q.terrain)
  return !cast(service,a,b,mask,shape).some(h=>h.fraction<1-1e-7)&&
    !cast(service,b,c,mask,shape).some(h=>h.fraction<1-1e-7)&&
    (high-far.y<=epsilon||!cast(service,c,[u,far.y,w],mask,shape).some(h=>h.fraction<1-1e-7))
}

function boundary(p:Walker,move:Vector,q:Floor,dest:Floor):Hit|undefined{
  const side=artsSide(p.x,p.z)??artsSide(p.x+move.x,p.z+move.z)
  const contact=(fraction:number,n:Vector,part:string):Hit=>({
    body:{owner:'world',id:part,generation:0},part,normal:[n.x,0,n.z],material:'hard',level:0,
    fraction,point:[p.x+move.x*fraction,q.sole,p.z+move.z*fraction]})
  if(side&&side.top-side.base>stepLimit){
    const speed=dot(move,side.n)
    const w=Math.sqrt(capsule.radius**2-Math.max(0,capsule.radius-side.top+side.base)**2)
    if(speed<0&&side.d>0&&side.d+speed<w)return contact(Math.max(0,(w-side.d)/speed),side.n,'arts-kerb')
  }
  if(dest.invalid||dest.sole-q.sole>stepLimit&&!steep(q))
    return contact(0,scale(move,-1/length(move)),'riser')
}

// Only substitute a registered ramp for its own underlying treads.
// Walls, rails, other floors and soffits still participate.
export function atFlight(phys:Physics,hit:Hit,sole?:number){
  // The same triangle is a tread from above and a ceiling from below.
  if(hit.body.owner!=='world'||hit.part!=='room'||hit.normal[1]< -1e-7)return false
  const [x,y,z]=hit.point
  // An airborne sweep can land on the ramp but must hit its sides.
  if(sole===undefined&&hit.normal[1]<=1e-7)return false
  const run=phys.flightAt(x,z,y)
  if(!run||!run.stair.rise){
    if(sole!==undefined&&Math.abs(y-sole)>stepLimit)return false
    return sole!==undefined&&stairEnd(phys,x,y,z)||!!run&&y>=run.y-stepLimit&&y<=run.y+.01
  }
  const h=run.stair.treads?Math.abs(run.stair.rise/run.stair.treads):stepLimit
  return h<=stepLimit&&Math.abs(y-run.y)<=h+1e-5
}

function path(p:Walker,phys:Physics,service:PhysicsService,move:Vector,q:Floor|undefined,shape:Posture){
  const height=span(shape)
  const {x,y,z}=p,u=x+move.x,w=z+move.z
  const dest=q?floorAt(phys,service,p,u,w):undefined
  const drop=q&&dest&&q.sole-dest.sole>stepLimit
  const endY=!dest||drop?y:dest.y
  const mask=filter(!!q?.terrain&&!!dest?.terrain)
  const flight=q?.flight||dest?.flight||q?.approach||dest?.approach
  // A triangle can give a grazing wall normal exactly at a seam. Use
  // the sphere witness for support, not a second horizontal constraint.
  const bearing=(h:Hit)=>q&&dest&&h.body.owner==='world'&&h.body.id.startsWith('terrain/')&&
    h.normal[1]>1e-7&&h.point[1]-q.sole<=stepLimit&&
    (walkable(h.normal[1])||h.part.startsWith('curb-')||steep(q)||steep(dest))
  const sweep=(a:Vec,b:Vec)=>cast(service,a,b,mask,shape).filter(h=>!bearing(h)&&(!flight||!atFlight(phys,h,y)))
  const from:Vec=[x,y,z]
  // Cast along the current plane first. Never turn a steep face into a
  // staircase by fitting the endpoint before checking the incoming path.
  const dy=q?pitch(q.normal,move):0
  let hits=sweep(from,[u,y+dy,w])
  if(!q||!dest)return {hits,dest,drop}
  const limit=boundary(p,move,q,dest)
  // Include narrow discontinuities, even if both endpoints are back
  // on the same low top. Compare adjacent faces, not the starting y
  // against all later samples on a continuous bank.
  if(q.terrain&&dest.terrain){
    const faces=phys.plan.terrain.surfaces!.sweepGround([x,z],[u,w])
    for(let i=1;i<faces.length;i++){
      const a=faces[i-1],b=faces[i]
      const rise=b.y-a.y+(a.normal.x*(b.x-a.x)+a.normal.z*(b.z-a.z))/a.normal.y
      if(a.triangle===b.triangle||!walkable(a.normal.y)||rise<=stepLimit)continue
      const n=scale(move,-1/length(move))
      hits.push({body:{owner:'world',id:'terrain/'+b.triangle,generation:0},part:b.part,
        level:0,material:'hard',normal:[n.x,0,n.z],point:[b.x,b.y,b.z],fraction:a.distance/length(move)})
      break
    }
  }
  if(limit)hits.push(limit)
  const first=hits[0]
  if(!limit&&first&&endY>y+dy-epsilon&&first.normal[1]>0){
    const curb=first.body.owner==='world'&&first.part.startsWith('curb-')
    const continuous=(q.terrain&&dest.terrain&&first.body.id.startsWith('terrain/')&&
      (walkable(first.normal[1])||curb&&first.point[1]-q.sole<=stepLimit))||
      q.hit&&same(q.hit,first)&&Math.abs(dot(horizontal(first),move))<1e-10
    if(continuous||preview(phys,service,p,q,first,shape))hits=[]
  }
  if(!hits.length&&Math.abs(endY-y-dy)>epsilon){
    // Majorize the concave-up clearance requirement by the high endpoint
    // for this substep only. The downward sphere witness supplies the
    // exact finite-edge arc on either approach, including reversals.
    const high=Math.max(y,endY),a:Vec=[x,high,z],b:Vec=[u,high,w]
    const up=endY>y?sweep(from,a).filter(h=>h.fraction<1-1e-7):[]
    if(up.length)hits=up.map(h=>({...h,fraction:0}))
    else hits=sweep(a,b).filter(hit=>!(hit.normal[1]>0&&hit.fraction>1-1e-6&&
      (dest.edge&&same(hit,dest.edge)||dest.hit&&same(hit,dest.hit))))
    if(!hits.length&&endY<y){
      const down=sweep(b,[u,endY,w]).filter(h=>h.fraction<1-1e-6&&h.normal[1]<.00001)
      if(down.length)hits=down.map(h=>({...h,fraction:0}))
    }
  }
  if(endY+height>roof(phys,u,endY,w)+epsilon){
    const n=scale(move,-1/length(move))
    hits.push({body:{owner:'world',id:'soffit',generation:0},part:'soffit',level:0,material:'hard',
      normal:[n.x,0,n.z],fraction:0,point:[x,y+height,z]})
  }
  hits.sort((a,b)=>a.fraction-b.fraction)
  return {hits,dest,drop}
}

export function travel(p:Walker,phys:Physics,service:PhysicsService,want:Vector,full:number,outgoing:number,h:number,floor?:Floor,shape:Posture=capsule,acceleration=1,stride?:(speed:number,move:Vector,heading:number)=>number,drift?:Drift){
  let cycles=0,driven=0,metres=0,attempt={x:0,z:0}
  let time=h,distance=0,v={x:p.vx,z:p.vz},lost=false
  const planes:Vector[]=[],contacts:Contact[]=[]
  if(!floor){
    const k=1-Math.exp(-4*h)
    v={x:v.x+(want.x-v.x)*k,z:v.z+(want.z-v.z)*k}
  }else if(length(v)&&p.vy)v=scale(v,Math.hypot(length(v),p.vy)/length(v))
  for(let advance=0;advance<8&&time>1e-12;advance++){
    const start=project(v,planes),target=project(want,planes)
    const part=floor?segment(start,target,full,outgoing,time,acceleration):
      {duration:time,end:start,move:scale(start,time),rate:outgoing}
    const {duration,end}=part
    if(!advance)attempt=part.move
    v=end
    const drive=floor?alongPlane(floor.normal,part.move):part.move
    const initial=drift&&{...drift,...project(drift,planes)}
    const slide=initial&&brake(initial,duration)
    if(slide)drift=slide.end
    const move=slide?{x:drive.x+slide.move.x,z:drive.z+slide.move.z}:drive
    if(length(move)<1e-13){time-=duration;outgoing=part.rate;continue}
    const bounded=fence(phys,p,move)
    if(bounded!==move){
      if(move.x!==bounded.x)v={...v,x:0}
      if(move.z!==bounded.z)v={...v,z:0}
    }
    if(!length(bounded))break
    const {hits,dest,drop}=path(p,phys,service,bounded,floor,shape)
    const first=hits[0],f=first?.fraction??1
    p.x+=bounded.x*f;p.z+=bounded.z*f
    const accepted=length(bounded)*f*length(part.move)/length(move)
    distance+=accepted
    if(stride&&accepted){
      const t=first?hitTime(start,end,horizontal(first),f):1
      const at={x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t}
      cycles+=accepted/stride(length(at),bounded,p.heading)
      if(dot(bounded,target)>0&&dot(start,target)>=-1e-12){
        driven+=duration*t
        metres+=length(bounded)*f
      }
    }
    if(floor&&f>0){
      const next=f===1?dest!:floorAt(phys,service,p)
      if(drop&&floor.sole-next.sole>stepLimit){lost=true;floor=undefined;p.grounded=false;p.vy=0}
      else {floor=next;p.y=floor.y}
    }
    if(!first){outgoing=part.rate;time-=duration;continue}
    const n0=horizontal(first)
    const t=initial?f:hitTime(start,end,n0,f)
    if(initial)drift=brake(initial,duration*t).end
    time-=duration*t
    v={x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t}
    for(const hit of hits){
      if((hit.fraction-f)*length(bounded)>1e-7)break
      const n=length(horizontal(hit))?horizontal(hit):scale(bounded,-1/length(bounded))
      planes.push(n)
      contacts.push({...hit,at:[p.x,p.y,p.z],fraction:1-time/h,speed:Math.max(0,-dot(v,n)),
        blocked:Math.max(0,-dot(move,n)*(1-f))})
    }
    v=project(v,planes)
    if(drift)Object.assign(drift,project(drift,planes))
    if(!drift&&length(v)<epsilon&&length(project(want,planes))<epsilon)break
  }
  if(floor){
    v=alongPlane(floor.normal,v)
    p.vy=pitch(floor.normal,v)
  }
  p.vx=v.x;p.vz=v.z
  return {drift,distance,outgoing,contacts,floor,lost,cycles,attempt,driven,metres}
}

export function slide(p:Walker,phys:Physics,service:PhysicsService,want:Vector,full:number,outgoing:number,h:number,q:Floor,shape:Posture=capsule){
  const [x,y,z]=q.normal,sin=Math.hypot(x,z)
  const down={x:x/sin,z:z/sin},side={x:down.z,z:-down.x}
  const gravity=9.81*sin,cap=5.8
  const start=Math.min(cap,Math.max(0,dot({x:p.vx,z:p.vz},down)*y-p.vy*sin))
  const duration=Math.min(h,(cap-start)/gravity),end=Math.min(cap,start+gravity*h)
  const distance=start*duration+.5*gravity*duration**2+cap*(h-duration)
  const cross=segment(scale(side,p.vx*side.x+p.vz*side.z),scale(side,dot(want,side)),full,outgoing,h)
  const limit=Math.sqrt(Math.max(0,cap**2-end**2))
  const lateral=Math.max(-limit,Math.min(limit,dot(cross.end,side)))
  const across=Math.max(-limit*h,Math.min(limit*h,dot(cross.move,side)+lateral*(h-cross.duration)))
  const move={x:down.x*distance*y+side.x*across,z:down.z*distance*y+side.z*across}
  const {hits,dest,drop}=path(p,phys,service,move,q,shape)
  const f=hits[0]?.fraction??1
  const planes=hits.filter(v=>v.fraction-f<1e-7).map(horizontal)
  const v=project({x:down.x*end*y+side.x*lateral,z:down.z*end*y+side.z*lateral},planes)
  p.x+=move.x*f;p.z+=move.z*f
  p.vx=v.x;p.vz=v.z;p.vy=pitch(q.normal,v)
  let floor=drop?undefined:f<1?floorAt(phys,service,p):dest
  // The wall cancels gravity into it, not the unused contour travel.
  const remainder=project(scale(move,1-f),planes)
  if(floor&&length(remainder)>epsilon){
    p.y=floor.y
    const second=path(p,phys,service,remainder,floor,shape)
    const t=second.hits[0]?.fraction??1
    p.x+=remainder.x*t;p.z+=remainder.z*t
    floor=second.drop?undefined:t<1?floorAt(phys,service,p):second.dest
    const clipped=project(v,planes.concat(second.hits.map(horizontal)))
    p.vx=clipped.x;p.vz=clipped.z;p.vy=pitch(q.normal,clipped)
  }
  if(floor)p.y=floor.y
  p.grounded=!!floor&&!steep(floor)
  if(p.grounded)p.vy=pitch(floor!.normal,v)
  const contacts=hits.slice(0,planes.length).map((hit,i):Contact=>({...hit,at:[p.x,p.y,p.z],fraction:f,
    speed:end,blocked:Math.max(0,-dot(move,planes[i])*(1-f))}))
  return {floor,lost:!floor,distance:0,contacts,outgoing:cap}
}
