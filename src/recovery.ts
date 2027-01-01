import {type Reference,ref} from './things/localized-text-system/index.ts'
import {type Choice,label as words,choice as option,verbatim} from './things/localized-text-system/city.ts'
import {fixed} from './things/localized-text-system/screen.ts'
import {needsHouseholdReload} from './local-progress.ts'
import type {Connections} from './connections.ts'
import type {ActionPoint,Activity} from './actions.ts'
import {firstName} from './city-state.ts'
import {calendarBook,officesClosed} from './things/game-clock/calendar.ts'
import {establishedAttendance} from './shifts.ts'

type Cause='Fall'|'Slip'|'Injury'
export type Episode={
  cause:Cause,rest:number,walk:number,lightAt?:number,latest:number,
  slot?:number,ticket?:number,seen?:boolean,home?:boolean,helper?:number
}
const time=(m:number)=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const campus=calendarBook()
export function closing(day:number){
  const d=new Date(day*86400000),w=d.getUTCDay()
  if(!w||w===6)return 0
  if(day===Date.UTC(2026,11,21)/86400000)return 705
  // Statutory holidays, the winter break and the other days on which UW closes its offices.
  if(officesClosed(campus.record(day)))return 0
  // Campus Wellness exceptions.
  const stamp=d.toISOString().slice(0,10)
  if(stamp>='2026-12-22'&&stamp<='2026-12-23'||stamp>='2027-01-04'&&stamp<='2027-01-08'||
    stamp>='2027-02-16'&&stamp<='2027-02-19')return 990
  return w===2||w===3?1170:990
}
export function nextSlot(day:number,m:number){
  if(m<510||m>=closing(day)||m>=720&&m<780)return
  const slot=Math.ceil((m+10)/20)*20
  if(slot+5<closing(day))return day*1440+slot
}
const recoveryPage='clinic-recovery'
export class Recovery{
  city:Connections
  snowy:()=>boolean
  ride:()=>Promise<boolean>
  private turns:{at:number,a:number}[]=[]
  private pressed=0
  private nearby?:number
  private restored?:Activity
  private shown?:{episode:Episode,minute:number}
  constructor(city:Connections,snowy:()=>boolean,ride:()=>Promise<boolean>){
    this.city=city;this.snowy=snowy;this.ride=ride
    // The fixed-step controller has committed the floor and exposes the incoming
    // vertical speed until this callback returns. Walker supplies both explicitly.
    city.p.hardLanding=(drop=city.p.launchY-city.p.y,speed=-city.p.vy)=>{
      const {damage,p}=city
      if(damage){
        damage.contact('player','ground','landing',{landing:{drop,speed},zone:'leftLeg',
          point:[p.x,p.y,p.z],normal:[0,1,0]})
        // Keep the short, winded fall. A 9–12 m injury stays upright unless HP ran out.
        if(drop<9)city.crowd.phys?.bodies?.falls?.playerDown(true)
      }else if(city.crowd.phys?.bodies?.falls?.playerDown(true))return
      this.start('Fall')
    }
    city.offerCare=r=>this.offer(r)
    city.recovery=()=>{
      const riding=!city.out&&!city.state.data.custody&&(city.drive.car||city.activity?.read().support)
      this.page()
      if(riding&&!city.open)city.notify(words('recovery.notice.leave-vehicle-first'))
    }
    city.life.checkIn=q=>this.press(q)
    const saved=this.current
    if(saved){
      if(!['Fall','Slip','Injury'].includes(saved.cause)||!Number.isSafeInteger(saved.latest)||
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
    this.limit()
  }
  get current(){return this.city.state.data.health}
  get now(){return this.city.workDay()*1440+Math.floor(this.city.clock())}
  limit(){this.city.p.pace=Infinity}
  start(cause:Cause){
    const c=this.city,d=c.state.data,p=c.p
    if(cause==='Slip')c.damage?.contact('player','snow','slip',{zone:'leftLeg',point:[p.x,p.y,p.z],normal:[0,1,0]})
    if(d.health?.slot!==undefined&&!d.health.seen)return
    this.restored=undefined
    this.turns=[]
    d.health={cause,rest:0,walk:0,latest:Math.max(this.now,d.health?.latest??0)}
    this.limit()
    c.state.record(ref('city.dialog.original',{value:verbatim(cause+' · Recovery available')}))
    const r=c.crowd.selected.filter(r=>r.action==='walk'&&r.actor?.person.group.visible&&!c.crowd.encounters.active.has(r.id)&&
      (d.people[r.id]?.trust??0)>=0&&c.near(r,6)).sort((a,b)=>Math.hypot(a.x-c.p.x,a.z-c.p.z)-Math.hypot(b.x-c.p.x,b.z-c.p.z)||a.id-b.id)[0]
    this.nearby=r?.id
    c.notify(ref('city.dialog.original',{value:verbatim(cause+' · Phone → Recovery')}))
  }
  private offer(r:import('./crowd.ts').Resident){
    const c=this.city,h=this.current
    if(this.nearby!==r.id||!h||c.out||c.state.data.custody||c.otherDuty()||
      !r.actor?.person.group.visible||!c.near(r,3)||(c.state.data.people[r.id]?.trust??0)<0)return false
    this.nearby=undefined
    c.message=''
    c.crowd.hold=r.id
    c.show(firstName(r.id),words('recovery.dialogue.you-look-unsteady-want-me-to-stay-while-you'),[
      option(words('recovery.choice.yes-please'),()=>{
        const helper=c.crowd.selected.find(w=>w.id===r.id)
        if(this.current!==h||!helper?.actor?.person.group.visible||!c.near(helper,6)||c.crowd.encounters.active.has(r.id)){c.close();return}
        c.state.remember(r.id).met=true
        h.helper=r.id
        c.state.save();this.page()
      }),
      option(words('recovery.choice.no-thanks'),()=>c.close())
    ])
    return true
  }
  step(dt:number,x:number,z:number){
    const c=this.city,p=c.p,h=this.current
    if(this.nearby!==undefined&&!c.crowd.selected.some(r=>r.id===this.nearby&&c.near(r,6)))this.nearby=undefined
    if(c.activity&&!c.activity.can('move',{owner:'walker'}).allowed||c.open||!p.grounded||p.swimming||p.mantle||c.out||c.state.data.custody||c.otherDuty())return
    const distance=Math.hypot(p.x-x,p.z-z),running=distance>3*dt
    if(h?.helper!==undefined){
      if(c.crowd.hold===h.helper)c.crowd.hold=undefined
      delete h.helper;c.state.save()
    }
    if(h?.lightAt!==undefined&&!c.life.motion&&!c.life.seat&&h.walk<10){
      h.walk+=distance
      if(h.walk>=10){c.state.save();c.notify(words('recovery.notice.short-walk-complete-phone-recovery'))}
    }
    if(h||c.life.motion||c.life.seat)return
    if(!running||!this.snowy())this.turns=[]
    if(running&&this.snowy()&&Math.hypot(p.x+315.72619,p.z+50.42456)<1.2){
      this.turns=this.turns.filter(t=>p.elapsed-t.at<=.4)
      const a=Math.atan2(p.x-x,p.z-z)
      if(this.turns.some(t=>Math.cos(a-t.a)<.5)){
        this.turns=[];this.start('Slip');return
      }
      this.turns.push({at:p.elapsed,a})
    }
  }
  finish(){
    const c=this.city
    delete c.state.data.health
    this.turns=[];this.limit()
    // The rest can end before the wound has healed, and Recovery still offers to treat it.
    const hurt=c.damage?.needsCare
    c.state.record(hurt?words('recovery.notice.rest-complete-not-healed'):ref('city.dialog.original',{value:verbatim('Care complete')}))
    c.close()
    c.notify(hurt?words('recovery.notice.rest-complete-not-healed'):ref('city.dialog.original',{value:verbatim('Care complete')}))
  }
  private syncAppointment(h:Episode,now:number){
    if(now>h.latest){h.latest=now;this.city.state.save()}
    // An older save can hold a booking for a day on which the clinic is closed.
    if(h.slot!==undefined&&!h.seen&&(h.latest>h.slot+10||!closing(Math.floor(h.slot/1440)))){
      delete h.slot;delete h.ticket;this.city.state.save()
      this.city.notify(words('recovery.notice.appointment-missed-rebook-from-recovery'))
    }
  }
  private refresh(){
    const panel=this.city.panel
    const focused=panel?.querySelector<HTMLButtonElement>('button:focus')
    this.page()
    if(focused&&this.city.open&&panel.dataset.page===recoveryPage)
      [...panel.querySelectorAll('button')].find(b=>b.dataset.control===focused.dataset.control)?.focus({preventScroll:true})
  }
  restore(activity?:Activity){
    const h=this.current,c=this.city
    if(!h)return
    const now=this.now
    this.syncAppointment(h,now)
    if(this.shown?.episode===h&&this.shown.minute!==now&&c.open&&c.panel.dataset.page===recoveryPage)this.refresh()
    if(!activity||!h.ticket||this.restored===activity||this.city.crowd.phys.current?.b.id!==43250611)return
    this.restored=activity
    for(const q of activity.points.at(-334.3295,-54.38136)??[])if(q.clinic)q.clinic.display(h.ticket)
  }
  private press(q:ActionPoint){
    const c=this.city,h=this.current,serial=++this.pressed
    q.clinic!.contact=undefined
    const m=Math.floor(c.clock()),day=c.workDay()
    if(m<510||m>=closing(day)){
      c.notify(words('recovery.notice.health-services-reception-closed'))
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
      c.state.record(ref('recovery.event.health-services-ticket-next',{next:verbatim(next)}))
      c.notify(ref('recovery.hint.next-value-phone-recovery',{next:verbatim(next),value:verbatim(this.now<slot+5?' · One ahead':' · Your turn')}))
      return h.ticket
    }
    return true
  }
  page(){
    const c=this.city
    if(c.out||c.state.data.custody||c.drive.car||c.otherDuty()){c.close();return}
    const past=this.current,body=c.damage?.readBody()
    // A visit raises the care of every wound it treats, and a new hit sets it back.
    // A finished visit therefore covers the body only while treated wounds are all it has.
    const covered=past&&(!past.seen||!!body?.wounds.length&&body.wounds.every(w=>w.care===4))
    if(!covered&&c.damage?.needsCare){
      c.state.data.health={cause:'Injury',rest:0,walk:0,latest:Math.max(this.now,past?.latest??0)}
      c.state.save()
    }
    const h=this.current
    if(!h){c.close();return}
    // Healing changes the body's revision every minute. Only a new hit changes this.
    const hit=body?.last?.event
    const day=c.workDay(),m=Math.floor(c.clock()),now=this.now
    const shown={episode:h,minute:now},slot=h.slot,ticket=h.ticket
    const choices:Choice[]=[]
    const add=(field:Reference,fn:()=>void)=>choices.push(option(field,()=>{
      if(this.shown!==shown||c.panel&&(!c.open||c.panel.dataset.page!==recoveryPage))return
      const attend=field.key==='recovery.button.attend-appointment-10-min'
      if(c.activity&&!c.allows('use','recovery')||h!==this.current||c.otherDuty()||c.out||c.state.data.custody){
        c.close()
        if(attend)c.notify(words('recovery.notice.appointment-not-completed'))
        return
      }
      const current=this.now
      // A click can beat the next restore. Only cancelling or attending the same live booking is time-independent.
      const booked=attend||field.key==='recovery.button.cancel-appointment'
      if(slot!==h.slot||ticket!==h.ticket||(booked?slot===undefined||h.seen||current<h.latest||current>slot+10:now!==current)){
        this.syncAppointment(h,current)
        // The clock drops a lapsed booking itself, before Recovery can say so.
        if(attend&&h.slot===undefined){
          c.close();c.notify(words('recovery.notice.appointment-missed-rebook-from-recovery'))
          return
        }
        this.refresh()
        return
      }
      fn()
    }))
    const advance=(minutes:number)=>{
      const from=this.now
      if(c.waitUntil){if(!c.waitUntil(from+minutes,'clinic'))return false}
      else c.setMinute(from%1440+minutes)
      h.latest=Math.max(h.latest,this.now)
      c.state.save()
      return true
    }
    const atClinic=()=>c.crowd.phys.current?.b.id===43250611&&Math.abs(c.p.y-.407)<.35&&Math.hypot(c.p.x+334.3295,c.p.z+54.38136)<3
    const phone=c.state.data.devices
    const offline=!!(phone?.left||phone?.revoked)&&c.devices.client==='Phone'
    const lines=[ref('recovery.line.cause-time',{cause:verbatim(h.cause),time:verbatim(time(m))})]
    if(h.helper!==undefined&&c.crowd.hold===h.helper)lines.push(ref('recovery.line.name-is-staying-with-you',{name:verbatim(firstName(h.helper))}))
    if(c.state.data.employment?.phase==='booked'){
      lines.push(establishedAttendance(c.state.data.employment)?fixed('recovery.line.resume-biryani-shift'):
        fixed('recovery.line.biryani-shift-sign-in-before-14-15'))
      if(!offline)add(fixed('recovery.button.shifts'),()=>c.shifts())
    }
    const available=offline?undefined:nextSlot(day,m)
    if(now<h.latest){
      lines.push(ref('recovery.line.clock-moved-back-resume-at-time',{time:verbatim(time(h.latest))}))
      if(h.latest<day*1440+1440)add(ref('recovery.button.return-to-time',{time:verbatim(time(h.latest))}),()=>{advance(h.latest-now);c.close()})
    }
    else if(h.seen)lines.push(fixed('recovery.line.clinic-visit-complete'))
    else if(slot===undefined){
      if(available)add(ref('recovery.button.book-time',{time:verbatim(time(available))}),()=>{
        h.slot=available;c.state.save();c.close();c.notify(words('recovery.notice.health-services-take-a-number-at-reception'))
      })
      else lines.push(offline?fixed('recovery.line.phone-unavailable'):fixed('recovery.line.health-services-booking-closed'))
    }else if(!h.ticket)lines.push(ref('recovery.line.clinic-number',{time:verbatim(time(slot))}))
    else{
      const call=slot+5
      lines.push(ref('recovery.line.ticket-ticket-value-time',
        {
          ticket:verbatim(h.ticket),
          value:verbatim(now<call?'One ahead':'Your turn'),time:verbatim(time(call))}))
      if(!atClinic())lines.push(fixed('recovery.line.return-to-reception'))
      else if(now<call){
        const until=m<854&&call>day*1440+854&&c.state.data.employment?.phase==='booked'?day*1440+854:call
        add(ref('recovery.button.wait-until-time',{time:verbatim(time(until))}),()=>{if(atClinic())advance(until-now);c.close()})
      }else add(fixed('recovery.button.attend-appointment-10-min'),()=>{
        if(!atClinic()||hit!==c.damage?.readBody()?.last?.event){this.page();return}
        // Keep the booking in the clock's transaction as it crosses the no-show deadline.
        h.seen=true
        if(!advance(10)){
          delete h.seen;c.state.save();c.close()
          // The clock has already said when another tab stops it.
          if(!needsHouseholdReload.has(c))c.notify(words('recovery.notice.appointment-not-completed'))
          return
        }
        c.damage?.complete('professional','clinic/'+slot+'/'+h.ticket)
        c.state.record(words('recovery.history.attended-health-services'))
        c.close()
      })
    }
    if(h.slot&&!h.seen)add(fixed('recovery.button.cancel-appointment'),()=>{
      delete h.slot;delete h.ticket;c.state.save();c.close()
    })
    if(h.lightAt===undefined)lines.push(ref('city.dialog.original',{value:verbatim((30-h.rest)+' min of optional rest left')}))
    else{
      lines.push(ref('recovery.line.light-activity-value-10-m-value1-min-left',
        {
          value:verbatim(Math.min(10,Math.floor(h.walk))),
          value1:verbatim(Math.max(0,h.lightAt+60-h.latest))}))
      if(now>=h.latest&&h.walk>=10&&h.latest>=h.lightAt+60)add(fixed('recovery.button.resume-activity'),()=>this.finish())
    }
    if(now>=h.latest&&c.p.grounded&&!c.p.swimming&&!c.life.motion){
      const rest=h.lightAt===undefined?10:30
      // The game clock carries a wait into the next day. Setting the minute alone can't.
      const fits=(minutes:number)=>!!c.waitUntil||m+minutes<1440
      if(fits(rest))add(ref('recovery.button.rest-count-min',{count:rest}),()=>{
        if(!advance(rest)){c.close();return}
        c.damage?.complete('rest','rest/'+now,rest)
        if(h.lightAt===undefined&&(h.rest+=rest)>=30)h.lightAt=this.now
        this.limit();c.state.save();c.close()
        c.notify(h.lightAt===undefined?ref('recovery.hint.rested-value-min-left',{value:verbatim(30-h.rest)}):
          words('recovery.notice.light-activity-walk-10-m'))
      })
      if(!offline&&!h.home&&fits(15)&&!c.life.seat)add(fixed('recovery.button.ask-for-a-ride-to-mkv-15-min'),async()=>{
        c.close()
        if(!await this.ride().catch(()=>false)||this.current!==h){c.notify(words('recovery.notice.ride-unavailable-rest-here-or-try-again'));return}
        h.home=true
        if(!advance(15))c.state.save()
        c.notify(words('recovery.notice.mkv-home-with-a-friend'))
      })
    }
    add(fixed('recovery.button.leave'),()=>c.close())
    this.shown=shown
    c.show(words('recovery.page.recovery'),lines,choices,recoveryPage)
  }
}

export function collisionAid(c:Connections,r:import('./crowd.ts').Resident,f:import('./encounters.ts').Reaction){
  if(f.mode==='down'&&!f.fatal){
    const helper=c.crowd.selected.find(w=>w.id!==r.id&&w.action==='walk'&&w.actor?.person.group.visible&&
      !c.crowd.encounters.active.has(w.id)&&Math.hypot(w.x-r.x,w.z-r.z)<6&&Math.abs(w.y-r.y)<1&&(c.state.data.people[w.id]?.trust??0)>=0&&
      (c.perception?.sees(w,r)??c.life.visible(w,c.crowd.phys,r.x,r.y,r.z)))
    if(helper){
      c.state.remember(helper.id).met=true
      c.state.record(ref('recovery.event.name-called-for-help-for-name1',{name:verbatim(firstName(helper.id)),name1:verbatim(firstName(r.id))}))
      c.notify(c.state.data.history[0])
    }
  }
}
