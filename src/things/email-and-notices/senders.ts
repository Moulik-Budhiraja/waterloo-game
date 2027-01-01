import type {Save} from '../../city-state.ts'
import {instant} from '../game-clock/owners.ts'
import {iso} from '../game-clock/calendar.ts'
import type {Journal,Notice} from './journal.ts'
import type {Provider} from './mailbox.ts'
import type {Fact} from './facts.ts'

const day=1440,rooms=['MC 2054','MC 2065'] as const
const occurrence=(n:Notice)=>n.serial+'/'+n.at
const from=(log:Journal,f:Fact)=>log.find(n=>occurrence(n)===f.occurrence)
type Owner={data:()=>Save,now:()=>number}

/** The elective: the room on enrolment, then the move when the first class starts. */
export function course({data,now}:Owner):Provider&{next():number}{
  const log=()=>(data().notices??[]).filter(n=>n.kind==='enrolled'||n.kind==='enrolled-earlier')
  return {
    categories:['course'],
    replay(){
      const facts:Fact[]=[]
      for(const n of log()){
        const start=instant(n.first),base={authority:'learning',occurrence:occurrence(n),purpose:'room',recipient:'player',
          category:'course',course:'paths',start,end:instant(n.first+80)} as const
        const moved=n.at>=n.first
        if(n.kind==='enrolled')facts.push({...base,revision:1,effective:instant(n.at),room:rooms[moved?1:0]})
        if(!moved&&now()>=start)facts.push({...base,revision:facts.at(-1)?.occurrence===base.occurrence?2:1,
          effective:start,room:rooms[1],previous:rooms[0]})
      }
      return facts
    },
    status:f=>from(log(),f)&&{state:'open',route:'timetable'},
    /** When the next move is due, if one is. */
    next:()=>Math.min(Infinity,...log().filter(n=>n.at<n.first).map(n=>instant(n.first)).filter(t=>t>now()))
  }
}

const employer='Aunty’s Kitchen',site='University Shops Plaza'
/** The kitchen: an interview, a job and each request to cover a shift. */
export function shifts({data,now}:Owner):Provider{
  const log=()=>data().notices??[]
  return {
    categories:['interview','hire','cover'],
    replay:()=>log().flatMap((n):Fact[]=>{
      const base={authority:'shifts',occurrence:occurrence(n),recipient:'player',revision:1,effective:instant(n.at),employer,site} as const
      const today=Math.floor(n.at/day)
      if(n.kind==='interview')return [{...base,purpose:'interview',category:'interview',role:'kitchen',application:iso(today)+'/'+n.serial}]
      if(n.kind==='hired')return [{...base,purpose:'hire',category:'hire',role:'kitchen',cents:1800,lessons:3}]
      if(n.kind==='cover')return [{...base,purpose:'cover',category:'cover',role:'till',cents:n.lead?2100:1800,lead:n.lead,
        start:instant(today*day+840),end:instant(today*day+1320),until:instant(today*day+855)}]
      return []
    }),
    // The roster decides. A letter never reopens what it has closed.
    status(f){
      const notices=log(),n=from(notices,f),s=data().employment
      if(!n||!s)return
      const latest=notices.filter(other=>other.kind===n.kind).at(-1)===n
      if(n.kind==='interview')return latest&&s.phase==='interview'?{state:'open',route:'shifts'}:{state:'done'}
      if(n.kind==='hired')return latest&&s.phase==='training'?{state:'open',route:'shifts'}:{state:'done'}
      if(n.kind!=='cover')return
      if(n.answer)return {state:n.answer}
      return latest&&s.phase==='offer'&&f.category==='cover'&&now()<f.until?{state:'open',route:'shifts'}:{state:'expired'}
    }
  }
}
