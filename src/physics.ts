import * as storefront from './things/storefront-kit/index.ts'
import {graduateRails} from './graduate-steps.ts'
import {Batch} from './mesh.ts'
import {curb} from './streets.ts'
import {plazaCurbs,stationFrontage} from './ring-station.ts'
import {alApron,alSurface} from './arts-plan.ts'
import {physicsLanding,canopyInView} from './eng-physics-canopy.ts'
import {cleared} from './edge-stones.ts'
import {hallTread} from './south-campus-hall.ts'
import {beach,coveClearance,silverLevel} from './park-lake-plan.ts'
import {Track} from './rail-line.ts'
import {lobbyDoor} from './city-entries.ts'
import {officeHeadroom} from './west-office-plan.ts'
import {linkX,m3Place,m3Point,pierZ} from './m3-plan.ts'
import {optometry,optPiers,optPoint} from './optometry-plan.ts'
import {boardingFloor,busCeiling,busArea} from './terminal-plan.ts'
import {trunkRadius,young} from './canopy.ts'
import {parkingDeck,deckWalk,deckBounds,nearDeck,deckHeadroom} from './city-deck.ts'
import {stack} from './district.ts'
import {stepRails} from './site-stairs.ts'
import {envSteps} from './environment-plan.ts'
import {engineeringMapped} from './eng-plan.ts'
import {sixMapped,sixRise} from './eng-six-plan.ts'
import {threshold} from './west-openings.ts'
import {aboveLanding} from './coutts-plan.ts'
import {courtCeiling} from './west-luther-court.ts'
import {heightsCeiling,heightsDeck,heightsDeckLevel,heightsTerrace} from './west-heights-plan.ts'
import {parkFloor} from './park-plan.ts'
import {deckProgress,portalDepth,type Portal,type Passage} from './links.ts'
import {CENTER,edgeRadius,RADIUS,Grid,along,bounds,boxRing,clamp,distSq,inRing,lerp,local,nearLine,segments,smooth,wrap,type Pt,type Ring} from './geo.ts'
import type {Layout} from './layout.ts'
import {Plan,strips} from './layout.ts'
import type {Line,Area} from './data.ts'

type Ledge={x:number,z:number,w:number,d:number,a:number,top:number,coping?:boolean}
export function supported(q:Ledge,x:number,z:number,pad=0){
  const [u,v]=local(0,0,-q.a,x-q.x,z-q.z)
  return Math.abs(u)<=q.w/2-pad&&Math.abs(v)<=q.d/2-pad
}
export type Barrier={segment?:number,placement?:string,breached?:boolean,railCabin?:boolean,partition?:{w:number,d:number},ledge?:Ledge,traffic?:boolean,slender?:boolean,a:Pt,b:Pt,r:number,base:number,top:number,camera:boolean,owner?:Layout}
export type Flight={treads?:number,bottom:Pt,top:Pt,width:number,endWidth?:number,lower:number,upper?:number,y:number,rise:number,landing:number,split?:number,level?:number,
  arc?:{center:Pt,radius:number,start:number,sweep:number}}
