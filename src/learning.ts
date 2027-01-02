import {type Reference,literal,ref} from './things/localized-text-system/index.ts'
import {type Choice,label as words,choice as option} from './things/localized-text-system/city.ts'
import {english,fixed} from './things/localized-text-system/screen.ts'
import {enrolled} from './things/email-and-notices/journal.ts'
import type {Connections} from './connections.ts'
import {needsHouseholdReload} from './local-progress.ts'
import type {Interiors} from './interiors.ts'
import type {ActionPoint} from './actions.ts'

const day=1440, jin='p0161', isabel='p0269'

export type Term={
  now:number,first:number,attended?:number,owner?:'player'|'p0269',due?:number,
  request?:'player'|'p0269',pickup?:number,asked?:boolean,
  peer?:{id:'p0161',accepted:boolean,interruptions:number},studied?:boolean,
  passed?:boolean,applied?:number,award?:number
}
export function enrol(now:number):Term{
  const today=Math.floor(now/day)*day
  return {now,first:today+600+(now>=today+680?day:0)}
}
export function advance(s:Term,time:number){
  s.now=Math.max(time,s.now)
  // Isabel checks the catalogue at noon after the first lecture.
  if(!s.asked&&s.now>=s.first+120){
    s.asked=true
    if(s.owner==='player')s.request=isabel
    else {s.owner=isabel;s.due=s.first+day}
  }
  if(s.owner===isabel&&s.now>=s.due!){
    if(s.request==='player')s.pickup=s.due!+7*day
    delete s.owner;delete s.due;delete s.request
  }
  if(s.pickup&&s.now>=s.pickup)delete s.pickup
  if(s.applied&&!s.award&&s.now>=s.applied)s.award=s.applied
}
export function documentsHeld(s:Term){
  return s.owner==='player'&&s.now>=s.due!+30*day
}
export function circulate(s:Term){return english(circulationResult(s))}
function circulationResult(s:Term){
  if(s.owner==='player'){
    delete s.owner;delete s.due
    if(s.request===isabel){
      s.owner=isabel;s.due=s.now+day;delete s.request
      return fixed('learning.feedback.returned-isabel-picked-up-her-hold')
    }
    return fixed('learning.feedback.returned-paths-and-numbers')
  }
  if(s.owner===isabel){
    if(s.request)return fixed('learning.feedback.isabel-still-has-it-your-hold-is-first')
    s.request='player'
    return fixed('learning.feedback.hold-placed')
  }
  s.owner='player';s.due=s.now+day
  delete s.pickup
  return ref('learning.feedback.borrowed-due-tomorrow-at-time',{time:literal(clock(s.now))})
}
function clock(t:number){return english(ref('localized-text-system.value.clock',{value:t%day}))}
function when(t:number){return {date:literal(new Date(t*60000).toISOString().slice(0,10)),time:t%day}}
function stamp(t:number){return ref('learning.study.time',when(t))}
export function lecture(s:Term,room:string){return english(lectureResult(s,room))}
function lectureResult(s:Term,room:string){
  if(s.attended)return fixed('learning.feedback.attendance-already-recorded')
  if(s.now<s.first||s.now%day<600||s.now%day>=680)return fixed('learning.feedback.next-sitting-at-10-00-mc-2065')
  if(room!=='MC 2065')return fixed('learning.feedback.room-change-go-to-mc-2065')
  s.attended=s.now
  return fixed('learning.feedback.attendance-confirmed')
}

