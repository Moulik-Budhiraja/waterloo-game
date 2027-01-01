import {universityDrive} from './albert-university.ts'
import {overlap,widths,lengths,roofs} from './road-contact.ts'
import * as T from 'three'
import {distSq,nearLine,Grid,clamp,lerp,local,random,smooth,wrap,type Pt} from './geo.ts'
import {trafficDemand} from './traffic-hours.ts'
import {Crossings} from './junctions.ts'
import {trafficLight} from './streets.ts'
import type {Drive} from './streets-data.ts'
import type {Barrier,Walker,Physics} from './physics.ts'
import type {Car} from './stalls.ts'
import type {Stroll} from './paths.ts'

type Turn={at:number,to:number,enter:number}
type Pedestrian={mode?:string,x:number,z:number,y:number,a:number,route?:Pick<Stroll,'speed'|'moving'>}
export type Driver=Car&{
  change?:{from:number,to:number,travel:number,length:number},
  stunned?:number,offset?:number,pass?:{car:Car,side:number},id:number,lane:Lane,s:number,forward:number,rx:number,rz:number,ratio:number,
  velocity:number,desired:number,limit:number,braking:boolean,brake:number,
  turn?:Turn,blinker:number,lastStop:number,wait:number,wheel:number,half:number,gap:number,
  segment:number,priority:number,acceleration:number,
  // How far the lights have come up since it arrived on the loaded streets.
  lamps?:number
}
const bodyRadius=[.337,.375,.323,.349],bodyHalf=[2.368,2.412,2.145,2.313]
const colors=[0xf3f4f1,0x181b20,0x1d242e,0xc5c5c7,0x797e83,0x0c1420,0xa5a4a1,0xe9e3da,0x2f3539,0x8c151d,0x255180,0x13464b,0x616369,0xf9f9f7,0x090b10,0x550e11,0x995c43,0x3c4743,0xcebd9e,0x283f59,0x909695]
const project=(x:number,z:number)=>Math.atan2(-x,-z)
export class Lane{
  index:number
  line:Drive
  length=0
  dist:number[]=[0]
  headings:number[]=[]
  speeds:number[]=[]
  loop:boolean
  turns:Turn[]=[]
  tail?:Turn
  entries:number[]=[]
  volume:number
  campus:boolean
  entering=0
  ordered:Driver[]=[]
  constructor(line:Drive,index:number){
    this.line=universityDrive(line);this.index=index
    const p=line.p
    this.loop=Math.hypot(p[0][0]-p.at(-1)![0],p[0][1]-p.at(-1)![1])<.174
    for(let i=1;i<p.length;i++){
      const x=p[i][0]-p[i-1][0],z=p[i][1]-p[i-1][1]
      this.length+=Math.hypot(x,z)
      this.dist.push(this.length)
      this.headings.push(project(x,z));this.speeds.push(line.speed)
    }
    if(line.next)this.tail={at:this.length,to:line.next.to,enter:line.next.s}
    else if(this.loop)this.tail={at:this.length,to:index,enter:0}
    // A road that terminates on a loop shares the capacity of that
    // loop's all-way stops with cars already circulating.
    // The Albert bypass and Bridgeport approach share one receiving
    // lane into Caroline, followed immediately by the ION crossing.
    const bypass=line.next&&/Albert|Caroline/.test(line.name)
    this.campus=/Ring|Hagey|Seagram|William Tutte/.test(line.name)
    this.volume=this.loop?132:line.next&&/Ring|Hagey|Seagram/.test(line.name)?201:bypass?172:line.speed>11.5?96:line.speed>9.2?139:169
    for(let i=0;i<this.headings.length;i++){
      const s=(this.dist[i]+this.dist[i+1])*.5
      // A vehicle spans several short survey edges at a curb taper.
      // Measure its direction over a consistent wheelbase.
      const [x,z]=this.at(s-3.03),[u,v]=this.at(s+3.03)
      this.headings[i]=project(u-x,v-z)
    }
    // Limit lateral acceleration at bends. Propagate the limit backward
    // to the start of braking so cars don't turn at boulevard speed.
    for(let i=this.headings.length-1;i>=0;i--){
      const d=this.dist[i+1]-this.dist[i]
      if(i+1>=this.headings.length)continue
      const curv=Math.abs(wrap(this.headings[i+1]-this.headings[i]))/Math.max(.05,.5*(this.dist[i+2]-this.dist[i]))
      this.speeds[i]=Math.min(this.speeds[i],Math.sqrt(3.04/(curv+.0001)),Math.sqrt(this.speeds[i+1]**2+5.8*d))
    }
  }
  find(s:number){
    let i=0,j=this.dist.length-1
    while(i+1<j){const mid=(i+j)>>>1;if(this.dist[mid]<=s)i=mid;else j=mid}
    return i
  }
  at(s:number):Pt{
    const i=this.find(s),p=this.line.p,a=p[i],b=p[i+1]
    const t=clamp((s-this.dist[i])/(this.dist[i+1]-this.dist[i]||1),0,1)
    return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
  }
  pose(d:Driver){
    const {s}=d,dist=this.dist
    let i=d.segment
    if(dist[i]>s)i=this.find(s)
    while(i+2<dist.length&&dist[i+1]<s)i++
    d.segment=i
    const p=this.line.p,a=p[i],b=p[i+1]
    const len=dist[i+1]-dist[i]||1,t=clamp((s-dist[i])/len,0,1)
    d.x=lerp(a[0],b[0],t);d.z=lerp(a[1],b[1],t)
    let angle=this.headings[i]
    if(t<.5&&i>0)angle+=wrap(this.headings[i-1]-angle)*(.5-t)
    if(t>=.5&&i+1<this.headings.length)angle+=wrap(this.headings[i+1]-angle)*(t-.5)
    d.a=angle;d.rx=-Math.sin(angle);d.rz=-Math.cos(angle)
  }
}

