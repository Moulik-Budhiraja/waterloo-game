import {riderFrames} from './things/camera-collision-indoors/space.ts'
import {travel} from './things/surface-weather-layer/vehicles.ts'
import {action as boardAction} from './things/localized-text-system/controls.ts'
import {ref,literal} from './things/localized-text-system/index.ts'
import {english} from './things/localized-text-system/screen.ts'
import {Shift,Run} from './ion.ts'
import * as T from 'three'
import {cars,deck,joints,cabWall,passengerEnd,seatRows,section,windows,bellows,type Section} from './light-rail.ts'
import {Activity,type ActionPoint} from './actions.ts'
import {crossings,platforms,Track,type TrackPoint} from './rail-line.ts'
import {CrossingLights,departures} from './park-crossings.ts'
import {clamp,local,smooth,lerp,wrap} from './geo.ts'
import {Bounds,type Walker,type Physics} from './physics.ts'
import type {Graphics} from './graphics.ts'
import type {Chase} from './camera.ts'
import {Beams} from './streets-beams.ts'

const speed=13.94,accel=1.118,dwell=21.244,doorTime=1.466
type Key={from:number,to:number,start:number,end:number,stop:number}
export type Schedule={runs:Key[],duration:number}
export function timetable(track:Track):Schedule{
  const runs:Key[]=[]
  const points=[32,...track.stations,track.length-32]
  if(!track.south)points.reverse()
  let start=0
  for(let i=1;i<points.length;i++){
    const from=points[i-1],to=points[i]
    const end=start+Math.abs(to-from)/speed+speed/accel
    const stop=i===3?-1:track.south?i-1:2-i
    runs.push({from,to,start,end,stop})
    start=end+(i===3?0:dwell)
  }
  return {runs,duration:start}
}
export function positionAt(s:Schedule,time:number){
  const t=((time%s.duration)+s.duration)%s.duration
  const run=s.runs.find(r=>r.end+dwell>t)!
  const {from,to,start,end,stop}=run,dir=Math.sign(to-from)
  if(t>=end){
    const wait=t-end,remaining=dwell-wait
    const open=smooth(.453,.453+doorTime,Math.min(wait,remaining))
    return {d:to,speed:0,at:stop,next:stop,wait,open}
  }
  const a=t-start,b=end-t,r=speed/accel
  const d=a<r?from+.5*dir*accel*a*a:b<r?to-.5*dir*accel*b*b:from+dir*speed*(a-.5*r)
  return {d,speed:Math.min(speed,accel*Math.min(a,b)),at:-1,next:stop,wait:0,open:0}
}
type State=ReturnType<typeof positionAt>
function centre(track:Track,d:number,span:number){
  const q=track.sample(d),a=track.sample(d-span),b=track.sample(d+span)
  q.a=Math.atan2(a.z-b.z,b.x-a.x)
  q.grade=(b.y-a.y)/(2*span)
  q.x=q.x*.43+.285*(a.x+b.x)
  q.z=q.z*.43+.285*(a.z+b.z)
  return q
}
const at=(q:TrackPoint,x:number,z:number)=>local(q.x,q.z,q.a,x,z)
function nearby(parts:TrackPoint[],x:number,z:number){
  let min=Infinity,point:{i:number,u:number,v:number}|undefined
  for(const [i,q] of parts.entries()){
    const [u,v]=local(0,0,-q.a,x-q.x,z-q.z)
    const d=Math.hypot(Math.max(0,Math.abs(u)-cars[i].half),v)
    if(d>=min||d>2.109)continue
    min=d
    point={i,u,v}
  }
  return point
}
function place(obj:T.Object3D,q:TrackPoint){
  obj.position.set(q.x,q.y,q.z)
  obj.rotation.set(0,q.a,Math.atan(q.grade),'YXZ')
}
function doorWidth(i:number,open:number){
  const {gap}=cars[i]
  return Math.max(0,(gap-(gap>1.15?.074:.037))*open)
}
export class Lrv {
  run?:Run
  path:Track
  dir:number
  schedule:Schedule
  time:number
  group=new T.Group()
  modules?:Section[]
  connectors:T.Mesh[]=[]
  poses:TrackPoint[]=[]
  state:State
  signals:number[]
  near=false
  boarded=false
  rate=1
  chime=false
  // Keep the seat endpoints live while a train moves. Standing restores
  // the adjoining aisle on this section, even around an articulated bend.
  chairs=seatRows.flatMap(({i,u,facing})=>[-.527,.527].map(v=>{
    const turn=facing*Math.PI*.5
    const point:ActionPoint={x:0,y:0,z:0,...boardAction('city.prompt.sit-down'),radius:1.418,aisle:()=>{
      const q=this.poses[i],[x,z]=at(q,u,0)
      return {x,z,y:q.y+deck+q.grade*u,heading:q.a+turn+Math.PI}
    }}
    // Leave room for the backpack and the adjacent window passenger.
    return {point,i,u:u+.123*facing,v,turn}
  }))
  offerSeats(activity:Activity){
    for(const {point,i,u,v,turn} of this.chairs){
      const q=this.poses[i],[x,z]=at(q,u,v)
      point.x=x;point.z=z
      point.y=q.y+deck+q.grade*u+.044
      point.seat=q.a+turn
      activity.points.add(point,x,z,2.35)
    }
  }
  constructor(track:Track,initial:number){
    this.path=track
    this.signals=crossings.map(s=>track.nearest(s.x,s.z))
    this.dir=track.south?1:-1
    this.schedule=timetable(track)
    this.time=this.schedule.runs[0].end+initial
    this.state=positionAt(this.schedule,this.time)
    this.poses=this.positions(this.state.d)
  }
  // The last stop in the walkable area. The train waits here for its rider.
  get final(){return this.state.at===(this.dir>0?1:0)}
  arrival(index:number){
    if(this.run)return this.run.eta(index)
    if(this.state.at===index)return 0
    const t=this.schedule.runs.find(r=>r.stop===index)!.end
    const period=this.schedule.duration
    return ((t-this.time)%period+period)%period
  }
  approaching(index:number){
    if(this.run)return this.run.alarm(index)
    const {d,at,next,wait,speed}=this.state
    const c=crossings[index]
    if(c.oneSide&&!this.path.south)return false
    const gap=(this.signals[index]-d)*this.dir
    const tail=16.8+c.width*.5
    if(gap< -tail)return false
    if(gap<=tail)return true
    // A train dwelling on the near side of a crossing must not hold the
    // roadway closed for the entire stop.
    if(at>=0)return gap<67&&wait>dwell-4.55
    if(next>=0&&this.dir*(this.signals[index]-this.path.stations[next])>tail)return false
    return gap<Math.max(67,tail+7.08*speed+8.31)
  }
  positions(d:number){
    return cars.map(c=>centre(this.path,d+c.offset,c.half*.88))
  }
  fit(gfx:Graphics,film:T.Material){
    this.modules=cars.map((_,i)=>section(gfx,film,i,this.path.south))
    for(const s of this.modules){travel(s.object,0,3.5,0);this.group.add(s.object)}
    const unit=bellows(gfx)
    this.connectors=joints.map(()=>unit.clone())
    this.group.add(...this.connectors)
  }
  updateView(gfx:Graphics,film:T.Material){
    if(!this.modules)this.fit(gfx,film)
    for(const [i,unit] of this.modules!.entries()){
      place(unit.object,this.poses[i])
      for(const b of unit.leaves){
        const t=b.side===-this.dir?this.state.open:0
        b.light(t>.8)
        b.panel.position.x=b.panel.userData.closed+t*b.travel*b.direction
        b.panel.position.z=b.side*(1.287+.109*smooth(0,.21,t))
      }
    }
    for(const [i,unit] of this.connectors.entries()){
      const q=centre(this.path,this.state.d+joints[i],1.86)
      place(unit,q)
    }
  }
  floor(x:number,z:number){
    const local=nearby(this.poses,x,z)
    if(!local)return
    const {i,u,v}=local,c=cars[i],q=this.poses[i]
    if(Math.abs(c.offset+u)>passengerEnd)return
    const atDoor=Math.abs(u-c.door)<doorWidth(i,this.state.open)*.5
    if(Math.abs(v)>1.296){
      if(v*this.dir>0||!atDoor||Math.abs(v)>1.893)return
      const y=q.y+deck+q.grade*u
      const s=platforms[this.state.at]
      if(!s)return
      return lerp(y,s.deck(s.uv(x,z)[0]),smooth(1.327,1.598,Math.abs(v)))
    }
    return q.y+deck+q.grade*u
  }
  obstacles(target:Bounds){
    for(const [i,q] of this.poses.entries()){
      const c=cars[i]
      const line=(a:number,b:number,x:number,z:number,cam=true,w=.027)=>
        target.line(at(q,a,b),at(q,x,z),w,q.y-.041,q.y+(cam?3.33:1.653),cam).railCabin=true
      for(const sign of [-1,1]){
        const v=sign*1.252,mid=c.door
        const width=sign*this.dir<0?doorWidth(i,this.state.open):0
        const single=c.gap<1.15
        const l=single?mid+(i===0?-1:1)*(c.gap-width)*.5:mid
        if(width>.04){
          line(-c.half-.178,v,l-width*.5,v)
          line(l+width*.5,v,c.half+.178,v)
        }else line(-c.half-.179,v,c.half+.179,v)
        const row=(a:number,b:number,r=.443,depth=1.178)=>{
          line(a,r*sign,b,r*sign,false)
          for(const x of [a,b])line(x,r*sign,x,depth*sign,false)
        }
        if(i===0)row(.897,c.half-.015)
        if(i===4)row(-c.half+.015,-.897)
        if(i===2)row(-2.241,2.241)
        if(i===1||i===3)for(const k of [-1,1]){
          row(k*.912,k*2.18,.977)
          line(k*1.917,.549*sign,k*1.917,.549*sign,false,.021)
        }
      }
      if(i===0||i===4){
        const k=i===4?1:-1
        line(k*cabWall,-1.24,k*cabWall,1.24)
        line(k*(c.half-.094),-1.057,k*(c.half-.094),1.057)
      }
    }
  }
  step(dt:number,p:Walker,chase:Chase,barriers:Bounds,signalLimit=Infinity){
    const old=this.state,was=this.poses,final=this.final
    const p0=nearby(was,p.x,p.z)
    const inHeight=Math.abs(p.y-was[2].y-deck)<1.464
    const onBoard=this.boarded=(!this.run||this.run.active)&&!!p0&&inHeight&&Math.abs(p0.v)<1.266&&Math.abs(cars[p0.i].offset+p0.u)<passengerEnd+.012
    // An occupied threshold keeps the doors open. A rider at the last stop in
    // the walkable area can take as much time as they want to step off.
    const inOpening=p0&&inHeight&&p0.v*this.dir<-.916&&Math.abs(p0.v)<1.62&&
      cars[p0.i].gap>0&&Math.abs(p0.u-cars[p0.i].door)<cars[p0.i].gap*.5+.22
    const hold=old.at>=0&&(inOpening||final&&onBoard)
    if(this.run){
      this.run.step(dt,!!hold,p,onBoard,signalLimit)
      this.state=this.run.state
      this.run.shift.ride(this.run,onBoard)
      this.chime=old.at<0&&this.state.at>=0||old.open===1&&this.state.open<1
      if(!this.run.active){
        this.boarded=this.near=this.group.visible=false
        this.poses=this.positions(this.state.d)
        return
      }
    }else{
      let rate=1
      if(!onBoard&&Math.hypot(was[2].x-p.x,was[2].z-p.z)<87&&old.at<0&&inHeight){
        const q=was[this.dir>0?4:0]
        const [u,v]=local(0,0,-q.a,p.x-q.x,p.z-q.z)
        const gap=this.dir*u-4.44
        if(gap> -1.309&&gap<56&&Math.abs(v)<1.835){
          rate=smooth(.115,5.886+old.speed*1.075,gap)
        }
      }
      // Approach a closed tram signal with the existing speed profile.
      // Limit schedule progress as well as rate so the cab cannot coast in.
      if(Number.isFinite(signalLimit))rate=Math.min(rate,Math.sqrt(2*signalLimit)/speed)
      if(rate<this.rate)this.rate=rate
      else this.rate=Math.min(rate,this.rate+dt*.417)
      const elapsed=Math.min(dt*this.rate,signalLimit/speed)
      this.time+=hold?Math.min(elapsed,Math.max(0,dwell-2.22-old.wait)):elapsed
      this.state=positionAt(this.schedule,this.time)
      this.chime=old.wait<dwell-4.02&&this.state.wait>=dwell-4.02||old.at<0&&this.state.at>=0
    }
    const lead=this.path.sample(this.state.d)
    const distance=Math.hypot(p.x-lead.x,p.z-lead.z)
    this.group.visible=distance<288
    this.near=distance<36
    this.poses=this.positions(this.state.d)
    if(!this.near)return
    if(onBoard&&p0){
      const {i,u,v}=p0,q=this.poses[i],prev=was[i]
      const angle=wrap(q.a-prev.a)
      const [x,z]=at(q,u,v)
      p.x=x;p.z=z
      p.y+=q.y-prev.y+u*(q.grade-prev.grade)
      p.heading+=angle;chase.yaw+=angle
      const [a,b]=local(0,0,angle,p.vx,p.vz)
      p.vx=a;p.vz=b
    }
    this.obstacles(barriers)
  }
}
export class Transit {
  group=new T.Group()
  priority?:{observe(train:Lrv,after?:boolean):number,closed(index:number):boolean}
  trains:Lrv[]=[]
  shift?:Shift
  chairs=new Activity()
  lights:CrossingLights[]
  boards=platforms.map((_,i)=>departures(i))
  gfx:Graphics
  film:T.Material
  world:Physics
  readonly beams:Beams
  constructor(world:Physics,tracks:Track[],gfx:Graphics,street?:T.CubeTexture,shift?:Shift){
    this.shift=shift
    this.world=world;this.gfx=gfx;this.film=windows(street,gfx.air)
    this.beams=new Beams(world.plan.terrain,tracks.length*2)
    this.group.add(this.beams.mesh)
    for(const track of tracks){
      if(shift){
        const t=new Lrv(track,0)
        t.run=new Run(shift,track)
        t.state=t.run.state
        t.poses=t.positions(t.state.d)
        this.trains.push(t)
        continue
      }
      const first=track.south?1.56:9.855
      const period=timetable(track).duration
      for(const t of [first,first+period*.5])this.trains.push(new Lrv(track,t))
    }
    for(const t of this.trains)this.group.add(t.group)
    this.lights=crossings.map((_,i)=>new CrossingLights(world,tracks,i))
    for(const signal of this.lights)this.group.add(signal.root)
    for(const board of this.boards)if(board)this.group.add(board.unit)
    world.carFloor=(x,z)=>{
      for(const t of this.trains)if(t.near){
        const y=t.floor(x,z)
        if(y!==undefined)return y
      }
    }
  }
  syncTime(seconds:number,day:number,jump:boolean,previousSeconds:number){
    const s=this.shift
    if(!s)return
    const rollover=s.synchronize(day,seconds,previousSeconds,this.trains.some(t=>t.boarded))
    if(rollover||jump)for(const t of this.trains)if(t.run&&!t.boarded){
      t.run.seek(s.now)
      t.state=t.run.state
      t.poses=t.positions(t.state.d)
    }
  }
  closed(index:number){
    const c=this.lights[index]
    return !!c&&(c.alarm||c.progress>.21)||!!this.priority?.closed(index)
  }
  title(){
    const field=this.titleText()
    return field&&english(field)
  }
  titleText(){
    const t=this.trains.find(v=>v.boarded)
    if(!t?.final){
      const trip=this.shift?.tripText(t?.run)
      if(trip||!t)return trip
    }
    const s=t.state
    const stop=platforms[s.at>=0?s.at:s.next]
    if(t.final)return ref('map.location.last',{name:literal(stop.name)})
    if(stop)return ref(s.at>=0?'map.location.station':'map.location.train',{name:literal(stop.name)})
  }
  tick(dt:number,p:Walker,chase:Chase){
    if(this.shift){if(this.shift.serviceDay===undefined)this.shift.advance(dt);this.shift.gates=this.lights}
    const b=this.world.vehicles
    b.grid.cells.clear()
    this.chairs.points.cells.clear()
    this.world.riding=false
    riderFrames.delete(this.world)
    let signal=false
    const air=this.gfx.air
    this.beams.begin(air?.twilight.value??0,air?.wetness.value??0)
    for(const train of this.trains){
      train.step(dt,p,chase,b,dt?this.priority?.observe(train):undefined)
      if(dt)this.priority?.observe(train,true)
      if(train.group.visible)train.updateView(this.gfx,this.film)
      if(this.beams.shared?(!train.run||train.run.active):train.group.visible){
        const i=train.path.south?4:0,sign=train.path.south?1:-1,q=train.poses[i]
        this.beams.train(q.x,q.z,sign*Math.cos(q.a),-sign*Math.sin(q.a),cars[i].half,q.y,sign*q.grade,this.trains.indexOf(train))
      }
      if(train.boarded){
        this.world.riding=true
        const aboard=nearby(train.poses,p.x,p.z)
        if(aboard){
          const i=aboard.i,q=train.poses[i]
          riderFrames.set(this.world,{x:q.x,y:q.y,z:q.z,angle:q.a,w:passengerEnd,
            code:'ion/'+this.trains.indexOf(train)+'/'+i,rail:{offset:cars[i].offset,grade:q.grade}})
        }
        train.offerSeats(this.chairs)
      }
      if(train.chime&&train.near)signal=true
    }
    this.beams.finish()
    for(const [i,s] of this.lights.entries()){
      const c=crossings[i]
      s.update(dt,this.gfx,this.trains.some(t=>t.approaching(i)),Math.hypot(c.x-p.x,c.z-p.z)<196)
    }
    for(const [i,board] of this.boards.entries())if(board){
      board.unit.visible=Math.hypot(platforms[i].cx-p.x,platforms[i].cz-p.z)<121
      if(board.unit.visible)board.paint(this.trains)
    }
    return signal
  }
}
