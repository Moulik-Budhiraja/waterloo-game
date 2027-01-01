import {label as words} from './things/localized-text-system/city.ts'
import {ref} from './things/localized-text-system/index.ts'
import {fixed,english} from './things/localized-text-system/screen.ts'
import {caption} from './things/localized-text-system/controls.ts'
export const path:number[][]=[[2.5724,-412.1986],[6.977,-405.0154],[9.5574,-407.0429],[14.6922,-405.6262],[18.5956,-407.3374],[21.978,-409.1342],[38.7762,-418.0124],[41.4772,-419.3226],[43.0511,-420.623],[44.0198,-423.0625],[44,-425],[48.5445,-427.3345],[57.3758,-432.0258]]
import type {OwnerState,WitnessReport} from './custody.ts'
import type {Driver,Traffic} from './traffic.ts'
import type {Physics,Walker} from './physics.ts'
import {positionAt,type Transit} from './transit.ts'
type Point={x:number,z:number}
const at=([x,z]:number[])=>({x,z})
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const heading=(a:Point,b:Point)=>Math.atan2(a.x-b.x,a.z-b.z)
export function clear(phys:Physics,a:Point,b:Point,walk=false){
  const n=Math.ceil(dist(a,b)/.025),y=phys.plan.floor(a.x,a.z)+1.58,end=phys.plan.floor(b.x,b.z)+1.38
  for(let i=0;i<=n;i++){
    const t=i/(n||1),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    if(walk?phys.blocked(x,phys.plan.floor(x,z)+.14,z,.29,1.6):phys.blocked(x,y+t*(end-y),z,.025,.025))return false
  }
  return true
}
export function windowOpen(t:Transit){
  if(t.closed(1))return false
  for(const train of t.trains)for(let i=0;i<=48;i++)
    if(Math.abs(positionAt(train.schedule,train.time+i/4).d-train.signals[1])<27)return false
  return true
}
export function resident(id:string,pos:number[],cash=0){
  return {id,...at(pos),cash,memory:new Map<string,Report>(),inventory:new Set<string>(),heading:0,moving:0,phase:0,trust:0}
}
type Resident=ReturnType<typeof resident>
type Report=WitnessReport & {time:number,receipt?:string}
function incident(index:number){
  const owner=resident('owner'+index,index===10?[44.75,-424.55]:[57.95,-431.56],500)
  const bag='satchel'+index
  owner.inventory.add(bag)
  return {index,owner,bag,holder:owner,place:at(path[index]),severity:0,reports:[] as Report[],since:0,
    state:'quiet' as 'quiet'|'local'|'queued'|'drive'|'walk'|'interview'|'contact'|'follow'|'search'|'custody'|'closed',
    refusedUntil:0,paid:false,asked:false,offered:false,sighting:undefined as Point|undefined,corrected:false,helped:false,returned:false,grounds:undefined as Report|undefined}
}
type Case=ReturnType<typeof incident>
function ownerState(c:Case):OwnerState{
  return {trust:c.owner.trust,balance:c.owner.cash,asked:c.asked,paid:c.paid,returned:c.returned,helped:c.helped}
}
function restoreOwner(c:Case,s:OwnerState){
  c.owner.trust=s.trust??-1
  c.asked=!!s.asked
  c.returned=!!s.returned
  c.paid=!!s.paid
  c.helped=!!s.helped
  // Older receipts stored the active repair flag without a balance.
  c.owner.cash=typeof s.balance==='number'&&Number.isFinite(s.balance)?s.balance:c.paid?1000:500
}
export class Response {
  perception?:ReturnType<typeof import('./things/perception/actions.ts').stationActions>
  player:Resident
  returning=-1
  private trail:Point[]=[]
  private delivery?:Case
  exchange?:{incident:Case,start:number}
  private wallet?:import('./city-state.ts').CityState
  witnesses=[resident('A',path[11]),resident('B',[53.5021,-432.2837])]
  cases=[incident(10),incident(12)]
  officer=resident('unit',path[0])
  active?:Case
  driver?:Driver
  last?:Point
  next=1
  wait=0
  now=0
  retry=0
  runner=resident('runner',[58.9,-432.8])
  residents=[...this.cases.map(c=>c.owner),...this.witnesses,this.runner,this.officer]
  phys:Physics
  constructor(phys:Physics,player=resident('player',[0,0],2000),wallet?:import('./city-state.ts').CityState){
    this.wallet=wallet
    if(wallet)Object.defineProperty(player,'cash',{get:()=>wallet.data.cash*100})
    this.player=player
    this.phys=phys
    for(const r of this.residents)r.heading=heading(r,this.cases[0].place)
    this.cases[1].owner.heading=heading(this.cases[1].owner,this.cases[1].place)
    this.witnesses[1].heading=heading(this.witnesses[1],this.cases[1].place)
  }
  restore(){
    const r=this.wallet?.data.custody??this.wallet?.data.pendingReturn
    if(!r)return
    const c=this.cases.find(c=>c.index===r.index)!
    this.active=c
    c.state='custody'
    restoreOwner(c,r)
    Object.assign(this.officer,r.officer,{heading:heading(r.officer,r.pose)})
    this.trail=r.trail.slice()
    if(r.bag){this.transfer(c,this.officer);this.delivery=c}
    if(!this.wallet?.custody.held)this.change(c,'closed')
    if(r.other){
      const q=this.cases.find(q=>q.index===r.other!.index)!
      q.state='queued';q.since=this.now-r.other.age;q.severity=r.other.severity
      restoreOwner(q,r.other)
      q.corrected=r.other.corrected===true
      if(!q.reports.length&&Array.isArray(r.other.reports))for(const note of r.other.reports){
        const source=this.residents.find(w=>w.id===note?.source)
        if(!source||!Number.isFinite(note.age)||note.age<0||
          !Number.isFinite(note.where?.x)||!Number.isFinite(note.where?.z)||
          !['contact','runner','heard','correction','assault','returned'].includes(note.what))continue
        this.report(q,source,note.what,note.where,this.now-note.age,(note as Partial<Report>).receipt??'legacy/'+q.bag+'/'+q.reports.length)
      }
      r.other.reports=this.savedReports(q)
      if(r.other.taken)this.transfer(q,this.player)
    }
    this.syncResidents?.()
  }
  private savedReports(c:Case){
    return c.reports.map(({time,...note})=>({...note,age:this.now-time}))
  }
  get onFoot(){return this.returning>=0||!!this.active&&!this.driver}
  change(c:Case,state:Case['state']){
    c.state=state;c.since=this.now
    this.syncResidents?.()
    if(state==='custody'&&c.holder===this.player){
      this.transfer(c,this.officer)
      this.delivery=c
    }
    if(state==='custody'&&this.wallet){
      const q=this.cases.find(q=>q.state==='queued')
      const {x,z}=this.officer
      this.wallet.custody.start({index:c.index,pose:{x:this.player.x,z:this.player.z},officer:{x,z},
        trail:this.trail.slice(),bag:this.delivery===c,
        ...ownerState(c),
        other:q&&{...ownerState(q),index:q.index,age:this.now-q.since,severity:q.severity,taken:q.holder===this.player,
          corrected:q.corrected,reports:this.savedReports(q)}})
    }
    if(state==='closed'&&c===this.active){this.returning=c.index===10?9:11;this.active=undefined;this.last=undefined}
  }
  syncResidents?:()=>void
  observe?:(c:Case,r:Resident,note:Report)=>void
  report(c:Case,r:Resident,what:Report['what'],where:Point,time=this.now,receipt?:string){
    const note:Report={source:r.id,time,what,where:{x:where.x,z:where.z}}
    if(receipt&&this.observe)note.receipt=receipt
    r.memory.set(c.bag+what,note)
    c.reports.push(note)
    this.observe?.(c,r,note)
    if(c.state==='local'&&this.witnesses.includes(r)&&(what==='contact'||what==='heard')){
      c.severity=what==='contact'?2:1
      this.change(c,'queued')
    }
    return note
  }
  recall(c:Case,r:Resident,what:Report['what']){
    const note=r.memory.get(c.bag+what)
    if(!note)return
    const strength=(what==='heard'?.3:what==='runner'?.5:.9)*2**(-(this.now-note.time)/60)
    if(strength>=.25)return note
  }
  property?:(c:Case,to:Resident)=>boolean
  carriedPose?:(c:Case,person:import('./people.ts').Person,layerOffset:number)=>import('three').Matrix4|undefined
  transfer(c:Case,to:Resident){
    if(this.property&&!this.property(c,to))return false
    c.holder.inventory.delete(c.bag);to.inventory.add(c.bag);c.holder=to
    this.syncResidents?.()
  }
  sees(r:Point,p:Walker,range=13){
    return dist(r,p)<range&&Math.abs(p.y-this.phys.plan.floor(p.x,p.z))<1.4&&clear(this.phys,r,p)
  }
  status(p:Walker){
    const field=this.statusText(p)
    return field&&english(field)
  }
  statusText(p:Walker){
    const receipt=this.wallet?.data.custody
    if(receipt)return receipt.escaped?fixed('response.hud.held'):ref('response.hud.custody',{seconds:Math.ceil(receipt.remaining)})
    if(this.active?.state==='custody')return this.delivery?fixed('response.hud.bag'):fixed('response.hud.arrest')
    if(this.delivery&&dist(p,this.officer)<14)return fixed('response.hud.returning')
    if(this.exchange&&this.exchange.incident.returned&&this.now-this.exchange.start<5&&dist(p,this.exchange.incident.owner)<10)return fixed('response.hud.done')
    for(const c of this.cases){
      if(dist(p,c.place)>12||c.state==='quiet')continue
      const age=this.now-c.since
      if(c.refusedUntil>this.now&&c.holder===this.player)return fixed('response.hud.near')
      if(c.offered)return fixed('response.hud.strap')
      if(c.asked&&c.holder===this.player&&dist(p,c.owner)<3.3&&c.state!=='custody'&&c.state!=='follow')return ref('response.hud.strapcost',{amount:500})
      if(c.state==='closed'){if(age<5&&dist(p,c.place)<4)return fixed('response.hud.closed');continue}
      if(c.state==='interview')return age<2?fixed('response.hud.hurt'):age<5?(this.witnesses.some(w=>this.recall(c,w,'contact'))?fixed('response.hud.saw'):fixed('response.hud.call')):c.reports.some(r=>r.what==='runner')?fixed('response.hud.runner'):fixed('response.hud.accounts')
      if(c.state==='follow')return fixed('response.hud.stop')
      if(c.state==='contact')return fixed('response.hud.explain')
      if(c.state==='custody')return fixed('response.hud.arrest')
      if(c.state==='search')continue
      if(c.returned&&age<12)return ref('response.hud.cash',{amount:this.player.cash})
      if(c.state==='queued')return c.reports.some(r=>r.what==='runner')?fixed('response.hud.two'):fixed('response.hud.witness')
      if(c.state==='drive')return fixed('response.hud.drive')
      if(c.state==='walk')return fixed('response.hud.walk')
    }
  }
  offer(p:Walker,only?:Case){
    if(this.wallet?.data.custody)return
    const u=this.officer
    for(const c of this.cases){
      if(only&&only!==c)continue
      const d=dist(p,c.owner)
      if(c.state==='custody')return {c,...caption(fixed('interaction.response.resume')),act:'resume'}
      if(d>3.3||!this.sees(c.owner,p,3.31))continue
      if(c.state==='quiet'){
        if(d<1.17)return {c,...caption(fixed('interaction.response.push')),act:'push'}
        continue
      }
      if(c.state==='follow'||c.state==='search'||c.offered)continue
      if(c.state==='contact'&&d<1.17&&this.sees(u,p,4)&&clear(this.phys,u,c.owner))return {c,...caption(fixed('interaction.response.push')),act:'repeat'}
      if(c.holder===this.player){
        if(!c.asked)return {c,...caption(fixed('interaction.response.talk')),act:'ask'}
        return {c,...caption(fixed('interaction.response.back')),act:'offer'}
      }
      if(d<2&&c.returned&&c.asked&&!c.paid&&this.player.cash>=500)return {c,...caption(ref('interaction.response.pay',{amount:500})),act:'pay'}
      if(c.state==='closed')continue
      if(!c.returned&&d<1.17&&(c.state==='queued'||c.state==='local'))return {c,...caption(fixed('interaction.response.take')),act:'take'}
      if(c.helped&&c.state!=='contact')continue
      if(c.state==='contact'&&this.sees(u,p,4))return {c,...caption(fixed('interaction.response.explain')),act:'peace'}
      return {c,...caption(c.state==='interview'?fixed('interaction.response.account'):fixed('interaction.response.check')),act:'help'}
    }
  }
  // Release can precede the physical handoff. Keep any intervening
  // interactions with the queued owner in the same save as the wallet.
  private updatePending(c:Case,paying=false){
    const q=this.wallet?.data.pendingReturn?.other
    if(!q||q.index!==c.index)return
    Object.assign(q,ownerState(c),{taken:c.holder===this.player})
    if(!paying)this.wallet?.save()
  }
  act(p:Walker,only?:Case){
    const offer=this.offer(p,only)
    if(!offer)return
    const {c,act}=offer,u=this.officer
    this.now=p.elapsed
    if(act==='push'){
      const evidence=this.perception?.shove(p,c.owner)
      c.owner.trust--
      for(const w of this.witnesses){
        if(evidence){
          const what=evidence(w.id)
          if(what)this.report(c,w,what,what==='heard'?c.place:p)
        }else if(Math.cos(heading(w,p)-w.heading)>.573&&this.sees(w,p)&&clear(this.phys,w,c.owner))this.report(c,w,'contact',p)
        else if(dist(w,p)<16)this.report(c,w,'heard',c.place)
      }
      c.severity=c.reports.some(r=>r.what==='contact')?2:c.reports.length?1:0
      this.change(c,c.severity?'queued':'local')
    }else if(act==='repeat'){
      if(this.perception&&this.perception.shove(p,c.owner)(u.id)!=='contact')return act
      c.grounds=this.report(c,u,'assault',p);c.severity=3
      this.last={x:p.x,z:p.z};this.change(c,'follow')
    }else if(act==='take'){
      if(this.transfer(c,this.player)===false)return 'full'
    }else if(act==='ask'){
      c.asked=true
    }else if(act==='offer'){
      c.offered=true
    }else if(act==='pay'){
      const balance=c.owner.cash,pending=this.wallet?.data.pendingReturn
      const other=pending?.other
      // Stage the queued owner's receipt with the debit, preserving omitted fields on refusal.
      if(pending&&other?.index===c.index)pending.other={...other}
      c.owner.cash+=500;c.paid=true
      this.updatePending(c,true)
      if(this.wallet){
        if(!this.wallet.record(words('response.history.bag-strap-repair'),-5,c.owner.id,undefined,balance)){
          c.owner.cash=balance;c.paid=false
          if(pending&&other?.index===c.index)pending.other=other
          return
        }
      }else this.player.cash-=500
    }else if(act==='help'){
      if(!c.helped)c.owner.trust++
      this.syncResidents?.()
      c.helped=true
    }else {
      this.change(c,'closed')
    }
    if(act!=='pay')this.updatePending(c)
    p.heading=heading(p,c.owner)
    return act
  }
  move(r:Resident,to:Point,dt:number,speed=1.93){
    const d=dist(r,to)
    if(d<.06)return true
    const step=Math.min(d,speed*dt),x=r.x+(to.x-r.x)*step/d,z=r.z+(to.z-r.z)*step/d
    if(this.phys.blocked(x,this.phys.plan.floor(x,z)+.14,z,.27,1.6))return false
    if(r===this.officer&&this.active&&['follow','search','contact','interview'].includes(this.active.state)){
      const prev=this.trail.at(-1)
      if(!prev||dist(prev,r)>.28)this.trail.push({x:r.x,z:r.z})
    }
    r.heading=heading(r,to);r.moving=1;r.phase+=step*3.88;r.x=x;r.z=z
    return d<=step
  }
  interviewSpot(c:Case,p:Walker){
    // Platform side of the shelter, outside both bus door approaches.
    const options=c.index===12?[[55,-430.77],[54.4,-430.3],[53.6,-430.1]]:[path[9],[43,-423.6],[43.4,-424.4]]
    for(const pos of options){
      const spot=at(pos)
      if(dist(spot,p)<.93||this.residents.some(r=>r!==this.officer&&dist(spot,r)<.93))continue
      if(clear(this.phys,this.officer,spot,true)&&clear(this.phys,spot,c.owner))return spot
    }
  }
  tick(dt:number,p:Walker,traffic:Traffic,rail:Transit){
    if(!dt)return
    this.now=p.elapsed
    this.player.x=p.x;this.player.z=p.z
    for(const c of this.cases)if(c.offered){
      c.offered=false
      if(c.holder!==this.player||!this.sees(c.owner,p,2)||p.speed>1){c.refusedUntil=this.now+2;continue}
      this.transfer(c,c.owner);c.owner.trust++
      this.syncResidents?.()
      this.report(c,c.owner,'returned',p);c.returned=true
      this.updatePending(c)
    }
    const u=this.officer,[a,b]=this.witnesses,first=this.cases[0]
    u.moving=a.moving=b.moving=this.runner.moving=0
    if(first.state==='queued'&&!first.corrected){
      this.move(this.runner,{x:60.5,z:-432.7},dt,3)
      if(this.runner.moving&&(this.perception?.sees(b.id,this.runner)??clear(this.phys,b,this.runner)))first.sighting={x:this.runner.x,z:this.runner.z}
      if(this.now-first.since>=4){
        if(this.recall(first,b,'heard')&&first.sighting){
          this.report(first,b,'runner',first.sighting)
          b.heading=heading(b,first.sighting)
        }
        first.corrected=true
      }
    }
    // Keep the saved ages current until the responder hands the bag back.
    const saved=(this.wallet?.data.custody??this.wallet?.data.pendingReturn)?.other
    if(saved){
      const q=this.cases.find(c=>c.index===saved.index)!
      saved.age=this.now-q.since
      saved.corrected=q.corrected
      if(saved.reports?.length!==q.reports.length)saved.reports=this.savedReports(q)
      else for(let i=0;i<q.reports.length;i++)saved.reports[i].age=this.now-q.reports[i].time
    }
    if(this.returning>=0){
      // Retrace the pursuit to the clear interview aisle before turning
      // across the bench. Never cut the corner from an arrest or search.
      if(this.exchange&&!this.delivery&&this.now-this.exchange.start<1.15)return
      const back=this.trail.at(-1)
      if(back){
        if(this.move(u,back,dt))this.trail.pop()
        return
      }
      if(this.delivery){
        const c=this.delivery
        const handoff=at(c===first?[43.8,-424.2]:[57.24,-431.12])
        if(!this.move(u,handoff,dt)||dist(u,c.owner)>1.2||!clear(this.phys,u,c.owner))return
        u.heading=heading(u,c.owner)
        c.owner.heading=heading(c.owner,u)
        if(this.exchange?.incident!==c)this.exchange={incident:c,start:this.now}
        if(this.now-this.exchange.start<.56)return
        this.transfer(c,c.owner)
        this.report(c,c.owner,'returned',u)
        c.returned=true
        this.delivery=undefined
        const d=this.wallet?.data
        if(d?.pendingReturn||d?.custody?.escaped){
          if(d.custody){d.custody.bag=false;d.custody.returned=true}
          delete d.pendingReturn
          this.wallet?.save()
        }
        this.trail.push(c===first?at(path[9]):{x:55,z:-430.77})
        return
      }
      const goal=at(path[this.returning])
      if(this.returning===5&&dist(u,at(path[6]))<.1&&(!windowOpen(rail)||!clear(this.phys,goal,goal,true)))return
      if(this.move(u,goal,dt))this.returning--
      return
    }
    if(!this.active&&!this.wallet?.data.custody&&this.now>=this.retry){
      const call=this.cases.filter(c=>c.state==='queued'&&this.now-c.since>=12).sort((x,y)=>y.severity-x.severity||x.since-y.since)[0]
      if(!call)return
      const car=traffic.cars.filter(d=>d.lane.index===24&&d.s>30&&d.s<590&&(!d.turn||d.turn.at>700)).sort((a,b)=>b.s-a.s)[0]
      if(!car){this.retry=this.now+5;return}
      this.active=call;this.driver=car;traffic.handoff=car;this.wait=0;this.change(call,'drive')
    }
    const c=this.active
    if(!c)return
    const age=this.now-c.since
    if(this.driver){
      const car=this.driver
      if(!traffic.cars.includes(car)||age>210){
        traffic.handoff=this.driver=this.active=undefined;this.change(c,'queued');return
      }
      const start=at(path[0])
      if(car.s<685.9||car.velocity||dist(start,p)<1||!clear(this.phys,start,start,true)){this.wait=0;return}
      if((this.wait+=dt)<2)return
      this.driver=traffic.handoff=undefined;Object.assign(u,start);this.next=1;this.change(c,'walk')
    }else if(c.state==='walk'){
      if(this.next===6&&dist(u,at(path[5]))<.1&&(!windowOpen(rail)||!clear(this.phys,at(path[6]),at(path[6]),true)))return
      const dest=this.next===(c===first?9:12)?this.interviewSpot(c,p):at(path[this.next])
      if(!dest)return
      if(this.next===11&&dist(a,dest)<.65){this.move(a,{x:48.93,z:-426.45},dt);return}
      if(this.move(u,dest,dt)&&++this.next>(c.index===10?9:12)){
        u.heading=heading(u,c.owner);this.change(c,'interview')
      }
    }else if((c.state==='interview'||c.state==='contact')&&dist(u,p)<.8){
      const spot=this.interviewSpot(c,p)
      if(spot)this.move(u,spot,dt)
    }else if(c.state==='interview'){
      u.heading=heading(u,age<2?c.owner:age<5?a:b)
      if(age>=8){
        if(c.reports.some(r=>r.what==='runner'))this.report(c,b,'correction',b)
        u.heading=heading(u,c.owner)
        this.change(c,'contact')
      }
    }else if(c.state==='contact'){
      if(c===first){
        this.move(a,{x:48.93,z:-426.45},dt)
        this.move(b,{x:54.3,z:-431.62},dt)
      }
      if(age>25)this.change(c,'closed')
    }else if(c.state==='follow'){
      if(dist(u,p)>=10||!(this.perception?.sees(u.id,p)??this.sees(u,p,10))||age>12){this.change(c,'search');return}
      this.last={x:p.x,z:p.z}
      if(dist(u,p)>1.28)this.move(u,p,dt,3.4)
      else if(age>2&&p.speed<.3&&c.grounds&&clear(this.phys,u,p,true))this.change(c,'custody')
    }else if(c.state==='search'){
      if(age>7)this.change(c,'closed')
      else if(this.last&&dist(u,this.last)>.7)this.move(u,this.last,dt)
    }
  }
}