const pose=new T.Euler()
type Closure={closed:(index:number)=>boolean}
type Border={lane:Lane,s:number,from:string,to:string,due:number}
export class Traffic{
  guidance=new Map<Driver,{before(time:number):number,after(time:number):void}>()
  signals?:{
    permit(d:Driver,index:number,gap:number,time:number):boolean|undefined
    observe(drivers:Driver[]):void
  }
  pedestrianLimit?:(d:Driver)=>number
  residentSpawn?:(driver:Driver)=>void
  bus?:{x:number,z:number,dx:number,dz:number,turn:boolean,outbound:boolean}
  handoff?:Driver
  lanes:Lane[]
  obstacles=new Set<Car>()
  playerCar?:Car
  cars:Driver[]=[]
  private covered?:Set<string>
  private away=new Map<string,Driver[]>()
  // Drivers in away who left the loaded streets or had no room to come back,
  // longest wait first. Each later arrives where a lane enters those streets.
  private spare=new Set<Driver>()
  private arriving:{d:Driver,lane:Lane,s:number}[]=[]
  private borders?:Border[]
  private entrances:Border[]=[]
  private area(x:number,z:number){return Math.floor(x/256)+'_'+Math.floor(z/256)}
  *vehicles(){
    yield* this.cars
    for(const group of this.away.values())yield* group
    for(const {d} of this.arriving)yield d
  }
  isDistant(d:Driver){return !!this.away.get(this.area(d.x,d.z))?.includes(d)}
  private parkDistant(leaving=false){
    if(!this.covered)return
    let keep=0
    for(const d of this.cars){
      const k=this.area(d.x,d.z)
      if(this.covered.has(k)||d===this.handoff||d.change||d.pass){this.cars[keep++]=d;continue}
      const out=this.away.get(k)??[]
      out.push(d);this.away.set(k,out)
      if(leaving)this.spare.add(d)
    }
    this.cars.length=keep
  }
  transfer(keys:readonly string[]){
    const covered=this.covered=new Set(keys)
    this.parkDistant()
    this.cells.cells.clear()
    for(const d of this.cars)this.cells.add(d,d.x,d.z,10)
    for(const k of covered){
      const incoming=this.away.get(k)
      if(!incoming)continue
      this.away.delete(k)
      const waiting=incoming.filter(d=>{
        // Drivers who left by the same lane all stopped on the same spot.
        if(this.touching(d)){this.spare.add(d);return true}
        this.spare.delete(d)
        this.residentSpawn?.(d)
        this.cars.push(d);this.cells.add(d,d.x,d.z,10)
      })
      if(waiting.length)this.away.set(k,waiting)
    }
    this.cars.sort((a,b)=>a.id-b.id)
    this.visible.length=0
    for(const lane of this.lanes)lane.ordered.length=0
    this.borders??=this.survey()
    this.entrances=this.borders.filter(b=>covered.has(b.to)&&!covered.has(b.from)&&covered.has(this.area(...b.lane.at(b.s))))
  }
  private touching(d:Driver){
    for(const o of this.obstacles)if(overlap(d,o).depth>-.4)return true
    return !!this.cells.at(d.x,d.z)?.some(o=>overlap(d,o).depth>-.4)
  }
  // Every place where a lane passes from one square to another. Squares are
  // convex, so an edge with both ends in one square never leaves it.
  private survey(){
    const borders:Border[]=[]
    for(const lane of this.lanes){
      const p=lane.line.p
      for(let i=1;i<p.length;i++){
        let from=this.area(...p[i-1])
        if(from===this.area(...p[i]))continue
        for(let at=lane.dist[i-1];at<lane.dist[i]+1;at++){
          const to=this.area(...lane.at(Math.min(at,lane.dist[i])))
          if(to===from)continue
          const s=this.opening(lane,at)
          if(s!==undefined)borders.push({lane,s,from,to,due:this.rng()*lane.volume/lane.line.speed})
          from=to
        }
      }
    }
    return borders
  }
  // Arrivals start at full speed. Keep them out of junctions, and far enough
  // back to stop for one.
  private opening(lane:Lane,s:number){
    const busy=lane.line.stops.map(([at])=>[at,at])
    for(const {arms} of this.junctions.hubs)for(const arm of arms)if(arm.road===lane)busy.push([arm.min,arm.max])
    for(let q;q=busy.find(([a,b])=>s>a-30&&s<b+5);)s=q[1]+5
    return s+12<lane.length?s:undefined
  }
  visible:Driver[]=[]
  id=0
  rng=random(11208111)
  cells=new Grid<Driver>(28)
  routes=new Grid<{lane:Lane,i:number}>(12)
  physics:Physics
  transfers=0
  junctions:Crossings
  demand=1
  // The player's own share of the usual traffic.
  share=1
  campusDemand=1
  clock(localHour?:number,dayOfWeek=3){
    this.demand=localHour===undefined?1:trafficDemand(localHour,dayOfWeek)
    this.campusDemand=localHour===undefined?1:trafficDemand(localHour,dayOfWeek,true)
  }
  constructor(physics:Physics,localHour?:number,dayOfWeek=3,streamed=false){
    this.physics=physics
    this.clock(localHour,dayOfWeek)
    this.lanes=(physics.plan.data.drives||[]).map((r,i)=>new Lane(r,i))
    for(const lane of this.lanes){
      if(!streamed)for(let i=0;i<lane.headings.length;i++){
        const [x,z]=lane.line.p[i],[u,v]=lane.line.p[i+1]
        this.routes.addBox({lane,i},[Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v)],1.45)
      }
      const from=lane.line.from
      if(from)this.lanes[from.to].turns.push({at:from.s,to:lane.index,enter:0})
    }
    this.junctions=new Crossings(this.lanes)
    for(const j of this.junctions.hubs)for(const arm of j.arms){
      const i=arm.road.line.stops.findIndex(([s,group])=>group>=0&&s>=arm.min&&s<arm.min+9)
      if(i>=0)arm.road.entries[i]=arm.min
    }
    for(const lane of this.lanes){
      lane.turns.sort((a,b)=>a.at-b.at)
      lane.entering=this.rng()*lane.volume/lane.line.speed
      // Desynchronise parallel lanes and give the approaches occupied
      // platoons, with empty crossings, on first render.
      const spacing=lane.volume/(lane.campus?this.campusDemand:this.demand)
      for(let s=12+this.rng()*spacing;s<lane.length-12;){
        const n=1+Math.floor(this.rng()*(lane.volume<80?4:2))
        for(let i=0;i<n&&s<lane.length-9;i++){
          const obstruction=lane.line.stops.find(([stop])=>s>stop-5&&s<stop+36)
          if(!obstruction&&this.clear(lane,s,6.9))this.spawn(lane,s)
          s+=18+this.rng()*17
        }
        s+=Math.max(11,(spacing-26)*(.64+this.rng()*.72)*n)
      }
    }
  }
  choose(l:Lane,s:number){
    const out=l.turns.find(t=>t.at>s+4&&this.rng()<(l.loop?.554:.151))
    return out||l.tail
  }
  clear(lane:Lane,s:number,gap:number){
    const [x,z]=lane.at(s)
    for(const c of this.obstacles)if(Math.hypot(c.x-x,c.z-z)<gap)return false
    return !this.cells.at(x,z)?.some(o=>Math.abs((o.x-x)*o.rz-(o.z-z)*o.rx)<2.164&&Math.hypot(x-o.x,z-o.z)<gap)
  }
  private arrive(lane:Lane,s:number){
    for(const d of this.spare){
      // Someone is steering it, or its chassis is still at the old place.
      if(this.guidance.has(d)||this.physics.bodies?.cars?.owns(d))continue
      const group=this.away.get(this.area(d.x,d.z))!
      group.splice(group.indexOf(d),1)
      this.spare.delete(d)
      // Signals must see it gone before it turns up somewhere else.
      this.arriving.push({d,lane,s})
      return
    }
    this.spawn(lane,s).lamps=0
  }
  private enter(d:Driver,lane:Lane,s:number){
    const segment=lane.find(s)
    Object.assign(d,{lane,s,segment,velocity:lane.speeds[segment]*d.ratio,turn:this.choose(lane,s),
      lastStop:-1,wait:0,offset:0,stunned:0,brake:0,braking:false,blinker:0,lamps:0})
    lane.pose(d)
    this.residentSpawn?.(d)
    this.cars.push(d);this.cells.add(d,d.x,d.z,10)
  }
  // Time to the next arrival on a lane, in seconds of full demand.
  private headway(lane:Lane){
    return lane.volume/lane.line.speed*(this.rng()<.45?.39+this.rng()*.46:1.31+this.rng()*.976)
  }
  spawn(lane:Lane,s:number){
    const body=[0,0,1,1,1,2,2,3,0][Math.floor(this.rng()*9)],ratio=.822+this.rng()*.22
    const seg=lane.find(s)
    const d:Driver={
      id:this.id++,lane,s,body,coat:colors[Math.floor(this.rng()*colors.length)],ratio,
      x:0,y:0,z:0,a:0,matrix:new T.Matrix4(),segment:seg,rx:0,rz:0,forward:0,
      velocity:lane.speeds[seg]*ratio,desired:0,limit:0,lastStop:-1,wait:0,turn:this.choose(lane,s),
      brake:0,braking:false,blinker:0,wheel:this.rng()*6.28,half:bodyHalf[body],gap:1.332+this.rng()*1.42,
      priority:this.rng(),acceleration:1.5+this.rng()*.94
    }
    lane.pose(d)
    this.residentSpawn?.(d)
    this.cars.push(d);this.cells.add(d,d.x,d.z,8)
    return d
  }
  private destination(d:Driver,dt:number,time:number,rail:Closure){
    const {lane:l,s,turn}=d
    d.forward=99
    d.limit=Infinity
    d.desired=d.ratio*l.speeds[d.segment]
    d.blinker=0
    if(turn&&turn.to!==l.index&&turn.at-s<32){
      const after=this.lanes[turn.to],k=after.find(turn.enter+6)
      const angle=wrap(after.headings[k]-d.a)
      d.blinker=Math.abs(angle)>.14?-Math.sign(angle):0
      if(Math.abs(angle)>.32)d.desired=Math.min(d.desired,Math.sqrt(21+5.555*Math.max(0,turn.at-s-2)))
    }
    // Every driver checks its lane on each simulation step. Avoid an
    // iterator and a fresh index/value pair for every stop along the route.
    const stops=l.line.stops
    for(let i=0;i<stops.length;i++){
      const stop=stops[i][0]
      const gap=stop-s-d.half-.59
      if(gap>57||gap<-.59||i===d.lastStop||turn&&turn.at<stop-.081)continue
      const group=stops[i][1],offset=stops[i][2],box=l.entries[i]??Infinity
      if(group===-2){
        if(!rail.closed(offset))continue
      }else if(group===-1){
        if(gap<.45&&d.velocity<.3){
          d.wait+=dt
          if(d.wait>.818+d.priority*.644){
            d.wait=0;d.lastStop=i;continue
          }
        }
      }else{
        const permitted=this.signals?.permit(d,i,gap,time)
        if(permitted===true)continue
        if(permitted===false){
          d.limit=Math.min(d.limit,Math.max(0,Math.min(gap,box-s-.8)))
          continue
        }
        const light=trafficLight(time,group,offset)
        if(light==='green')continue
        if(light==='amber'&&gap<d.velocity*d.velocity/7.62+1.1){
          const toRed=31-((time+offset+group*33)%66+66)%66
          if(gap+.59<Math.max(0,toRed-.084)*d.velocity)continue
        }
      }
      d.limit=Math.min(d.limit,Math.max(0,Math.min(gap,box-s-.8)))
    }
  }
  private yieldWalk(d:Driver,p:Walker,people:Pedestrian[]){
    if(Math.abs(p.x-d.x)>112||Math.abs(p.z-d.z)>112)return
    const crossing=(x:number,z:number,vx:number,vz:number)=>{
      const u=x-d.x,v=z-d.z,f=u*d.rx+v*d.rz
      if(f<.05||f>38)return
      const side=u*d.rz-v*d.rx,delta=vx*d.rz-vz*d.rx
      if(Math.abs(side)>1.52&&(side*delta>=0||Math.abs(side+delta*Math.min(1.31,f/Math.max(4,d.velocity)))>1.59))return
      d.limit=Math.min(d.limit,Math.max(0,f-d.half-1.363))
    }
    if(this.bus){
      const {x,z,dx,dz}=this.bus
      // Keep the merge lane clear behind the coach. Let vehicles already
      // alongside finish passing before the bus rejoins the lane.
      // Reserve the opposing approach before turning across Ring Road.
      // Cars beyond the stop line must finish crossing.
      if(this.bus.turn&&(d.rz<-.6||this.bus.outbound&&d.rz>.6)){
        const along=((d.x-5)*.5+(d.z+398)*.866)*(d.rz<0?1:-1)
        if(along>15&&along<52&&Math.abs((d.x-5)*.866-(d.z+398)*.5)<7)
          d.limit=Math.min(d.limit,along-15)
      }
      const behind=(x-d.x)*d.rx+(z-d.z)*d.rz
      if(behind>7&&d.rx*dx+d.rz*dz>.75){
        for(let i=0;i<=5;i++)crossing(x-6*dx+i*dz,z-6*dz-i*dx,0,0)
      }else if(behind>7||d.rx*dx+d.rz*dz<.75){
        for(let i=-6;i<=6;i+=2)crossing(x+i*dx,z+i*dz,0,0)
      }
    }
    const floor=this.physics.plan.terrain.at(d.x,d.z)
    if(!this.bus&&!this.playerCar&&Math.abs(p.y-floor)<3.1&&!this.physics.riding)crossing(p.x,p.z,p.vx,p.vz)
    // People who left a vehicle have no scheduled walking route.
    for(const r of people)if((r.route||r.mode)&&Math.abs(r.y-floor)<2.419){
      const speed=r.route?r.route.speed*r.route.moving:0
      crossing(r.x,r.z,-Math.sin(r.a)*speed,-Math.cos(r.a)*speed)
    }
  }
  private parallel(d:Driver,x:number,z:number){
    return this.routes.at(x,z)?.find(({lane,i})=>lane!==d.lane&&lane.line.name===d.lane.line.name&&
      Math.cos(lane.headings[i]-d.a)>.94&&distSq(x,z,lane.line.p[i],lane.line.p[i+1])<1.45**2)?.lane
  }
  private clearsTurn(d:Driver,c:Car,ahead:number){
    const turn=d.turn
    if(!turn||turn.at-d.s>ahead+10||turn.to===d.lane.index)return false
    // A tangent can hit a parked car that the turning lane bends around.
    // Sample the actual wheelbase headings through the receiving lane.
    const sample={...d}
    const after=this.lanes[turn.to]
    for(let t=0;t<=ahead+10;t+=.25){
      const s=d.s+t
      if(s<turn.at){
        sample.s=s
        d.lane.pose(sample)
      }else{
        sample.s=turn.enter+s-turn.at
        if(sample.s>after.length)return false
        sample.segment=after.find(sample.s)
        after.pose(sample)
      }
      if(overlap(sample,c).depth>-.58)return false
    }
    return true
  }
  private avoid(d:Driver){
    if(d.stunned){d.desired=0;return}
    if(d.pass&&(!this.obstacles.has(d.pass.car)||d.pass.car===this.playerCar||Math.hypot(d.pass.car.x-d.x,d.pass.car.z-d.z)>38))d.pass=undefined
    if(!this.obstacles.size)return
    for(const c of this.obstacles){
      const dx=c.x-d.x,dz=c.z-d.z
      if(Math.abs(dx)>38||Math.abs(dz)>38)continue
      if(Math.abs(c.y-this.physics.plan.terrain.at(d.x,d.z))>1.6)continue
      const ahead=dx*d.rx+dz*d.rz,side=-dx*d.rz+dz*d.rx+(d.offset||0)
      if(d.pass?.car===c&&(ahead< -7||c===this.playerCar))d.pass=undefined
      // Project onto the lane rather than the steering angle mid-manoeuvre.
      const angle=c.a-project(d.rx,d.rz)
      const cos=Math.abs(Math.cos(angle)),sin=Math.abs(Math.sin(angle))
      // The two mirror housings each reach 18.8 cm beyond the body.
      const extent=lengths[c.body]*sin+widths[c.body]*cos+widths[d.body]+.66
      const gap=ahead-d.half-lengths[c.body]*cos-widths[c.body]*sin
      if(ahead<0||Math.abs(side)>=extent)continue
      if(!d.pass&&!d.offset&&c!==this.playerCar&&this.clearsTurn(d,c,ahead))continue
      if(!d.pass&&!d.offset&&c!==this.playerCar&&gap<14&&gap>7){
        // Borrow only a clear strip of roadway and recheck as traffic moves.
        for(const sign of [side>0?-1:1,side>0?1:-1]){
          const shift=side+sign*extent
          if(Math.abs(shift)>3.5||gap<3.6*Math.abs(shift))continue
          // Road width includes turn pockets and opposing lanes. Require one
          // continuous, same-direction route alongside the entire obstruction.
          const lane=this.parallel(d,...local(d.x,d.z,d.a,shift,-ahead))
          if(!lane)continue
          let clear=true,busy=false
          for(let t=1;t<ahead+6;t+=1.5){
            const [x,z]=local(d.x,d.z,d.a,shift,-t)
            const y=this.physics.plan.terrain.at(x,z)
            if(this.parallel(d,x,z)!==lane||!this.physics.plan.roads.at(x,z)?.some(r=>nearLine(x,z,r.p,r.w*.5-.7))||
              this.physics.blocked(x,y+.18,z,1,1.32,false,true)){
              clear=false;break
            }
            if(this.cells.at(x,z)?.some(o=>o!==d&&Math.hypot(o.x-x,o.z-z)<4.5))busy=true
          }
          // The sampled corridor starts ahead of us. Also leave a closing
          // driver behind it room to brake down to the passing speed.
          if(clear&&!busy)busy=lane.ordered.some(o=>{
            if(d.rx*o.rx+d.rz*o.rz<.9||Math.abs((d.x-o.x)*d.rz-(d.z-o.z)*d.rx)>6)return false
            const behind=(d.x-o.x)*d.rx+(d.z-o.z)*d.rz
            const closing=Math.max(0,o.velocity-4.2)
            return behind>=0&&behind<d.half+o.half+o.gap+closing*closing/(2*5.12)
          })
          if(clear&&busy){
            // Keep enough run-up to steer once the queue next door clears.
            d.limit=Math.min(d.limit,Math.max(0,gap-3.6*Math.abs(shift)-.8))
            continue
          }
          if(clear){
            d.pass={car:c,side:shift}
            d.change={from:0,to:shift,travel:0,length:gap-1}
            break
          }
        }
      }
      if(d.pass?.car===c){d.desired=Math.min(4.2,d.desired);continue}
      d.limit=Math.min(d.limit,Math.max(0,gap-.47))
    }
  }
  // A driver borrowing a lane is still listed on the original route.
  // Treat their physical position as a second leader for adjacent queues.
  private yieldMerge(d:Driver,o:Driver){
    if(o===d||(!o.pass&&!o.offset))return
    const dx=o.x-d.x,dz=o.z-d.z
    const ahead=dx*d.rx+dz*d.rz
    if(ahead<=0||ahead>41)return
    const side=-dx*d.rz+dz*d.rx
    const remaining=(o.pass?.side??0)-(o.offset??0)
    const alignment=d.rx*o.rx+d.rz*o.rz
    const edge=widths[d.body]+widths[o.body]+.53
    if(Math.abs(side)>edge&&Math.abs(side+remaining*alignment)>edge)return
    if(Math.abs(this.physics.plan.terrain.at(d.x,d.z)-this.physics.plan.terrain.at(o.x,o.z))>1.6)return
    if(alignment>.7)this.follow(d,o,ahead)
    else d.limit=Math.min(d.limit,Math.max(0,ahead-d.half-o.half-.85))
  }
  private follow(d:Driver,o:Driver,gap:number){
    const safe=Math.max(0,gap-d.half-o.half-d.gap)
    d.limit=Math.min(d.limit,safe+Math.max(0,o.velocity*.02))
    d.desired=Math.min(d.desired,o.velocity+(safe-.832*d.velocity)*.658,Math.sqrt(o.velocity**2+5.64*safe))
    d.forward=Math.min(d.forward,safe)
  }
  advance(dt:number,time:number,p:Walker,rail:Closure,people:Pedestrian[]=[],slices=1){
    const lanes=this.lanes
    for(const lane of lanes){
      lane.ordered.length=0
      if(lane.line.from||lane.loop)continue
      // Meter only arrivals at the perimeter. Drivers already in view
      // finish their routes even if the clock jumps several hours.
      if(this.covered&&!this.covered.has(this.area(...lane.line.p[0])))continue
      lane.entering-=dt*this.share*(lane.campus?this.campusDemand:this.demand)
      // An arrival already due may still be waiting for room.
      if(lane.entering>0||!this.share)continue
      const start=lane.line.p[0]
      if(Math.hypot(p.x-start[0],p.z-start[1])<93||!this.clear(lane,0,16))continue
      this.arrive(lane,0)
      lane.entering=this.headway(lane)
    }
    for(const e of this.entrances){
      const {lane,s}=e
      e.due-=dt*this.share*(lane.campus?this.campusDemand:this.demand)
      if(e.due>0||!this.share)continue
      // These are partway along a road, so stay past the distance bodies are drawn.
      const [x,z]=lane.at(s),a=lane.headings[lane.find(s)]
      if(Math.hypot(p.x-x,p.z-z)<274||!this.clear(lane,s,16))continue
      // Leave room to brake behind a queue that has backed up to here.
      if(this.cars.some(o=>{
        const [side,along]=local(0,0,-a,o.x-x,o.z-z)
        return Math.abs(side)<2.164&&along<0&&along>-40
      }))continue
      this.arrive(lane,s)
      e.due=this.headway(lane)
    }
    this.cells.cells.clear()
    for(const d of this.cars){
      d.lane.ordered.push(d)
      this.cells.add(d,d.x,d.z,10)
      // Lights show at any distance, so an arrival brings them up over 4 s.
      if(d.lamps!==undefined&&d.lamps<1)d.lamps=Math.min(1,d.lamps+dt/4)
      this.destination(d,dt,time,rail)
      const guide=this.guidance.get(d)
      if(guide)d.limit=Math.min(d.limit,guide.before(time))
      if(this.pedestrianLimit)d.limit=Math.min(d.limit,this.pedestrianLimit(d))
      if(d===this.handoff)d.limit=Math.min(d.limit,Math.max(0,686-d.s))
      this.yieldWalk(d,p,people)
    }
    for(const l of lanes)l.ordered.sort((a,b)=>a.s-b.s)
    for(const l of lanes){
      const cars=l.ordered
      for(let i=0;i<cars.length;i++){
        const d=cars[i],o=cars[i+1],t=d.turn
        // The centre of a car can be on its new route while its rear
        // bumper still occupies the common lane. Keep the queue coupled
        // across the split until two complete bodies have diverged.
        if(o&&(!t||t.at>o.s-9))this.follow(d,o,o.s-d.s)
        const parent=l.line.from
        if(parent&&d.s<8.1){
          for(const leader of lanes[parent.to].ordered){
            const gap=leader.s-parent.s-d.s
            if(gap>0&&gap<14.1)this.follow(d,leader,gap)
          }
        }
        for(const branch of l.turns){
          const toSplit=branch.at-d.s
          if(toSplit>25||toSplit< -8.1||branch===t)continue
          for(const leader of lanes[branch.to].ordered){
            const gap=toSplit+leader.s
            if(leader.s>8.1)break
            if(gap>0)this.follow(d,leader,gap)
          }
        }
        if(t&&t.at-d.s<41){
          const lane=lanes[t.to]
          for(const next of lane.ordered){
            if(next===d||next.s<t.enter-2.23||next.s>t.enter+41)continue
            this.follow(d,next,t.at-d.s+next.s-t.enter)
          }
        }
      }
    }
    this.junctions.reserve()
    const merging=this.cars.filter(o=>o.pass||o.offset)
    for(let i=this.cars.length-1;i>=0;i--){
      const d=this.cars[i],v=d.velocity,l=d.lane,t=d.turn
      this.avoid(d)
      for(const other of merging)this.yieldMerge(d,other)
      if(d.stunned)d.stunned=Math.max(0,d.stunned-dt)
      const stop=d.limit<d.forward-.001?Math.sqrt(5.74*d.limit):Infinity
      const desired=Math.max(0,Math.min(d.desired,stop))
      const a=clamp((desired-v)*4.33,-5.12,d.acceleration)
      d.velocity=clamp(v+a*dt,0,d.limit/dt)
      if(d.limit<.075&&v<.72&&!this.guidance.has(d))d.velocity=0
      d.braking=v-d.velocity>.44*dt||d.limit<1.75
      d.brake=clamp(d.brake+dt*(d.braking?8:-4),0,1)
      if(this.physics.bodies?.cars?.route(this,d,v,slices))continue
      const advance=d.velocity*dt
      const before=this.obstacles.size||d.offset||merging.length?{x:d.x,z:d.z,a:d.a,rx:d.rx,rz:d.rz,s:d.s,lane:l,segment:d.segment,turn:t,wheel:d.wheel,offset:d.offset,change:d.change}:undefined
      d.wheel=wrap(d.wheel-advance/bodyRadius[d.body])
      d.s+=advance
      if(t&&d.s>=t.at){
        d.lane=lanes[t.to];d.s=d.s-t.at+t.enter
        d.segment=d.lane.find(d.s)
        d.turn=this.guidance.has(d)?undefined:this.choose(d.lane,d.s)
        d.lastStop=-1;d.wait=0
        this.transfers++
      }else if(d.s>=l.length){
        this.cars[i]=this.cars.at(-1)!;this.cars.pop()
        continue
      }
      d.lane.pose(d)
      if(before){
        const shift=d.offset||0,goal=d.pass?.side||0
        // Follow the tangent of a smooth lane change. Distance-based progress
        // keeps a waiting car still and brings the wheels straight at both ends.
        if((d.change?.to??shift)!==goal)d.change={from:shift,to:goal,travel:0,length:11}
        if(d.change){
          const {from,to,travel,length}=d.change
          const t=Math.min(1,(travel+advance)/length)
          d.offset=t===1?to:lerp(from,to,smooth(0,1,t))
          d.a-=Math.atan((to-from)*6*t*(1-t)/length)
          d.change=t===1?undefined:{from,to,travel:travel+advance,length}
        }else d.offset=goal
        d.x-=d.rz*d.offset;d.z+=d.rx*d.offset
        const passing=!!(shift||d.offset)
        const blocked=(o:Car,margin:number,height=o.y)=>Math.abs(o.x-d.x)<6&&Math.abs(o.z-d.z)<6&&
          Math.abs(height-this.physics.plan.terrain.at(d.x,d.z))<1.6&&
          overlap(d,o).depth>Math.max(-margin,overlap({...before,body:d.body},o).depth)+1e-6
        // Check both participants, including a through driver stepping after
        // the passing car. Off-camera traffic has no current rendered height.
        const conflict=this.cells.at(d.x,d.z)?.some(o=>o!==d&&(passing||o.offset||o.pass)&&
          blocked(o,.4,this.physics.plan.terrain.at(o.x,o.z)))
        const inPath=people.some(r=>{
          if(!r.mode||Math.abs(r.x-d.x)>4||Math.abs(r.z-d.z)>4||
             Math.abs(r.y-this.physics.plan.terrain.at(d.x,d.z))>1.6)return false
          const distance=(car:{x:number,z:number,a:number})=>{
            const [u,v]=local(0,0,-car.a,r.x-car.x,r.z-car.z)
            return Math.max(Math.abs(u)-widths[d.body],Math.abs(v)-d.half)
          }
          return distance(d)<Math.min(.44,distance(before))-1e-6
        })
        if(inPath||conflict||[...this.obstacles].some(o=>blocked(o,passing?.4:.045))||(passing&&(
          this.physics.blocked(d.x,this.physics.plan.terrain.at(d.x,d.z)+.18,d.z,.95,1.31,false,true)||
          Math.hypot(p.x-d.x,p.z-d.z)<2.8))){
          Object.assign(d,before)
          d.velocity=0;d.brake=1
        }
      }
    }
    if(!this.physics.bodies?.cars)this.observed(time)
  }
  observed(time:number){
    this.signals?.observe(this.cars)
    for(const guide of this.guidance.values())guide.after(time)
    for(const {d,lane,s} of this.arriving.splice(0))this.enter(d,lane,s)
  }
  tick(dt:number,p:Walker,rail:Closure,people:Pedestrian[]=[]){
    const n=Math.ceil(dt*24)
    for(let i=0;i<n;i++)this.advance(dt/n,p.elapsed-dt+(i+1)*dt/n,p,rail,people,n)
    if(dt>0&&this.physics.bodies?.cars){
      this.physics.bodies.cars.traffic=this
      return
    }
    this.refreshVehicles(p)
  }
  refreshVehicles(p:Walker){
    this.parkDistant(true)
    const b=this.physics.vehicles,terrain=this.physics.plan.terrain
    const wheel=(x:number,z:number)=>terrain.surfaces?.height(x,z)??terrain.at(x,z)
    // Entry removes the parked walls. Keep the live body solid to walkers
    // until park restores them, without blocking its own wheels or camera.
    const mark=(c:Car,wall:Barrier)=>{
      wall.traffic=true
      this.physics.bodies?.cars?.walkerProxy(c,wall)
    }
    const c=this.playerCar
    if(c){
      const {x,y,z,a,body}=c,w=widths[body],l=lengths[body]
      mark(c,b.line(local(x,z,a,0,w-l),local(x,z,a,0,l-w),w,y-.19,y+roofs[body],false))
      for(const wall of b.box(x,z,2*w,2*l,a,y-.19,roofs[body]+.216,false))mark(c,wall)
    }
    this.visible.length=0
    for(const d of this.cars){
      const rr=(p.x-d.x)**2+(p.z-d.z)**2
      if(rr>274**2)continue
      const {x,z,a,half}=d
      if(!this.physics.bodies?.cars?.owns(d)){
        const front=wheel(x+1.362*d.rx,z+1.362*d.rz),rear=wheel(x-1.362*d.rx,z-1.362*d.rz)
        const roll=wheel(x-.8*d.rz,z+.8*d.rx)-wheel(x+.8*d.rz,z-.8*d.rx)
        d.y=(front+rear)*.5
        d.matrix.makeRotationFromEuler(pose.set(Math.atan2(front-rear,2.724),a,Math.atan2(roll,1.6),'YXZ')).setPosition(x,d.y-.004,z)
      }
      this.visible.push(d)
      if(rr>32**2)continue
      const h=[1.479,1.79,1.59,1.446][d.body],w=d.body===1?.961:.915
      mark(d,b.line(local(x,z,a,0,w-half),local(x,z,a,0,half-w),w,d.y-.159,d.y+h))
      for(const wall of b.box(x,z,w*2,half*2,a,d.y-.101,h+.111))mark(d,wall)
    }
  }
}