export function stairLength(s:Flight){
  return s.arc?s.arc.radius*Math.abs(s.arc.sweep):Math.hypot(s.top[0]-s.bottom[0],s.top[1]-s.bottom[1])
}
// Station along the walking line, with straight approach sections on both
// ends and a transverse offset. The same definition drives the map and tests.
export function onStair(s:Flight,d:number,offset=0):Pt{
  const arc=s.arc
  if(!arc)return local(...s.bottom,Math.atan2(s.bottom[1]-s.top[1],s.top[0]-s.bottom[0]),d,offset)
  const sign=Math.sign(arc.sweep),run=clamp(d,0,stairLength(s))
  const a=arc.start+sign*run/arc.radius
  const co=Math.cos(a),si=Math.sin(a),r=arc.radius-sign*offset
  const remainder=sign*(d-run)
  return [arc.center[0]+co*r-si*remainder,arc.center[1]+si*r+co*remainder]
}
export function stairProgress(stair:Flight,x:number,z:number){
  if(stair.arc){
    const {center,radius,start,sweep}=stair.arc
    const u=x-center[0],v=z-center[1]
    if(Math.abs(Math.hypot(u,v)-radius)>stair.width*.5)return
    const angle=wrap(Math.atan2(v,u)-start-sweep*.5)
    const f=.5+angle/sweep
    return f>=-1e-7&&f<=1.0000001?clamp(f,0,1):undefined
  }
  const [u,v]=stair.bottom,dx=stair.top[0]-u,dz=stair.top[1]-v
  const len=Math.hypot(dx,dz)
  const pos=((x-u)*dx+(z-v)*dz)/len
  if(pos<0||pos>len)return
  const w=stair.endWidth===undefined?stair.width:lerp(stair.width,stair.endWidth,pos/len)
  if(Math.abs((z-v)*dx-(x-u)*dz)>len*w*.5)return
  const run=len-stair.landing,first=run*(stair.split??.5)
  return (Math.min(pos,first)+Math.max(0,pos-first-stair.landing))/run
}
export class Bounds {
  grid=new Grid<Barrier>(10)
  private ordinals=new WeakMap<Layout,number>()
  private serial=0
  line(a:Pt,b:Pt,r:number,base:number,top:number,camera=true,owner?:Layout):Barrier{
    // Source order per author, independent of cell insertion and page order.
    const segment=owner?this.ordinals.get(owner)??0:this.serial++
    if(owner)this.ordinals.set(owner,segment+1)
    const wall={a,b,r,base,top,camera,owner,segment}
    this.grid.addBox(wall,bounds([a,b]),r+.65)
    return wall
  }
  box(x:number,z:number,w:number,d:number,yaw:number,base:number,height:number,camera=true,owner?:Layout){
    const p=boxRing(x,z,w,d,yaw)
    const sides=p.map((a,i)=>this.line(a,p[(i+1)%4],.01,base,base+height,camera,owner))
    const partition={w,d}
    for(const side of sides)side.partition=partition
    if(!owner&&w>=.65&&d>=.65&&height>=.48&&height<=2.4){
      const ledge={x,z,w,d,a:yaw,top:base+height}
      for(const side of sides)side.ledge=ledge
    }
    return sides
  }
  circle(x:number,z:number,r:number,base:number,height:number,camera=true) {
    return this.line([x,z],[x,z],r,base,base+height,camera)
  }
  // The camera arm passes slender stems. 'stem' tests for those alone.
  blocked(x:number,y:number,z:number,r:number,h:number,camera:boolean|'arm'|'stem'=false,skipTraffic=false,terminal?:Barrier){
    const set=this.grid.at(x,z)
    if(set)for(const w of set){
      if(w===terminal||w.breached||skipTraffic&&w.traffic||y>w.top||y+h<w.base||camera&&!w.camera||camera==='arm'&&w.slender||camera==='stem'&&!w.slender)continue
      if(distSq(x,z,w.a,w.b)<(w.r+r)**2)return true
    }
    return false
  }
  adjust(x:number,y:number,z:number,r:number,h:number,skip?:(wall:Barrier)=>boolean){
    for(const w of this.grid.at(x,z)||[]){
      if(w.breached||y>w.top||y+h<w.base||skip?.(w))continue
      const f=along(x,z,w.a,w.b)
      const dx=x-lerp(w.a[0],w.b[0],f),dz=z-lerp(w.a[1],w.b[1],f)
      const ds=dx*dx+dz*dz, need=w.r+r
      if(ds<need*need&&ds>1e-12){
        const amount=need/Math.sqrt(ds)-1;x+=dx*amount;z+=dz*amount
      }
    }
    return [x,z] as Pt
  }
}

function stationCurbs(plan:Plan){
  const grid=new Grid<(x:number,z:number)=>number>(.5)
  const mesh=new Batch()
  for(const line of plan.data.streetPlan?.curbs??[]){
    for(const part of plazaCurbs(line)??[line]){
      if(stationFrontage(part))curb({plan,add:(_x,_z,draw)=>draw(mesh)},part)
    }
  }
  // Sample the same two triangles per quad, including bevels and end ramps.
  const p=mesh.positions
  for(let i=0;i<mesh.indices.length;i+=3){
    const a=3*mesh.indices[i],b=3*mesh.indices[i+1],c=3*mesh.indices[i+2]
    const x=p[a],z=p[a+2],dx=p[b]-x,dz=p[b+2]-z,ex=p[c]-x,ez=p[c+2]-z
    const det=dx*ez-dz*ex
    if(Math.abs(det)<1e-10)continue
    grid.addBox((u,v)=>{
      const s=((u-x)*ez-(v-z)*ex)/det,t=((v-z)*dx-(u-x)*dz)/det
      if(s< -1e-8||t< -1e-8||s+t>1+1e-8)return -Infinity
      return p[a+1]*(1-s-t)+p[b+1]*s+p[c+1]*t
    },bounds([[x,z],[p[b],p[b+2]],[p[c],p[c+2]]]))
  }
  return grid
}

