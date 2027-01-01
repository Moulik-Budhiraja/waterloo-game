import {label as words} from './things/localized-text-system/city.ts'
import {ref,literal} from './things/localized-text-system/index.ts'
import {english} from './things/localized-text-system/screen.ts'
import {rail,pickups} from './ion-day.ts'
import {crossings,railCrossings,type Track} from './rail-line.ts'
import {onboardBus,reader13,route13,busAisle} from './terminal-plan.ts'
import {local,clamp} from './geo.ts'

type Person={x:number,z:number,y:number,half?:number}
type Gate={progress:number,alarm:boolean}
const a=1.118
// Seconds of crossing alarm before a train pulls out.
const warning=9
const fmt=(t:number)=>[Math.floor(t/3600)%24,Math.floor(t/60)%60].map(n=>String(n).padStart(2,'0')).join(':')
export class Shift {
  network?:{rows:{time:number,id:number}[],id:number,distance:number,departed?:boolean,open:boolean,admit:boolean}
  now=28760
  serviceDay?:number
  estimated=false
  // The last trains in the dated extract run past midnight. Keep their
  // service date until the line clears, including any held passengers.
  synchronize(day:number,seconds:number,previousSeconds:number,occupied:boolean){
    const previous=this.serviceDay===day-1
    const last=Math.max(...rail.map(row=>row[row.length-1][4]+45),
      previous&&this.delays.size?Math.max(...this.service().map(b=>b.time)):0)
    if(previousSeconds<=last||previous&&(occupied||this.aboard)){
      day--
      seconds=previousSeconds
    }
    const rollover=this.serviceDay!==day
    if(rollover&&this.serviceDay!==undefined){
      // Rider deadlines use the same service-day seconds as now, even with live buses.
      const elapsed=this.serviceDay===day-1?previousSeconds-seconds:Infinity
      this.resident.ready=Math.max(0,this.resident.ready-elapsed)
      this.transferUntil=Math.max(0,this.transferUntil-elapsed)
      this.declinedUntil=Math.max(0,this.declinedUntil-elapsed)
      if(!this.network){
        this.passengers.clear();this.full.clear();this.cancelled.clear();this.delays.clear()
        this.previousBus=0
        this.holding='';this.emergency=false
      }
    }
    this.now=seconds
    this.serviceDay=day
    this.estimated=day!==20804
    return rollover
  }
  scenario=''
  holding=''
  emergency=false
  advance(dt:number){
    this.now+=dt
    if(dt)this.holding=''
    if(this.scenario==='delay'){
      if(this.now>=28995&&this.now<29507.95)this.blocked.add(6)
      else this.blocked.delete(6)
    }
    if(this.scenario==='full'&&!this.passengers.has(4235941)){
      this.passengers.set(4235941,new Set(Array.from({length:this.capacity},(_,i)=>'queue-'+i)))
    }
  }
  resident={id:'rider',inventory:['pass'],ownership:{pass:'rider'},cents:2000,stage:0,ready:0,ticket:0,trip:0}
  city?:import('./city-state.ts').CityState
  connect(city:import('./city-state.ts').CityState){
    this.city=city
    city.data.transitPass??={owner:this.resident.id,valid:true}
    Object.defineProperties(this.resident,{
      cents:{get:()=>city.data.cash*100},
      inventory:{get:()=>city.data.transitPass?.valid?['pass']:[]},
      ownership:{get:()=>({pass:city.data.transitPass?.owner})}
    })
  }
  // One modeled bay assignment per published pickup. The existing coach
  // represents sequential trips. The feed has no door or load telemetry.
  aboard=0
  previousBus=0
  passengers=new Map<number,Set<string>>()
  capacity=40
  full=new Set<number>()
  cancelled=new Set<number>()
  delays=new Map<number,number>()
  blocked=new Set<number>()
  gates:Gate[]=[]
  people:Person[]=[]
  declinedUntil=0
  // The transfer closes when the first Route 13 the rider could catch leaves.
  transferUntil=0
  private timetable=pickups.map(([time,id])=>({time,id}))
  service(){
    if(this.network)return this.network.rows
    if(!this.delays.size&&!this.cancelled.size)return this.timetable
    return pickups.map(([time,id])=>({time:time+(this.delays.get(id)??0),id}))
      .filter(b=>!this.cancelled.has(b.id)).sort((a,b)=>a.time-b.time)
  }
  available(id:number){
    const seats=this.passengers.get(id)
    return !this.full.has(id)&&(seats?.size??0)-(seats?.has(this.resident.id)?1:0)<this.capacity
  }
  connection(){
    const r=this.resident
    return this.service().find(b=>this.available(b.id)&&b.time>this.now&&b.time>=r.ready)
  }
  boarding(){
    if(this.network){
      const n=this.network
      return n.admit&&this.available(n.id)?n.rows.find(r=>r.id===n.id):undefined
    }
    const b=this.service().find(b=>b.time>this.now)
    return b&&this.now>=b.time-45&&this.available(b.id)?b:undefined
  }
  ride(t:Run,inside:boolean){
    const r=this.resident,s=t.state
    if(r.stage>=4)return
    const leg=r.stage>>1
    if(leg!==t.side)return
    if(!(r.stage%2)){
      if(inside&&s.at===leg&&s.open>.8){r.trip=t.call[0];r.stage++}
    }else if(!inside&&r.trip===t.call[0]){
      if(s.at===1-leg){
        r.stage++
        if(r.stage===4){
          r.ready=t.arrived+300
          this.transferUntil=this.connection()?.time??r.ready
        }
      }else r.stage--
      r.trip=0
    }
  }
  inside(p:Person){
    if(onboardBus(p.x,p.z)!==route13)return false
    const [u]=local(0,0,-route13.angle,p.x-route13.x,p.z-route13.z)
    return Math.abs(route13.y+busAisle(false,u)-p.y)<.47
  }
  platform(p:Person){
    const r=this.resident,inside=this.inside(p)
    if(!inside){
      this.passengers.get(this.aboard)?.delete(r.id)
      this.aboard=0
    }else if(!this.previousBus){
      const b=this.boarding()
      if(b){
        const seats=this.passengers.get(b.id)??new Set<string>()
        seats.add(r.id)
        this.passengers.set(b.id,seats)
        this.aboard=b.id
      }
    }
    this.previousBus=inside?1262:0
  }
  offer(p:Person){
    const r=this.resident
    if(!this.aboard||r.stage!==4||!this.inside(p))return
    const [x,z]=reader13()
    if(Math.hypot(x-p.x,z-p.z)>.989||this.boarding()?.id!==this.aboard||
      !this.passengers.get(this.aboard)?.has(r.id))return
    return 'Tap EasyGO on board'
  }
  act(p:Person){
    if(!this.offer(p))return false
    const r=this.resident
    if(!r.inventory.includes('pass')||r.ownership.pass!==r.id){
      this.declinedUntil=this.now+3
      return false
    }
    this.declinedUntil=0
    r.ticket=this.aboard
    this.city?.record(words('ion.history.route-13-transfer-with-pass'))
    r.stage=5
    return true
  }
  title(){return english(this.titleText())}
  // Trip text belongs to a ride or an open transfer. Elsewhere the place name shows.
  tripText(train?:Run){
    const r=this.resident
    if(this.aboard||(train?r.trip&&r.trip===train.call?.[0]:r.stage===4&&this.now<this.transferUntil))return this.titleText()
  }
  titleText(){
    if(this.aboard&&this.network?.departed&&this.network.id===this.aboard)return ref('map.trip.pullout')
    const r=this.resident,time=literal(fmt(this.now))
    if(this.now<this.declinedUntil)return ref('map.trip.declined',{time})
    if(this.holding)return ref('map.trip.hold',{time,stop:literal(this.holding)})
    if(r.stage===4){
      const b=this.service().find(b=>b.id===this.aboard)??this.connection()
      return b?ref(this.previousBus===1262&&!this.aboard?'map.trip.wait':'map.trip.bay',{time,next:literal(fmt(b.time))}):ref('map.trip.end',{time})
    }
    if(this.aboard)return ref('map.trip.boardwalk',{time})
    const stage=['map.trip.fairway','map.trip.laurier','map.trip.conestoga','map.trip.uw','map.trip.end','map.trip.boardwalk'] as const
    return ref(stage[r.stage],{time})
  }
}
export class Run {
  shift:Shift
  track:Track
  side:number
  dir:number
  index=0
  leg=0
  arrived=0
  depart=0
  launch=0
  held=0
  active=false
  signals:number[]
  segments:{d:number,q:ReturnType<Track['sample']>}[]=[]
  state={d:0,speed:0,at:-1,next:-1,wait:0,open:0}
  get call(){return rail[this.side][this.index]}
  constructor(shift:Shift,track:Track){
    this.shift=shift;this.track=track
    const cuts=railCrossings(track)
    this.signals=crossings.map(c=>cuts.find(k=>k.name===c.name)?.signalD??Infinity)
    this.side=track.south?0:1;this.dir=track.south?1:-1
    for(let d=0;d<=track.length;d+=6)this.segments.push({d,q:track.sample(d)})
    this.prepare()
  }
  seek(seconds:number){
    const calls=rail[this.side]
    this.index=calls.findIndex(row=>row[4]+45>=seconds)
    if(this.index<0)this.index=calls.length
    const shift=this.shift
    const people=shift.people,gates=shift.gates
    try{
      shift.people=[]
      shift.gates=this.signals.map(()=>({progress:1,alarm:true}))
      shift.now=this.call?Math.min(seconds,this.call[1]-36-10/a):seconds
      this.prepare()
      while(shift.now<seconds&&this.call){
        const dt=Math.min(.1,seconds-shift.now)
        shift.now+=dt
        this.step(dt,false,{x:0,y:0,z:0},false)
      }
    }finally{shift.now=seconds;shift.people=people;shift.gates=gates}
  }
  prepare(){
    this.active=false
    this.leg=0
    if(!this.call)return
    const first=this.track.stations[this.side]
    const v=10
    this.launch=this.call[1]-36-v/a
    const t=this.index===0?Math.max(0,this.shift.now-this.launch):0
    const d=first-this.dir*(360-v*Math.max(0,t-v/(2*a)))
    this.state={d,speed:Math.min(v,t*a),at:-1,next:this.side,wait:0,open:0}
    this.active=this.shift.now>=this.launch
  }
  eta(i:number){
    if(!this.call)return Infinity
    if(this.state.at===i)return 0
    const leg=i===this.side?0:1
    if(this.leg>leg)return Math.max(1,(rail[this.side][this.index+1]?.[1+2*leg]??Infinity)-this.shift.now,
      (this.state.at>=0?this.depart-this.shift.now:0)+45)
    return Math.max(1,this.call[1+2*leg]-this.shift.now,
      Math.abs(this.track.stations[i]-this.state.d)/10)
  }
  alarm(i:number){
    if(!this.active||crossings[i].oneSide&&this.side)return false
    const s=this.state,gap=this.dir*(this.signals[i]-s.d),extent=18.1+crossings[i].width/2
    if(gap< -extent||gap>extent+155)return false
    if(gap<=extent)return true
    if(s.at>=0)return this.depart-this.shift.now<warning
    return s.next<0||this.dir*(this.signals[i]-this.track.stations[s.next])<=extent
  }
  // Project each nearby obstruction onto the curved path. A tangent
  // from the middle module alone misses the leading cab on a bend.
  obstruction(p:Person,aboard:boolean){
    let limit=Infinity
    const d=this.state.d,q=this.track.sample(d)
    for(const person of this.shift.people){
      if(person===p&&aboard||Math.abs(q.x-person.x)>130||Math.abs(q.z-person.z)>130)continue
      const radius=person.half??.32
      for(let j=Math.max(0,Math.floor((d-130)/6));j<this.segments.length&&j*6<d+130;j++){
        const pt=this.segments[j]
        if(Math.abs(pt.q.y-person.y)>2.2)continue
        const [u,v]=local(0,0,-pt.q.a,person.x-pt.q.x,person.z-pt.q.z)
        if(Math.abs(u)>3.2||Math.abs(v)>1.54+radius)continue
        const gap=(pt.d+u-d)*this.dir
        if(gap>14-radius)limit=Math.min(limit,gap-18.1-radius)
      }
    }
    return limit
  }
  limit(){
    let limit=Infinity
    for(const [i,c] of crossings.entries()){
      if(!this.alarm(i))continue
      const gap=this.dir*(this.signals[i]-this.state.d)-18.1-c.width/2
      if(gap<-.001)continue
      const light=this.shift.gates[i]
      if(!light?.alarm||light.progress<1||this.shift.blocked.has(i)){
        limit=Math.min(limit,gap)
        if(this.shift.resident.trip===this.call[0]&&this.shift.blocked.has(i))this.shift.holding=c.name
      }
    }
    return limit
  }
  step(dt:number,hold:boolean,p:Person,aboard:boolean,signalLimit=Infinity){
    if(!this.call||!dt)return
    const now=this.shift.now
    if(!this.active){
      if(now<this.launch)return
      this.active=true
    }
    const s={...this.state}
    this.state=s
    if(s.at>=0){
      s.wait=now-this.arrived
      // Someone stepping through the doors keeps a closed crossing closed. For a
      // rider who stays it opens again, with a full warning once the train is free.
      this.held=hold?this.held+dt:0
      if(this.held>warning)this.depart=Math.max(this.depart,now+warning+.5)
      else if(hold||this.limit()<65||this.obstruction(p,aboard)<65)this.depart=Math.max(this.depart,now+2)
      s.open=clamp(Math.min((s.wait-.453)/1.466,(this.depart-now)/1.466),0,1)
      if(now+1e-7<this.depart)return
      this.leg++
      s.next=this.leg===1?1-this.side:-1
      s.at=-1;s.wait=0;s.open=0
      return
    }
    const end=s.next<0?this.track.stations[1-this.side]+this.dir*360:this.track.stations[s.next]
    const length=Math.abs(this.track.stations[1]-this.track.stations[0])
    const cap=this.leg===1?2*length/(85+Math.sqrt(85**2-4*length/a)):10
    let limit=Math.min(signalLimit,this.limit(),this.obstruction(p,aboard))
    if(limit<s.speed*s.speed/2-.05&&s.speed>.1){
      this.shift.emergency=true
      s.speed=0
      return
    }
    const n=Math.ceil(dt*72),h=dt/n
    for(let j=0;j<n;j++){
      const gap=Math.max(0,(end-s.d)*this.dir)
      const stop=Math.max(0,limit)
      const safe=Math.max(0,Math.sqrt(Math.max(0,(1+h/2)**2+2*stop-s.speed*h))-(1+h/2))
      const brake=Math.sqrt(Math.max(0,2*a*gap-a*h*s.speed+(a*h/2)**2))-a*h/2
      const v=Math.min(cap,s.speed+a*h,Math.max(0,brake),safe)
      const dx=Math.min(gap,stop,h*(s.speed+v)/2)
      s.d+=dx*this.dir;limit-=dx;s.speed=v
      if(gap-dx<.0001){
        s.d=end;s.speed=0
        if(s.next<0){this.index++;this.prepare();return}
        s.at=s.next;this.arrived=now
        this.depart=Math.max(this.call[2+2*this.leg],now+(s.at===0?25:20))
        return
      }
    }
  }
}
