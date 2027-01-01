import {consumers,type Attachment,type ConsumerName,type Consumer} from './consumers.ts'
import {arrived,register,terms,fromTopic,display,type Offer,type Terms,type Travel,type Action,type Decision,type Owner,type Attendance} from './plans.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {assigned,channelKey,distinct,member,natural,renew,text,validRoster,type Channel,type Roster} from './channels.ts'
import {accepts,draftQuestion,legs,pair,question,recipient,threadOf,type Intent,type Leg,type Line,type State,type Turn} from './state.ts'
import {answer,due,eligible,factKey,invitation,opening,priority,quarter,urgent,validFact,type AnswerFacts,type Topic} from './topics.ts'
import {admitWords,compose,type Phrase} from './voice.ts'
export {accepts,pair,channelKey}

export const id='messaging-backend'
const player='player',minute=60000
type Stamp={producer:string,event:string,serial:number,expected:number,instant:number}
export type Command=Stamp&{actor:string,to:string,attachment?:Attachment,offer?:Offer,decision?:Decision,plan?:number,guest?:string,intent?:'preference'|'location'|'collection'|'note'|'answer'|'decline'|'clarify',body?:string,parent?:number,message?:number,audience?:string[]}
type Notice={type:string,actor:string,message:number,instant:number}
export type Access=Travel&{audit?:(read:(inspect?:(actor:string,delivered?:number,read?:number)=>void)=>{rows:number,direct:number,bodies:number,unread:number})=>void,held?:(actor:string)=>boolean,online?:(actor:string)=>boolean,authorised?:(actor:string)=>boolean,
  busy?:(actor:string,instant:number)=>boolean,place?:(actor:string,to:string,instant:number)=>string|undefined,
  collection?:(actor:string,to:string,instant:number)=>string|undefined,
  current?:(fact:Topic,instant:number)=>boolean,answer?:(fact:Topic,actor:string,instant:number)=>AnswerFacts,
  interest?:(actor:string)=>number|undefined,stress?:(actor:string,instant:number)=>boolean}
type Source=Owner&{
  match?:(key:string,a:string,b:string)=>boolean
  matchLabels?:(actor:string)=>ReadonlyMap<string,string>|undefined
  introduction?:(key:string,actor:string)=>boolean
  preference?:(actor:string)=>string|undefined
  unmatch?:(key:string,actor:string)=>void
  // Whether a text this owner answers for may reach one of these two from the other.
  adults?:(a:string,b:string)=>boolean
  current:(fact:Topic,t:number)=>boolean,answer?:Access['answer'],
  subscribe:(publish:(fact:Topic)=>void)=>()=>void}
type Result={status:string,receipt?:State['receipts'][number]}
const canonical=(v:unknown):unknown=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?
  Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1).map(([k,x])=>[k,canonical(x)])):v