export class Physics {
  access?:{
    exterior:(p:Walker)=>boolean
    height:(x:number,y:number,z:number)=>number|undefined
    ceiling:(x:number,y:number,z:number)=>number|undefined
    blocked:(x:number,y:number,z:number,r:number,h:number)=>boolean|undefined
    step:(dt:number,input:Input)=>boolean
    pose:()=>void
  }
  movingDoors?:Bounds
  homeDoors?:Bounds
  bodies?:import('./things/physics-and-ragdoll/service.ts').PhysicsService
  ground?:import('./things/physics-and-ragdoll/ground.ts').GroundLink
  private curbs?:ReturnType<typeof stationCurbs>
  streetActivity?:import('./site.ts').CampusProps
  walls=new Bounds()
  furniture=new Bounds()
  sight?:Bounds
  shellMeshes?:(l:Layout)=>Iterable<import('./camera-mesh.ts').CameraMesh>
  shellCast?:(l:Layout,x:number,y:number,z:number,u:number,v:number,w:number)=>number
  viewCast?:(x:number,y:number,z:number,u:number,v:number,w:number)=>number
  headers=new Bounds()
  closure?:Bounds
  outdoor=new Bounds()
  coach=new Bounds()
  parcels=new Bounds()
  vehicles=new Bounds()
  carFloor?:(x:number,z:number)=>number|undefined
  riding=false
  // The scooter or motorcycle the player rides, which follows a route and is
  // no body of the solver. `half` is from its middle to each wheel.
  cycle?:()=>{x:number,z:number,yaw:number,speed:number,half:number}|undefined
  streams=new Grid<Line|Area>(18)
  bridges=new Grid<Line>(18)
  plan:Plan
  ceiling=Infinity
  // The active room's ceiling over a point, where it varies across a floor.
  soffit?:(x:number,z:number,feet:number)=>number
  elevation=0
  upper?:number
  patioHeight?:(x:number,z:number)=>number|undefined
  interiorHeight?:(x:number,z:number)=>number|undefined
  passage?:Passage
  exits:Portal[]=[]
  current?:Layout
  stairs:Flight[]=[]
  tracks:Track[]
  constructor(plan:Plan,streamed=false){
    this.tracks=[true,false].map(s=>new Track(plan.data,plan.terrain,s))
    this.plan=plan
    this.curbs=plan.terrain.surfaces?undefined:stationCurbs(plan)
    graduateRails(this.outdoor)
    for(const s of envSteps)stepRails(s,this.outdoor)
    if(!streamed)this.shells(plan.layouts)
    if(!streamed)for(const tree of plan.data.trees){
      const [x,z,h]=tree
      const y=plan.terrain.at(x,z)
      if(!cleared(x,z)&&!plan.nearEntrance(x,z,.55))this.outdoor.circle(x,z,trunkRadius(tree),y-1,h,true).slender=young(tree)
    }
    for(const a of plan.data.areas)if(a.type==='water')this.streams.addBox(a,bounds(a.p),1)
    for(const line of plan.data.streets){
      if(line.type==='stream')this.streams.addBox(line,bounds(line.p),line.w)
      if(line.bridge&&!line.sky)this.bridges.addBox(line,bounds(line.p),line.w)
    }
  }
  shells(layouts:Layout[]){
    for(const l of layouts){
      const {b,edges}=l
      // The planted vault roofs have a flat cap 26 mm above the walls.
      // Their rendering uses the same oriented rectangle as this support.
      if(b.id===1165595595||b.id===1165595607){
        const [x,z]=l.origin,[w,d]=l.size,top=b.base+b.h+.026
        const ledge={x,z,w,d,a:l.yaw,top,coping:true}
        for(const side of this.walls.box(x,z,w,d,l.yaw,b.base-15,top-b.base+15,true,l))side.ledge=ledge
        continue
      }
      if(b.id===parkingDeck){
        this.raisedParking=true
        deckBounds(this.outdoor)
        continue
      }
      if(m3Place(b)){
        this.outdoor.circle(...m3Point(linkX,pierZ),.632,2.677,9.937,true)
        for(const u of [-15.967,-13.638,-11.235,-8.774,-6.521])
          this.outdoor.line(m3Point(u,23.772),m3Point(u,25.602),.043,3.183,4.702,false)
      }
      if(optometry(b))for(const [u,v,r,h] of optPiers){
        const [x,z]=optPoint(u,v)
        this.outdoor.circle(x,z,r,7.175,h-7.175,true)
      }
      if(b.ref==='CSB')this.outdoor.circle(stack.x,stack.z,2.953,stack.base-2,stack.y-stack.base+2,true)
      const y=b.base
      const passage=b.city?.stores??b.city?.ground
      if(passage)for(const p of passage.rings){
        for(const [a,c] of segments(p,true))this.walls.line(a,c,.086,y-15,y+passage.h,true,l)
      }
      for(const e of edges){
        if(b.id===565144326){
          const lobby=lobbyDoor(b,e)
          if(lobby)for(const side of [-1,1]){
            const u=lobby.x+side*2.467
            this.outdoor.line(local(e.x,e.z,e.yaw,u,.12),local(e.x,e.z,e.yaw,u,1.51),.24,y-.5,y+3.1)
          }
        }
        const index=l.shellLimits||l.joints?edges.indexOf(e):-1
        const limits=l.shellLimits?.(e,index)
        const joints=l.joints?.filter(j=>j.edge===index)
        const base=b.lifted?y+b.lifted:passage?y+passage.h:b.ref==='RCH'&&aboveLanding(edges.indexOf(e))?y-.138:y-15
        const roof=b.id===heightsDeck?heightsTerrace:y+(sixMapped(l)?sixRise:b.ref==='HLTH'?3.49:b.ref==='BMH'?3.46:b.ref==='QNC'?4.556:engineeringMapped(l)?b.ref==='PSE'?4.48:4.43:b.h+1.7)
        const section=(a:number,c:number,min:number,max:number,r=.105,header=false)=>{
          if(c-a<.001||min>=max)return
          const grid=header?this.headers:this.walls
          const link=e.link
          const panel=(from:number,to:number,bottom:number,top:number,k=0)=>{
            if(from+.0001>=to||top<=bottom)return
            const j=joints?.[k]
            if(j){
              const left=j.t-j.w*.5,right=j.t+j.w*.5
              if(right<=from||left>=to||j.y+2.796<=bottom||j.y-.091>=top){
                panel(from,to,bottom,top,k+1)
                return
              }
              panel(from,left,bottom,top,k+1)
              panel(right,to,bottom,top,k+1)
              panel(Math.max(left,from),Math.min(right,to),bottom,j.y-.091,k+1)
              panel(Math.max(left,from),Math.min(right,to),j.y+2.796,top,k+1)
              return
            }
            grid.line(local(...e.a,e.yaw,from,0),local(...e.a,e.yaw,to,0),r,bottom,top,true,l)
          }
          if(!link){panel(a,c,min,max);return}
          const left=link.t-link.w/2,right=link.t+link.w/2
          panel(a,Math.min(left,c),min,max)
          panel(Math.max(right,a),c,min,max)
          panel(Math.max(a,left),Math.min(c,right),min,Math.min(max,link.y-.091))
          const next=e.upperLink
          panel(Math.max(a,left),Math.min(c,right),Math.max(min,link.y+2.796),next?Math.min(max,next.y-.091):max)
          if(next)panel(Math.max(a,left),Math.min(c,right),Math.max(min,next.y+2.796),max)
        }
        if(e===l.edges[0]&&storefront.fits(l)&&!limits&&!joints?.length&&!e.link){
          for(const [a,c] of strips(e))section(a,c,base,y)
          section(0,e.length,y+b.h,roof)
          storefront.barriers(l,this.walls)
          continue
        }
        for(const [a,c] of strips(e))section(a,c,limits?.[0]??base,limits?.[1]??roof)
        if(e.door){
          const l=e.door.t-e.door.w*.5,r=l+e.door.w
          section(l,r,y+(e.door.rise||0)+(e.door.height??2.85),Math.min(limits?.[1]??roof,y+b.h+.8),.1)
          section(l,r,y+(e.door.rise||0)+(e.door.height??(b.shop?2.237:2.593)),limits?.[1]??(y+b.h),.139,true)
        }
      }
      for(const p of b.holes||[])for(const [a,c] of segments(p,true))this.walls.line(a,c,.08,y-4,y+b.h,true,l)
    }
  }
  wet(x:number,z:number) {
    const set=this.streams.at(x,z)
    if(!set)return false
    for(const water of set){
      const inside='w' in water?nearLine(x,z,water.p,water.w*.44):inRing(x,z,water.p)&&!water.holes?.some(p=>inRing(x,z,p))
      if(inside&&water.name==='Silver Lake'&&coveClearance(x,z)<=0)continue
      if(inside&&!this.bridges.at(x,z)?.some(r=>nearLine(x,z,r.p,r.w/2+.25)))return true
    }
    return false
  }
  swimmable(x:number,z:number){
    return this.wet(x,z)&&!!this.streams.at(x,z)?.some(w=>!('w' in w)&&w.name==='Silver Lake'&&inRing(x,z,w.p))
  }
  raisedParking=false
  roof(x:number,z:number,height:number){
    const lid=this.access?.ceiling(x,height,z)
    if(lid!==undefined)return lid
    if(x>469&&x<601&&z>663&&z<891){
      const h=courtCeiling(x,z,this.plan.terrain)
      if(h!==undefined)return h
    }
    if(x>628&&x<694&&z>872&&z<936)return heightsCeiling(x,z,height)??this.ceiling
    if(x>348&&x<395&&z>982&&z<1027)return officeHeadroom(x,z)??this.ceiling
    if(busArea(x,z))return busCeiling(x,z,height)??this.ceiling
    return this.raisedParking&&nearDeck(x,z)?deckHeadroom(x,z,height):this.ceiling
  }
  walkY=0
  // Consecutive return stairs have the same footprint on several levels.
  // Follow the run underfoot through a half-landing in either direction.
  flightAt(x:number,z:number,near=this.walkY){
    let best:{stair:Flight,t:number,y:number}|undefined
    for(const stair of this.stairs){
      const t=stairProgress(stair,x,z)
      if(t===undefined)continue
      const y=stair.y+t*stair.rise
      if(!best||Math.abs(y-near)<Math.abs(best.y-near))best={stair,t,y}
    }
    return best
  }
  height(x:number,z:number){
    const deck=this.access?.height(x,this.walkY,z)
    if(deck!==undefined)return deck
    if(x>638&&x<673&&z>873&&z<900){
      const deck=heightsDeckLevel(x,z,this.walkY)
      if(deck!==undefined)return deck
    }
    if(!this.current&&busArea(x,z)){
      const cabin=boardingFloor(x,z,this.walkY)
      if(cabin!==undefined)return cabin
    }
    if(this.raisedParking&&nearDeck(x,z)){
      const deck=deckWalk(x,z,this.walkY)
      if(deck!==undefined)return deck
    }
    if(this.passage)return deckProgress(this.passage,x,z).y
    if(this.upper===undefined&&(!this.current||this.current.b.ref==='AL')){
      const apron=alApron(x,z)
      if(apron)return alSurface(apron.s,apron.d,this.plan.terrain.at(x,z))
    }
    if(this.upper===undefined&&(!this.current||this.current.b.ref==='PHY')){
      const landing=physicsLanding(x,z)
      if(landing!==undefined)return landing
    }
    // A ground floor can open onto a high deck. A movement substep may
    // cross the threshold before the next indoor scan takes ownership.
    if(this.upper===undefined&&this.current)for(const e of this.exits){
      const [u,v]=portalDepth(e,x,z)
      if(Math.abs(u)<e.w/2+.057&&v>=-.115&&v<.48)return e.y
    }
    if(this.stairs.length){
      const run=this.flightAt(x,z)
      if(run)return run.y
    }
    if(!this.current){
      const port=threshold(this.plan.at(x,z),x,z)
      if(port)return port.y
      if(this.upper===undefined&&!this.elevation){
        const paving=this.patioHeight?.(x,z)
        if(paving!==undefined)return paving
      }
    }
    const floor=this.interiorHeight?.(x,z)??this.upper??this.carFloor?.(x,z)??(this.current?undefined:hallTread(x,z))
    if(floor!==undefined)return floor
    let y=this.plan.floor(x,z)
    const faces=this.current||this.plan.terrain.surfaces?undefined:this.curbs?.at(x,z)
    if(faces)for(const face of faces)y=Math.max(y,face(x,z))
    return parkFloor(x,z,y+this.elevation,this.walkY)
  }
  blocked(x:number,y:number,z:number,r=.29,h=1.74,camera:boolean|'arm'=false,skipTraffic=false,terminal?:Barrier){
    const contact=this.access?.blocked(x,y,z,r,h)
    if(contact!==undefined)return contact
    return !!this.homeDoors?.blocked(x,y,z,r,h,camera)||!!this.movingDoors?.blocked(x,y,z,r,h,camera)||!!this.closure?.blocked(x,y,z,r,h,camera)||this.parcels.blocked(x,y,z,r,h,camera)||this.walls.blocked(x,y,z,r,h,camera)||this.furniture.blocked(x,y,z,r,h,camera)||this.coach.blocked(x,y,z,r,h,camera)||this.outdoor.blocked(x,y,z,r,h,camera,false,terminal)||this.vehicles.blocked(x,y,z,r,h,camera,skipTraffic)
  }
  move(x:number,z:number,y:number,dx:number,dz:number,swim=false) {
    let px=x+dx,pz=z+dz
    const fitting=this.access?.blocked(px,y+.14,pz,.3,1.56)
    if(fitting!==undefined)return fitting?[x,z] as Pt:[px,pz] as Pt
    for(let iter=0;iter<3;iter++){
      const lastX=px,lastZ=pz
      for(const grid of [this.walls,this.outdoor,this.coach,this.furniture,this.vehicles,this.parcels]){
        ;[px,pz]=grid.adjust(px,y+.14,pz,.3,1.56)
      }
      if(this.homeDoors)[px,pz]=this.homeDoors.adjust(px,y+.14,pz,.3,1.56)
      if(this.movingDoors)[px,pz]=this.movingDoors.adjust(px,y+.14,pz,.3,1.56)
      if(this.closure)[px,pz]=this.closure.adjust(px,y+.14,pz,.3,1.56)
      if(px===lastX&&pz===lastZ)break
    }
    if(this.wet(px,pz)&&!this.wet(x,z)&&!(swim&&this.swimmable(px,pz))){
      if(!this.wet(x,pz))px=x
      else if(!this.wet(px,z))pz=z
      else return [x,z] as Pt
    }
    const r=Math.hypot(px-CENTER[0],pz-CENTER[1])
    if(r>RADIUS){
      const bound=edgeRadius(px,pz)
      if(r>bound){
        px=CENTER[0]+(px-CENTER[0])*(bound/r)
        pz=CENTER[1]+(pz-CENTER[1])*(bound/r)
        // A collision correction at the edge must not push the walker
        // into the corner of a building or back into water.
        if(this.blocked(px,y+.14,pz,.299,1.56)||this.wet(px,pz)&&!this.wet(x,z))return [x,z] as Pt
      }
    }
    return [px,pz] as Pt
  }
  cameraLimit(x:number,y:number,z:number,dx:number,dy:number,dz:number,max:number){
    let d=this.armLimit(x,y,z,dx,dy,dz,max)
    // Ease around stems intersecting the lens orbit. In the horizontal
    // plane, two tangent lines bound the circular clearance zone. They
    // let the arm shorten gradually even before a grazing turn hits bark.
    const horizontal=Math.hypot(dx,dz)
    if(horizontal>.3&&d>1){
      const limit=d,orbit=limit*horizontal,slope=.8
      for(const stem of this.outdoor.grid.around(x+dx*d,z+dz*d,.95)){
        if(!stem.slender||!stem.camera)continue
        const u=stem.a[0]-x,v=stem.a[1]-z,r=stem.r+.165
        const delta=orbit-Math.hypot(u,v)
        // A clear orbit outside the stem must stay on the far side.
        // Blending toward the near tangent would cross the bark and
        // trigger a sudden retraction at the hard stop below.
        if(delta>=r||delta<-(r+.1))continue
        const along=(u*dx+v*dz)/horizontal,side=Math.abs(u*dz-v*dx)/horizontal
        if(along<=0||side>=.95)continue
        const near=(along-r*Math.hypot(1,slope)+slope*side)/horizontal
        if(near>=d||y+dy*limit<stem.base-.11||y+dy*limit>stem.top+.11)continue
        const fade=Math.max(smooth(r,r+.1,-delta),smooth(.65,.95,side))
        d=Math.min(d,lerp(Math.max(.408,near),limit,fade))
      }
    }
    // Keep the hard stop for tight spaces, steep views and overlapping stems.
    while(d>.408&&this.outdoor.blocked(x+dx*d,y+dy*d-.11,z+dz*d,.165,.22,'stem'))d-=.075
    return Math.max(.12,d)
  }
  private armLimit(x:number,y:number,z:number,dx:number,dy:number,dz:number,max:number){
    for(let d=.08;d<max;d+=.075){
      const u=x+dx*d,h=y+dy*d,v=z+dz*d
      // Behind a player backing into a wall the shoulder camera retracts
      // to the eyes. Only the near plane needs clearance at that distance.
      const radius=.084+.081*smooth(.31,.817,d)
      if(h<this.height(u,v)+.23||h>(this.soffit?.(u,v,this.walkY)??this.roof(u,v,this.walkY))-.2||this.riding&&h>y+.738||
        canopyInView(u,h,v)||this.sight?.blocked(u,h-.118,v,.127,.236,true)||this.headers.blocked(u,h-.085,v,.139,.17,true))
        return Math.max(.12,d-(d<.408?.078:.1))
      if(this.blocked(u,h-.11,v,radius,.22,'arm')){
        if(d>=.408)return d-.1
        // One coarse step is a large fraction of the available space
        // on a narrow turn. Refine that interval to the near plane so
        // the camera doesn't jump through its focus when a rail is close.
        let lo=d-.075,hi=d
        for(let i=0;i<5;i++){
          const t=(lo+hi)/2
          if(this.blocked(x+dx*t,y+dy*t-.109,z+dz*t,.067,.218,'arm'))hi=t
          else lo=t
        }
        return Math.max(.12,lo-.008)
      }
    }
    return max
  }
}
export type Input={source?:'touch'|'pad'|'keyboard',explicit?:boolean,runAllowed?:boolean,bicycle?:import('./things/bicycle-riding/index.ts').Levels,right:number,forward:number,run:boolean,jump:boolean,jumpHeld?:boolean,facing?:number}
export class Walker {
  effort?:{gated():boolean,resolve(mode:'normal'|'fast'|'mantle',duration:number,drive:number,metres:number,dive:number):void}
  x=0;y=0;z=0;heading=0;vx=0;vz=0;vy=0
  speed=0;phase=0;grounded=true;moving=0;running=0;land=0;elapsed=0
  easeTurnUntil=0
  pace=Infinity
  hardLanding?:(drop?:number,speed?:number)=>void
  launchY=0
  lastGround=0;lastJump=-1
  swimming=false
  swimPhase=0
  armPhase=0
  swimDepth=1
  dive=0
  catchUntil=-1
  onClearEdges?:()=>void
  onTeleport?:()=>void
  standY?:(x:number,y:number,z:number)=>number|undefined
  clearEdges(){this.lastJump=this.catchUntil=-1;this.onClearEdges?.()}
  support?:Ledge
  mantle?:{start:number,x:number,y:number,z:number,tx:number,ty:number,tz:number,ledge?:Ledge,grip?:number,stroke?:import("./things/ledge-grab-and-mantle/stroke.ts").Stroke}
  grab(phys:Physics){
    for(const angle of [0,-.36,.36,-.74,.74])for(const dist of [.56,.72,.88,1.04,1.2]){
      const [tx,tz]=local(this.x,this.z,this.heading+angle,0,-dist)
      let ty=phys.height(tx,tz),ledge:Ledge|undefined
      for(const grid of [phys.outdoor,phys.walls])for(const b of grid?.grid.at(tx,tz)??[]){
        const q=b.ledge
        if(q&&q.top>ty&&supported(q,tx,tz,.235)){ledge=q;ty=q.top}
      }
      if(ty-this.y<.13||ty-this.y>1.84||phys.wet(tx,tz)||phys.roof(tx,tz,ty)<ty+1.9)continue
      if(!ledge&&ty-phys.height(this.x,this.z)<.46)continue
      let grip:number|undefined,heading=this.heading+angle
      if(ledge?.coping){
        // Finish the jump within arm's reach. Square up to the approached
        // face so both hands can press on the same strip of metal.
        const [u,v]=local(0,0,-ledge.a,this.x-ledge.x,this.z-ledge.z)
        const du=Math.abs(u)-ledge.w/2,dv=Math.abs(v)-ledge.d/2
        grip=Math.max(du,dv)
        if(grip>.56||Math.min(du,dv)>-.225)continue
        heading=ledge.a+(du>dv?Math.sign(u)*Math.PI/2:v<0?Math.PI:0)
      }
      let clear=true
      for(let i=0;i<=5;i++){
        const x=lerp(this.x,tx,i/5),z=lerp(this.z,tz,i/5)
        if(phys.blocked(x,ty+.04,z,.296,1.8)||phys.roof(x,z,ty)<ty+1.9)clear=false
        if(i<5&&phys.blocked(this.x,lerp(this.y,ty,i/5)+.14,this.z,.276,1.57))clear=false
      }
      if(!clear)continue
      this.heading+=wrap(heading-this.heading)
      this.catchUntil=-1
      this.mantle={start:this.elapsed,x:this.x,y:this.y,z:this.z,tx,ty,tz,ledge,grip}
      this.vx=this.vy=this.vz=this.speed=this.moving=0
      this.lastJump=-1
      return true
    }
    return false
  }
  swimSurface(depth:number,arc=0){
    return lerp(beach+.095,silverLevel-1.29+.032*Math.sin(this.elapsed*3)+arc,depth)
  }
  // A physical tumble can cross the wet boundary with Walker suspended.
  acceptSwim(physics:Physics,x:number,y:number,z:number,vx:number,vz:number){
    if(!physics.swimmable?.(x,z))return false
    const depth=smooth(0,1.32,coveClearance(x,z)),surface=this.swimSurface(depth)
    if(y>surface+.065)return false
    this.teleport(x,surface,z,this.heading)
    this.swimming=true;this.grounded=false;this.lastGround=-1
    this.swimDepth=depth;this.vx=vx;this.vz=vz
    return true
  }
  teleport(x:number,y:number,z:number,yaw:number) {
    this.launchY=y
    this.x=x;this.y=y;this.z=z;this.heading=yaw
    this.vx=this.vz=this.vy=this.speed=this.moving=this.running=this.land=0
    this.grounded=true;this.lastJump=this.lastGround=-1
    this.swimDepth=1
    this.dive=this.armPhase=this.swimPhase=0;this.catchUntil=-1
    this.swimming=false;this.support=this.mantle=undefined
    this.onTeleport?.()
  }
  // Apply a supported interaction step after voluntary motion. Keep the
  // stride tied to actual distance even when a sweep stops the proposal.
  assistedStep(physics:Physics,dx:number,dz:number,dt:number,clear:(x:number,y:number,z:number)=>boolean){
    if(!this.grounded||this.mantle||this.swimming||dt<=0)return
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.015))
    let travelled=0
    for(let i=0;i<n;i++){
      const [x,z]=physics.move(this.x,this.z,this.y,dx/n,dz/n)
      const y=physics.height(x,z)
      if(Math.abs(y-this.y)>.30||physics.roof(x,z,y)<y+1.85||physics.blocked(x,y+.14,z,.299,1.56)||!clear(x,y,z))break
      travelled+=Math.hypot(x-this.x,z-this.z)
      this.x=x;this.y=y;this.z=z
    }
    this.speed+=travelled/dt*(1-Math.exp(-dt*20))
    this.moving=smooth(.04,1.28,this.speed)
    const backward=dx*Math.sin(this.heading)+dz*Math.cos(this.heading)>0
    this.phase+=(backward?-1:1)*Math.PI*2*travelled/1.62
  }
  tick(dt:number,input:Input,yaw:number,physics:Physics){
    this.elapsed+=dt
    if(this.grounded||this.swimming)this.launchY=this.y
    if(Number.isFinite(this.pace)){
      input.jump=input.jumpHeld=false
      this.lastJump=this.catchUntil=-1
    }
    if(this.mantle){
      const m=this.mantle,k=(this.elapsed-m.start)/.52
      input.jump=false
      const across=smooth(m.grip===undefined?.43:.5,1,k)
      this.x=lerp(m.x,m.tx,across);this.z=lerp(m.z,m.tz,across)
      // Give the hands time to plant before starting the upward stroke.
      const lift=m.grip===undefined?k:Math.max(0,(k-.18)/.82)
      this.y=lerp(m.y,m.ty,smooth(0,.55,lift))+.085*Math.sin(Math.min(1,lift)*Math.PI)
      this.effort?.resolve('mantle',dt,Math.max(0,Math.min(dt,m.start+.52-this.elapsed+dt)),0,0)
      if(k>=1){this.mantle=undefined;this.support=m.ledge;this.grounded=true}
      return
    }
    const {right,forward}=input
    const mag=Math.hypot(right,forward)
    if(this.swimming){
      this.dive=Math.max(0,this.dive-dt)
      const beat=dt*(2.5+Math.min(this.speed,5)*1.06)
      this.swimPhase+=beat
      // Keep the kick and wake running while the arms leave and return
      // to a single stroke angle. Re-selecting the nearest extension
      // each frame flips the wrist when the arm passes the hip.
      if(!this.dive&&this.moving===1&&this.swimDepth===1)this.armPhase+=beat
      if(input.jump&&mag>.1&&this.swimDepth===1&&this.dive<.13&&physics.roof(this.x,this.z,this.y)>silverLevel+1.65)this.dive=1
    }
    const stroke=1-.095*Math.cos(2*this.swimPhase)
    const waterEffort=this.swimming?this.effort:undefined
    const fast=input.run&&!waterEffort?.gated()
    const waterSpeed=this.dive>0?5.3+2.3*Math.sin(Math.PI*this.dive):(fast?4.65:2.75)*stroke
    const velocity=(this.swimming?waterSpeed:Math.min(this.pace,input.run?5.8:1.93))/Math.max(1,mag)
    const f=Math.sin(yaw),c=Math.cos(yaw)
    const wx=(right*c-forward*f)*velocity,wz=(-forward*c-right*f)*velocity
    const response=1-Math.exp(-dt*(this.swimming?mag>.1?5.8:2.9:this.grounded?mag>0?12:18:4))
    this.vx+=response*(wx-this.vx);this.vz+=response*(wz-this.vz)
    if(!this.swimming&&Number.isFinite(this.pace)){
      const scale=Math.max(1,Math.hypot(this.vx,this.vz)/this.pace)
      this.vx/=scale;this.vz/=scale
    }
    if(mag>.075){
      const target=this.swimming?Math.atan2(-wx,-wz):input.facing??Math.atan2(-wx,-wz)
      const turn=wrap(target-this.heading)*(1-Math.exp(-dt*16))
      this.heading+=this.elapsed<this.easeTurnUntil?clamp(turn,-11*dt,11*dt):turn
    }
    if(input.jump&&!physics.riding){
      input.jump=false
      if(!this.grounded&&!this.swimming)this.catchUntil=this.elapsed+.29
      if(!this.swimming)this.lastJump=this.elapsed
    }
    if(!this.grounded&&!this.swimming&&(this.elapsed<=this.catchUntil||input.jumpHeld&&mag>.1)&&this.grab(physics))return
    if(this.grounded){this.lastGround=this.elapsed;this.catchUntil=-1}
    const pressAge=this.elapsed-this.lastJump,groundAge=this.elapsed-this.lastGround
    if(pressAge>=0&&pressAge<.15&&groundAge>=0&&groundAge<.09&&physics.roof(this.x,this.z,this.y)>this.y+2.05){
      this.vy=5.55;this.lastJump=-1;this.lastGround=-1;this.grounded=false
    }
    let [x,z]=physics.move(this.x,this.z,this.y,this.vx*dt,this.vz*dt,true)
    if(this.swimming&&!physics.swimmable(x,z)&&physics.height(x,z)>silverLevel+1.1){x=this.x;z=this.z}
    const surfaces=physics.plan?.terrain?.surfaces
    if(surfaces&&this.grounded&&!this.support&&!physics.current){
      const hits=surfaces.sweepGround([this.x,this.z],[x,z],{y:this.y,step:.31})
      if(hits.some(hit=>hit.blocked)){x=this.x;z=this.z}
    }
    const travelled=Math.hypot(x-this.x,z-this.z)
    const propelled=mag>.1&&this.dive===0&&(x-this.x)*wx+(z-this.z)*wz>0
    this.x=x;this.z=z
    physics.walkY=this.y
    if(this.support&&!supported(this.support,x,z,-.31)){this.support=undefined;this.grounded=false}
    const water=!this.support&&physics.swimmable?.(x,z)
    // Rise out of the water, enter hands first, then glide back to the surface.
    const cycle=1-this.dive
    const arc=cycle<.53?.86*Math.sin(Math.PI*cycle/.53):-.46*Math.sin(Math.PI*(cycle-.53)/.47)
    // Rise upright before the chest reaches the vertical stone course.
    this.swimDepth=water?smooth(0,1.32,coveClearance(x,z)):1
    const surface=this.swimSurface(this.swimDepth,arc)
    if(water){
      this.grounded=false;this.lastGround=-1
      if(this.y<=surface+.065)this.swimming=true
      if(this.swimming){this.y=surface;this.vy=0}
    }else if(this.swimming){this.swimming=false;this.dive=0;this.grounded=true}
    const floor=this.support?.top??(water?surface:physics.height(x,z))
    this.land*=Math.exp(-dt*12)
    if(!this.grounded&&!this.swimming){
      this.vy-=15.8*dt
      this.y+=this.vy*dt
      const roof=physics.roof(x,z,physics.walkY)
      if(this.y+1.85>roof){this.vy=Math.min(0,this.vy);this.y=roof-1.85}
      if(this.y<=floor){
        if(!water&&!physics.riding&&this.launchY-floor>=1.5&&this.vy<=-7)this.hardLanding?.(this.launchY-floor,-this.vy)
        this.swimming=!!water;this.grounded=!water;this.land=Math.min(1,-this.vy/5);this.y=floor;this.vy=0}
    } else if(this.grounded)this.y=floor
    if(surfaces){
      const hit=this.grounded&&!this.support&&!physics.current?surfaces.contactAt(x,z,this.y):null
      surfaces.commitContact(this,hit,this.elapsed)
    }
    this.speed+=((travelled/dt)-this.speed)*(1-Math.exp(-dt*20))
    this.running=smooth(2.3,5.4,this.speed)
    this.moving=smooth(.04,1.28,this.speed)
    this.phase+=Math.PI*2*travelled/lerp(1.62,3.79,this.running)
    waterEffort?.resolve(fast?'fast':'normal',dt,propelled?dt:0,travelled,this.dive)
  }
}
