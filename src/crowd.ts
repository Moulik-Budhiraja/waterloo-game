import {importSeat} from './things/sitting-leaning-lying-poses/city.ts'
import {receiver} from './things/night-light-rendering/material.ts'
import {stationBenches} from './stations.ts'
import {pickupSpot,steward} from './supply.ts'
import {diners,replaced} from './south-campus-tables.ts'
import {loungers} from './arts-quad.ts'
import {clearCoach} from './boarding.ts'
import {courtDiners,superseded} from './arts-furniture.ts'
import {Encounters,reactionPose,character,type Reaction} from './encounters.ts'
import {DogWalks} from './dog-walk.ts'
import {terraceSeats,terraceActivity} from './study-terrace.ts'
import {platforms,busway} from './rail-line.ts'
import type {Transit,Lrv} from './transit.ts'
import {deck} from './light-rail.ts'
import * as T from 'three'
import {wave} from './gestures.ts'
import {Person,type Pose} from './people.ts'
import {local,random,lerp,clamp,smooth,wrap,Grid,type Pt} from './geo.ts'
import {pathways,sample,type Stroll} from './paths.ts'
import type {Walker,Physics} from './physics.ts'
import type {Room} from './room.ts'
import type {Interiors} from './interiors.ts'

const pi=Math.PI
type Actor={person:Person,role:number,id:number,used:boolean}
type Rider={train:Lrv,part:number,u:number,v:number,heading:number,driver:boolean}
export type Resident={usualAction?:string,evacuating?:boolean,terrace?:number,seat?:Rider,id:number,x:number,z:number,y:number,a:number,action:string,route?:Stroll,rank:number,actor?:Actor}
function ride(r:Resident){
  const {train,part,u,v,heading,driver}=r.seat!
  // Apply the car's local transform directly, without a temporary point per seat.
  const q=train.poses[part],c=Math.cos(q.a),s=Math.sin(q.a)
  r.x=q.x+c*u+s*v;r.z=q.z-s*u+c*v
  r.y=q.y+deck+u*q.grade+(driver?.495:.044);r.a=q.a+heading
}
export type Guidance={inLift?:boolean,carried?:boolean,x:number,y:number,z:number,a:number,phase:number,moving:number,running?:number
  /** What the guide has them doing, when it is not a walk. They still move with a walking figure's legs. */
  action?:string
  /** Poses the arms after the walk has posed the body. */
  gesture?:(npc:Person)=>void}
export function residentMotion(q:Pose,r:Resident,f:Reaction|undefined){
  if(f){q.phase=f.phase;q.moving=f.speed;q.running=+(f.mode==='run'||f.mode==='fight')}
  else if(r.evacuating){q.phase=q.elapsed*6;q.moving=1}
}
const guided=(id:number,{x,y,z,a,action='walk'}:Guidance,rank:number):Resident=>({id,x,y,z,a,action,rank})
export class Crowd {
  footing?:{
    begin(selected:Resident[],time:number):void
    pace(s:Resident,m:Stroll,time:number,extra:number):number
    accept(s:Resident,m:Stroll,time:number):void
    pose(s:Resident,npc:Person):void
    cancel(id:number):void
  }
  detailAt?:(x:number,z:number)=>boolean
  detailResidents?: (remaining:Resident[])=>void
  guidance=new Map<number,Guidance>()
  /** Residents out on an arranged trip, by resident ID, with the number of the one body they have meanwhile. */
  readonly errands=new Map<string,number>()
  belongings?:(selected:Resident[])=>void
  residentRole?:(n:number,ns:string,k:string,slot:number)=>void
  residentPatron?:(n:number,building:number,level:number,slot:number,action:string)=>void
  evacuate?:(r:Resident,i:number)=>void
  pickup=():number|undefined=>undefined
  cashier=():number|undefined=>54
  station?:import('./response.ts').Response
  air?:import('./horizon.ts').Air
  riders:Resident[]=[]
  group=new T.Group()
  pool:Actor[]=[]
  dogs:DogWalks
  walks:ReturnType<typeof pathways>
  seats=new Grid<Resident>(36)
  reserved=0
  hold?:number
  encounters=new Encounters()
  flee=new Map<number,number>()
  greeting?:{id:number,time:number}
  selected:Resident[]=[]
  /** Moods change how a resident carries themselves and how fast they walk. */
  mood?:{pace(r:Resident,route:Stroll,elapsed:number):number,look(r:Resident):number,
    pose(r:Resident,npc:Person,moving:number,toward:number|undefined,elapsed:number):void}
  /** A short gesture that shows a trait, over the activity pose. */
  tell?:(r:Resident,npc:Person,elapsed:number)=>void
  coach?:{x:number,z:number,dx:number,dz:number,dt:number,y:number}