export function messaging(clock:GameClock,r:Residents,social:Relationships,phone:PhoneNetwork,
  access:Access={},saved?:State,checkpoint=()=>{},locked=()=>false){
  if(saved&&!accepts(saved))throw Error('Invalid conversation history')
  const d:State=structuredClone({cursor:clock.now().instant,revision:0,lines:[],drafts:[],receipts:[],turns:[],
    groups:[],plans:[],effects:[],topics:[],voices:{},...saved})
  const listeners=new Map<string,Set<(n:Notice)=>void>>(),cleanup:(()=>void)[]=[],watched=new Set<string>()
  const pending=new Set<Line>(),work=new Set<Leg>(),outbox=new Set<Line>(),owner=new Map<Leg,Line>()
  const totals=new Map<string,number>(),counts=new Map<string,number>()
  const channels=new Map(d.groups.map(g=>[channelKey(g),g]))
  const timed=new Set<Channel>()
  function trackIntervals(g:Channel){
    if(!g.closed&&g.members.some(m=>(m.start??0)>d.cursor||(m.end??0)>d.cursor))timed.add(g)
    else timed.delete(g)
  }
  for(const g of channels.values())trackIntervals(g)
  const facts=new Map(d.topics.map((o,i)=>[factKey(o.fact),i]))
  const awake=new Set<number>(),sources=new Map<string,Source>()
  const expiring=new Set<number>()
  let nextExpiry=Infinity
  function trackExpiry(i:number){
    const o=d.topics[i]
    if(o.retired||o.fact.resolved||o.fact.until<=d.cursor)return
    expiring.add(i);nextExpiry=Math.min(nextExpiry,o.fact.until)
  }
  const marks=new Map(d.receipts.map(v=>[v.producer,v.serial])),events=new Map(d.receipts.map(v=>[v.event,v]))
  let disposed=false,busy=false,dirty=false,changed=false
  const notices:Notice[]=[],apps=consumers()
  const now=()=>clock.now().instant
  const auth=(a:string)=>!disposed&&!locked()&&(access.authorised?.(a)??true)
  const person=(a:string)=>a===player||!!r.get(a)&&!r.current(a)?.absent
  const allowed=(a:string,b:string)=>!!phone.self(a)&&!!phone.contact(a,b)&&phone.available(a,b)
  function granted(g:Channel|Roster){
    return g.kind!=='match'||!!sources.get(g.owner)?.match?.(g.key,g.members[0].id,g.members[1].id)
  }
  function membership(group:string,a:string){
    const g=channels.get(group)
    if(g&&granted(g))return member(g,a,d.cursor)
  }
  const countKey=(a:string,to:string,interval?:number)=>JSON.stringify([a,to,interval])
  const topicOf=(l:Line)=>l.topic===undefined?undefined:d.topics[l.topic].fact
  const agenda=register(d,r,social,clock,access,(p,who,type)=>{
    const l=d.lines[p.id-1]
    for(const a of who)if(visible(l,a))emit(type,l,a)
    const provider=agenda.owners.get(p.terms.owner)
    // A subscriber failure must not roll back a confirmed reservation.
    try{provider?.changed?.(structuredClone(p),d.cursor)}catch{/* The owner can recover by key. */}
  },(p,guest)=>{
    const l=d.lines[p.id-1],s=p.terms
    const fact:Topic={kind:'attendance',plan:p.id,guest,speaker:p.host,source:id,key:JSON.stringify([p.id,guest]),
      ...(l.legs?{group:l.to}:{}),audience:[guest],place:s.place,start:s.start,until:s.cutoff,observed:d.cursor,
      evidence:'waiting/'+p.id,revision:1}
    const i=d.topics.length
    d.topics.push({fact,due:due(fact)});facts.set(factKey(fact),i);trackExpiry(i);awake.add(i)
  })
  function current(i:number){
    const o=d.topics[i],f=o.fact
    if(f.kind==='attendance'&&f.plan){
      const p=agenda.plans.get(f.plan)
      if(!p||!agenda.canAsk(p,f.guest))return false
    }
    return !o.retired&&!f.resolved&&d.cursor<f.until&&(sources.get(f.source)?.current(f,d.cursor)??access.current?.(f,d.cursor)??true)
  }
  function scoped(g:string,a:string,b:string,from?:number,to?:number){
    const writer=membership(g,a),reader=membership(g,b)
    return a!==b&&!!writer?.post&&!!reader?.read&&(from===undefined||writer.interval===from)&&
      (to===undefined||reader.interval===to)&&phone.available(a,b)&&!!phone.self(a)&&!!phone.self(b)
  }
  const authorised=(l:Line,x:Leg)=>l.legs?scoped(l.to,l.from,x.to,l.interval,x.interval):allowed(l.from,x.to)
  function visible(l:Line,a:string){
    const x=recipient(l,a)
    if(l.legs){
      const g=channels.get(l.to)
      if(g?.kind==='match'&&g.closed)return l.from===a||x?.read!==undefined
      const m=membership(l.to,a)
      if(!m?.read||m.interval!==(l.from===a?l.interval:x?.interval))return false
    }
    return l.from===a||x?.delivered!==undefined
  }
  function count(l:Line,x:Leg,n:number){
    const k=countKey(x.to,l.legs?l.to:l.from,x.interval)
    counts.set(k,(counts.get(k)??0)+n)
    if(!l.legs||membership(l.to,x.to)?.interval===x.interval)totals.set(x.to,(totals.get(x.to)??0)+n)
  }
  function emit(type:string,l:Line|undefined,actor:string){
    changed=true
    if(listeners.has(actor)||apps.active())notices.push({type,message:l?.id??0,actor,instant:d.cursor})
  }
  function mutate<T>(fn:()=>T){
    busy=true
    try{
      const result=fn()
      if(changed){
        // A reply, decline, topic expiry or roster change can retire the question.
        // Temporary service loss alone must not discard an unsent answer.
        d.drafts=d.drafts.filter(v=>v.parent===undefined||draftQuestion(d,v.actor,v.to,v.parent,channels.get(v.to)))
        d.revision++;changed=false;checkpoint()
      }
      for(const n of notices.splice(0)){
        const a=n.actor,l=d.lines[n.message-1]
        if(!auth(a))continue
        try{
          if(n.type==='notification'&&visible(l,a))apps.pushPreview(a,l.id,l.body,l.attachment)
          if(n.type==='planChanged'||n.type==='attendanceChanged'){
            const view=plan(a,n.message)
            if(view)apps.client('personal-agenda',a)?.changed?.(a,view)
          }
        }catch{/* An unavailable app does not undo a delivery. */}
        for(const fn of [...listeners.get(a)??[]])if(listeners.get(a)?.has(fn)){
          try{fn({...n})}catch{/* Isolate app listeners. */}
        }
      }
      return result
    }finally{busy=false}
  }
  function watch(a:string){
    if(watched.has(a))return
    watched.add(a)
    cleanup.push(phone.subscribe(a,(e:{type:string})=>{
      if(e.type==='contactsChanged'&&!busy)refresh()
      else dirty=true
    }))
  }
  function online(a:string){
    return (access.online?.(a)??true)&&(a!==player||!!phone.status()?.allowed.includes('sms'))
  }
  // A group capability is private to this service. Validate it before every
  // leg, then admit the local SMS without a dial target or callback grant.
  function leg(a:string,l:Line,kind:string,other=''){
    if(!online(a))return false
    if(a!==player)return true
    const device=phone.status()?.id
    if(!device)return false
    const req={actor:player as 'player',device,channel:l.attachment?'mms' as const:'sms' as const,bytes:0,event:[id,l.id,kind,a,other].join(':')}
    if(phone.can(req)!=='ok')return false
    const h=phone.admit(req)
    if(typeof h==='string')return String(h)==='duplicate'
    try{return phone.complete(h)}finally{phone.release(h)}
  }
  function score(l:Line){
    if(!l.parent)return
    const subject=d.lines[l.parent-1].from,x=recipient(l,subject)
    if(x?.delivered===undefined)return
    const key=id+':'+l.parent+(l.legs?':'+l.from:'')
    const ids=[l.from,subject].filter(a=>a!==player)
    const at=Math.floor(x.delivered/minute)
    if(!r.serial(key)&&ids.every(person)&&r.minute()===at){
      social.apply(key,1,Object.fromEntries(ids.map(a=>[a,r.get(a)!.revision])),[{
        kind:'reply',minute:at,actor:l.from,subject,message:id+':'+l.parent,response:id+':'+l.id,
        encounter:key,receipt:key,fact:key}])
    }
    if(r.serial(key)){x.credited=true;outbox.delete(l)}
  }
  function fail(l:Line){
    pending.delete(l);l.closed='failed'
    for(const x of legs(l))x.closed='failed'
    emit('failed',l,l.from)
  }
  // The plan a text is about: one it offers, acts on or answers.
  const about=(l:Line)=>l.offer??(l.action?agenda.plans.get(l.action.id)?.terms:l.parent?d.lines[l.parent-1].offer:undefined)
  // Owners attach after their conversations are restored. Until then nobody
  // can answer, deliver or retire a social invitation on their behalf, and
  // whatever was said about one waits for them. Shifts and chores stand without
  // an owner's permission.
  const unattached=(o?:Offer&{kind?:Terms['kind']},until=o?.deadline??o?.start??0)=>!!o?.owner&&o.owner!==id&&(o.kind??'social')==='social'&&
    !sources.has(o.owner)&&d.cursor<until
  // A partner's own words, and a question about somebody's date, are only
  // theirs to send while the owner says the two are still together.
  function voucher(f?:Topic){
    const owner=f?.kind==='attention'||f?.kind==='parting'?f.source:
      f?.kind==='attendance'&&f.plan?agenda.plans.get(f.plan)?.terms.owner:undefined
    return owner===id?undefined:owner
  }
  const unvouched=(f?:Topic)=>{const owner=voucher(f);return owner!==undefined&&!sources.has(owner)}
  function awaitingOwner(l:Line){
    const g=channels.get(l.to)
    return unvouched(topicOf(l))||g?.kind==='match'&&!g.closed&&!sources.has(g.owner)||unattached(about(l),l.offer?undefined:Infinity)
  }
  function transmit(l:Line){
    if(awaitingOwner(l))return
    if(!person(l.from))return
    const f=topicOf(l)
    if(l.sent===undefined&&l.offer&&(d.cursor>=l.offer.deadline||agenda.staleChange(l.action)))return fail(l)
    const allowedNow=l.sent===undefined&&f&&!l.parent?new Set(destination(f)?.ids):undefined
    if(l.sent===undefined&&(l.intent==='collection'&&!access.collection?.(l.to,l.from,d.cursor)||
      l.topic!==undefined&&!current(l.topic)))return fail(l)
    // The original author is mandatory until admission. Losing that route
    // while queued must not turn a directed answer into a note to others.
    if(l.sent===undefined&&l.legs&&l.parent){
      const author=d.lines[l.parent-1].from,route=recipient(l,author)
      if(!person(author))return
      if(!route||route.closed||!authorised(l,route))return fail(l)
    }
    // An answer may outlive the question it settles, but not either person's age.
    const adults=sources.get(voucher(f)??about(l)?.owner??'')?.adults
    const ready:Leg[]=[]
    let waiting=false
    for(const x of legs(l)){
      if(x.closed||x.seen!==undefined)continue
      if(!person(x.to)){waiting=true;continue}
      const offer=l.offer??(l.action?agenda.plans.get(l.action.id)?.terms:undefined)
      const host=l.offer?l.from:l.action?agenda.plans.get(l.action.id)?.host:undefined
      if(!authorised(l,x)||l.attachment&&(!apps.permits(l.from,l.attachment)||!apps.permits(x.to,l.attachment))||offer&&host&&!agenda.authorized(offer,host,l.offer?x.to:l.action!.guest)||allowedNow&&!allowedNow.has(x.to)||
        x.delivered===undefined&&(adults?.(l.from,x.to)===false||!l.parent&&voucher(f)&&!current(l.topic!))){
        if(x.delivered===undefined){x.closed='failed';emit('failed',l,l.from)}
        continue
      }
      ready.push(x)
    }
    if(l.sent===undefined){
      if(!ready.length){
        if(!waiting){pending.delete(l);l.closed='failed'}
        return
      }
      if(!auth(l.from)||!leg(l.from,l,'send'))return
      if(l.words&&!admitWords(d.voices,l.words))return fail(l)
      l.sent=d.cursor;agenda.admit(l);emit('sent',l,l.from)
    }
    const delivered:Leg[]=[]
    for(const x of ready){
      if(x.delivered===undefined){
        if(!leg(x.to,l,'deliver')){waiting=true;continue}
        x.delivered=d.cursor;count(l,x,1)
        for(const a of [l.from,x.to])emit('delivered',l,a)
        delivered.push(x)
        if(l.parent&&d.lines[l.parent-1].from===x.to){outbox.add(l);score(l)}
        if(l.offer)access.prepare?.(x.to,l.offer,d.cursor)
        agenda.delivered(l,x.to)
        if(x.to!==player)enqueue(l,x)
      }
      if(x.read!==undefined&&x.seen===undefined){
        if(!online(l.from)||!online(x.to)||!leg(x.to,l,'ack',x.to)||!leg(l.from,l,'receipt',x.to)){waiting=true;continue}
        x.seen=d.cursor;emit('read',l,l.from)
      }
    }
    for(const type of ['unread','notification'])for(const x of delivered)emit(type,l,x.to)
    if(waiting){
      for(const x of legs(l))if(!x.closed&&x.delivered===undefined)watch(x.to)
      pending.add(l)
    }
    else pending.delete(l)
  }
  // A group notice is dormant until its shared read window. Keep a single
  // timer, even for a city-wide announcement.
  const dormant=new Map<number,Set<Line>>()
  function enqueue(l:Line,x:Leg){
    if(l.legs&&l.intent!=='preference'&&!l.parent&&!l.offer&&!invitation(topicOf(l))&&x.read===undefined){
      const at=quarter(x.delivered!)
      if(at>d.cursor){
        let list=dormant.get(at)
        if(!list)dormant.set(at,list=new Set())
        list.add(l);return
      }
    }
    work.add(x);owner.set(x,l)
  }
  function finish(x:Leg){
    x.finished=true;work.delete(x);owner.delete(x);changed=true
  }
  function create(from:string,to:string,intent:Intent,body:string,ids:string[],parent?:number,topic?:number,phrase?:Phrase,offer?:Terms,action?:Action,attachment?:Attachment){
    const l:Line={from,to,intent,body,created:d.cursor,id:d.lines.length+1}
    if(parent){l.parent=parent;finish(recipient(d.lines[parent-1],from)!)}
    if(topic!==undefined){
      l.topic=topic
      if(!parent)offer??=fromTopic(d.topics[topic].fact,ids.length,d.cursor)
    }
    if(attachment)l.attachment={...attachment}
    if(offer)l.offer=offer
    if(action)l.action=action
    if(channels.has(to)){
      l.interval=membership(to,from)!.interval
      l.legs=ids.slice().sort().map(a=>({to:a,interval:membership(to,a)!.interval}))
    }
    if(phrase){
      const p=r.get(from)!
      const interest=access.interest?.(from)??p.personality.interest
      const stress=access.stress?.(from,d.cursor)??!!p.values[JSON.stringify(['mood','stress'])]
      const {key,variant,body}=compose(d.voices,{speaker:from,interest,stress},phrase)
      l.words={key,variant};l.body=body
      const langs=p.languages.map(s=>s==='English'?'en':s)
      l.language=langs.find(k=>ids.every(a=>languages(a).includes(k)))??langs[0]
    }
    watch(from)
    if(!l.legs)for(const a of ids)watch(a)
    d.lines.push(l);emit('threadChanged',l,from);pending.add(l);transmit(l)
    return l.id
  }
  function languages(a:string){
    return (r.get(a)?.languages??['en']).map(k=>k==='English'?'en':k)
  }
  function expose(l:Line,x:Leg){
    if(x.read!==undefined)return
    x.read=d.cursor;count(l,x,-1);emit('read',l,x.to)
    if(!question(l))finish(x)
    transmit(l)
  }
  function occupied(a:string,t:number){
    if(access.held?.(a)||phone.busy(a)||!person(a)||!phone.self(a)||!auth(a))return true
    if(access.busy)return access.busy(a,t)
    const p=r.get(a),activity=r.current(a)?.activity
    const m=clock.at(t).minuteOfDay,absolute=Math.floor(t/minute)
    if(p?.conditions.some(c=>c.start<=absolute&&(c.end===null||absolute<c.end)&&/custody|incapacitated|combat/.test(c.key)))return true
    if(activity&&/break/i.test(activity.reason))return false
    return !!(p?.shift&&((m>=p.shift[0]&&m<p.shift[1])||m+1440<p.shift[1]))||
      !!activity&&/sleep|drive|combat|custody|incapacitated|class|shift/i.test(activity.reason)
  }
  function windowAt(t:number){
    const local=clock.at(t)
    return local.minuteOfDay>=420&&local.minuteOfDay<1380?t:clock.nextOccurrence(local.date,420,t)??Infinity
  }
  function free(a:string,t:number,f?:Topic){
    return (urgent(f,t)||windowAt(t)===t)&&!occupied(a,t)
  }
  function destination(f:Topic){
    const a=f.speaker,group='group' in f?f.group:undefined
    const kind=group&&channels.get(group)?.kind
    if(f.kind==='floor'&&kind!=='floor'||f.kind==='room'&&kind!=='class'||f.kind==='practice'&&kind!=='team'||
      f.kind==='shift'&&kind&&kind!=='staff'&&kind!=='workplace'||f.kind==='dishes'&&group&&kind!=='household')return
    const candidates=eligible(f).filter(b=>person(b)&&phone.available(a,b))
    const socialGate=(b:string)=>f.kind!=='social'||social.decide('text',a,b,{reachable:true,topic:true}).allowed
    if(f.kind==='dishes'){
      const home=r.get(a)?.household
      if(!home||f.responsible&&f.responsible!==player&&!r.members(home).includes(f.responsible))return
    }
    if(group&&!(f.kind==='dishes'&&f.responsible)){
      // A reciprocal match is itself the request for an invitation.
      const matched=kind==='match'&&channels.get(group)!.owner===f.source
      const ids=candidates.filter(b=>scoped(group,a,b)&&(matched||socialGate(b)))
      if(ids.length)return {to:group,ids}
      if(f.kind!=='shift'&&f.kind!=='social')return
    }
    const ids=candidates.filter(b=>allowed(a,b)&&socialGate(b))
    if(f.kind==='social')ids.sort((b,c)=>{
      const x=social.read(a,b)!,y=social.read(a,c)!
      return y.liking-x.liking||y.trust-x.trust||(b<c?-1:1)
    })
    if(ids.length)return {to:ids[0],ids:ids.slice(0,1)}
  }
  function offered(i:number){
    const o=d.topics[i],f=o.fact
    if(!current(i)||o.due>d.cursor||o.sent||unvouched(f))return
    const dest=destination(f),phrase=opening(f,d.cursor,clock)
    if(!dest||!phrase)return
    if((f.kind==='social'||f.kind==='dishes')&&f.offer){
      const s=fromTopic(f,dest.ids.length,d.cursor)
      if(!s||!dest.ids.every(a=>agenda.authorized(s,f.speaker,a)))return
    }
    if(f.kind==='social'&&d.topics.some(v=>{
      if(!v.sent||v.fact.kind!=='social')return false
      const l=d.lines[v.sent-1]
      return !l.closed&&(l.from===f.speaker||l.to===dest.to)&&clock.at(l.created).dayKey===clock.at(d.cursor).dayKey
    }))return
    return {...dest,phrase}
  }
  function singleHelper(l:Line,f:Topic){
    if(!l.legs||!(f.kind==='shift'||f.kind==='dishes'&&!f.responsible))return
    // A shared request needs one volunteer. Do not expose anyone's schedule
    // in the reply. A withdrawal before completion changes this choice.
    const candidates=l.legs.flatMap(x=>{
      if(x.delivered===undefined||x.closed||!authorised(l,x)||!scoped(l.to,x.to,l.from,x.interval,l.interval))return []
      const a=sources.get(f.source)?.answer?.(f,x.to,d.cursor)??access.answer?.(f,x.to,d.cursor)??{}
      const worker=f.kind==='shift'?f.workers.find(w=>w.id===x.to):undefined
      if(x.to===player||l.language&&!languages(x.to).includes(l.language)&&!a.understands)return []
      const at=a.freeAt??worker?.freeAt??x.delivered
      return a.willing===false||a.conflict||a.understands===false||at>=f.until?[]:[{id:x.to,at}]
    })
    return candidates.sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1))[0]?.id
  }
  function decision(l:Line,from:string){
    const p=agenda.plans.get(l.id),f=topicOf(l)
    if(!p)return
    const a=f?sources.get(f.source)?.answer?.(f,from,d.cursor)??access.answer?.(f,from,d.cursor)??{}:
      agenda.owners.get(p.terms.owner)?.consider?.(from,p.host,structuredClone(p.terms))??{}
    if(l.language&&!languages(from).includes(l.language)&&!a.understands)return
    return agenda.decide(p,from,a,!!l.legs)
  }
  function duration(l:Line,x:Leg){
    if(l.offer&&typeof decision(l,x.to)==='object')return 3604
    return l.offer||!l.parent&&invitation(topicOf(l))?600:734
  }
  function respondTo(l:Line,x:Leg){
    const from=x.to,to=l.legs?l.to:l.from,t=d.cursor,f=topicOf(l)
    if(!(l.legs?scoped(to,from,l.from,x.interval,l.interval):allowed(from,l.from)))return
    if(l.topic!==undefined&&!current(l.topic))return
    if(l.action?.decision==='cancel'){
      const p=agenda.plans.get(l.action.id),v=p&&agenda.seat(p,l.action.guest)
      if(p&&v?.status==='booked'&&v.cancelBy===l.from&&p.terms.cutoff>t&&agenda.authorized(p.terms,p.host,v.guest)){
        create(from,to,'cancel','',[l.from],undefined,undefined,{purpose:'cancel',detail:p.terms.activity},undefined,
          {...l.action,decision:'agreeCancel'})
      }
      return
    }
    if(l.offer){
      if(f?.kind==='shift'&&l.legs&&(singleHelper(l,f)!==from||
        agenda.plans.get(l.id)?.seats.some(v=>['booked','pending'].includes(v.status))))return
      const result=decision(l,from)
      if(!result)return
      const offer=typeof result==='object'?result:undefined
      const choice=typeof result==='object'?'counter':result
      const purpose=choice==='counter'?'counter':choice==='accept'?'yes':'no'
      create(from,to,purpose,'',[l.from],l.id,offer?undefined:l.topic,
        {purpose,detail:offer?display(offer,clock):l.offer.activity},offer,{id:l.id,guest:from,decision:choice})
      return
    }
    if(f){
      const a=sources.get(f.source)?.answer?.(f,from,t)??access.answer?.(f,from,t)??{}
      if(l.language&&!languages(from).includes(l.language)&&!a.understands)return
      if(l.legs&&(f.kind==='shift'||f.kind==='dishes'&&!f.responsible)){
        if(singleHelper(l,f)!==from||d.lines.some(row=>row.parent===l.id&&row.intent==='yes'&&!row.closed))return
        if(f.kind==='dishes'){
          create(from,to,'yes','',[l.from],l.id,l.topic,{purpose:'yes',detail:'the washing up'})
          return
        }
      }
      const scores=social.read(from,l.from)
      const likes=!!scores&&scores.trust>=0&&scores.stage!=='rival'&&(scores.liking>=2||!!l.legs)
      const phrase=answer(f,a,t,clock,likes)
      if(phrase)create(from,to,phrase.purpose,'',[l.from],l.id,l.topic,phrase)
    }else{
      if(l.intent==='preference'){
        const g=channels.get(to)
        if(g?.kind!=='match')return
        const activity=sources.get(g.owner)?.preference?.(from)
        create(from,to,activity?'answer':'decline',activity?'I like '+activity+'.':'I’d rather keep that private.',[l.from],l.id)
        return
      }
      const point=l.intent==='collection'?access.collection?.(from,to,t):access.place?.(from,to,t)
      if(l.intent==='collection'&&!point)return
      create(from,to,'answer',point?(l.intent==='collection'?'I have the books by the glass doors at '+point+'.':'I’m at '+point+'.'):'I’d rather keep my location private.',[l.from],l.id)
    }
  }
  function readAt(l:Line,x:Leg){
    const f=topicOf(l),t=x.delivered!
    return l.legs&&l.intent!=='preference'&&!l.parent&&!l.offer&&!invitation(f)&&!x.read?windowAt(quarter(t)):t
  }
  function relevant(turn:Turn){
    if(occupied(turn.actor,d.cursor))return false
    if(turn.opening!==undefined)return !!offered(turn.opening)
    const l=d.lines[turn.message-1],x=recipient(l,turn.actor)!
    return !x.finished&&authorised(l,x)&&!awaitingOwner(l)
  }
  // A written message waiting for signal holds up the next one. A message
  // whose owner is missing may never go, so it holds up nothing.
  const unsent=(actor:string)=>[...pending].some(l=>l.from===actor&&l.words&&l.sent===undefined&&!awaitingOwner(l))
  function schedule(){
    const active=new Set<string>()
    d.turns=d.turns.filter(turn=>{
      if(!relevant(turn)){changed=true;return false}
      active.add(turn.actor);return true
    })
    const choices:{actor:string,rank:number,expires:number,created:number,key:string,turn:Turn}[]=[]
    for(const x of work){
      const l=owner.get(x)!,actor=x.to
      if(awaitingOwner(l))continue
      if(!authorised(l,x)){
        if(person(l.from)&&person(actor))finish(x)
        continue
      }
      const f=topicOf(l)
      if(active.has(actor)||readAt(l,x)>d.cursor||!free(actor,d.cursor,f))continue
      if(question(l)&&unsent(actor))continue
      const wait=x.read!==undefined?duration(l,x):l.offer||!l.parent&&invitation(f)?918:1034
      choices.push({actor,rank:2,expires:f?.until??Infinity,created:l.created,key:String(l.id),
        turn:{actor,message:l.id,due:d.cursor+wait}})
    }
    for(const i of awake){
      const o=d.topics[i],f=o.fact,actor=f.speaker
      if(unvouched(f))continue
      if(!current(i)||o.sent){
        awake.delete(i)
        if(!o.sent){o.retired=true;changed=true}
        continue
      }
      if(o.due>d.cursor||active.has(actor)||!free(actor,d.cursor,f)||f.kind==='social'&&unattached(f.offer))continue
      if(!offered(i)){
        if(f.kind==='social'){o.retired=true;awake.delete(i);changed=true}
        continue
      }
      if(unsent(actor))continue
      choices.push({actor,rank:priority(f),expires:f.until,created:f.observed,key:factKey(f),
        turn:{actor,message:0,opening:i,start:d.cursor,stage:'reserved',due:d.cursor+250}})
    }
    choices.sort((a,b)=>a.rank-b.rank||a.expires-b.expires||a.created-b.created||(a.key<b.key?-1:a.key>b.key?1:a.actor<b.actor?-1:1))
    for(const {actor,turn} of choices)if(!active.has(actor)){
      d.turns.push(turn);changed=true;active.add(actor)
    }
  }
  function advance(t:number){
    move(t)
    for(const turn of [...d.turns]){
      if(turn.due>t||!relevant(turn))continue
      if(turn.opening!==undefined){
        const i=turn.opening,o=d.topics[i],f=o.fact,long=invitation(f)
        if(turn.stage==='reserved'){turn.stage='typing';turn.due=turn.start!+(long?3103:1068)}
        else if(turn.stage==='typing'){turn.stage='ready';turn.due=turn.start!+(long?3604:2052)}
        else{
          const {to,ids,phrase}=offered(i)!
          o.sent=create(f.speaker,to,phrase.purpose,'',ids,undefined,i,phrase)
          awake.delete(i)
        }
        changed=true
      }else{
        const l=d.lines[turn.message-1],x=recipient(l,turn.actor)!
        if(x.read===undefined){
          expose(l,x)
          if(!x.finished)turn.due=t+duration(l,x)
        }else{
          respondTo(l,x);finish(x)
        }
      }
    }
    schedule()
  }
  // Replay committed boundaries only. The owner's clock has already checked
  // cancellation, interruption and rollback before any external write here.
  function boundary(t:number){
    let next=nextExpiry
    for(const at of agenda.boundaries())next=Math.min(next,at)
    for(const at of dormant.keys())next=Math.min(next,at)
    for(const turn of d.turns)next=Math.min(next,turn.due)
    const active=new Set(d.turns.map(v=>v.actor))
    function consider(actor:string,at:number,f?:Topic){
      if(f&&f.until>t)next=Math.min(next,f.until)
      if(active.has(actor))return
      if(at>t){next=Math.min(next,at);return}
      const start=windowAt(t)
      if(!urgent(f,t)&&start>t){
        next=Math.min(next,start)
        if(f?.kind==='shift')next=Math.min(next,f.start-60*minute)
      }else if(occupied(actor,t))next=Math.min(next,t-t%minute+minute)
    }
    for(const i of awake){
      const o=d.topics[i]
      consider(o.fact.speaker,o.due,o.fact)
    }
    for(const x of work){
      const l=owner.get(x)!
      consider(x.to,readAt(l,x),topicOf(l))
    }
    for(const g of timed)for(const m of g.members){
      if(m.start&&m.start>t)next=Math.min(next,m.start)
      if(m.end&&m.end>t)next=Math.min(next,m.end)
    }
    return next
  }
  function reconcile(){
    agenda.tick()
    for(const l of [...pending])transmit(l)
    for(const l of outbox)score(l)
    for(const i of expiring){
      const o=d.topics[i]
      if(!o.sent||o.retired||unvouched(o.fact)||current(i))continue
      o.retired=true
      expiring.delete(i)
      const l=d.lines[o.sent-1]
      for(const a of [l.from,...legs(l).map(v=>v.to)])if(visible(l,a))emit('threadChanged',l,a)
    }
    schedule()
  }
  function move(t:number){
    const old=d.cursor
    d.cursor=t
    agenda.tick()
    for(const [at,list] of dormant)if(at<=t){
      dormant.delete(at)
      for(const l of list)for(const x of legs(l))if(x.delivered!==undefined&&!x.finished&&x.to!==player)enqueue(l,x)
    }
    if(nextExpiry<=t){
      nextExpiry=Infinity
      for(const i of expiring){
        const o=d.topics[i]
        if(o.retired||o.fact.until<=t){
          expiring.delete(i)
          if(o.sent){
            const l=d.lines[o.sent-1]
            if(l.sent===undefined&&!l.closed)fail(l)
            else for(const a of [l.from,...legs(l).map(x=>x.to)])if(visible(l,a))emit('threadChanged',l,a)
          }
        }else nextExpiry=Math.min(nextExpiry,o.fact.until)
      }
    }
    for(const g of timed)for(const m of g.members){
      if(!m.enrolled||m.left||g.closed||assigned(m,old)===assigned(m,t))continue
      const key=channelKey(g)
      if(assigned(m,old)&&!assigned(m,t)){
        totals.set(m.id,(totals.get(m.id)??0)-(counts.get(countKey(m.id,key,m.interval))??0))
        d.drafts=d.drafts.filter(v=>v.actor!==m.id||v.to!==key)
        emit('threadChanged',undefined,m.id)
      }else if(!assigned(m,old)&&assigned(m,t))emit('threadChanged',undefined,m.id)
    }
    for(const g of timed)trackIntervals(g)
  }
  function drive(target:number){
    if(target<d.cursor)return
    while(d.turns.length||awake.size||work.size||agenda.active.size||dormant.size||timed.size){
      const next=boundary(d.cursor)
      if(next>target||next<=d.cursor)break
      advance(next)
    }
    if(d.cursor!==target)move(target)
  }
  function refresh(){
    if(disposed||busy||locked()||now()<d.cursor)return
    dirty=false
    mutate(()=>{drive(now());reconcile()})
  }
  function transact(op:string,c:Stamp,check:()=>string|undefined,run:()=>number):Result{
    if(disposed)return {status:'disposed'}
    if(busy||locked()||now()<d.cursor)return {status:'unavailable'}
    if(!c||![c.producer,c.event].every(text)||!natural(c.serial)||!c.serial||!natural(c.expected)||!natural(c.instant))return {status:'invalid'}
    const {producer,event,serial}=c
    let key:string
    // Keep v1 direct-command receipt bytes stable across the group upgrade.
    try{key=JSON.stringify([op,JSON.stringify(canonical(c))])}catch{return {status:'invalid'}}
    const prior=events.get(event)
    if(prior)return prior.key===key?{status:'duplicate',receipt:{...prior}}:{status:'invalid'}
    if(serial!==(marks.get(producer)??0)+1||!natural(d.revision+1))return {status:'invalid'}
    if(c.expected!==d.revision||c.instant!==now())return {status:'stale'}
    const error=check()
    if(error)return {status:error}
    return mutate(()=>{
      d.cursor=c.instant
      const message=run()
      changed=true;schedule()
      const receipt={event,serial,producer,key,message,revision:d.revision+1}
      events.set(event,receipt);marks.set(producer,serial);d.receipts.push(receipt)
      return {status:'committed',receipt:{...receipt}}
    })
  }
  function roster(c:Stamp&{batch:Roster}){
    return transact('roster',c,()=>{
      const g=c.batch
      if(!validRoster(g)||c.producer!==g.owner||g.members.some(m=>!r.participant(m.id)))return 'invalid'
      const old=channels.get(channelKey(g))
      if(g.kind==='match'&&(old?(!g.closed||old.members.some((m,i)=>m.id!==g.members[i].id)):g.closed||!granted(g)))return 'invalid'
      if(old?.closed||g.revision!==(old?.revision??0)+1)return 'stale'
    },()=>{
      const key=channelKey(c.batch),old=channels.get(key),g=renew(c.batch,old)
      if(old)timed.delete(old)
      trackIntervals(g)
      channels.set(key,g)
      if(old)d.groups[d.groups.indexOf(old)]=g
      else d.groups.push(g)
      groupChanged(key,old,g)
      return 0
    })
  }
  function groupChanged(key:string,old:Channel|undefined,g:Channel){
    if(!old){
      for(const m of g.members)emit('threadChanged',undefined,m.id)
      reconcile();return
    }
    for(const a of new Set([...old.members,...g.members].map(m=>m.id))){
      const prev=member(old,a,d.cursor),next=member(g,a,d.cursor)
      if(prev?.interval!==next?.interval){
        if(prev)totals.set(a,(totals.get(a)??0)-(counts.get(countKey(a,key,prev.interval))??0))
        d.drafts=d.drafts.filter(v=>v.actor!==a||v.to!==key)
      }
      emit('threadChanged',undefined,a)
    }
    reconcile()
  }
  function enrol(c:Command,join:boolean){
    return transact(join?'join':'leave',c,()=>{
      if(!auth(c.actor)||c.actor!==player)return 'unavailable'
      const g=channels.get(c.to),m=g?.members.find(m=>m.id===c.actor)
      if(!g||g.kind==='match'||g.closed||!m||!assigned(m,c.instant)||join===!!member(g,c.actor,c.instant)||!natural(g.sequence+1))return 'invalid'
    },()=>{
      const g=channels.get(c.to)!,old=structuredClone(g),m=g.members.find(m=>m.id===c.actor)!
      m.enrolled=join;m.interval=++g.sequence
      if(join)delete m.left
      else m.left=true
      groupChanged(c.to,old,g)
      return 0
    })
  }
  function topic(c:Stamp&{fact:Topic}){
    return transact('topic',c,()=>{
      const f=c.fact
      if(!validFact(f,c.instant)||
        (f.kind==='social'||f.kind==='dishes')&&f.offer&&!fromTopic(f,f.audience.length,c.instant)||f.source!==c.producer||f.speaker===player||!r.participant(f.speaker)||
        f.audience.some(a=>!r.participant(a)))return 'invalid'
      const old=facts.get(factKey(f))
      if(old!==undefined&&d.topics[old].fact.revision>=f.revision)return 'stale'
    },()=>{
      const fact=structuredClone(c.fact),k=factKey(fact),old=facts.get(k),i=d.topics.length
      if(old!==undefined){
        awake.delete(old);expiring.delete(old);d.topics[old].retired=true
        const prior=d.topics[old].sent
        if(prior){
          const l=d.lines[prior-1]
          if(l.sent===undefined&&!l.closed)fail(l)
          for(const a of [l.from,...legs(l).map(x=>x.to)])if(visible(l,a))emit('threadChanged',l,a)
        }
      }
      d.topics.push({fact,due:due(fact)})
      facts.set(k,i);trackExpiry(i)
      if(!fact.resolved)awake.add(i)
      watch(fact.speaker)
      return 0
    })
  }
  function publish(fact:Topic){
    const producer=fact.source,serial=(marks.get(producer)??0)+1
    return topic({producer,serial,expected:d.revision,event:JSON.stringify([producer,fact.key,fact.revision]),instant:now(),fact})
  }
  function attach(name:string,source:Source){
    if(disposed||sources.has(name)||!text(name))throw Error('Unavailable topic owner')
    sources.set(name,source);agenda.owners.set(name,source)
    let off:()=>void
    try{off=source.subscribe(f=>{if(sources.get(name)===source&&name===f.source)publish(f)})}
    catch(error){sources.delete(name);agenda.owners.delete(name);throw error}
    if(name==='dating-and-romance'){
      // Restore counts only once, after the grant owner can validate them.
      for(const [key,g] of channels)if(g.kind==='match'&&!g.closed&&granted(g))
        for(const m of g.members)totals.set(m.id,(totals.get(m.id)??0)+(counts.get(countKey(m.id,key,m.interval))??0))
      refresh()
    }else if(agenda.active.size)refresh()
    const remove=()=>{if(sources.get(name)===source){
      if(name==='dating-and-romance')for(const [key,g] of channels)if(g.kind==='match'&&!g.closed)
        for(const m of g.members)totals.set(m.id,Math.max(0,(totals.get(m.id)??0)-(counts.get(countKey(m.id,key,m.interval))??0)))
      sources.delete(name);agenda.owners.delete(name);off()
    }}
    cleanup.push(remove)
    return remove
  }
  function audience(group:string,from:string,limit?:string[],parent?:Line){
    const g=channels.get(group)
    if(!g)return allowed(from,group)?[group]:[]
    if(g.kind==='match'&&limit&&(limit.length!==1||!g.members.some(m=>m.id===limit[0]&&m.id!==from)))return []
    const ids=limit??(parent?[parent.from]:g.members.map(m=>m.id))
    if(parent&&!ids.includes(parent.from))return []
    const eligible=ids.filter(a=>scoped(group,from,a)&&(!parent||visible(parent,a)))
    return parent&&!eligible.includes(parent.from)?[]:eligible
  }
  function plan(a:string,id:number){
    const p=agenda.plans.get(id),l=d.lines[id-1]
    if(p&&auth(a)&&visible(l,a)&&(a===p.host||agenda.authorized(p.terms,p.host,a)))return agenda.view(p,a)
  }
  function attendance(c:Stamp&Attendance){
    return transact('attendance',c,()=>agenda.attend(c,c.producer)?undefined:'invalid',()=>{agenda.settle(c);return c.plan})
  }
  function replaceDraft(actor:string,to:string,body:string,parent?:number){
    d.drafts=d.drafts.filter(x=>x.actor!==actor||x.to!==to||x.parent!==parent)
    d.drafts.push(parent===undefined?{actor,to,body}:{actor,to,body,parent})
  }
  function draftError(actor:string,to:string,parent:number|undefined,instant:number){
    const l=parent===undefined?undefined:draftQuestion(d,actor,to,parent,channels.get(to),instant)
    if(parent!==undefined&&(!l||!visible(l,actor)||l.topic!==undefined&&!current(l.topic)))return 'invalid' as const
    if(!audience(to,actor,undefined,l).length)return 'unavailable' as const
  }
  // Local composer edits are snapshots, not replayable producer events.
  function editDraft({actor,to,body,parent,expected,instant}:{actor:string,to:string,body:string,parent?:number,expected:number,instant:number}):Result{
    if(disposed)return {status:'disposed'}
    if(busy||actor!==player||!auth(actor)||now()<d.cursor)return {status:'unavailable'}
    if(!text(to)||to===actor||typeof body!=='string'||!natural(instant)||!natural(d.revision+1))return {status:'invalid'}
    if(expected!==d.revision||instant!==now())return {status:'stale'}
    const error=draftError(actor,to,parent,instant)
    if(error)return {status:error}
    return mutate(()=>{
      d.cursor=instant
      replaceDraft(actor,to,body,parent)
      changed=true;schedule()
      return {status:'committed'}
    })
  }
  function command(op:'draft'|'send'|'cancel'|'read'|'respond',c:Command):Result{
    if(disposed)return {status:'disposed'}
    if(!c||!['send','draft','cancel','read','respond'].includes(op))return {status:'invalid'}
    if(!auth(c.actor))return {status:'unavailable'}
    const {actor:a,to:b,intent='note',body=''}=c
    const l=d.lines[(c.message??0)-1],parent=d.lines[(c.parent??0)-1],group=channels.get(b)
    let ids:string[]=[],offer:Terms|undefined,action:Action|undefined
    const p=agenda.plans.get(c.plan??c.parent??0)
    return transact(op,c,()=>{
      if(![a,b].every(text)||a===b||typeof body!=='string'||Object.keys(c).some(k=>!['actor','to','producer','event','serial','expected','instant','intent','body','parent','message','audience','offer','decision','plan','guest','attachment'].includes(k))||
        c.audience!==undefined&&(!group||!distinct(c.audience)||!c.audience.length||!['send','respond'].includes(op))||
        c.parent!==undefined&&(!natural(c.parent)||op!=='respond'&&op!=='draft')||c.message!==undefined&&(!natural(c.message)||!['read','cancel'].includes(op)))return 'invalid'
      if(c.attachment!==undefined&&(op!=='send'||intent!=='note'||c.offer||c.decision||!c.attachment||
        !apps.permits(a,c.attachment)))return 'invalid'
      if(c.decision!==undefined&&(!text(c.decision)||c.plan!==undefined&&!natural(c.plan)))return 'invalid'
      if(c.offer!==undefined&&op!=='send'||c.decision!==undefined&&!['respond','send'].includes(op)||
        (c.guest!==undefined||c.plan!==undefined)&&!c.decision)return 'invalid'
      if(group?.kind==='match'&&(c.attachment||c.offer&&c.offer.owner!=='dating-and-romance'))return 'invalid'
      if(op==='draft'&&c.parent!==undefined){
        if(c.decision||c.offer)return 'invalid'
        return draftError(a,b,c.parent,c.instant)
      }
      if(op==='read'){
        const x=l&&recipient(l,a)
        if(!x||x.read!==undefined||!visible(l,a)||(l.legs?l.to:l.from)!==b)return 'invalid'
      }else if(op==='cancel'){
        if(!l||l.from!==a||l.to!==b||l.sent!==undefined||l.closed||!visible(l,a))return 'invalid'
      }else{
        ids=audience(b,a,c.audience,parent)
        if(c.attachment)ids=ids.filter(a=>apps.permits(a,c.attachment!))
        if(!ids.length)return 'unavailable'
        if(c.decision){
          const decision=c.decision
          if(!p||!plan(a,p.id)||c.audience||body||c.intent||c.offer)return 'invalid'
          const original=d.lines[p.id-1],guest=p.host===a?c.guest:a
          if(!guest||!text(guest)||!agenda.authorized(p.terms,p.host,guest))return 'unavailable'
          const peer=p.host===a?guest:p.host
          if(b!==(original.legs?original.to:peer)||!ids.includes(peer)||!visible(original,peer))return 'unavailable'
          ids=[peer]
          const v=agenda.seat(p,guest)
          if(op==='respond'){
            if(parent!==original||!['accept','decline','counter'].includes(decision)||v||p.host===a||
              recipient(parent,a)?.read===undefined||recipient(parent,a)?.finished||
              d.cursor>=p.terms.deadline||agenda.staleChange(parent.action)||parent.topic!==undefined&&!current(parent.topic))return 'invalid'
            if(decision==='counter'){
              offer=agenda.later(p,a,d.cursor)
              if(!offer)return 'unavailable'
            }
          }else{
            if(!v||v.status!=='booked'||p.terms.kind!=='social'||d.cursor>=p.terms.cutoff||
              !['withdraw','delay','cancel','agreeCancel','ask','change'].includes(decision)||
              decision==='ask'&&(a!==p.host||!agenda.canAsk(p,guest))||decision==='agreeCancel'&&v.cancelBy!==peer||
              decision==='cancel'&&v.cancelBy)return 'invalid'
            if(decision==='change'){
              if(hasPendingChange(a,p.id,guest))return 'unavailable'
              offer=agenda.later(p,a,d.cursor)
              if(!offer)return 'unavailable'
            }
          }
          action={id:p.id,guest,decision}
          return
        }
        if(c.offer!==undefined){
          if(a!==player||body||c.intent||!c.offer)return 'invalid'
          offer=terms(c.offer,ids.length,c.instant)
          if(!offer||ids.some(other=>!agenda.authorized(offer!,a,other)))return 'invalid'
          return
        }
        if(op==='respond'){
          const x=parent&&recipient(parent,a)
          if(x?.read===undefined||x.finished||parent.offer&&(d.cursor>=parent.offer.deadline||agenda.staleChange(parent.action))||
            parent.topic!==undefined&&!current(parent.topic)||!visible(parent,a)||(parent.legs?parent.to:parent.from)!==b||!question(parent)||
            !['answer','decline','clarify'].includes(intent)||intent==='answer'&&!text(body))return 'invalid'
        }else if(intent==='preference'){
          if(group?.kind!=='match'||body||c.attachment)return 'invalid'
        }else if(!['note','location','collection'].includes(intent)||group&&intent!=='note')return 'invalid'
        if(op==='send'&&(intent==='note'&&!text(body)&&!c.attachment||intent==='collection'&&!access.collection?.(b,a,c.instant)))return 'invalid'
        if(op==='send'&&a!==player&&(!free(a,c.instant)||ids.some(to=>!social.decide('text',a,to,{reachable:true,topic:intent!=='note'}).allowed)))return 'unavailable'
      }
    },()=>{
      if(op==='read'){expose(l,recipient(l,a)!);return l.id}
      if(op==='cancel'){pending.delete(l);l.closed='cancelled';emit('threadChanged',l,a);return l.id}
      if(op==='draft'){replaceDraft(a,b,body,c.parent);return 0}
      if(intent==='note'&&body.trim())
        d.drafts=d.drafts.filter(x=>x.actor!==a||x.to!==b||x.parent!==undefined||x.body!==body)
      if(action){
        const purpose={accept:'yes',decline:'no',ask:'attendance',delay:'delay',counter:'counter',
          cancel:'cancel',agreeCancel:'cancel',change:'counter',withdraw:'withdraw'} as const
        const words={accept:'Yes, I’m in.',decline:'I can’t make it.',ask:'I’m at '+p!.terms.place+'. Are you still coming?',
          delay:'I’m running late.',counter:'How about ',change:'Could we switch to ',withdraw:'I can’t make it after all.',
          cancel:'Should we cancel?',agreeCancel:'Yes, let’s cancel.'}
        return create(a,b,purpose[action.decision],words[action.decision]+(offer?display(offer,clock)+'?':''),ids,c.parent,
          offer?undefined:parent?.topic,undefined,offer,action)
      }
      if(offer)return create(a,b,'invite','Join me for '+display(offer,clock)+'?',ids,undefined,undefined,undefined,offer)
      const words={preference:'What do you like to do?',location:'Where are you?',collection:'Where should I pick up the books?',note:body.trim()?body:c.attachment?.kind==='location'?'Shared location':'Photo',answer:body,
        decline:parent?.topic===undefined?'I’d rather not say.':'I can’t do that.',clarify:parent?.topic===undefined?'Which place do you mean?':'Could you tell me more?'}
      return create(a,b,intent,words[intent],ids,c.parent,parent?.topic,undefined,undefined,undefined,c.attachment)
    })
  }
  function project(a:string,l:Line){
    const own=a===l.from,x=recipient(l,a)
    const outgoing=own?legs(l).filter(v=>!v.closed):[]
    function latest(key:'delivered'|'seen'){
      if(!outgoing.length)return
      let last=0
      for(const v of outgoing){
        const value=v[key]
        if(value===undefined)return
        last=Math.max(last,value)
      }
      return last
    }
    const delivered=own?latest('delivered'):x?.delivered
    const read=own?latest('seen'):x?.read
    const status:'failed'|'cancelled'|'queued'|'sent'|'delivered'|'read'=l.closed??(own&&!outgoing.length?'failed':read!==undefined?'read':delivered!==undefined?'delivered':l.sent!==undefined?'sent':'queued')
    const typing=own&&d.turns.some(t=>t.message===l.id&&recipient(l,t.actor)?.seen!==undefined&&online(t.actor)&&online(a))
    return {id:l.id,from:l.from,to:l.to,body:l.body,intent:l.intent,created:l.created,parent:l.parent,sent:l.sent,
      attachment:l.attachment&&apps.permits(a,l.attachment)?{...l.attachment}:undefined,
      plan:l.offer?plan(a,l.id):undefined,action:l.action?.decision,
      language:l.language,delivered,read,thread:threadOf(l),typing,status,
      current:agenda.staleChange(l.action)&&!agenda.plans.get(l.id)?.seats.length?false:l.topic===undefined?undefined:current(l.topic),
      author:l.from===player?'You':r.known(a,l.from)?.name??(l.legs?'Group member':'Former contact')}
  }
  function queuedOffer(l:Line,a:string,instant:number){
    return l.from===a&&l.sent===undefined&&!l.closed&&l.offer&&l.offer.deadline>instant&&
      !agenda.staleChange(l.action)&&visible(l,a)
  }
  function hasPendingChange(a:string,original:number,guest:string){
    const p=agenda.plans.get(original)
    if(!auth(a)||!p||a!==p.host&&a!==guest||agenda.seat(p,guest)?.status!=='booked'||!visible(d.lines[original-1],a))return false
    const instant=now()
    const matches=(l:Line)=>l.action?.decision==='change'&&l.action.id===original&&l.action.guest===guest
    for(const l of pending)if(matches(l)&&queuedOffer(l,a,instant))return true
    for(const proposal of agenda.active){
      if(!proposal.hold||proposal.terms.deadline<=instant)continue
      const l=d.lines[proposal.id-1]
      if(matches(l)&&visible(l,a)&&legs(l).some(x=>!x.closed))return true
    }
    return false
  }
  function hasActivePlan(a:string,thread:string){
    if(!auth(a))return false
    // Sender-side admission creates the plan. Until then only the sender can
    // see the queued offer, and pending also includes sent lines awaiting receipts.
    const instant=now()
    for(const l of pending)if(queuedOffer(l,a,instant)&&threadOf(l)===thread)return true
    // The invitation can be outside the displayed 50 lines. Project only active
    // plans in this thread, with the same visibility and seat scope as history.
    for(const p of agenda.active){
      if(threadOf(d.lines[p.id-1])!==thread)continue
      const view=plan(a,p.id)
      if(view?.hold||view?.seats.some(v=>v.status==='booked'))return true
    }
    return false
  }
  function hasOlder(a:string,thread:string,beforeId:number){
    return auth(a)&&d.lines.some(l=>l.id<beforeId&&threadOf(l)===thread&&visible(l,a))
  }
  function history(a:string,thread:string,before:number|null=null){
    if(!auth(a))return []
    return d.lines.filter(l=>threadOf(l)===thread&&visible(l,a)&&(!before||l.id<before)).slice(-50).map(l=>project(a,l))
  }
  function matchLabels(a:string){
    return auth(a)?sources.get('dating-and-romance')?.matchLabels?.(a):undefined
  }
  function groups(a:string){
    if(!auth(a))return []
    const labels=matchLabels(a)
    return [...channels].flatMap(([key,g])=>{
      const m=g.members.find(v=>v.id===a)
      if(!m||g.closed||!granted(g)||!assigned(m,d.cursor))return []
      const joined=!!membership(key,a)
      return [{key,name:labels?.get(key)??g.label,kind:g.kind,joined,post:joined&&m.post&&audience(key,a).length>0,
        unread:joined?counts.get(countKey(a,key,m.interval))??0:0}]
    })
  }
  function latestThreads(a:string,before:number|null=null){
    const latest=new Map<string,Line>()
    if(auth(a))for(const l of d.lines)if(visible(l,a))latest.set(l.legs||l.from===a?l.to:l.from,l)
    return [...latest].filter(([,l])=>!before||l.id<before).sort((x,y)=>y[1].id-x[1].id)
  }
  function threadRow(a:string,to:string,labels:ReadonlyMap<string,string>|undefined){
    return {peer:to,name:labels?.get(to)??channels.get(to)?.label??phone.contact(a,to)?.name??r.known(a,to)?.name??'Former contact',
      unread:counts.get(countKey(a,to,membership(to,a)?.interval))??0}
  }
  function directLabels(a:string,latest:ReturnType<typeof latestThreads>){
    const labels=new Map<string,string>()
    if(a!==player||!auth(a))return labels
    // Count each direct peer once, including empty contacts and former threads.
    // Only current phone grants supply numbers, never history or resident memory.
    const contacts=phone.contacts(a),names=new Map<string,string>()
    for(const p of contacts)if(p.name)names.set(p.id,p.name)
    for(const [to,l] of latest)if(!l.legs&&!names.has(to)){
      const name=r.known(a,to)?.name
      if(name)names.set(to,name)
    }
    const counts=new Map<string,number>()
    for(const name of names.values())counts.set(name,(counts.get(name)??0)+1)
    for(const p of contacts)if(p.name&&p.number&&counts.get(p.name)!>1)labels.set(p.id,p.name+' · '+p.number)
    return labels
  }
  function directLabel(a:string,to:string){
    if(a===player&&auth(a)&&!channels.has(to)&&phone.contact(a,to))return directLabels(a,latestThreads(a)).get(to)
  }
  function conversationList(a:string){
    const latest=latestThreads(a),labels=matchLabels(a),direct=directLabels(a,latest)
    const rows=latest.map(([to,l])=>threadRow(a,to,l.legs?labels:direct))
    return {rows,direct}
  }
  function conversationRows(a:string){return conversationList(a).rows}
  function threads(a:string,before:number|null=null){
    const labels=matchLabels(a)
    return latestThreads(a,before).slice(0,50).map(([to,l])=>({...threadRow(a,to,labels),...project(a,l)}))
  }
  function stop(){
    if(disposed)return
    disposed=true;listeners.clear();apps.stop()
    for(const off of cleanup.reverse())off()
  }
  let cursor=d.cursor
  try{
    for(const [i,o] of d.topics.entries()){
      trackExpiry(i)
      if(!o.retired&&!o.sent&&!o.fact.resolved){awake.add(i);watch(o.fact.speaker)}
    }
    for(const l of d.lines){
      watch(l.from)
      for(const x of legs(l)){
        if(!l.closed&&!x.closed&&(x.delivered===undefined||x.read!==undefined&&x.seen===undefined))pending.add(l)
        if(x.delivered!==undefined&&x.read===undefined)count(l,x,1)
        if(x.delivered!==undefined&&!x.finished&&x.to!==player){
          if(l.offer)access.prepare?.(x.to,l.offer,d.cursor)
          enqueue(l,x)
        }
        if(l.parent&&x.delivered!==undefined&&x.to===d.lines[l.parent-1].from)outbox.add(l)
        if(!l.legs||x.delivered===undefined&&!x.closed)watch(x.to)
      }
    }
    watch(player)
    cleanup.push(phone.watch(()=>{dirty=true}),r.subscribe(undefined,e=>{
      if(e.kinds.includes('death')||work.size||awake.size)dirty=true
    }))
    // Predict exposure and composition boundaries without touching the phone
    // or the relationship ledger. The committed replay rechecks actual rights.
    type Timer={cursor:number,queue:number[],waiting:{actor:string,at:number,topic?:number,steps:number[]}[]}
    function snapshot(){
      const timer:Timer={cursor,queue:[...agenda.boundaries(),...dormant.keys(),...[...expiring].map(i=>d.topics[i].fact.until)],waiting:[]}
      const scheduleAt=(t:number,steps:number[])=>{
        for(const dt of steps)if(t+dt>d.cursor)timer.queue.push(t+dt)
      }
      function reserve(actor:string,at:number,steps:number[],topic?:number){
        const f=topic===undefined?undefined:d.topics[topic].fact
        at=Math.max(at,d.cursor)
        if(!urgent(f,at)){
          const window=windowAt(at)
          at=f?.kind==='shift'?Math.min(window,Math.max(at,f.start-60*minute)):window
        }
        if(at>d.cursor||occupied(actor,at))timer.waiting.push({actor,at:at>d.cursor?at:at-at%minute+minute,topic,steps})
        else scheduleAt(at,steps)
      }
      for(const i of awake){
        const {fact:f,due}=d.topics[i],turn=d.turns.find(v=>v.opening===i)
        const planned=fromTopic(f,f.audience.length,d.cursor)
        if(planned)timer.queue.push(...agenda.horizon(planned))
        const steps=invitation(f)?[250,3103,3604,4522,5122,8126,9044,9644]:[250,1068,2052,3086,3820]
        if(turn) scheduleAt(turn.start!,steps)
        else reserve(f.speaker,due,steps,i)
      }
      for(const x of work){
        const l=owner.get(x)!,turn=d.turns.find(v=>v.actor===x.to&&v.message===l.id)
        const long=l.offer||!l.parent&&invitation(topicOf(l)),answer=duration(l,x),read=long?918:1034
        const wait=x.read!==undefined?answer:read
        if(l.offer&&answer===3604){
          const alternative=decision(l,x.to)
          if(typeof alternative==='object')timer.queue.push(...agenda.horizon(alternative))
        }
        const steps=x.read===undefined&&question(l)?[wait,wait+answer]:[wait]
        if(turn)scheduleAt(turn.due-wait,steps)
        else reserve(x.to,readAt(l,x),steps,l.topic)
      }
      for(const g of timed)for(const m of g.members){
        if(m.start&&m.start>d.cursor)timer.queue.push(m.start)
        if(m.end&&m.end>d.cursor)timer.queue.push(m.end)
      }
      return timer
    }
    cleanup.push(clock.participate<Timer>(id,{
      due:(_,through)=>!!(work.size||awake.size||timed.size||agenda.active.size||dormant.size||nextExpiry<=through),snapshot,
      nextBoundary(after,through,draft){
        let next=Infinity
        for(const at of draft.queue)if(at>after)next=Math.min(next,at)
        for(const q of draft.waiting)if(q.at>after)next=Math.min(next,q.at)
        return next<=through?{id:'turn',instant:next}:null
      },
      advance(_,through,draft){draft.cursor=through},
      reduce(e,draft){
        draft.waiting=draft.waiting.filter(q=>{
          if(q.at!==e.instant)return true
          const f=q.topic===undefined?undefined:d.topics[q.topic].fact
          if(f&&q.at>=f.until)return false
          if(!free(q.actor,q.at,f)){
            const start=windowAt(q.at)
            q.at=start>q.at&&!urgent(f,q.at)?start:q.at-q.at%minute+minute
            return true
          }
          for(const dt of q.steps)draft.queue.push(q.at+dt)
          return false
        })
      },
      validate:draft=>natural(draft.cursor),
      commit(draft){cursor=draft.cursor},restore(original){cursor=original.cursor}
    }))
    cleanup.push(clock.subscribe(id,e=>{
      if(disposed||locked()||busy)return
      if('instant' in e&&e.owner===id)mutate(()=>{drive(e.instant);reconcile()})
      if('reached' in e&&(dirty||work.size||awake.size||timed.size||agenda.active.size||dormant.size||nextExpiry<=e.reached))refresh()
    }))
    refresh()
  }catch(error){stop();throw error}
  function census(inspect?:(actor:string,delivered?:number,read?:number)=>void){
    let rows=0,direct=0
    for(const l of d.lines){
      if(!l.legs)direct++
      for(const x of legs(l)){
        rows++;inspect?.(x.to,x.delivered,x.read)
      }
    }
    return {rows,direct,bodies:d.lines.length,unread:totals.size}
  }
  access.audit?.(census)
  return {
    introduce(actor:string,to:string){
      const g=channels.get(to)
      if(!g||g.kind!=='match'||!sources.get(g.owner)?.introduction?.(g.key,actor)||!membership(to,actor)||
        !online(actor)||!free(actor,now())||d.turns.some(t=>t.actor===actor)||busy||locked()||disposed)return false
      const ids=audience(to,actor),activity=sources.get(g.owner)?.preference?.(actor)
      if(ids.length!==1||!activity)return false
      if(d.lines.some(l=>l.to===to&&l.from===actor))return true
      mutate(()=>{
        drive(now())
        create(actor,to,'preference','I like '+activity+'. What about you?',ids)
        changed=true;schedule()
      })
      return true
    },
    reviewReady:(a:string)=>online(a)&&free(a,now())&&!d.turns.some(t=>t.actor===a),
    unmatch(a:string,key:string){
      const g=channels.get(key)
      if(g?.kind==='match'&&a===player&&auth(a)&&membership(key,a))sources.get(g.owner)?.unmatch?.(g.key,a)
    },occupied:(actor:string)=>d.turns.some(t=>t.actor===actor),threads,conversationRows,conversationList,directLabel,groups,history,hasOlder,hasActivePlan,hasPendingChange,unread:(a:string)=>auth(a)?totals.get(a)??0:0,
    choices(a:string,message:number){
      const l=d.lines[message-1],x=l&&recipient(l,a)
      if(l?.action?.decision==='cancel')return []
      if(l?.offer&&(l.offer.deadline<=now()||agenda.staleChange(l.action)||!plan(a,l.id)))return []
      return auth(a)&&x&&visible(l,a)&&question(l)&&(l.topic===undefined||current(l.topic))&&!x.finished&&audience(l.legs?l.to:l.from,a,undefined,l).length?
        l.offer?['accept','decline','clarify',...(agenda.later(agenda.plans.get(l.id)!,a,now())?['counter']:[])]:['answer','decline','clarify']:[]},
    receipt(a:string,message:number){
      const l=d.lines[message-1]
      return auth(a)&&l&&visible(l,a)?project(a,l):undefined},
    draftText:(a:string,to:string,parent?:number)=>auth(a)?d.drafts.find(v=>v.actor===a&&v.to===to&&v.parent===parent)?.body:undefined,
    revision:()=>d.revision,serial:(producer:string)=>marks.get(producer)??0,
    connect(name:ConsumerName,a:string,adapter:Consumer){
      if(!auth(a))throw Error('Unavailable account')
      return apps.attach(name,a,adapter)
    },
    openApp(a:string){
      const app=auth(a)&&apps.client('phone-messages-app',a)
      if(!app||!app.open)return false
      app.open();return true
    },
    waypoint(a:string,message:number){
      const l=d.lines[message-1]
      return !!(auth(a)&&l?.attachment&&visible(l,a)&&apps.waypoint(a,l.attachment))
    },
    // For an owner with its own bookings: the journeys, both diaries, the
    // plans it must recover, and how far one of its topics has travelled.
    travel:access as Travel,free:agenda.available,taken:agenda.overlaps,reaches:allowed,
    standing:(actor:string,s:Terms)=>arrived(s.point,agenda.position(actor,s,d.cursor)),
    reserved:(name:string)=>structuredClone([...agenda.plans.values()].filter(p=>p.terms.owner===name)),
    delivery(source:string,key:string){
      const i=facts.get(factKey({source,key})),o=i===undefined?undefined:d.topics[i],l=o?.sent?d.lines[o.sent-1]:undefined
      return o&&{retired:!!o.retired,sent:l?.sent,delivered:l&&legs(l)[0].delivered}
    },
    plan,attendance,roster,join:(c:Command)=>enrol(c,true),leave:(c:Command)=>enrol(c,false),topic,publish,attach,
    command,editDraft,draft:(c:Command)=>command('draft',c),send:(c:Command)=>command('send',c),read:(c:Command)=>command('read',c),
    cancel:(c:Command)=>command('cancel',c),respond:(c:Command)=>command('respond',c),
    subscribe(a:string,fn:(n:Notice)=>void){
      if(!auth(a))return ()=>{}
      const subscribers=listeners.get(a)??new Set()
      subscribers.add(fn);listeners.set(a,subscribers)
      return ()=>{
        subscribers.delete(fn)
        if(!subscribers.size&&listeners.get(a)===subscribers)listeners.delete(a)
      }
    },
    save:()=>structuredClone(d),stop,refresh,update(){if(dirty)refresh()}}
}
export type Messaging=ReturnType<typeof messaging>
