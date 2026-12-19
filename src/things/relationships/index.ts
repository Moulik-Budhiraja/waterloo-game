import {evaluate,type Context,type Decision} from './decisions.ts'
import {emptyBook,page,type Book,type Outcome} from './outcomes.ts'
export type {Outcome} from './outcomes.ts'
export type {Context,Decision} from './decisions.ts'
import type {Change,Residents,Edge} from '../resident-model/index.ts'

const M=Number.MAX_SAFE_INTEGER, week=10080
export const fields=['familiarity','liking','trust','interest','favours'] as const
type Field=typeof fields[number]
type Row=Edge & {anchor:number,last:number|null,credit:boolean,partner:boolean,revision:number}
type Data={frozen?:[string,number][],cursor:number,through:number,rows:[string,Row][],facts:string[],encounters:string[],books?:[string,Book][]}
const key=(a:string,b:string)=>JSON.stringify([a,b])
const valid=(v:unknown):v is string=>typeof v==='string'&&!!v.trim()
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
function check(ok:unknown):asserts ok{if(!ok)throw Error('Invalid relationship')}
export function add(field:Field,n:number,d:number){
  const low=field==='liking'||field==='trust'?-M:0
  check(fields.includes(field)&&Number.isSafeInteger(n)&&n>=low&&Number.isSafeInteger(d)&&(d>0?n<=M-d:n>=low-d))
  return n+d
}
function initial(anchor:number,e:Edge={met:false,familiarity:0,liking:0,trust:0,interest:0,favours:0}):Row{
  return {...e,anchor,last:null,credit:e.label==='friend'&&e.liking>=0&&e.trust>=0,partner:e.label==='partners',revision:0}
}
export function stage(e:Row){
  if(e.liking<=-4||e.trust<=-3)return 'rival'
  if(e.partner)return 'partner'
  if(e.familiarity>=5&&e.liking>=6&&e.trust>=4)return 'close friend'
  if(e.familiarity>=2&&e.liking>=3&&e.trust>=1||e.credit&&e.liking>=0&&e.trust>=0)return 'friend'
  return e.met&&e.familiarity>=1?'acquaintance':'stranger'
}
export function settle(e:Row,minute:number){
  check(natural(minute)&&minute>=e.anchor)
  const elapsed=minute-e.anchor,steps=(elapsed-elapsed%week)/week
  if(!steps)return e
  const out={...e,anchor:e.anchor+steps*week,credit:false}
  for(const f of fields)if(f!=='favours'){
    const n=Math.max(0,Math.abs(e[f])-steps)
    out[f]=n&&e[f]<0?-n:n
  }
  return out
}
export function accepts(raw:unknown):raw is Data{
  try{
    const d=raw as Data
    check(natural(d.cursor)&&natural(d.through)&&Array.isArray(d.rows))
    for(const list of [d.facts,d.encounters])check(Array.isArray(list)&&list.every(valid)&&new Set(list).size===list.length)
    const rows=new Map(d.rows)
    check(rows.size===d.rows.length&&d.rows.every(entry=>Array.isArray(entry)&&entry.length===2))
    for(const [k,e] of rows){
      const [a,b]=JSON.parse(k)
      check(valid(a)&&valid(b)&&a!==b&&key(a,b)===k&&natural(e.anchor)&&e.anchor<=d.cursor&&natural(e.revision))
      check(e.revision<=d.through&&(e.label===undefined||valid(e.label)))
      check(e.last===null||natural(e.last)&&e.last<=e.anchor)
      check([e.met,e.partner,e.credit].every(x=>typeof x==='boolean'))
      check(!e.credit||e.label==='friend'&&e.liking>=0&&e.trust>=0)
      check(!e.partner||rows.get(key(b,a))?.partner===true||e.label==='partners'&&!rows.has(key(b,a)))
      for(const f of fields)add(f,e[f],0)
    }
    const frozen=new Map(d.frozen)
    check(frozen.size===(d.frozen?.length??0))
    for(const [k,minute] of frozen){
      const [a,b]=JSON.parse(k)
      check(valid(a)&&valid(b)&&a!==b&&key(a,b)===k&&natural(minute)&&minute<=d.cursor)
      check((rows.get(k)?.anchor??0)<=minute)
      const reverse=frozen.get(key(b,a))
      check(reverse===undefined||reverse===minute)
    }
    const books=new Map(d.books)
    check(books.size===(d.books?.length??0))
    if(d.books)for(const [k,e] of rows)check(!e.favours||books.has(k))
    for(const [k,b] of books){
      check(natural(b.imported)&&Array.isArray(b.used)&&new Set(b.used).size===b.used.length&&b.used.every(i=>natural(i)&&i>0&&i<=b.imported))
      check(Array.isArray(b.debts)&&new Set(b.debts.map(x=>x.id)).size===b.debts.length)
      b.debts.forEach((x,i)=>check(valid(x.id)&&valid(x.owner)&&natural(x.ordinal)&&x.ordinal===b.imported+i+1&&
        (x.closed===undefined||['repay','forgive','redeem'].includes(x.closed))&&
        (x.loan===undefined?x.paid===undefined&&x.defaulted===undefined&&x.closed!=='repay':
          valid(x.loan)&&(x.paid===undefined||x.paid===true&&!!x.closed)&&(x.defaulted===undefined||x.defaulted===true)&&
          (x.closed!=='repay'||x.paid===true))))
      check(rows.get(k)?.favours===b.imported-b.used.length+b.debts.filter(x=>!x.closed).length)
    }
    return true
  }catch{return false}
}

