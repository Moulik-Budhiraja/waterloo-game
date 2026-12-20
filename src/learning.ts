import {fixed,english} from './things/localized-text-system/screen.ts'
import type {Connections} from './connections.ts'
import type {Interiors} from './interiors.ts'
import type {ActionPoint} from './actions.ts'

const day=1440, jin='p0161', isabel='p0269'
type Choice=[string,()=>void]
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
export function circulate(s:Term){
  if(s.owner==='player'){
    delete s.owner;delete s.due
    if(s.request===isabel){
      s.owner=isabel;s.due=s.now+day;delete s.request
      return 'Returned · Isabel picked up her hold.'
    }
    return 'Returned · Paths and numbers'
  }
  if(s.owner===isabel){
    if(s.request)return 'Isabel still has it. Your hold is first.'
    s.request='player'
    return 'Hold placed · Seven days to collect after return.'
  }
  s.owner='player';s.due=s.now+day
  delete s.pickup
  return 'Borrowed · Due tomorrow at '+clock(s.now)
}
function clock(t:number){return String(Math.floor(t%day/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function stamp(t:number){return new Date(t*60000).toISOString().slice(5,10)+' '+clock(t)}
export function lecture(s:Term,room:string){
  if(s.attended)return 'Attendance already recorded.'
  if(s.now<s.first||s.now%day<600||s.now%day>=680)return 'Next sitting at 10:00 · MC 2065'
  if(room!=='MC 2065')return 'Room change · Go to MC 2065.'
  s.attended=s.now
  return 'Present · Find Paths and numbers upstairs at Davis.'
}

export class Learning{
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
    return !!(c.activity&&!c.allows('use','work',1)||c.otherDuty()||c.out||c.drive.car||d.health||d.custody||c.life.motion||c.life.product||
      c.crowd.encounters.carrying!==undefined||['working','meal','booked'].includes(d.employment?.phase??''))
  }
  private group(){
    const q=this.city.life.seat?.point,r=this.rooms.active
    if(!q||r?.l.b.id!==43250595||r.level!==0)return
    const [x,z]=r.toRoom([q.x,q.z])
    return [18.614,22.576,26.338,30.254].some(v=>Math.hypot(x-36.191,z-v)<.85)?q:undefined
  }
  private shelf(q:ActionPoint){
    const s=this.term,c=this.city,l=c.life
    if(!s||q.book===undefined)return
    const loan=s.owner==='player'
    if(loan){
      if(l.reading&&l.reading.id!==5)return
    }else if(q.book!==5||l.reading||this.rooms.active?.l.b.id!==43250595)return

    const text=loan?fixed('interaction.course.return'):s.owner===isabel?s.request?fixed('interaction.course.check'):fixed('interaction.course.place'):s.pickup?fixed('interaction.course.collect'):fixed('interaction.course.borrow')
    return {text,label:english(text),point:q,perform:()=>{
      if(this.busy())return c.notify('Finish your other activity first.')
      advance(s,this.time())
      const note=circulate(s)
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
    const run=this.session
    if(!run)return
    if(this.busy()||this.group()!==run.seat||s.owner!=='player'||s.now%day>=1020||c.open||c.life.reading?.opened===undefined){
      s.peer!.interruptions++;this.session=undefined
      c.notify('Jin · Call cut off. Try again.')
    }else if(c.p.elapsed>=run.end){
      this.session=undefined;s.studied=true
      c.life.reading.opened=undefined
      c.notify('Jin · Thanks! Quiz ready.')
    }else return
    c.state.save()
  }
  page(note=''){
    const c=this.city,d=c.state.data,l=c.life,s=this.term
    if(!s){
      if(![jin,isabel].every(id=>c.workers.some(r=>r.id===id&&r.duty==='student'))){
        c.show('Final elective','The study group is unavailable.',[]);return
      }
      c.show('Final elective','Paths and numbers · MC 2054 at 10:00. Check here for room changes. One course copy at Davis.',[
        ['Enrol',()=>{d.learning=enrol(this.time());c.state.save();this.page()}]])
      return
    }
    advance(s,this.time())
    const choices:Choice[]=[]
    const add=(label:string,fn:()=>void)=>choices.push([label,()=>{
      if(this.busy()){c.close();c.notify('Finish your other activity first.');return}
      advance(s,this.time());fn();c.state.save()
    }])
    const minute=s.now%day
    const lost=documentsHeld(s)
    const waits=new Set<number>()
    const wait=(label:string,to:number)=>{
      if(waits.has(to))return
      waits.add(to)
      add(label,()=>{
        if(to>s.now){
          if(c.waitUntil)c.waitUntil(to,'course')
          else {advance(s,to);c.setMinute(to%day)}
        }
        this.page()
      })
    }
    const room=()=>this.rooms.active?.l.b.id===43250630&&l.seat?this.rooms.active.at(l.seat.point.x,l.seat.point.z):undefined
    const status=s.owner==='player'?'In bag · '+(s.now>s.due!?'Overdue ':'Due ')+stamp(s.due!)+(s.request?' · Isabel waiting':''):
      s.owner===isabel?'Isabel · Due '+stamp(s.due!)+(s.request?' · Hold queued':''):s.pickup?'Collect by '+stamp(s.pickup):'Available · Davis library stacks'
    let next='MC 2054 · 10:00 to 11:20 · Sit down to check in.'
    if(s.request==='player')wait('Wait for return',s.due!)
    if(!s.attended){
      if(s.now>=s.first)next='Moved from MC 2054 to MC 2065 · 10:00 to 11:20 daily. Sit down to check in.'
      if(room())add('Check in',()=>this.page(lecture(s,room()??'')))
      if(minute<600||minute>=680)wait('Wait until class',s.now-minute+600+(minute>=680?day:0))
    }else if(!s.studied){
      next='Call Jin at a Davis lower group table · 10:00 to 17:00'
      add('Call Jin',()=>{
        const peer=c.workers.find(r=>r.id===jin)
        if(!peer||s.now%day<600||s.now%day>=1020||peer.shift&&peer.shift[0]<=s.now%day&&peer.shift[1]>s.now%day)return this.page('Jin is away. Try at 10:00.')
        s.peer??={id:jin,accepted:false,interruptions:0}
        c.show('Jin · Study call',s.peer.interruptions?'We got cut off. Can we try the spiral stair again?':'I’m stuck on the spiral stair. Can we compare the paths in your copy?',[
          ['Offer to study',()=>{
            advance(s,this.time())
            if(this.busy()||s.now%day<600||s.now%day>=1020)return this.page('Jin is away.')
            if(s.owner!=='player')return this.page('Jin · I need the course copy first.')
            const seat=this.group()
            if(!seat)return this.page('Jin · Please sit at the lower group table at Davis.')
            if(l.reading&&l.reading.id!==5)return this.page('Put away your other book first.')
            s.peer!.accepted=true;c.state.save()
            const t=c.p.elapsed
            l.reading={id:5,spread:1,turn:t-1,held:t,opened:t}
            this.session={seat,end:c.p.elapsed+6}
            c.close();c.notify('Jin · Read with me for 6s.')
          }],['Maybe later',()=>c.close()]])
      })
    }else if(!s.passed){
      next='Quiz · For the same half turn, what happens to distance if the radius doubles?'
      add('It stays the same',()=>this.page('Try again · Think of the outer stair.'))
      add('It doubles',()=>{s.passed=true;this.page('Elective passed.')})
    }else if(!s.applied){
      next='All credits earned'
      add('Apply to graduate',()=>{s.applied=s.now-minute+day+600;this.page()})
    }else if(!s.award)next='Decision due '+stamp(s.applied)
    else if(lost)next='Graduated · Return lost copy for documents.'
    else{
      next='Graduated · Jin recommends Aunty’s Kitchen at University Shops Plaza.'
      add('Open referral',()=>documentsHeld(s)?this.page():c.shifts())
    }
    if(s.owner==='player'&&!l.reading)add('Take out book',()=>{this.equip();c.close()})
    if(s.owner==='player'&&s.now>s.due!&&!lost&&s.award)wait('Wait until '+stamp(s.due!+30*day)+' · Documents held',s.due!+30*day)
    if(minute<720&&!s.asked)wait('Wait until noon',s.now-minute+720)
    wait('Wait to tomorrow · 10:00',s.now-minute+day+600)
    c.show('Paths and numbers',[note,stamp(s.now),next,status].filter(Boolean).join('\n'),choices)
  }
}