  phys:Physics
  indoor?:Room
  next=0
  passing=new Map<number,number>()
  mobile:boolean
  // The player's own choice of how many to draw and how far.
  reach?:Readonly<{range:number,most:number}>
  models:T.Group[]
  constructor(phys:Physics,models:T.Group[],mobile=false,transit?:Transit,riderStart?:number){
    this.phys=phys;this.mobile=mobile
    this.models=models
    this.walks=riderStart===undefined?pathways(phys):{paths:[],grid:new Grid<Stroll>(57)}
    this.dogs=new DogWalks(phys,this.walks.paths)
    let id=riderStart??100000
    if(riderStart===undefined){
    const rng=random(67345)
    const sit=(x:number,z:number,a:number,action='seated')=>{
      const y=phys.plan.terrain.finished(x,z)
      this.seats.add({id:id++,x,z,y,a,action,rank:0},x,z,84)
    }
    for(const [x,z,k,a] of phys.plan.data.props){
      if((k!=='bench'&&k!=='table')||rng()>.214||phys.plan.at(x,z)||phys.wet(x,z)||Math.hypot(55-x,60-z)<8)continue
      if(k==='table'){
        const u=(rng()-.5)*.86
        if(replaced(x,z,k)){rng();continue}
        sit(...local(x,z,a,u,-.677),a+pi,'dining')
        if(rng()<.7)sit(...local(x,z,a,u,.677),a,'dining')
      }else{
        const p=local(x,z,a,rng()*.84-.422,.049)
        if(!superseded(x,z,k))sit(...p,a+pi)
      }
    }
    // On the quad's loungers, and across the table in the court north of the walk.
    for(const i of [0,1,6,7,12,13])sit(loungers[i].x,loungers[i].z,loungers[i].angle+pi)
    for(const q of courtDiners)sit(q.x,q.z,q.a,'dining')
    sit(45.34,42.96,-1.06,'talk')
    sit(46.57,42.16,2.2,'talk')
    sit(26.35,57.98,.26,'talk')
    sit(26.087,56.648,pi+.12,'talk')
    sit(247.2,-244.65,-1.14,'talk')
    sit(248.4,-245.25,2.06,'talk')
    for(const s of platforms){
      for(const [u,v,k] of stationBenches(s)){
        const [x,z]=s.world(u,v)
        this.seats.add({id:id++,x,z,y:s.deck(u),a:s.theta+k+pi,action:'seated',rank:0},x,z,84)
      }
      const u=s.wall-2.099,[x,z]=s.world(u,1.421)
      this.seats.add({id:id++,x,z,y:s.deck(u),a:s.theta+pi+.014,action:'talk',rank:0},x,z,84)
    }
    for(const [u,v,k] of [[-13.62,.095,pi],[48.677,.192,pi],[14.884,20.788,0],[136.002,-.038,pi],[164.291,21.509,0],[184.199,21.669,0],[134.841,19.778,0],[21.017,17.994,0]]){
      const [x,z]=busway.world(u,v)
      this.seats.add({id:id++,x,z,y:phys.plan.floor(x,z),a:busway.a+k,action:v===19.778||v===17.994?'talk':'seated',rank:0},x,z,84)
    }
    terraceSeats.forEach(({center,x,z,a},terrace)=>{
      this.seats.add({id:190000+terrace,x,z,y:phys.plan.terrain.finished(...center),a,terrace,action:'dining',rank:0},x,z,84)
    })
    diners.forEach((q,i)=>{
      this.seats.add({id:191000+i,x:q.x,z:q.z,y:phys.plan.terrain.finished(q.x,q.z),a:q.a,action:'dining',rank:0},q.x,q.z,84)
    })
    }
    if(transit)for(const train of transit.trains){
      const place=(part:number,u:number,v:number,k:number,driver=false)=>{
        const seat={train,part,u,v,heading:k*pi*.5,driver}
        this.riders.push({id:id++,x:0,y:0,z:0,a:0,action:'seated',seat,rank:0})
      }
      place(train.dir>0?4:0,1.912*train.dir,0,-train.dir,true)
      place(0,.758,-1.018,-1)
      place(0,3.079,1.015,1)
      place(2,-1.696,1.026,-1)
      place(2,.303,-1.015,-1)
      place(2,1.753,1.035,1)
      place(4,-3.082,-1.015,-1)
      place(4,-.732,1.038,1)
    }
  }
  /** Bodies that wear something for their work, by number. */
  readonly uniforms=new Map<number,{role:number,palette:number,fitted?:boolean}>()
  outfit(r:Resident){
    const uniform=this.uniforms.get(r.id)
    if(uniform)return uniform.role
    const kind=r.usualAction??r.action,id=r.id
    if(kind==='counter')return 5+id%2
    if(r.terrace!==undefined||kind==='seated'||kind==='study'||kind==='dining')return [1,3,4,1,3][id%5]
    if((r.route||this.guidance.has(id))&&id>=0&&id<8)return [1,3,2,0,2,3,1,4][id]
    return (id*7+Math.floor(id/3))%5
  }
  appearance(role:number,id:number){
    const rng=random(65376+role*723+id*131)
    const own=Math.floor(rng()*20),palette=this.uniforms.get(id)?.palette??own
    if(this.uniforms.get(id)?.fitted)return {palette,scale:1,width:1}
    const scale=(role===1||role===2||role===6?.866:.913)+rng()*.115
    return {palette,scale,width:1+(rng()-.51)*.12}
  }
  createBody(role:number|T.Object3D,palette:number){
    // An explicitly supplied decoded model belongs to the caller's parent.
    const person=new Person(typeof role==='number'?this.models[role]:role,palette)
    if(this.air)receiver(this.air,person.material,'person')
    if(typeof role==='number')this.group.add(person.group)
    return person
  }
  actor(r:Resident){
    const role=this.outfit(r)
    let actor=this.pool.find(a=>!a.used&&a.role===role)
    const {palette,scale,width}=this.appearance(role,r.id)
    if(!actor){
      const person=this.createBody(role,palette)
      actor={person,role,id:r.id,used:false}
      this.pool.push(actor)
    }
    actor.person.outfit(palette)
    actor.person.group.scale.setScalar(scale)
    actor.person.group.scale.x*=width
    actor.used=true;actor.id=r.id
    r.actor=actor
  }
  separateContacts(p:Walker,x:number,z:number){
    for(const r of this.selected){
      if(r.seat||r.route||this.encounters.active.has(r.id)||Math.abs(p.y-r.y)>.8)continue
      const d=Math.hypot(p.x-r.x,p.z-r.z)
      if(d<.69&&d<Math.hypot(x-r.x,z-r.z)){
        if(d<.0001){p.x=x;p.z=z;continue}
        const [u,v]=this.phys.move(x,z,p.y,r.x+(p.x-r.x)*.69/d-x,r.z+(p.z-r.z)*.69/d-z)
        p.x=u;p.z=v
      }
    }
  }
  crossingUsers(transit:Transit,elapsed:number,dt:number){
    const users:{x:number,y:number,z:number}[]=[]
    const waiting=new Set<Stroll>()
    for(const train of transit.trains){
      const run=train.run
      if(!run?.active)continue
      for(const [i,d] of run.signals.entries()){
        if(!Number.isFinite(d)||!train.approaching(i))continue
        const q=train.path.sample(d)
        for(const m of this.walks.grid.at(q.x,q.z)??[]){
          if(this.guidance.has(m.tag)||m.absent||waiting.has(m))continue
          sample(m,elapsed)
          if(Math.hypot(m.x-q.x,m.z-q.z)>21)continue
          const v=local(0,0,-q.a,m.x-q.x,m.z-q.z)[1]
          const toward=Math.cos(m.a-q.a)*v
          // Keep approaching walkers outside the swept path. Let anyone
          // beyond the waiting line clear the tracks without reversing.
          if(dt>0&&Math.abs(v)>=2.06&&Math.abs(v)<2.5&&toward>0){
            m.time-=dt
            sample(m,elapsed)
            waiting.add(m)
          }
          users.push({x:m.x,y:this.phys.plan.floor(m.x,m.z),z:m.z})
        }
      }
    }
    return users
  }
  find(p:Walker,rooms:Interiors,hour=10) {
    const found:Resident[]=[]
    const active=rooms.active
    this.indoor=active
    this.next=p.elapsed+.228
    const d=(x:number,z:number)=>Math.hypot(p.x-x,p.z-z)
    if(active&&!active.ground)for(const [id,g] of this.guidance){
      if(!g.inLift&&Math.abs(g.y-p.y)<6.24&&d(g.x,g.z)<29)found.push(guided(id,g,d(g.x,g.z)-9))
    }
    if(!active||active.ground) {
      const range=active?29:this.reach?.range??(this.mobile?78:107)
      for(const m of this.walks.grid.at(p.x,p.z)||[]){
        if(m.absent||this.guidance.has(m.tag))continue
        sample(m,p.elapsed)
        const dist=d(m.x,m.z)
        if(dist<range)found.push({id:m.tag,x:m.x,y:0,z:m.z,a:m.a,action:'walk',route:m,rank:dist-9*m.priority+(active?9:0)})
      }
      for(const [id,g] of this.guidance)if(d(g.x,g.z)<range)found.push(guided(id,g,d(g.x,g.z)-9))
      const {x,z}=pickupSpot
      if(!this.guidance.has(steward)&&d(x,z)<range)found.push({id:steward,x,z,y:this.phys.plan.floor(x,z),a:-2.64,action:'talk',rank:d(x,z)-9})
      for(const r of this.riders){
        if(!r.seat!.train.near)continue
        ride(r)
        r.rank=d(r.x,r.z)-9
        if(r.rank<36)found.push(r)
      }
      for(const r of this.seats.at(p.x,p.z)||[]){
        if(this.guidance.has(r.id))continue
        if(r.terrace!==undefined){
          const activity=terraceActivity(r.terrace,hour)
          if(!activity)continue
          r.action=activity
        }
        r.rank=d(r.x,r.z)
        if(r.rank<Math.min(range,73))found.push({...r})
      }
    }
    for(const [l,current] of rooms.live)for(const room of current.layers||[current]){
      if(active&&active!==current&&active.joined!==current)continue
      const altitude=Math.abs(p.y-room.y)
      if(altitude>6.24)continue
      for(const [i,s] of room.patrons.entries()){
        const [x,z]=s.p,dist=d(x,z)
        if(dist>(active?68:l.b.shop?39:23))continue
        if(s.type==='browse'&&room.barriers.blocked(x,s.base+.11,z,.26,1.43))continue
        const action=s.type==='counter'&&!l.b.shop&&l.b.ref==='LIB'?'talk':s.type
        const customer=s.pickup?this.pickup():undefined
        if(s.pickup&&!customer)continue
        const cashier=s.biryaniTill?this.cashier():undefined
        if(s.biryaniTill&&!cashier)continue
        const id=customer??(cashier?9000000000+cashier:200000+Math.abs(l.b.id)*149+room.level*8192+i)
        if(this.guidance.has(id))continue
        if(!customer&&!cashier)this.residentPatron?.(id,l.b.id,room.level,i,action)
        const resident={id,x,y:s.base,z,a:s.a+pi,action,rank:dist+altitude*3.8+(s.type==='counter'?-11:!active?7:0)}
        if(l.b.id===2100280112)this.evacuate?.(resident,i)
        found.push(resident)
      }
    }
    for(const f of this.encounters.active.values()){
      const existing=found.find(r=>r.id===f.id)
      if(existing){existing.x=f.x;existing.y=f.y;existing.z=f.z;existing.rank=d(f.x,f.z)-12}
      else if(d(f.x,f.z)<45||this.phys.bodies?.falls?.owns(f.id))found.push({id:f.id,action:'walk',x:f.x,y:f.y,z:f.z,a:f.a,rank:d(f.x,f.z)-12})
    }
    const unavailable=this.encounters.unavailable
    if(unavailable)for(let i=found.length-1;i>=0;i--)if(unavailable(found[i].id)&&!this.phys.bodies?.falls?.owns(found[i].id))found.splice(i,1)
    for(const r of found)if(d(r.x,r.z)<5)r.rank-=25
    // Keep the borrowed skin bound while its route is paused.
    for(const r of found)if(this.phys.bodies?.falls?.owns(r.id))r.rank=-Infinity
    for(const id of this.passing.keys())if(!found.some(r=>r.id===id))this.passing.delete(id)
    found.sort((a,b)=>a.rank-b.rank)
    this.selected=found.slice(0,Math.max(0,(this.reach?.most??(this.mobile?26:43))-this.reserved)).map(r=>({...r}))
    this.detailResidents?.(found.slice(this.selected.length))
    for(const a of this.pool){a.used=false;a.person.group.visible=false}
    for(const r of this.selected){
      const actor=this.pool.find(a=>a.id===r.id)
      if(actor)actor.used=true
      r.actor=actor
    }
    for(const r of this.selected)if(!r.actor)this.actor(r)
    for(const r of this.selected)r.actor!.person.resident(['city',r.id])
    for(const a of this.pool)if(!a.used&&a.person.body)a.person.releaseRig()
    if(this.encounters.identity)for(const r of this.selected)this.encounters.restore(r,p.elapsed)
    this.belongings?.(this.selected)
  }
  // A live pose owns the position until it releases the resident. Only return
  // a route when the caller should sample it (in place or on a drawing copy).
  placeResident(r:Resident,guided:Guidance|undefined,f:Reaction|undefined){
    if(r.evacuating)this.evacuate?.(r,r.id-312941944880)
    const pose=f??guided
    if(pose){r.x=pose.x;r.y=pose.y;r.z=pose.z;r.a=pose.a}
    else if(r.seat)ride(r)
    else return r.route
  }
  tick(p:Walker,rooms:Interiors,camera:T.PerspectiveCamera,snap=false,hour=10){
    if(snap||this.indoor!==rooms.active||p.elapsed>=this.next)this.find(p,rooms,hour)
    const c=camera.position
    const dir=camera.getWorldDirection(look)
    const plan=this.phys.plan
    this.dogs.reset()
    this.footing?.begin(this.selected,p.elapsed)
    const occupied:Pt[]=[]
    if(this.station)for(const r of this.station.residents){
      if(r!==this.station.officer||this.station.onFoot)occupied.push([r.x,r.z])
    }
    for(const s of this.selected){
      const npc=s.actor!.person
      if(this.encounters.unavailable?.(s.id)&&!npc.body?.controlled){this.footing?.cancel(s.id);npc.group.visible=false;continue}
      npc.ambient.value=s.id>=200000?1:(this.air?.person(s.x,s.z)??0)
      const guided=this.guidance.get(s.id)
      if(guided?.inLift){this.footing?.cancel(s.id);npc.group.visible=false;continue}
      const f=this.encounters.active.get(s.id),m=this.placeResident(s,guided,f)
      const walking=m&&!s.seat&&!s.evacuating&&!npc.body?.controlled&&this.hold!==s.id&&(this.flee.get(s.id)??0)<=p.elapsed
      if(!walking)this.footing?.cancel(s.id)
      if(m){
        let extra=this.mood?.pace(s,m,p.elapsed)??0
        if(walking&&this.footing)extra=this.footing.pace(s,m,p.elapsed,extra)
        if(extra)m.time+=extra
        sample(m,p.elapsed)
        const b=this.coach
        if(b&&b.dt>0&&Math.abs(plan.floor(m.x,m.z)-b.y)<2.5){
          clearCoach(m,b,()=>{
            // A walker held by the coach stands still at any pace.
            m.time-=extra
            sample(m,p.elapsed)
          },smooth)
        }
        s.x=m.x;s.z=m.z;s.a=m.a
      }
      if(npc.body?.controlled){npc.group.visible=true;continue}
      let dx=s.x-p.x,dz=s.z-p.z
      let d=Math.hypot(dx,dz)
      if(!this.detailAt?.(s.x,s.z)&&d>17&&dir.x*dx+dir.z*dz<d*.135){npc.group.visible=false;continue}
      if(m){
        if(d<2.71){
          const dot=Math.cos(s.a)*dx-Math.sin(s.a)*dz
          const side=this.passing.get(s.id)??(dot<0?-1:1)
          this.passing.set(s.id,side)
          const gap=(1-smooth(0,2.7,d))*Math.max(0,.78-dot*side)*side
          const [x,z]=local(s.x,s.z,s.a,gap,0)
          if(!this.phys.blocked(x,plan.terrain.finished(x,z)+.22,z,.27)&&!plan.at(x,z)&&!this.phys.wet(x,z)){s.x=x;s.z=z}
        }else this.passing.delete(s.id)
        for(let i=0;i<occupied.length;i++){
          const x=occupied[i][0],z=occupied[i][1]
          if(Math.abs(s.x-x)>=.52||Math.abs(s.z-z)>=.52)continue
          const gap=Math.hypot(s.x-x,s.z-z)
          if(gap>=.52)continue
          const scale=.52/(gap||1)
          const u=gap?x+(s.x-x)*scale:x+.52,v=z+(s.z-z)*scale
          if(!this.phys.blocked(u,plan.floor(u,v)+.15,v,.27)&&!plan.at(u,v)&&!this.phys.wet(u,v)){s.x=u;s.z=v}
        }
        s.y=plan.floor(s.x,s.z)
        const cars=npc.body&&this.phys.bodies?.falls?this.phys.bodies.cars:undefined
        const [x,z]=this.phys.vehicles.adjust(s.x,s.y+.12,s.z,.3,1.61,cars?w=>cars.proxy(w):undefined)
        const moved=!Object.is(x,s.x)||!Object.is(z,s.z)
        if(moved&&!plan.at(x,z)&&!this.phys.wet(x,z)){s.x=x;s.z=z;s.y=plan.floor(x,z)}
      }
      if(walking&&m)this.footing?.accept(s,m,p.elapsed)
      npc.group.visible=true
      occupied.push([s.x,s.z])
      const elapsed=p.elapsed+(s.id%71)*1.9643
      const phase=m?m.phase*2*pi/(1.62*npc.group.scale.y):s.id%63
      const paused=this.hold===s.id
      if(!f&&(m||s.action==='talk')&&paused)s.a=Math.atan2(dx,dz)
      const running=(this.flee.get(s.id)??0)>p.elapsed
      const q={x:s.x,y:s.y,z:s.z,heading:s.a,elapsed,phase,moving:paused?0:m?.moving||0,land:0,vy:0,grounded:true,running:+running}
      if(guided){q.grounded=!guided.carried;q.phase=guided.phase;q.moving=guided.moving;q.running=guided.running??0}
      residentMotion(q,s,f)
      const route=guided?undefined:s.route
      // The route has already sampled the floor under the walker.
      // Encounter heights and individual foot probes still need the terrain.
      const floor=(x:number,z:number)=>{
        if(!route)return s.y
        if(!f&&Object.is(x,q.x)&&Object.is(z,q.z))return q.y
        return plan.floor(x,z)
      }
      npc.pose(q,floor,!!this.detailAt?.(s.x,s.z)||d<19,f||guided?'walk':s.action,!f&&s.terrace!==undefined)
      if(!f&&!guided&&!m){
        const profile=s.seat?8:s.action==='seated'?1:s.action==='study'||s.action==='dining'?9:0
        if(profile)importSeat(npc,profile,elapsed,s.terrace!==undefined)
      }
      if(f)reactionPose(npc,f,p.elapsed)
      else guided?.gesture?.(npc)
      const near=d<4.35&&Math.abs(p.y-s.y)<1.56,dif=near?wrap(Math.atan2(dx,dz)-s.a):undefined
      if(dif!==undefined&&(route||s.action==='counter'||s.action==='browse')){
        npc.bones.Head.rotation.y+=clamp(dif,-.65,.65)*(1-smooth(2.16,4.35,d))*(1-smooth(1.28,2.68,Math.abs(dif)))*(this.mood?.look(s)??1)
      }
      this.mood?.pose(s,npc,q.moving,dif,p.elapsed)
      if(this.greeting?.id===s.id&&p.elapsed-this.greeting.time<1.72){
        const t=p.elapsed-this.greeting.time
        wave(npc,t)
        const v=smooth(0,.24,t)*(1-smooth(1.24,1.65,t))
        npc.bones.Head.rotation.y+=clamp(wrap(Math.atan2(dx,dz)-s.a),-.364,.364)*v
      }
      this.tell?.(s,npc,p.elapsed)
      if(walking)this.footing?.pose(s,npc)
      if(route&&d<42)this.dogs.show(this.phys,npc,route,hour,p.elapsed,occupied,this.mobile,
        f?.dog&&character(s.id).protective&&f.mode!=='return'?p:undefined)
      npc.footShade.visible=!guided?.carried&&d<52&&!s.seat&&f?.mode!=='down'
    }
  }
}
const look=new T.Vector3()