const timetablePage='learning-timetable',callPage='learning-jin-call'
function nextTimetableChange(s:Term){
  const today=s.now-s.now%day
  // Midnight changes the absolute destinations of the wait buttons.
  let next=today+day
  const consider=(at?:number)=>{if(at!==undefined&&at>s.now&&at<next)next=at}
  if(!s.attended){consider(s.first);consider(today+600);consider(today+680)}
  if(!s.asked){consider(today+720);consider(s.first+120)}
  if(s.owner===isabel)consider(s.due)
  if(s.owner==='player'&&s.due!==undefined){
    consider(s.due+1) // Overdue starts strictly after the due minute.
    if(s.award)consider(s.due+30*day)
  }
  consider(s.pickup)
  if(!s.award)consider(s.applied)
  return next
}
export class Learning{
  private timetableChange=Infinity
  private call?:{body:HTMLElement,cutoff:number}
  private session?:{seat:ActionPoint,end:number}
  private city:Connections
  private rooms:Interiors
  constructor(city:Connections,rooms:Interiors){
    this.city=city;this.rooms=rooms
    city.life.course=q=>this.shelf(q)
  }
  private get term(){return this.city.state.data.learning}
  private time(){
    const c=this.city,r=c.state.data.employment
    if(c.waitUntil)return c.workDay()*day+Math.floor(c.clock())
    return Math.max(c.workDay()*day+Math.floor(c.clock()),r?r.day*day+r.minute:0)
  }
  private busy(){
    const c=this.city,d=c.state.data
    return !!(c.activity&&!c.allows('use','work',1)||c.otherDuty()||c.out||c.drive.car||d.custody||c.life.motion||c.life.product||
      c.crowd.encounters.carrying!==undefined||['working','meal','booked'].includes(d.employment?.phase??''))
  }
  private group(){
    const q=this.city.life.seat?.point,r=this.rooms.active
    if(!q||r?.l.b.id!==43250595||r.level!==0)return
    const [x,z]=r.toRoom([q.x,q.z])
    return [18.614,22.576,26.338,30.254].some(v=>Math.hypot(x-36.191,z-v)<.85)?q:undefined
  }
  private hasCopy(s:Term){
    return s.owner==='player'&&(this.city.life.hasCourseCopy?.()??true)
  }
  private shelf(q:ActionPoint){
    const s=this.term,c=this.city,l=c.life
    if(!s||q.book===undefined)return
    const loan=s.owner==='player',davis=this.rooms.active?.l.b.id===43250595
    if(loan){
      if(l.reading&&l.reading.id!==5)return
      // Only Davis takes the copy back. MC lends the same title, so its shelves stay quiet too.
      if(!davis||!this.hasCopy(s))return q.book===5||l.reading?false as const:undefined
    }else if(q.book!==5||l.reading||!davis)return

    const text=loan?fixed('interaction.course.return'):
      s.owner===isabel?s.request?fixed('interaction.course.check'):fixed('interaction.course.place'):
      s.pickup?fixed('interaction.course.collect'):fixed('interaction.course.borrow')
    return {text,label:english(text),point:q,perform:()=>{
      if(loan?(!this.hasCopy(s)||l.reading&&l.reading.id!==5):s.owner==='player')return
      if(this.busy())return c.notify(words('learning.notice.finish-your-other-activity-first'))
      advance(s,this.time())
      if(!s.owner&&l.borrowCourseCopy?.()===false)return c.notify(words('learning.notice.course-copy-space'))
      const note=circulationResult(s)
      if(loan)l.reading=undefined
      else if(s.owner==='player')this.equip()
      c.state.record(note);c.notify(note)
    }}
  }
  private equip(){
    const c=this.city,t=c.p.elapsed
    c.life.reading={id:5,spread:0,turn:t,held:t}
  }
  tick(){
    const s=this.term,c=this.city
    if(!s)return
    const time=this.time()
    if(time>s.now){advance(s,time);c.state.save()}
    const call=this.call
    if(call){
      if(!c.open||c.panel.dataset.page!==callPage||!c.panel.contains(call.body))this.call=undefined
      else if(s.now>=call.cutoff){
        this.call=undefined
        this.page(fixed('learning.result.jin-is-away'))
      }
    }
    // The term may already have advanced. Rebuild once even across several boundaries.
    if(s.now>=this.timetableChange){
      this.timetableChange=Infinity
      if(c.open&&c.panel.dataset.page===timetablePage)this.page()
    }
    if(s.owner==='player'&&c.life.reading?.id===5&&!this.hasCopy(s))c.life.reading=undefined
    const run=this.session
    if(!run)return
    if(this.busy()||this.group()!==run.seat||!this.hasCopy(s)||s.now%day>=1020||c.open||c.life.reading?.opened===undefined){
      s.peer!.interruptions++;this.session=undefined
      c.notify(words('learning.notice.jin-call-cut-off-try-again'))
    }else if(c.p.elapsed>=run.end){
      this.session=undefined;s.studied=true
      c.life.reading.opened=undefined
      c.notify(words('learning.notice.jin-thanks-quiz-ready'))
    }else return
    c.state.save()
  }
  page(note:Reference|string=''){
    const c=this.city,d=c.state.data,l=c.life,s=this.term
    if(!s){
      if(![jin,isabel].every(id=>c.workers.some(r=>r.id===id&&r.duty==='student'))){
        c.show(words('learning.page.final-elective'),words('learning.dialogue.the-study-group-is-unavailable'),[]);return
      }
      c.show(words('learning.page.final-elective'),words('learning.dialogue.paths-and-numbers-mc-2054-at-10-00-check-he'),[
        option(words('learning.choice.enrol'),()=>{d.learning=enrol(this.time());enrolled(d);c.state.save();this.page()})])
      return
    }
    advance(s,this.time())
    const choices:Choice[]=[]
    const add=(field:Reference,fn:()=>void)=>choices.push(option(field,()=>{
      if(this.busy()){c.close();c.notify(words('learning.notice.finish-your-other-activity-first'));return}
      advance(s,this.time());fn();c.state.save()
    }))
    const minute=s.now%day
    const lost=documentsHeld(s)
    const waits=new Set<number>()
    const wait=(label:Reference,to:number)=>{
      if(waits.has(to))return
      waits.add(to)
      add(label,()=>{
        const body=c.panel.querySelector('p')
        this.timetableChange=Infinity
        if(to>s.now){
          if(!c.waitUntil){advance(s,to);c.setMinute(to%day)}
          else if(!c.waitUntil(to,'course'))return this.page(needsHouseholdReload.has(c)?
            fixed('interaction.house.reload'):ref('learning.study.wait-incomplete',when(to)))
        }
        // A wait can shut down the handset or replace this page before returning.
        if(c.open&&c.panel.dataset.page===timetablePage&&body&&c.panel.contains(body))this.page()
        else advance(s,this.time())
      })
    }
    const room=()=>this.rooms.active?.l.b.id===43250630&&l.seat?this.rooms.active.at(l.seat.point.x,l.seat.point.z):undefined
    const status=s.owner==='player'?ref(this.hasCopy(s)?'learning.study.loan-carried':'learning.study.loan',{...when(s.due!),
      state:s.now>s.due!?(s.request?'overdueWaiting':'overdue'):(s.request?'dueWaiting':'due')}):
      s.owner===isabel?ref('learning.study.isabel',{...when(s.due!),hold:s.request?'queued':'none'}):
      s.pickup?ref('learning.study.collect-by-time',when(s.pickup)):
      fixed('learning.study.available-davis-library-stacks')
    let next=fixed('learning.study.mc-2054-10-00-to-11-20-sit-down-to-check-in')
    if(s.request==='player')wait(fixed('learning.button.wait-for-return'),s.due!)
    if(!s.attended){
      if(s.now>=s.first)next=fixed('learning.study.room-change')
      if(room())add(fixed('learning.button.check-in'),()=>this.page(lectureResult(s,room()??'')))
      if(minute<600||minute>=680)wait(fixed('learning.button.wait-until-class'),s.now-minute+600+(minute>=680?day:0))
    }else if(!s.studied){
      next=fixed('learning.study.study-call')
      add(fixed('learning.button.call-jin'),()=>{
        const peer=c.workers.find(r=>r.id===jin)
        if(!peer||s.now%day<600||s.now%day>=1020||peer.shift&&peer.shift[0]<=s.now%day&&peer.shift[1]>s.now%day)return this.page(fixed('learning.result.jin-is-away-try-at-10-00'))
        const cutoff=s.now-s.now%day+1020
        s.peer??={id:jin,accepted:false,interruptions:0}
        c.show(words('learning.page.jin-study-call'),
          s.peer.interruptions?words('learning.dialogue.we-got-cut-off-can-we-try-the-spiral-stair'):
          words('learning.dialogue.i-m-stuck-on-the-spiral-stair-can-we-compar'),[
          option(words('learning.choice.offer-to-study'),()=>{
            advance(s,this.time())
            if(this.busy()||s.now%day<600||s.now>=cutoff)return this.page(fixed('learning.result.jin-is-away'))
            if(!this.hasCopy(s))return this.page(fixed('learning.result.jin-i-need-the-course-copy-first'))
            const seat=this.group()
            if(!seat)return this.page(fixed('learning.result.group-table'))
            if(l.reading&&l.reading.id!==5)return this.page(fixed('learning.result.put-away-your-other-book-first'))
            s.peer!.accepted=true;c.state.save()
            const t=c.p.elapsed
            l.reading={id:5,spread:1,turn:t-1,held:t,opened:t}
            this.session={seat,end:c.p.elapsed+6}
            c.close();c.notify(words('learning.notice.jin-read-with-me-for-6s'))
          }),option(words('learning.choice.maybe-later'),()=>c.close())],callPage)
        const body=c.panel?.querySelector('p')
        if(body&&c.panel.dataset.page===callPage)this.call={body,cutoff}
      })
    }else if(!s.passed){
      next=fixed('learning.study.staircase-quiz')
      add(fixed('learning.button.it-stays-the-same'),()=>this.page(fixed('learning.result.try-again-think-of-the-outer-stair')))
      add(fixed('learning.button.it-doubles'),()=>{s.passed=true;this.page(fixed('learning.result.elective-passed'))})
    }else if(!s.applied){
      next=fixed('learning.study.all-credits-earned')
      add(fixed('learning.button.apply-to-graduate'),()=>{s.applied=(Math.floor(s.now/day)+1)*day+600;this.page()})
    }else if(!s.award)next=ref('learning.study.decision-due-time',when(s.applied))
    else if(lost)next=fixed('learning.study.graduated-return-lost-copy-for-documents')
    else{
      next=fixed('learning.study.referral')
      add(fixed('learning.button.open-referral'),()=>documentsHeld(s)?this.page():c.shifts())
    }
    if(this.hasCopy(s)&&!l.reading)add(fixed('learning.button.take-out-book'),()=>{
      if(!this.hasCopy(s)||l.reading)return this.page()
      this.equip();c.close()
    })
    if(s.owner==='player'&&s.now>s.due!&&!lost&&s.award)wait(ref('learning.button.wait-until-time-documents-held',when(s.due!+30*day)),s.due!+30*day)
    if(minute<720&&!s.asked)wait(fixed('learning.button.wait-until-noon'),s.now-minute+720)
    wait(fixed('learning.button.wait-to-tomorrow-10-00'),s.now-minute+day+600)
    this.timetableChange=nextTimetableChange(s)
    c.show(words('learning.page.paths-and-numbers'),[note,stamp(s.now),next,status],choices,timetablePage)
  }
}
