import {shiftPage,type Roster as Shift} from '../../shifts.ts'
import {decided} from '../email-and-notices/journal.ts'
import type {Owner} from './plans.ts'
import type {Connections} from '../../connections.ts'
import type {Save as Home} from '../../household.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import type {Messaging} from './index.ts'
import type {AnswerFacts,Topic} from './topics.ts'
import {validFact} from './topics.ts'
import {english,fixed} from '../localized-text-system/screen.ts'
import {validRoster,type Roster} from './channels.ts'

const unflushed=new WeakMap<Shift,string>()
const household='household',work='shifts',nora='p0003',ivo='p0001'
const producers=new Set(['household-chore-actions','social-roommates','employers-and-workplaces',
  'work-shifts-and-pay','uw-course-timetable','housing','sports','daily-routine-planner','events-calendar'])
const date=(day:number)=>new Date(day*86400000).toISOString().slice(0,10)
export function liveSources(city:Connections,h:Home,r:Residents,phone:PhoneNetwork,clock:GameClock){
  const lead=()=>r.resolve('city',9000000001)
  const missing=()=>h.missed&&h.phase==='offered'&&h.inventory.books===nora
  function vacancy(){
    const s=city.state.data.employment
    return s&&s.absent==='p0054'&&!s.reserve&&s.available&&s.modules===3&&
      (s.phase==='vacancy'||s.phase==='offer')&&!city.state.data.work&&!city.state.data.custody?s:undefined
  }
  function current(f:Topic,t:number){
    if(f.source===household)return missing()&&f.revision===h.revision&&f.speaker===nora
    if(f.source===work){
      const s=vacancy()
      return !!s&&f.kind==='shift'&&f.speaker===lead()&&f.start===clock.boundary(date(s.day),840)&&t<f.start
    }
    if(producers.has(f.source)){
      const fact=r.fact(f.speaker,f.source,'chat/'+f.key) as Topic|undefined
      return !!fact&&fact.revision===f.revision&&!fact.resolved&&fact.evidence===f.evidence
    }
    return true
  }
  function answer(f:Topic,a:string):AnswerFacts{
    if(f.source===household&&a===ivo)return {late:true}
    return (r.fact(a,f.source,'answer/'+f.key) as AnswerFacts|undefined)??{}
  }
  // The existing workplace owns both transitions and the rate. Persist the
  // correlation key with that roster, never infer a booking from its phase.
  type Booked=Shift&{chatReservation?:string}
  function recover(key:string){
    const job=city.state.data.employment as Booked|undefined
    if(job&&unflushed.get(job)===key){
      if(!city.state.save())return
      unflushed.delete(job)
    }
    if(job?.chatReservation===key)return {key,status:'booked' as const,receipt:'shifts/'+key}
  }
  const till=english(fixed('shifts.wage.biryani-till'))
  const employer:Owner={recover,result(key,{reference}){
    const job=city.state.data.employment as Booked|undefined
    if(job?.chatReservation!==key)return
    // One skip can carry the roster past the booked day. Its till wages still say who worked.
    const worked=job.receipts.some(r=>'till/'+r.day===reference&&r.task===till&&!r.missed)
    if(reference!=='till/'+job.day)return worked?'completed':'missed'
    if(job.phase==='finished'){
      if(!worked)return 'missed'
      if(job.minute>=1320)return 'completed'
    }
    if(job.phase==='dismissed'||job.phase==='reserve')return job.minute>=855?'missed':'cancelled'
  },reserve({key,guest,host,terms:s,instant}){
    const job=vacancy() as Booked|undefined
    const changed={key,status:'changed' as const,receipt:'rejected/'+key}
    if(!job||guest!=='player'||host!==lead()||s.reference!=='till/'+job.day||instant>=s.start||
       s.start!==clock.boundary(date(job.day),840)||s.end!==clock.boundary(date(job.day),1320)||
       city.state.data.item||city.otherDuty?.()||city.crowd?.encounters.carrying!==undefined)return changed
    const page=()=>shiftPage(city.state,{day:job.day,minute:job.minute,here:false,busy:false,people:city.workers})
    const run=(id:string)=>{
      const p=page()
      for(const [label,field] of p.fields)if(field.key===id){p.choices.get(label)?.();break}
    }
    const before=job.phase
    if(job.phase==='vacancy')run('shifts.button.offer-to-cover')
    if(job.phase==='offer')run('shifts.button.accept-shift')
    if(job.phase!=='booked')return changed
    decided(city.state.data,before)
    job.chatReservation=key
    unflushed.set(job,key)
    return recover(key)
  }}
  function bind(s:Messaging){
    const off=s.attach(work,{...employer,current,answer,subscribe:()=>()=>{}})
    const pending=new Map<string,Set<string>>()
    function queue(id:string,source:string){
      const owners=pending.get(id)??new Set()
      owners.add(source);pending.set(id,owners)
    }
    const stop=r.subscribe(undefined,e=>{
      if(producers.has(e.producer))for(const id of e.ids)queue(id,e.producer)
    })
    // Existing owner records may predate installation or a lost chat write.
    for(const id of r.walletOwners()){
      const values=r.get(id)?.values
      if(!values)continue
      for(const k of Object.keys(values)){
        const [type,source,key]=JSON.parse(k)
        if(type==='fact'&&producers.has(source)&&/^chat[-/]/.test(key))queue(id,source)
      }
    }
    let last='',lastWork=''
    function update(){
      const t=clock.now().instant
      for(const [id,owners] of pending)for(const source of owners){
        for(const [k,entry] of r.facts(id,source)){
          const name=JSON.parse(k)[2],v=(entry as {value:unknown}).value
          if(name.startsWith('chat-roster/')){
            const batch=v as Roster
            if(!validRoster(batch)||batch.owner!==source)continue
            const event=JSON.stringify([source,batch.kind,batch.key,batch.revision])
            s.roster({producer:source,serial:s.serial(source)+1,expected:s.revision(),instant:t,event,batch})
          }else if(name.startsWith('chat/')){
            const fact=v as Topic
            if(validFact(fact,t)&&fact.speaker===id&&fact.source===source&&name==='chat/'+fact.key)s.publish(fact)
          }
        }
      }
      pending.clear()
      const key=[h.date,h.revision,h.phase,phone.revision()].join('/')
      if(last!==key){
        last=key
        const until=clock.boundary(date(h.date),1027)
        if(missing()&&t<until&&phone.contact(nora,ivo))s.publish({source:household,key:'books/'+h.date,revision:h.revision,
          speaker:nora,kind:'handoff',party:ivo,audience:[ivo],evidence:'books/'+h.revision,item:'the book pickup at 308 Lester Street',
          observed:clock.boundary(date(h.date),1022),until})
        s.refresh()
      }
      const shift=vacancy(),change=[shift?.day,shift?.absent,phone.revision()].join('/')
      if(lastWork!==change){
        lastWork=change
        const manager=lead()
        if(shift&&manager&&phone.contact(manager,'player')){
          const start=clock.boundary(date(shift.day),840)
          if(t<start)s.publish({kind:'shift',source:work,key:'till/'+shift.day,revision:1,evidence:'call-out/'+shift.absent,
            speaker:manager,audience:['player'],site:'Aunty’s Kitchen, University Shops Plaza',job:'biryani till',
            workers:[{id:'player',eligible:true,qualified:true,available:true,freeAt:t}],observed:t,start,until:start,
            end:clock.boundary(date(shift.day),1320)})
        }
        s.refresh()
      }
    }
    return {update,stop(){stop();off()}}
  }
  return {current,answer,bind}
}
