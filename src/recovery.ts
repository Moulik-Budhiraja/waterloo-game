import type {Connections} from './connections.ts'
import type {ActionPoint,Activity} from './actions.ts'
import {firstName} from './city-state.ts'

type Cause='Fall'|'Slip'|'Exhaustion'
export type Episode={
  cause:Cause,rest:number,walk:number,lightAt?:number,latest:number,
  slot?:number,ticket?:number,seen?:boolean,home?:boolean,helper?:number
}
const time=(m:number)=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
export function closing(day:number){
  const d=new Date(day*86400000),w=d.getUTCDay()
  if(!w||w===6)return 0
  if(day===Date.UTC(2026,11,21)/86400000)return 705
  // UW Campus Wellness exceptions and the 2026-27 winter closure.
  const stamp=d.toISOString().slice(0,10)
  if(stamp>='2026-12-24'&&stamp<='2027-01-03'||stamp==='2027-02-15')return 0
  if(stamp>='2026-12-22'&&stamp<='2026-12-23'||stamp>='2027-01-04'&&stamp<='2027-01-08'||
    stamp>='2027-02-16'&&stamp<='2027-02-19')return 990
  return w===2||w===3?1170:990
}
export function nextSlot(day:number,m:number){
  if(m<510||m>=closing(day)||m>=720&&m<780)return
  const slot=Math.ceil((m+10)/20)*20
  if(slot+5<closing(day))return day*1440+slot
}
export class Recovery{
  city:Connections
  snowy:()=>boolean
  ride:()=>Promise<boolean>
  effort=0
  private turns:{at:number,a:number}[]=[]
  private pressed=0
  private restored?:Activity
  constructor(city:Connections,snowy:()=>boolean,ride:()=>Promise<boolean>){
    this.city=city;this.snowy=snowy;this.ride=ride
    city.p.hardLanding=()=>this.start('Fall')
    city.recovery=()=>this.page()
    city.life.checkIn=q=>this.press(q)
    const saved=this.current
    if(saved){
      if(!['Fall','Slip','Exhaustion'].includes(saved.cause)||!Number.isSafeInteger(saved.latest)||
        ![0,10,20,30].includes(saved.rest)||!Number.isFinite(saved.walk)||saved.walk<0||
        (saved.rest===30)!==Number.isSafeInteger(saved.lightAt))delete city.state.data.health
      else{
        delete saved.helper
        if(saved.slot===undefined||!Number.isSafeInteger(saved.slot)||saved.slot>saved.latest+30||
          saved.ticket!==undefined&&(!Number.isInteger(saved.ticket)||saved.ticket<1||saved.ticket>99)){
          delete saved.slot;delete saved.ticket
        }
      }
    }
    if(this.current?.cause==='Exhaustion')this.effort=90
    this.limit()
  }
  get current(){return this.city.state.data.health}
  get now(){return this.city.workDay()*1440+Math.floor(this.city.clock())}
  limit(){
    const h=this.current
    this.city.p.pace=!h?Infinity:h.cause==='Exhaustion'?1.93:h.lightAt===undefined?.95:1.45
  }
  start(cause:Cause){
    const c=this.city,d=c.state.data
    this.restored=undefined
    this.effort=cause==='Exhaustion'?90:0
    this.turns=[]
    const h:Episode=d.health={cause,rest:0,walk:0,latest:Math.max(this.now,d.health?.latest??0)}
    this.limit()
    c.state.record(cause+' · slower walking')
    const r=c.crowd.selected.filter(r=>r.action==='walk'&&r.actor?.person.group.visible&&!c.crowd.encounters.active.has(r.id)&&
      (d.people[r.id]?.trust??0)>=0&&c.near(r,6)).sort((a,b)=>Math.hypot(a.x-c.p.x,a.z-c.p.z)-Math.hypot(b.x-c.p.x,b.z-c.p.z)||a.id-b.id)[0]
    if(!r||c.open||c.out||d.custody||c.otherDuty()){c.notify(cause+' · Walk slowly · Phone → Recovery');return}
    c.message=''
    c.crowd.hold=r.id
    c.show(firstName(r.id),'You look unsteady. Want me to stay while you make an appointment?',[
      ['Yes, please',()=>{
        const helper=c.crowd.selected.find(w=>w.id===r.id)
        if(this.current!==h||!helper?.actor?.person.group.visible||!c.near(helper,6)||c.crowd.encounters.active.has(r.id)){c.close();return}
        c.state.remember(r.id).met=true
        h.helper=r.id
        c.state.save();this.page()
      }],
      ['No thanks',()=>{c.close();c.notify('Walking slowly · Phone → Recovery')}]
    ])
  }
  step(dt:number,x:number,z:number){
    const c=this.city,p=c.p,h=this.current
    if(c.activity&&!c.activity.can('move',{owner:'walker'}).allowed||c.open||!p.grounded||p.swimming||p.mantle||c.out||c.state.data.custody||c.otherDuty())return
    const distance=Math.hypot(p.x-x,p.z-z),running=distance>3*dt
    if(h?.helper!==undefined){delete h.helper;c.state.save()}
    if(h?.lightAt!==undefined&&!c.life.motion&&!c.life.seat&&distance<2*dt&&h.walk<10){
      h.walk+=distance
      if(h.walk>=10){c.state.save();c.notify('Short walk complete · Phone → Recovery')}
    }
    if(h&&h.cause!=='Exhaustion'||c.life.motion||c.life.seat)return
    const before=this.effort
    this.effort=Math.max(0,Math.min(90,before+dt*(running?1:-2)))
    if(before<60&&this.effort>=60)c.notify('Getting tired · Slow down to catch your breath')
    if(h){
      if(!this.effort)this.finish()
      return
    }
    if(!running||!this.snowy())this.turns=[]
    if(running&&this.snowy()&&Math.hypot(p.x+315.72619,p.z+50.42456)<1.2){
      this.turns=this.turns.filter(t=>p.elapsed-t.at<=.4)
      const a=Math.atan2(p.x-x,p.z-z)
      if(this.turns.some(t=>Math.cos(a-t.a)<.5)){
        this.turns=[];this.start('Slip');return
      }
      this.turns.push({at:p.elapsed,a})
    }
    if(this.effort>=90)this.start('Exhaustion')
  }
  finish(){
    delete this.city.state.data.health
    this.effort=0;this.turns=[];this.limit()
    this.city.state.record('Back to ordinary activity')
    this.city.close();this.city.notify('Ready to run again')
  }
  restore(activity?:Activity){
    const h=this.current
    if(!h)return
    if(this.now>h.latest){h.latest=this.now;this.city.state.save()}
    if(h.slot!==undefined&&h.latest>h.slot+10&&!h.seen){
      delete h.slot;delete h.ticket;this.city.state.save()
      this.city.notify('Appointment missed · Rebook from Recovery')
    }
    if(!activity||!h.ticket||this.restored===activity||this.city.crowd.phys.current?.b.id!==43250611)return
    this.restored=activity
    for(const q of activity.points.at(-334.3295,-54.38136)??[])if(q.clinic)q.clinic.display(h.ticket)
  }
  private press(q:ActionPoint){
    const c=this.city,h=this.current,serial=++this.pressed
    q.clinic!.contact=undefined
    const m=Math.floor(c.clock()),day=c.workDay()
    if(m<510||m>=closing(day)){
      c.notify('Health Services · Reception closed')
      return false
    }
    if(!h)return true
    if(h.ticket||!h.slot||this.now>h.slot+5||this.now<h.slot-20||this.now<h.latest){
      if(h.slot&&this.now>h.slot+5&&!h.ticket){delete h.slot;c.state.save()}
      this.page();return false
    }
    const slot=h.slot
    q.clinic!.contact=next=>{
      const p=c.p
      if(this.current!==h||serial!==this.pressed||c.workDay()!==day||c.clock()>=closing(day)||
        c.crowd.phys.current?.b.id!==43250611||h.slot!==slot||h.ticket||c.open||c.out||c.state.data.custody||
        this.now<slot-20||this.now>slot+5||this.now<h.latest||Math.abs(p.y-q.y)>.4||Math.hypot(p.x-q.x,p.z-q.z)>q.radius||
        !c.life.visible(p,c.crowd.phys,q.x,q.y,q.z))return false
      h.ticket=next
      c.state.record('Health Services · Ticket '+next)
      c.notify(next+(this.now<slot+5?' · One ahead':' · Your turn')+' · Phone → Recovery')
      return h.ticket
    }
    return true
  }
  page(){
    const c=this.city,h=this.current
    if(!h||c.out||c.state.data.custody||c.drive.car||c.otherDuty()){c.close();return}
    const day=c.workDay(),m=Math.floor(c.clock()),now=this.now
    const choices:[string,()=>void][]=[]
    const add=(label:string,fn:()=>void)=>choices.push([label,()=>{
      if(c.activity&&!c.allows('use','recovery')||h!==this.current||now!==this.now||c.otherDuty()||c.out||c.state.data.custody){c.close();return}
      fn()
    }])
    const advance=(minutes:number)=>{
      if(c.waitUntil)c.waitUntil(now+minutes,'clinic')
      else c.setMinute(m+minutes)
      h.latest=Math.max(h.latest,this.now)
      c.state.save()
    }
    const atClinic=()=>c.crowd.phys.current?.b.id===43250611&&Math.abs(c.p.y-.407)<.35&&Math.hypot(c.p.x+334.3295,c.p.z+54.38136)<3
    const phone=c.state.data.devices
    const offline=!!(phone?.left||phone?.revoked)&&c.devices.client==='Phone'
    const lines=[h.cause+' · '+time(m)]
    if(h.helper!==undefined&&c.crowd.hold===h.helper)lines.push(firstName(h.helper)+' is staying with you.')
    if(c.state.data.employment?.phase==='booked'){
      lines.push('Biryani shift · Sign in before 14:15')
      if(!offline)add('Shifts',()=>c.shifts())
    }
    const slot=h.slot,available=offline?undefined:nextSlot(day,m)
    if(now<h.latest){
      lines.push('Clock moved back. Resume at '+time(h.latest)+'.')
      if(h.latest<day*1440+1440)add('Return to '+time(h.latest),()=>{advance(h.latest-now);c.close()})
    }
    else if(h.seen)lines.push('Clinic visit complete')
    else if(slot===undefined){
      if(available)add('Book '+time(available),()=>{
        h.slot=available;c.state.save();c.close();c.notify('Health Services · Take a number at reception')
      })
      else lines.push(offline?'Phone unavailable':'Health Services · Booking closed')
    }else if(!h.ticket)lines.push('Health Services · '+time(slot)+' · Take a number at reception')
    else{
      const call=slot+5
      lines.push('Ticket '+h.ticket+' · '+(now<call?'One ahead':'Your turn')+' · '+time(call))
      if(!atClinic())lines.push('Return to reception')
      else if(now<call){
        const until=m<854&&call>day*1440+854&&c.state.data.employment?.phase==='booked'?day*1440+854:call
        add('Wait until '+time(until),()=>{if(atClinic())advance(until-now);c.close()})
      }else add('Attend appointment · 10 min',()=>{
        if(atClinic()){h.seen=true;advance(10);c.state.record('Attended Health Services')}
        c.close()
      })
    }
    if(h.slot&&!h.seen)add('Cancel appointment',()=>{
      delete h.slot;delete h.ticket;c.state.save();c.close()
    })
    if(h.cause==='Exhaustion')lines.push('Walk or pause for '+Math.ceil(this.effort/2)+' seconds.')
    else if(h.lightAt===undefined)lines.push('Slow pace · '+(30-h.rest)+' min of rest left')
    else{
      lines.push('Light activity · '+Math.min(10,Math.floor(h.walk))+'/10 m · '+Math.max(0,h.lightAt+60-h.latest)+' min left')
      if(now>=h.latest&&h.walk>=10&&h.latest>=h.lightAt+60)add('Resume activity',()=>this.finish())
    }
    if(now>=h.latest&&c.p.grounded&&!c.p.swimming&&!c.life.motion){
      const rest=h.lightAt===undefined?10:30
      if(m+rest<1440)add('Rest '+rest+' min',()=>{
        advance(rest)
        if(h.cause==='Exhaustion'){this.finish();return}
        if(h.lightAt===undefined&&(h.rest+=rest)>=30)h.lightAt=this.now
        this.limit();c.state.save();c.close()
        c.notify(h.lightAt===undefined?'Rested · '+(30-h.rest)+' min left':'Light activity · Walk 10 m')
      })
      if(!offline&&!h.home&&m+15<1440&&!c.life.seat)add('Ask for a ride to MKV · 15 min',async()=>{
        c.close()
        if(!await this.ride().catch(()=>false)||this.current!==h){c.notify('Ride unavailable · Rest here or try again');return}
        h.home=true;advance(15);c.notify('MKV · Home with a friend')
      })
    }
    add('Leave',()=>c.close())
    c.show('Recovery',lines.join('\n'),choices)
  }
}

export function collisionAid(c:Connections,r:import('./crowd.ts').Resident,f:import('./encounters.ts').Reaction){
  if(f.mode==='down'&&!f.fatal){
    const helper=c.crowd.selected.find(w=>w.id!==r.id&&w.action==='walk'&&w.actor?.person.group.visible&&
      !c.crowd.encounters.active.has(w.id)&&Math.hypot(w.x-r.x,w.z-r.z)<6&&Math.abs(w.y-r.y)<1&&(c.state.data.people[w.id]?.trust??0)>=0&&
      (c.perception?.sees(w,r)??c.life.visible(w,c.crowd.phys,r.x,r.y,r.z)))
    if(helper){
      c.state.remember(helper.id).met=true
      c.state.record(firstName(helper.id)+' called for help for '+firstName(r.id))
      c.notify(c.state.data.history[0])
    }
  }
}
