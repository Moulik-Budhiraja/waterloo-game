import {accepts,Ledger,type Authorize,type Data,type Receipt} from './ledger.ts'
import {period,occurrences,eventId,type Command} from './accounts.ts'
import {check} from './prices.ts'
import type {GameClock,Participant} from '../game-clock/index.ts'
import {integer} from '../game-clock/calendar.ts'

export function accrue(l:Ledger,through:number,auth:Authorize){
  const results:Receipt[]=[]
  const producer='economy:periods'
  for(const {date,due,contract} of occurrences(l.book.plans,integer(through))){
    const s=l.book.plans.get(contract)!
    function post(op:Command['op']){
      const input:Command={producer,serial:(l.marks.get(producer)??0)+1,actor:s.agent,reason:contract,place:s.city,
        instant:due,op,expected:[s.debtor,s.creditor].map(id=>[id,l.positions.get(id)!.revision])}
      results.push(l.post({kind:'business',input},auth).receipt)
    }
    post({type:'period',value:{contract,date}})
    const invoice=eventId(s.creditor,JSON.stringify([contract,date]))
    const i=l.book.bills.get(invoice)
    if(s.mandate?.enabled&&i?.remaining){
      const credential=s.mandate.credential
      try{post({type:'pay',value:{invoice,source:s.debtor,cents:i.remaining,...(credential?{credential}:{})}})}
      catch(e){if(!(e instanceof Error&&['insufficient','unauthorized','invalid'].includes(e.message)))throw e}
    }
  }
  return results
}

type Draft={data:Data,from:number,next:number|null}
export function calendar(read:()=>Ledger,authorize:Authorize,commit:(l:Ledger,rows:Receipt[])=>void,live:()=>void,guard:()=>void){
  let clock:GameClock|undefined
  let pending:{ledger:Ledger,rows:Receipt[]}|undefined
  function publish(){
    if(!pending)return
    const p=pending;pending=undefined
    commit(p.ledger,p.rows)
  }
  function next(l:Ledger){
    let n=Infinity
    for(const s of l.book.plans.values()){
      const {date,due}=period(s,s.cursor)
      if(clock&&due<s.end){
        const local=clock.at(due)
        check(local.date===date&&due===(clock.resolve(date,s.minute)[0]??clock.boundary(date,s.minute)),'calendar')
      }
      if(due<s.end)n=Math.min(n,due)
    }
    return n===Infinity?null:n
  }
  function clockParticipant():Participant<Draft>{
    live()
    return {
      due:(_,through)=>{const t=next(read());return t!==null&&t<=through},
      snapshot(){live();guard();return {data:read().save(),from:read().sequence,next:next(read())}},
      nextBoundary(after,through,d){
        const t=d.next
        return t!==null&&t<=through&&t>after?{instant:t,id:'invoice'}:null
      },
      advance(_,through,d){
        if(d.next===null||through<d.next)return
        const l=new Ledger(d.data)
        accrue(l,through,authorize)
        d.data=l.save();d.next=next(l)
      },
      reduce(){},
      validate:d=>read().sequence===d.from&&accepts(d.data),
      commit(d){
        live();guard()
        const l=new Ledger(d.data)
        pending={ledger:l,rows:[...l.bySequence.values()].filter(r=>r.sequence>d.from)}
        // The clock rolls all participants back synchronously if a later commit fails.
        if(!clock)queueMicrotask(()=>{if(pending)publish()})
      },
      restore(){pending=undefined}
    }
  }
  function attachClock(game:GameClock){
    live();check(!clock,'duplicate')
    const off=game.participate('economy',clockParticipant())
    let stop:()=>void
    try{stop=game.subscribe('economy',m=>{if('reached' in m)publish()})}
    catch(e){off();throw e}
    clock=game
    return ()=>{if(clock===game){off();stop();clock=undefined}}
  }
  function advance(through:number){
    live()
    try{
      guard();check(!clock,'attached')
      const due=next(read())
      if(due===null||integer(through)<due)return {status:'idle',receipts:[]}
      const l=new Ledger(read().save()),rows=accrue(l,through,authorize)
      commit(l,rows)
      return {status:'committed',receipts:structuredClone(rows)}
    }catch(e){return {status:(e as Error).message}}
  }
  return {clockParticipant,attachClock,advance,now:()=>clock?.now().instant,active:()=>!!clock}
}