type Compare=<T>(render:()=>T)=>T
export function relationships(r:Residents,saved?:Data,checkpoint=()=>{},qa?:{withoutProjection?:Compare}){
  const source=r.socialSource(),events=source.events
  check(!saved||accepts(saved))
  // Resident commits are the durable receipt journal. Rebuild from confirmed entries,
  // including when either checkpoint lagged or a sequence was reused after rollback.
  const base=new Map<string,Row>(),rows=new Map<string,Row>()
  const facts=new Set<string>(),encounters=new Set<string>(),books=new Map<string,Book>()
  type Edit={minute:number,sequence:number,delta:Partial<Record<Field,number>>,met?:boolean,direct?:boolean,
    ceiling?:number,absolute?:number,cool?:boolean,partner?:boolean,reset?:boolean,evidence?:string}
  type Trail={prior:Row,edits:Edit[]}
  const trails=new Map<string,Trail>(),evidence=new Map<string,Outcome>()
  const reports=new Map<string,Row>()
  let through=0,disposed=false
  // Only stored directions enter the indexes. Missing pairs share one immutable
  // empty view per minute, even when the population spans both cities.
  const outgoing=new Map<string,Set<string>>(),incoming=new Map<string,Set<string>>()
  const deaths=new Map<string,number>()
  function index(k:string){
    const [a,b]=JSON.parse(k)
    for(const [map,id] of [[outgoing,a],[incoming,b]] as const){
      if(!map.has(id))map.set(id,new Set())
      map.get(id)!.add(k)
    }
  }
  function adjacent(id:string){return new Set([...outgoing.get(id)??[],...incoming.get(id)??[]])}
  function seed(entries:Map<string,Edge>,minute:number){
    for(const [k,e] of entries)if(!base.has(k)){base.set(k,initial(minute,e));index(k)}
  }
  seed(new Map(source.ties),source.origin)
  const pair=(a:string,b:string)=>a!==b&&r.participant(a)&&r.participant(b)
  const absent=(id:string)=>id!=='player'&&r.current(id)?.absent
  function current(k:string,t:number){return settle(rows.get(k)??base.get(k)??initial(t),t)}
  function view(e:Row,frozenAt?:number){
    // Preserve the last living stage, but a historical partner is no longer active.
    return Object.freeze({...e,stage:stage(e),partner:e.partner&&frozenAt===undefined,
      frozenAt,tuple:Object.freeze(fields.map(f=>e[f]))})
  }
  let empty:ReturnType<typeof view>|undefined
  function read(a:string,b:string){
    if(disposed||!pair(a,b))return
    const minute=r.minute()
    if(!outgoing.get(a)?.size||!incoming.get(b)?.size){
      if(empty?.anchor!==minute)empty=view(initial(minute))
      return empty
    }
    if(absent(a)||absent(b))return
    const k=key(a,b),end=deaths.get(k)
    return view(current(k,end??minute),end)
  }
  function edit(row:Row,op:Edit){
    const e={...settle(row,op.minute)}
    for(const f of Object.keys(op.delta) as Field[])e[f]=add(f,e[f],op.delta[f]!)
    if(op.absolute!==undefined)e.trust=op.absolute
    if(op.ceiling!==undefined)e.trust=Math.min(op.ceiling,e.trust)
    if(op.cool)e.interest=Math.max(0,e.interest-2)
    if(op.reset)e.interest=0
    if(op.partner!==undefined)e.partner=op.partner
    e.met=op.met??e.met
    if(op.direct){e.anchor=op.minute;e.last=op.minute;e.met=true}
    if(e.liking<0||e.trust<0)e.credit=false
    e.revision=op.sequence
    return e
  }
  type Notice={sequence:number,minute:number,reasons:string[],changes:{from:string,to:string,old:string,new:string}[]}
  let notice:Notice
  function prepare(changes:Change[],minute:number,sequence:number,producer:string){
    check(!disposed&&sequence>through)
    const draft=new Map<string,Row>(),added=new Set<string>(),opened=new Set<string>()
    const ledger=new Map<string,Book>(),history=new Map<string,Trail>(),observed=new Map<string,Outcome>()
    const prior=new Map<string,Row>(),reasons:string[]=[]
    const get=(a:string,b:string)=>draft.get(key(a,b))??current(key(a,b),minute)
    function once(k:string){
      check(!facts.has(k)&&!added.has(k))
      added.add(k)
    }
    function book(a:string,b:string){
      const k=key(a,b)
      if(!ledger.has(k))ledger.set(k,structuredClone(books.get(k)??{...emptyBook(),imported:get(a,b).favours}))
      return ledger.get(k)!
    }
    function change(a:string,b:string,delta:Edit['delta'],options:Partial<Edit>={}){
      check(pair(a,b)&&!deaths.has(key(a,b)))
      const k=key(a,b),row=get(a,b),op={minute,sequence,delta,...options}
      if(!history.has(k)&&trails.has(k))history.set(k,structuredClone(trails.get(k)!))
      if(options.evidence&&!history.has(k))history.set(k,{prior:row,edits:[]})
      history.get(k)?.edits.push(op)
      draft.set(k,edit(row,op))
    }
    function opening(a:string,b:string,id:string){
      check(valid(id))
      const k=JSON.stringify([...([a,b].sort()),id])
      if(encounters.has(k)||opened.has(k))return
      opened.add(k)
      change(a,b,{familiarity:1},{direct:true})
      change(b,a,{familiarity:1},{direct:true})
    }
    function award(a:string,b:string,id:string,loan?:string){
      const d=book(b,a)
      check(!d.debts.some(x=>x.id===id||loan&&x.loan===loan))
      const ordinal=add('favours',d.imported,d.debts.length+1)
      d.debts.push({id,ordinal,owner:producer,...(loan?{loan}:{})})
      change(b,a,loan?{liking:2,trust:1,favours:1}:{liking:3,trust:2,favours:1})
      if(!loan)change(a,b,{liking:1})
    }
    function outcome(o:Outcome){
      const {actor:a,subject:b,kind,receipt}=o
      check(o.minute===minute&&valid(o.fact)&&valid(receipt)&&pair(a,b)&&(!('owner' in o)||o.owner===producer))
      once(key(producer,o.fact))
      reasons.push(kind)
      const pairId=JSON.stringify([a,b].sort())
      const ref=(tag:string,id:string)=>JSON.stringify([tag,pairId,id])
      const social=['warm','call','reply','visit','date'].includes(kind)
      let encounter=o.encounter
      if(kind==='reply'){
        check(valid(o.message)&&valid(o.response)&&o.message!==o.response)
        once(ref('reply',o.message))
        encounter=key(o.message,o.response)
      }
      if(kind==='opening')check(valid(encounter))
      if(social||kind==='move'||kind==='loan')encounter??=receipt
      if(encounter!==undefined&&o.identified!==false&&!['promise','miss','withdraw','cancel','identify','retract','warning'].includes(kind))opening(a,b,encounter)
      if(social)once(ref('social',encounter!))
      once(JSON.stringify(['receipt',producer,receipt,a,b,kind]))
      if(o.promise!==undefined)check(valid(o.promise))
      if(o.obligation!==undefined)check(valid(o.obligation))
      if(o.identified!==undefined)check(typeof o.identified==='boolean')
      if(o.evidence!==undefined)check(valid(o.evidence))
      const romance=()=>o.eligible===true&&o.related===false&&o.ages?.length===2&&
        o.ages.every(age=>natural(age)&&age>=18)&&o.consent?.length===2&&o.consent.every(v=>v===true)&&
        [a,b].every(id=>(r.get(id)?.age??18)>=18)&&!['parentOf','childOf'].includes(get(a,b).label??'')
      switch(kind){
        case 'neutral':case 'opening':break
        case 'call':case 'reply':case 'warm':{
          const day=ref('warm',String((minute-minute%1440)/1440))
          if(!facts.has(day)&&!added.has(day)){
            once(day);change(a,b,{liking:1});change(b,a,{liking:1})
          }
          break
        }
        case 'visit':case 'date':case 'flirt':{
          const eligible=kind!=='visit'&&romance()
          for(const [i,x,y] of [[0,a,b],[1,b,a]] as const){
            const interest=eligible&&o.interested?.[i]===true?(kind==='date'?2:1):0
            if(kind!=='flirt')change(x,y,{liking:2,trust:1,interest})
            else if(interest)change(x,y,{interest})
          }
          break
        }
        case 'agree':
          check(romance())
          for(const [x,y] of [[a,b],[b,a]]){
            const e=get(x,y)
            check(e.met&&!e.partner&&e.interest>=4&&e.liking>=3&&e.trust>=1)
            change(x,y,{},{partner:true})
          }
          break
        case 'breakup':
          check(get(a,b).partner&&get(b,a).partner)
          for(const [x,y] of [[a,b],[b,a]])change(x,y,{liking:-2},{partner:false,reset:true})
          break
        case 'promise':
          once(ref('promise',o.promise??receipt));change(b,a,{liking:1});break
        case 'cancel':case 'miss':case 'withdraw':
          check(valid(o.promise));once(ref('resolved',o.promise))
          if(kind!=='cancel')change(b,a,kind==='miss'?{liking:-3,trust:-2}:{liking:-1})
          break
        case 'help':case 'move':
          once(ref('resolved',o.promise??receipt))
          if(!o.obligation){award(a,b,receipt);break}
          // Returning help settles the existing obligation without issuing another.
        case 'redeem':case 'forgive':{
          check(valid(o.obligation))
          const d=book(a,b),debt=d.debts.find(x=>x.id===o.obligation)
          if(debt){check(!debt.closed);debt.closed=kind==='forgive'?'forgive':'redeem'}
          else{
            const [x,y,tag,i]=JSON.parse(o.obligation)
            check(x===a&&y===b&&tag==='import'&&natural(i)&&i>0&&i<=d.imported&&!d.used.includes(i))
            d.used.push(i)
          }
          change(a,b,{favours:-1})
          if(kind!=='forgive')change(b,a,{trust:1})
          break
        }
        case 'loan':
          check(valid(o.loan));award(a,b,receipt,o.loan);break
        case 'partial':case 'repay':case 'default':{
          check(valid(o.loan))
          const debt=book(b,a).debts.find(x=>x.loan===o.loan)
          check(debt&&debt.owner===producer&&!debt.paid)
          if(kind==='default'){
            check(!debt.defaulted);debt.defaulted=true;change(a,b,{liking:-2,trust:-3})
          }else if(kind==='repay'){
            debt.paid=true
            if(!debt.closed){debt.closed='repay';change(b,a,{favours:-1})}
            change(a,b,{liking:1,trust:2})
          }
          break
        }
        case 'apology':change(b,a,{liking:1},{absolute:0});break
        case 'warning':change(b,a,{},{absolute:-1});break
        case 'share':case 'handoff':change(b,a,{liking:1,trust:1});break
        case 'insult':change(b,a,{liking:-2,trust:-1});break
        case 'dog':case 'betrayal':case 'victim':case 'witness':case 'identify':case 'retract':{
          const id=key(b,o.evidence??receipt),k=key(b,a)
          let wrong=observed.get(id)??evidence.get(id)
          if(kind==='retract'||kind==='identify'){
            check(valid(o.evidence)&&wrong&&wrong.subject===b&&o.observer===b)
            if(kind==='retract'){
              check(wrong.actor===a&&wrong.identified===true)
              const trail=history.get(k)??structuredClone(trails.get(k))
              check(trail&&trail.edits.some(x=>x.evidence===id))
              trail.edits=trail.edits.filter(x=>x.evidence!==id)
              const rebuilt=trail.edits.reduce(edit,trail.prior)
              draft.set(k,{...settle(rebuilt,minute),revision:sequence})
              history.set(k,trail)
              observed.set(id,{...wrong,identified:false})
              break
            }
            check(wrong.identified===false&&o.identified===true)
          }else{
            check(!wrong)
            if(kind==='dog')once(JSON.stringify(['damage',b,o.dog,o.damage]))
            if(kind==='dog')check(valid(o.dog)&&valid(o.damage)&&o.ownerAtContact===b&&o.observer===b&&valid(o.evidence)&&typeof o.identified==='boolean')
            wrong=o
            if(o.identified===false){observed.set(id,o);break}
          }
          observed.set(id,{...wrong,actor:a,identified:true})
          prior.set(key(receipt,k),current(k,minute))
          if(o.victim!==undefined){
            check(pair(b,o.victim))
            const victim=key(b,o.victim)
            prior.set(key(receipt,victim),current(victim,minute))
          }
          const severity=wrong.kind==='victim'?2:wrong.kind==='witness'?1:3
          change(b,a,{liking:severity===1?-1:-2*severity,trust:-severity},{ceiling:-severity,cool:severity===3,evidence:id})
          break
        }
        default:check(false)
      }
    }
    // City lines precede their numeric deltas. Apply absolute assignments last.
    for(const c of [...changes].sort((a,b)=>Number(a.kind==='observation')-Number(b.kind==='observation'))){
      if(c.kind==='relationship'){
        if((producer==='household'||producer==='city')&&c.delta.familiarity===1){
          opening(c.id,c.to,JSON.stringify([producer,sequence]))
        }else{
          if(c.delta.favours){
            const d=book(c.id,c.to)
            check(!d.debts.length&&!d.used.length)
            d.imported=add('favours',d.imported,c.delta.favours)
          }
          const absolute=producer==='city'&&changes.some(x=>x.id===c.id&&x.kind==='observation'&&
            x.event==='conversation'&&['warning','apology'].includes(x.outcome))
          change(c.id,c.to,absolute?{...c.delta,trust:0}:c.delta,{met:c.met??true})
        }
      }else if(c.kind==='observation'&&producer==='city'){
        if(c.event==='incident'){
          const k=key(c.id,'player')
          prior.set(key(c.case!,k),current(k,minute))
          if(c.subject!==c.id){
            const victim=key(c.id,c.subject)
            prior.set(key(c.case!,victim),current(victim,minute))
          }
          change(c.id,'player',{liking:c.channel==='direct'?-4:-1})
        }else if(c.outcome==='warning'||c.outcome==='apology'){
          change(c.id,'player',{liking:c.outcome==='apology'?1:0},{absolute:c.outcome==='warning'?-1:0})
        }else if(['share','handoff'].includes(c.outcome))change(c.id,'player',{liking:1})
      }else if(c.kind==='commitment'&&c.key==='books'){
        const v=c.value as {phase:string,revision:number,date:number,previous:string,helper:string,expired:boolean}
        const id=JSON.stringify([producer,c.id,c.key,v.date,v.revision,'player'])
        if(facts.has(id)||added.has(id))continue
        once(id)
        if(v.phase==='agreed')change(c.id,'player',{liking:1})
        if(v.phase==='delivered'&&v.helper==='player')award('player',c.id,id)
        if(v.phase==='retry'&&['agreed','carrying'].includes(v.previous))
          change(c.id,'player',v.previous==='agreed'&&v.expired?{liking:-3,trust:-2}:{liking:-1})
      }else if(c.kind==='fact'){
        check(Array.isArray(c.value)&&c.value.length>0)
        const batch=c.value as Outcome[]
        // A specific wrong replaces the lesser incident penalty for the same observer.
        const severity=(o:Outcome)=>o.identified===false?0:
          o.kind==='dog'||o.kind==='betrayal'?3:o.kind==='victim'?2:o.kind==='witness'?1:0
        for(const o of batch){
          if(severity(o)&&batch.some(x=>x.receipt===o.receipt&&x.subject===o.subject&&x.actor===o.actor&&severity(x)>severity(o))){
            check(o.minute===minute&&valid(o.fact)&&(!o.owner||o.owner===producer))
            once(key(producer,o.fact))
          }else outcome(o)
        }
      }
    }
    const changeset=[...draft].map(([k,v])=>{
      const [from,to]=JSON.parse(k)
      return {from,to,old:stage(current(k,minute)),new:stage(v)}
    })
    return ()=>{
      for(const [k,v] of draft){rows.set(k,v);index(k)}
      for(const [k,v] of ledger)books.set(k,v)
      for(const [k,v] of history)trails.set(k,v)
      for(const [k,v] of observed)evidence.set(k,v)
      for(const [k,v] of prior)reports.set(k,v)
      for(const k of added)facts.add(k)
      for(const k of opened)encounters.add(k)
      through=sequence
      notice={minute,sequence,reasons:reasons.length?reasons:[producer],changes:changeset}
    }
  }
  for(const event of events){
    if(event.sequence<=through)continue
    if(event.social){
      // Without the city's matching receipt the observation remains pending.
      const pending=new Set(event.social.filter(c=>c.kind==='observation'&&c.case&&
        r.recall(c.id,{case:c.case}).some(m=>'pending' in m&&m.pending)).map(c=>c.id))
      prepare(event.social.filter(c=>!pending.has(c.id)),event.minute,event.sequence,event.producer)()
    }
    else{
      for(const [k,e] of Object.entries(source.legacy)){
        const [a,b]=JSON.parse(k)
        if(event.ids.includes(a)&&pair(a,b)){rows.set(k,initial(event.minute,e));index(k);if(e.favours)books.set(k,{...emptyBook(),imported:e.favours})}
      }
      through=event.sequence
    }
  }
  // Residents owns the durable death minute. Restore after journal replay so
  // facts committed before the death remain valid, even on the same minute.
  function freezeContacts(id:string,minute:number){
    const changes:Notice['changes']=[]
    for(const k of adjacent(id)){
      if((deaths.get(k)??Infinity)<=minute)continue
      deaths.set(k,minute)
      const [from,to]=JSON.parse(k),last=stage(current(k,minute))
      changes.push({from,to,old:last,new:last})
    }
    return changes
  }
  function restoreDeath(id:string){
    const minute=r.get(id)?.death
    if(minute!==undefined)return freezeContacts(id,minute)
    return []
  }
  for(const id of new Set([...outgoing.keys(),...incoming.keys()]))restoreDeath(id)
  const provider={seed,prepare,advance,edge(a:string,b:string){
    if(!pair(a,b))return
    const {anchor,last,credit,partner,revision,...edge}=current(key(a,b),deaths.get(key(a,b))??r.minute())
    return edge
  }}
  let detach=r.attachRelationships(provider)
  const off=r.subscribe(undefined,e=>{
    if(e.kinds.includes('death')){
      const changes=e.ids.flatMap(restoreDeath)
      if(changes.length){
        const previous=e.sequence===through?notice.changes:[]
        through=e.sequence
        notice={sequence:through,minute:e.minute,reasons:['death'],changes:[...previous,...changes]}
      }
    }
    if(e.sequence===through)checkpoint()
  })
  function apply(producer:string,serial:number,expected:Record<string,number>,outcomes:Outcome[]){
    if(disposed)return {status:'disposed'} as const
    if(!expected||!Array.isArray(outcomes)||!outcomes.length||outcomes.some(o=>!o||!pair(o.actor,o.subject)))return {status:'invalid'} as const
    const ids=[...new Set(outcomes.flatMap(o=>[o.actor,o.subject]))].filter(id=>id!=='player')
    if(ids.some(absent))return {status:'invalid'} as const
    return r.commit(producer,serial,expected,ids.map((id,i)=>({id,kind:'fact',provider:producer,version:1,
      key:i?'relationships/participant':'relationships/outcomes',value:i?serial:outcomes})),outcomes[0].actor)
  }
  function obligations(from:string,to:string,after:number|null,limit:number){
    check((after===null||natural(after))&&Number.isInteger(limit)&&limit>=1&&limit<=100)
    const e=read(from,to)
    if(!e)return []
    return page(books.get(key(from,to))??{...emptyBook(),imported:e.favours},from,to,after??0,limit)
  }
  function decide(kind:Decision,from:string,to:string|null,c:Context={}){
    const minute=r.minute()
    function view(id:string){
      const saved=c.receipt&&kind==='report'?reports.get(key(c.receipt,key(from,id))):undefined
      return saved?{...saved,stage:stage(saved)}:read(from,id)
    }
    const e=to===null?undefined:view(to),victim=c.victim?view(c.victim):undefined
    const invalid=disposed||!r.participant(from)||(to===null?kind!=='report':!e)||
      (c.victim!==undefined&&!victim)||[from,to,c.victim].some(id=>id&&(absent(id)||r.get(id)?.death!==undefined))
    const answer=invalid?{allowed:false,reason:'participant'}:evaluate(kind,c,e,victim)
    return {...answer,minute,revision:e?.revision??0,reverseRevision:to?read(to,from)?.revision??0:0,
      ...(victim?{victimRevision:victim.revision}:{})}
  }
  type Filter={id?:string,from?:string,to?:string}
  const releases=new Set<()=>void>(),watchers=new Map<(n:Notice)=>void,Filter|undefined>()
  function subscribe(filter:Filter|undefined,listener:(n:Notice & {ids:string[]})=>void){
    check(!disposed)
    function deliver(n:Notice){
      const changes=n.changes.filter(({from,to})=>(!filter?.id||[from,to].includes(filter.id))&&
        (!filter?.from||from===filter.from)&&(!filter?.to||to===filter.to))
      if(changes.length)listener(structuredClone({...n,changes,ids:[...new Set(changes.flatMap(x=>[x.from,x.to]))].sort()}))
    }
    const off=r.subscribe(undefined,e=>{if(e.sequence===through)deliver(notice)})
    watchers.set(deliver,filter)
    const release=()=>{off();watchers.delete(deliver);releases.delete(release)}
    releases.add(release)
    return release
  }
  function advance(before:number,minute:number){
    if(!watchers.size)return
    const changes:Notice['changes']=[]
    const watched=new Set<string>()
    for(const filter of watchers.values()){
      const keys=filter?.from&&filter.to?[key(filter.from,filter.to)]:
        filter?.from?outgoing.get(filter.from):filter?.to?incoming.get(filter.to):
        filter?.id?adjacent(filter.id):[...base.keys(),...rows.keys()]
      for(const k of keys??[])watched.add(k)
    }
    for(const k of watched){
      const e=rows.get(k)??base.get(k)
      if(!e||deaths.has(k))continue
      const a=settle(e,before),b=settle(e,minute)
      if(stage(a)===stage(b)&&fields.every(f=>a[f]===b[f]))continue
      const [from,to]=JSON.parse(k)
      changes.push({from,to,old:stage(a),new:stage(b)})
    }
    for(const fn of watchers.keys())try{fn({minute,sequence:through,reasons:['time'],changes})}catch{/* Independent observers. */}
  }
  function snapshot(){return [...new Map([...base,...rows]).keys()].sort().map(k=>{
    const [from,to]=JSON.parse(k)
    return {from,to,...read(from,to)}
  })}
  function contacts(from:string,filter:{stage?:string,met?:boolean,living?:boolean,outstanding?:boolean}={}){
    return [...outgoing.get(from)??[]].map(k=>JSON.parse(k)[1] as string).sort()
      .map(to=>({from,to,...read(from,to)})).filter(e=>e.stage&&(!filter.stage||filter.stage===e.stage)&&
      (filter.met===undefined||filter.met===e.met)&&(filter.outstanding===undefined||filter.outstanding===!!e.favours)&&
      (filter.living===undefined||filter.living===(r.get(e.to)?.death===undefined)))
  }
  if(qa)qa.withoutProjection=render=>{
    check(!disposed)
    detach()
    try{return render()}finally{detach=r.attachRelationships(provider)}
  }
  return {read,contacts,obligations,apply,decide,subscribe,snapshot,
    save:():Data=>structuredClone({cursor:r.minute(),through,frozen:[...deaths],books:[...books],rows:[...rows],facts:[...facts],encounters:[...encounters]}),
    acknowledge:(n:number)=>r.acknowledge(provider,n),
    stop(){if(!disposed){disposed=true;for(const release of releases)release();off();detach()}}}
}
export type Relationships=ReturnType<typeof relationships>
