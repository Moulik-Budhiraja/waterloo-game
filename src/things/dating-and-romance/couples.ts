import type {GameClock} from '../game-clock/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships,Outcome} from '../relationships/index.ts'
import {accepts as conversation,type Messaging} from '../messaging-backend/index.ts'
import {distinct,natural,text} from '../messaging-backend/channels.ts'
import {display,register,terms,validPoint,type Offer,type Owner,type Plan,type Point,type Request,type Span,type Terms,type Travel} from '../messaging-backend/plans.ts'
import {quarter,type AnswerFacts,type Topic} from '../messaging-backend/topics.ts'
import type {State as Spoken} from '../messaging-backend/state.ts'

const id='dating-and-romance',player='player',minute=60000,day=86400000
const key=(...parts:string[])=>JSON.stringify(parts)
export const pairKey=(a:string,b:string)=>key(...[a,b].sort())
const kinds=['contact','together'] as const
type Kind=typeof kinds[number]
// No venue publishes opening hours or seats yet, so a date is something two
// people can do anywhere they can both stand.
export const outings:Record<string,string>={walks:'a walk',conversation:'a chat'}
export const lester={place:'308 Lester Street',point:{key:'outside',level:0,x:461.62,y:11.42875,z:-688.55}}

export type Evening={key:string,ref:string,host:string,guest:string,activity:string,place:string,point:Point,start:number,end:number,
  status:'booked'|'kept'|'completed'|'parted'|'missed'|'withdrawn'|'cancelled',receipt:string,replies:Record<string,boolean>,
  late?:true,parted?:true,spoken?:true}
type Attention={by:string,contact?:number,together?:number,delivered?:number,later?:string,topic?:string}
export type Pact={a:string,b:string,since:number,contact:number,together:number,slow:Record<string,boolean>,requests:Attention[]}
type Ask={by:string,ref:string,day:string,until:number,answered?:true}
type Lead={by:string,to:string,instant:number,ref?:string}
export type Move={key:string,mover:string,partner:string,home:string,occupants:string[],effective:number,status:'agreed'|'done'|'failed'}
type Effect={key:string,kind:'promise'|'miss'|'withdraw'|'cancel'|'date'|'agree'|'breakup',actor:string,subject:string,at:number,
  promise?:string,interested?:[boolean,boolean]}
type News={by:string,to:string,instant:number,topic?:string}
export type Book={serial:number,dates:Record<string,Evening>,pacts:Record<string,Pact>,asks:Record<string,Ask>,leads:Record<string,Lead>,
  moves:Record<string,Move>,rooms:Record<string,number>,lodging?:{home:string,since:number,receipt:string},effects:Effect[],
  voided:string[],exes:string[],refused:Record<string,string>,places:Record<string,{place:string,point:Point}>,news:Record<string,News>,spoken?:Spoken}
export const blankBook=():Book=>({serial:0,dates:{},pacts:{},asks:{},leads:{},moves:{},rooms:{},effects:[],voided:[],exes:[],refused:{},places:{},news:{}})
const underway=(e:Evening)=>e.status==='booked'||e.status==='kept'

export function validBook(s:Book){
  const table=(v:object)=>!!v&&typeof v==='object'&&!Array.isArray(v)
  const people=(k:string,a:string,b:string)=>text(a)&&text(b)&&a!==b&&k===pairKey(a,b)
  if(!natural(s.serial)||![s.dates,s.pacts,s.asks,s.leads,s.moves,s.rooms,s.refused,s.places,s.news].every(table)||
    !Array.isArray(s.effects)||!distinct(s.voided)||!distinct(s.exes)||!distinct(s.effects.map(e=>e.key)))return false
  const attached=Object.values(s.pacts).flatMap(p=>[p.a,p.b])
  return distinct(attached)&&
    Object.entries(s.dates).every(([k,e])=>k===e.key&&[e.ref,e.host,e.guest,e.activity,e.place,e.receipt].every(text)&&e.host!==e.guest&&
      validPoint(e.point)&&natural(e.start)&&natural(e.end)&&e.end>e.start&&
      ['booked','kept','completed','parted','missed','withdrawn','cancelled'].includes(e.status)&&
      Object.entries(e.replies).every(([x,v])=>[e.host,e.guest].includes(x)&&typeof v==='boolean'))&&
    Object.entries(s.pacts).every(([k,p])=>people(k,p.a,p.b)&&natural(p.since)&&[p.contact,p.together].every(t=>natural(t))&&
      [p.a,p.b].every(x=>typeof p.slow[x]==='boolean')&&Array.isArray(p.requests)&&
      p.requests.every(q=>[p.a,p.b].includes(q.by)&&kinds.some(kind=>q[kind]!==undefined)&&
        [q.contact,q.together,q.delivered].every(t=>t===undefined||natural(t))&&[q.later,q.topic].every(t=>t===undefined||text(t)))&&
      kinds.every(kind=>distinct(p.requests.filter(q=>q[kind]!==undefined).map(q=>q.by))))&&
    Object.values(s.asks).every(v=>[v.by,v.ref,v.day].every(text)&&natural(v.until))&&
    Object.entries(s.leads).every(([k,v])=>people(k,v.by,v.to)&&natural(v.instant)&&(v.ref===undefined||text(v.ref)))&&
    Object.entries(s.moves).every(([k,m])=>k===m.key&&[m.mover,m.partner,m.home].every(text)&&m.mover!==m.partner&&
      distinct(m.occupants)&&natural(m.effective)&&['agreed','done','failed'].includes(m.status))&&
    Object.values(s.rooms).every(n=>natural(n)&&n>0)&&
    (s.lodging===undefined||text(s.lodging.home)&&text(s.lodging.receipt)&&natural(s.lodging.since))&&
    s.effects.every(e=>['promise','miss','withdraw','cancel','date','agree','breakup'].includes(e.kind)&&
      [e.key,e.actor,e.subject].every(text)&&e.actor!==e.subject&&natural(e.at)&&(e.promise===undefined||text(e.promise)))&&
    Object.values(s.refused).every(text)&&Object.values(s.places).every(v=>text(v.place)&&validPoint(v.point))&&
    Object.entries(s.news).every(([k,v])=>people(k,v.by,v.to)&&natural(v.instant)&&(v.topic===undefined||text(v.topic)))&&
    (s.spoken===undefined||conversation(s.spoken)&&s.spoken.lines.every(l=>!l.offer||l.offer.owner===id))
}

export type Housing={capacity?:(home:string)=>number|undefined,approves?:(home:string,mate:string,newcomer:string)=>boolean}
export type Kit={r:Residents,social:Relationships,msg:Messaging,clock:GameClock,
  partner:(a:string)=>string|undefined,join:(a:string,b:string)=>void,split:(a:string,b:string,ended:boolean)=>void,
  eligible:(a:string,b:string,couple:boolean)=>boolean,keen:(a:string,b:string)=>boolean,declined:(a:string,b:string)=>boolean,
  decline:(a:string,b:string)=>void,liked:(a:string)=>string,age:(a:string)=>number|null|undefined,minor:(a:string)=>boolean,slow:(a:string)=>boolean,
  channel:(a:string,b:string)=>string|undefined,locked:()=>boolean,
  exchange:(a:string,b:string,instant:number)=>boolean,open:(s:Terms)=>boolean,verdict:(key:string,actor:string)=>boolean|undefined,
  housing:()=>Housing,save:()=>void,emit:(type:string,a:string,b:string)=>void}

export function couples(s:Book,k:Kit){
  const {r,social,msg,clock}=k
  const now=()=>clock.now().instant
  let dirty=false
  const person=(x:string)=>x===player||!!r.get(x)&&!r.current(x)?.absent&&r.get(x)!.death===undefined
  const other=(v:{host:string,guest:string}|{a:string,b:string},x:string)=>'host' in v?v.host===x?v.guest:v.host:v.a===x?v.b:v.a
  const has=(e:Evening,...who:string[])=>who.every(x=>x===e.host||x===e.guest)
  // Past dates pile up in the record. Only the open ones are looked at again.
  const live=new Set(Object.values(s.dates))
  function open(){
    for(const e of live)if(!underway(e))live.delete(e)
    return live
  }
  function upcoming(a:string,b:string){
    let first:Evening|undefined
    for(const e of open())if(has(e,a,b)&&(!first||e.start<first.start))first=e
    return first
  }
  const reference=()=>'date/'+ ++s.serial

  // --- Scores. Each effect is its own one-step producer in the resident
  // journal, so finding its receipt there is proof it was already applied.
  function flush(){
    if(!s.effects.length)return
    const stuck=new Set<string>()
    s.effects=s.effects.filter(e=>{
      const pair=pairKey(e.actor,e.subject)
      // An ending stays on file, so a town save from before it cannot bring
      // the two of them back.
      if(r.serial(e.key))return e.kind==='breakup'
      if([e.actor,e.subject].some(x=>x!==player&&r.get(x)?.death!==undefined))return false
      if(e.kind==='breakup'&&!social.read(e.actor,e.subject)?.partner&&person(e.actor)&&person(e.subject))return false
      if(stuck.has(pair)||![e.actor,e.subject].every(person))return true
      const ages=[k.age(e.actor),k.age(e.subject)]
      const o:Outcome={kind:e.kind,actor:e.actor,subject:e.subject,minute:r.minute(),receipt:e.key,fact:e.key}
      if(e.promise)o.promise=e.promise
      if(e.kind==='date'||e.kind==='agree')Object.assign(o,{ages,related:false,consent:[true,true],
        eligible:ages.every(n=>n!=null)&&k.eligible(e.actor,e.subject,true),interested:e.interested??[true,true]})
      const ids=[e.actor,e.subject].filter(x=>x!==player)
      if(social.apply(e.key,1,Object.fromEntries(ids.map(x=>[x,r.get(x)!.revision])),[o]).status==='committed')return e.kind==='breakup'
      stuck.add(pair)
      return true
    })
  }
  function effect(e:Effect){
    if(!s.effects.some(v=>v.key===e.key))s.effects.push(e)
    dirty=true;k.save();flush()
  }

  // --- Dates. Messaging and the spoken book run the same seats and trips.
  const receipt=(e:Evening)=>({key:e.key,status:'booked' as const,receipt:e.receipt})
  const permit=(host:string,guest:string,t:Terms)=>k.locked()||k.eligible(host,guest,true)&&!s.voided.includes(t.reference)&&k.open(t)
  function row(q:Pick<Request,'key'|'host'|'guest'|'terms'>,spoken:boolean):Evening{
    const {key,host,guest,terms:t}=q
    const activity=Object.keys(outings).find(a=>outings[a]===t.activity)??t.activity
    return {key,ref:t.reference,host,guest,activity,place:t.place,point:t.point,start:t.start,end:t.end,status:'booked',receipt:'date/'+key,replies:{},...(spoken?{spoken:true as const}:{})}
  }
  function admit(e:Evening,at:number){
    s.dates[e.key]=e;live.add(e)
    const pair=pairKey(e.host,e.guest),pact=s.pacts[pair]
    // One agreed later date per request moves its deadline.
    for(const q of pact?.requests??[])if(q.together!==undefined)q.later??=e.key
    delete s.leads[pair]
    if(s.asks[pair]?.ref===e.ref)s.asks[pair].answered=true
    effect({key:e.key+'/promise',kind:'promise',actor:e.guest,subject:e.host,promise:e.key,at})
    k.emit('dateChanged',e.host,e.guest)
  }
  function reserve(q:Request,spoken=false){
    if(s.dates[q.key])return receipt(s.dates[q.key])
    if(k.locked())return
    const {host,guest,terms:t}=q
    const clash=[...open()].some(e=>(has(e,host)||has(e,guest))&&e.start<t.end&&t.start<e.end&&e.receipt!==q.prior)
    if(clash||!permit(host,guest,t))return {key:q.key,status:'changed' as const,receipt:'refused/'+q.key}
    const e=row(q,spoken)
    admit(e,q.instant)
    return receipt(e)
  }
  // The conversation kept this booking and our own copy was lost.
  function rebuild(p:Plan,v:Plan['seats'][number],spoken:boolean){
    const e={...row({key:v.key,host:p.host,guest:v.guest,terms:p.terms},spoken),receipt:v.receipt!}
    if(v.met!==undefined){
      e.status='kept'
      if(v.met>=e.start+5*minute)e.late=true
    }
    admit(e,v.at)
    return e
  }
  function recover(seat:string,book?:Spoken){
    if(s.dates[seat])return receipt(s.dates[seat])
    if(k.locked())return
    const all=book?.plans??msg.reserved(id)
    for(const p of all)for(const v of p.seats)if(v.key===seat){
      if(v.receipt!==undefined)return receipt(rebuild(p,v,!!book))
      const prior=p.prior&&all.find(x=>x.id===p.prior!.id)?.seats.find(x=>x.guest===p.prior!.guest)?.receipt
      return reserve({key:seat,host:p.host,guest:v.guest,terms:p.terms,instant:v.at,...(prior?{prior}:{})},!!book)
    }
  }
  function enjoyed(x:string,e:Evening){
    const y=other(e,x),v=social.read(x,y),liked=k.liked(x)
    return !e.late&&k.eligible(x,y,true)&&k.keen(x,y)&&!!v&&v.liking>=0&&(liked===e.activity||!outings[liked])
  }
  function complete(e:Evening,at:number){
    const verdict=(x:string)=>e.replies[x]??k.verdict(e.key,x)??(x!==player&&enjoyed(x,e))
    const interested:[boolean,boolean]=[verdict(e.host),verdict(e.guest)]
    e.status='completed'
    for(const x of [e.host,e.guest])if((e.replies[x]??k.verdict(e.key,x))===false)k.decline(x,other(e,x))
    effect({key:e.key+'/date',kind:'date',actor:e.host,subject:e.guest,interested,at})
    // Its score may already be in, and then nobody else says they met.
    touch(e.host,e.guest,['date'],Math.floor(Math.min(at,e.end)/minute)*minute)
    for(const [i,x] of [e.host,e.guest].entries())if(interested[i])lead(x,other(e,x),at)
  }
  function changed(p:Plan,at:number){
    for(const v of p.seats){
      const e=s.dates[v.key]
      if(!e){
        const ask=s.asks[pairKey(p.host,v.guest)]
        if(ask?.ref===p.terms.reference&&!['pending','booked'].includes(v.status)&&!ask.answered){ask.answered=true;dirty=true}
        continue
      }
      if(!underway(e))continue
      const before=e.status
      if(v.met!==undefined&&e.status==='booked'){
        e.status='kept'
        if(v.met>=e.start+5*minute)e.late=true
      }
      if(v.interrupted)e.parted=true
      const settle=(kind:'miss'|'withdraw'|'cancel',actor:string)=>effect({key:e.key+'/'+kind,kind,actor,subject:other(e,actor),promise:e.key,at})
      switch(v.status){
        case 'completed':complete(e,at);break
        case 'missed':
          // A date we saw begin was not missed. Only the thread lost that.
          if(e.status==='kept'){e.status='parted';settle('cancel',e.guest)}
          else{e.status='missed';if(v.absent)settle('miss',v.absent)}
          break
        case 'withdrawn':e.status='withdrawn';settle('withdraw',v.by??v.guest);break
        case 'cancelled':case 'replaced':e.status=e.status==='kept'?'parted':'cancelled';settle('cancel',e.guest);break
      }
      if(before!==e.status){dirty=true;k.emit('dateChanged',e.host,e.guest)}
    }
    if(dirty)k.save()
  }
  function consider(guest:string,host:string):AnswerFacts{
    return {willing:k.keen(guest,host)&&!k.declined(guest,host)}
  }
  function result(seat:string,_:unknown,at:number){
    const e=s.dates[seat]
    if(!e)return
    if(!underway(e))return e.status==='completed'?'completed' as const:'cancelled' as const
    return e.parted||s.voided.includes(e.ref)?'cancelled' as const:at>=e.end?'completed' as const:undefined
  }
  const source:Owner={permit,reserve:q=>reserve(q),recover:seat=>recover(seat),result,changed,consider,taken:(x,t)=>!!spoken?.agenda.overlaps(x,t)}

  // --- Spoken bookings. Nobody typed them, so they live here and never as a
  // second seat in a thread, but the seat, journey and attendance rules are
  // messaging's own.
  let spoken:undefined|{book:Spoken,agenda:ReturnType<typeof register>}
  function talk(){
    if(spoken)return spoken
    const book:Spoken=s.spoken??{cursor:now(),revision:0,lines:[],drafts:[],receipts:[],turns:[],groups:[],plans:[],effects:[],topics:[],voices:{}}
    const owner:Owner={...source,reserve:q=>reserve(q,true),recover:seat=>recover(seat,book),taken:(x,t)=>msg.taken(x,t)}
    const travel:Travel=Object.create(msg.travel,{owners:{value:new Map([[id,owner]])}})
    // The waiting person has nobody to text. Both already know the place.
    const agenda=register(book,r,social,clock,travel,(p,_,__)=>changed(structuredClone(p),book.cursor),()=>{})
    s.spoken=book
    return spoken={book,agenda}
  }
  function agree(host:string,guest:string,t:Terms,at:number){
    const {book,agenda}=talk(),n=book.lines.length+1,body=display(t,clock)
    book.cursor=at
    const said={created:at,sent:at,delivered:at}
    const offer={id:n,from:host,to:guest,body,intent:'invite' as const,...said,read:at,offer:t}
    book.lines.push(offer);agenda.admit(offer)
    const reply={id:n+1,from:guest,to:host,body,intent:'yes' as const,...said,parent:n,action:{id:n,guest,decision:'accept' as const}}
    book.lines.push(reply);agenda.delivered(reply,host)
    agenda.tick()
    k.save()
    return agenda.seat(agenda.plans.get(n)!,guest)?.status==='booked'
  }
  // What a resident says to an invitation made out loud.
  function reply(host:string,guest:string,t:Terms){
    const {book,agenda}=talk()
    book.cursor=now()
    if(t.start<=book.cursor||!permit(host,guest,t)||upcoming(host,guest))return 'decline' as const
    if(guest===player)return 'accept' as const
    return agenda.decide({id:0,host,terms:t,seats:[],trips:[],hold:true},guest,consider(guest,host),true)??'decline'
  }
  // Mutual cancellation face to face, or going home early.
  function leave(e:Evening){
    const kind=e.status==='kept'?'separate' as const:'cancel' as const,evidence=kind+'/'+e.key
    if(e.spoken){
      const {book,agenda}=talk()
      book.cursor=now()
      const p=[...agenda.plans.values()].find(p=>p.seats.some(v=>v.key===e.key))
      if(!p)return false
      agenda.settle({plan:p.id,guest:e.guest,kind,evidence})
      k.save()
    }else{
      const p=msg.reserved(id).find(p=>p.seats.some(v=>v.key===e.key)),serial=msg.serial(id)+1
      if(!p||msg.attendance({plan:p.id,guest:e.guest,kind,evidence,producer:id,event:id+'/'+serial,serial,
        expected:msg.revision(),instant:now()}).status!=='committed')return false
    }
    return !underway(e)
  }

  // --- Invitations.
  function lead(by:string,to:string,instant:number){
    if(by===player||k.declined(to,by)||s.leads[pairKey(by,to)])return
    s.leads[pairKey(by,to)]={by,to,instant};dirty=true
  }
  const free=(x:string,t:Span)=>msg.free(x,t)
  function offer(by:string,to:string,from=now(),any=false):Offer|undefined{
    const activity=[by,to].map(k.liked).find(a=>outings[a])??'walks'
    const where=s.places[pairKey(by,to)]??lester
    const starts:number[]=[]
    for(let i=0,t=quarter(from+30*minute-1);i<=96&&starts.length<2;i++,t+=15*minute){
      const m=clock.at(t).minuteOfDay,span={start:t,end:t+30*minute}
      if(m<420||m+30>1380||!free(by,span)||!free(to,span))continue
      if(!starts.length||t>=starts[0]+60*minute)starts.push(t)
    }
    // Somebody planning by hand can still pick a time that turns out badly.
    const [start=any?quarter(from+30*minute-1):undefined,...alternatives]=starts
    if(start!==undefined)return {...where,activity:outings[activity],start,alternatives,owner:id}
  }
  function direct(by:string,to:string){
    return social.decide('text',by,to,{reachable:true,topic:true}).allowed&&msg.reaches(by,to)
  }
  function waiting(pair:string,at:number){
    const ask=s.asks[pair]
    return !!ask&&(ask.day===clock.at(at).date||!ask.answered&&ask.until>at)
  }
  // May this resident bring up another evening right now?
  function inviting(by:string,to:string,at=now()){
    const v=s.leads[pairKey(by,to)]
    return v?.by===by&&!v.ref&&!waiting(pairKey(by,to),at)&&!upcoming(by,to)&&k.eligible(by,to,true)&&k.keen(by,to)&&
      !k.declined(to,by)&&!k.declined(by,to)
  }
  // A journey nobody can plan would only ever end in an empty meeting place.
  function reachable(x:string,t:Terms){
    if(x===player||msg.travel.quote?.(x,t,now())||msg.standing(x,t))return true
    msg.travel.prepare?.(x,t,now())
    return false
  }
  function asked(by:string,to:string,t:Pick<Terms,'reference'|'start'>,answered=false){
    s.asks[pairKey(by,to)]={by,ref:t.reference,day:clock.now().date,until:t.start,...(answered?{answered}:{})};dirty=true
  }
  function propose(by:string,to:string,instant:number){
    const o=offer(by,to,instant)
    return o&&terms({...o,reference:reference()},1,instant)
  }
  function invitations(at:number){
    const urgent=(v:Lead)=>s.pacts[pairKey(v.by,v.to)]?.requests.length?0:1
    for(const [pair,v] of Object.entries(s.leads).sort(([,a],[,b])=>urgent(a)-urgent(b)||a.instant-b.instant||(a.by<b.by?-1:1))){
      if(v.ref){
        const d=msg.delivery(id,v.ref)
        if(d?.sent!==undefined){delete s.leads[pair];dirty=true}
        else if(!d||d.retired){delete v.ref;dirty=true}
        continue
      }
      if(!inviting(v.by,v.to,at)||!msg.reviewReady(v.by))continue
      const group=k.channel(v.by,v.to)
      if(!group&&!direct(v.by,v.to))continue
      const o=propose(v.by,v.to,at)
      if(!o||![v.by,v.to].every(x=>reachable(x,o)))continue
      const fact:Topic={kind:'social',source:id,key:o.reference,revision:1,speaker:v.by,audience:[v.to],evidence:'interest/'+pair,
        observed:at,until:o.start,offer:{...o},slots:[{activity:o.activity,place:o.place,start:o.start,end:o.end,route:true,liked:true}],...(group?{group}:{})}
      if(msg.publish(fact).status!=='committed')continue
      v.ref=o.reference
      asked(v.by,v.to,o)
    }
  }
  // One invitation a day each, and never on top of an open one.
  function asking(a:string,b:string){
    const ask=s.asks[pairKey(a,b)]
    return !upcoming(a,b)&&(!ask||ask.until<=now()||!!ask.answered)&&!(ask?.by===a&&ask.day===clock.now().date)
  }
  function send(actor:string,to:string,o:Offer){
    const channel=k.channel(actor,to)??to,producer=id+'/'+actor,serial=msg.serial(producer)+1
    if(!asking(actor,to))return 'unavailable'
    const result=msg.command('send',{actor,to:channel,producer,serial,event:producer+'/'+serial,expected:msg.revision(),instant:now(),offer:o})
    if(result.status==='committed'){
      asked(actor,to,{reference:o.reference!,start:o.start});dirty=false;k.save()
    }
    return result.status
  }

  // --- Agreements.
  function suits(a:string,b:string){
    return !k.partner(a)&&!k.partner(b)&&k.eligible(a,b,false)&&[[a,b],[b,a]].every(([x,y])=>{
      const e=social.read(x,y)
      return !!e&&e.met&&!e.partner&&e.interest>=4&&e.liking>=3&&e.trust>=1
    })
  }
  function pact(a:string,b:string,at:number):Pact{
    return {a,b,since:at,contact:at,together:at,slow:{[a]:k.slow(a),[b]:k.slow(b)},requests:[]}
  }
  function commit(a:string,b:string,at=now()){
    if(!suits(a,b))return false
    const pair=pairKey(a,b),e:Effect={key:key(id,'agree',pair,String(++s.serial)),kind:'agree',actor:a,subject:b,at}
    s.pacts[pair]=pact(a,b,at)
    effect(e)
    if(!r.serial(e.key)){
      s.effects=s.effects.filter(v=>v!==e)
      delete s.pacts[pair];k.save()
      return false
    }
    k.join(a,b)
    for(const v of [key(a,b),key(b,a)])delete s.refused[v]
    delete s.news[pair]
    s.effects=s.effects.filter(v=>v.kind!=='breakup'||pairKey(v.actor,v.subject)!==pair)
    // Invitations between either of them and somebody else end here.
    for(const x of open())if(!has(x,a,b)&&(has(x,a)||has(x,b)))s.voided.push(x.ref)
    for(const [q,v] of Object.entries(s.leads))if(q!==pair&&[a,b].some(x=>x===v.by||x===v.to))delete s.leads[q]
    s.voided=[...new Set(s.voided)]
    k.save();k.emit('partnershipChanged',a,b)
    return true
  }
  function end(by:string,to:string,at=now()){
    if(k.partner(by)!==to)return false
    const pair=pairKey(by,to),since=s.pacts[pair]?.since??0
    s.news[pair]={by,to,instant:at}
    delete s.pacts[pair];k.split(by,to,true)
    cancelPending(by,to)
    for(const m of Object.values(s.moves))if(m.status==='agreed'&&pairKey(m.mover,m.partner)===pair)m.status='failed'
    effect({key:key(id,'end',pair,String(since)),kind:'breakup',actor:by,subject:to,at})
    k.emit('partnershipChanged',by,to)
    return true
  }
  function cancelPending(a:string,b:string){
    const pair=pairKey(a,b),refs=[...open()].filter(e=>has(e,a,b)).map(e=>e.ref)
    if(s.asks[pair]&&!s.asks[pair].answered){refs.push(s.asks[pair].ref);s.asks[pair].answered=true}
    s.voided=[...new Set([...s.voided,...refs])]
    delete s.leads[pair];dirty=true
  }
  const pace=(p:Pact,x:string,kind:Kind)=>(p.slow[x]?[3,10]:[2,7])[kinds.indexOf(kind)]*day
  function due(p:Pact,x:string,kind:Kind){
    const at=p[kind]+pace(p,x,kind),date=kind==='together'?upcoming(p.a,p.b):undefined
    return date?Math.max(at,date.end):at
  }
  function patience(p:Pact,q:Attention,kind:Kind){
    const at=q.delivered!+pace(p,q.by,kind),date=kind==='together'&&q.later?s.dates[q.later]:undefined
    return date&&underway(date)?Math.max(at,date.end):at
  }
  function hear(p:Pact,q:Attention,at:number){
    if(q.delivered!==undefined)return
    q.delivered=at;dirty=true
    k.emit('attentionDue',q.by,other(p,q.by))
  }
  // A death is not a breakup. Nothing more is owed and nothing is taken back.
  // The same goes when somebody's age no longer reads as an adult's.
  function lapse(){
    const over=(x:string)=>x!==player&&r.get(x)?.death!==undefined||k.minor(x)
    for(const [pair,p] of Object.entries(s.pacts))if([p.a,p.b].some(over)){
      delete s.pacts[pair];k.split(p.a,p.b,false);cancelPending(p.a,p.b)
    }
    for(const [pair,v] of Object.entries(s.news))if([v.by,v.to].some(k.minor)){delete s.news[pair];dirty=true}
    // An agreement nobody has scored yet must not take hold later.
    const sound=s.effects.filter(e=>e.kind!=='agree'||![e.actor,e.subject].some(k.minor))
    if(sound.length<s.effects.length){s.effects=sound;dirty=true}
  }
  let checked=-1
  function attention(at:number){
    const now=Math.floor(at/minute)
    if(now!==checked)lapse()
    checked=now
    for(;;){
      let next:undefined|{at:number,run:()=>void}
      const consider=(p:Pact,by:string,t:number,run:()=>void)=>{
        if(t<=at&&(!next||t<next.at)&&person(by)&&person(other(p,by)))next={at:t,run}
      }
      for(const p of Object.values(s.pacts))for(const by of [p.a,p.b]){
        // The player decides for themselves when something is missing.
        if(by===player)continue
        const open=kinds.map(kind=>p.requests.find(q=>q.by===by&&q[kind]!==undefined))
        for(const [i,kind] of kinds.entries()){
          const q=open[i]
          if(q){
            if(q.delivered!==undefined)consider(p,by,patience(p,q,kind),()=>{end(by,other(p,by),at)})
            continue
          }
          const t=due(p,by,kind)
          consider(p,by,t,()=>{
            p.requests.push({by,...Object.fromEntries(kinds.filter((v,j)=>!open[j]&&due(p,by,v)===t).map(v=>[v,t]))})
            dirty=true
          })
        }
      }
      if(!next)break
      next.run()
    }
    for(const p of Object.values(s.pacts))for(const q of p.requests){
      if(q.delivered!==undefined)continue
      const to=other(p,q.by),sent=q.topic?msg.delivery(id,q.topic)?.delivered:undefined
      if(sent!==undefined)hear(p,q,sent)
      else if(k.exchange(q.by,to,at))hear(p,q,at)
    }
  }
  // Relationships already saw the exchange. Keep its own minute, because a
  // long wait and a short one must agree on when the clock restarted.
  function touch(a:string,b:string,reasons:string[],at:number){
    const p=s.pacts[pairKey(a,b)]
    if(!p||!reasons.some(v=>['reply','call','visit','date'].includes(v)))return false
    for(const kind of kinds){
      if(kind==='together'&&!reasons.some(v=>v==='visit'||v==='date'))continue
      p[kind]=Math.max(p[kind],at)
      for(const q of p.requests)delete q[kind]
    }
    p.requests=p.requests.filter(q=>kinds.some(kind=>q[kind]!==undefined))
    return dirty=true
  }

  // --- Homes. Without a housing registry an invitation is rent free, and each
  // household has room for the people living there plus one.
  const lodging=(x:string)=>x===player?s.lodging?.home:r.get(x)?.household
  const occupants=(home:string)=>[...r.members(home),...(s.lodging?.home===home?[player]:[])].sort()
  function room(home:string){
    const limit=k.housing().capacity?.(home)??r.household(home)?.capacity
    if(limit!==undefined)return limit
    if(!s.rooms[home]){s.rooms[home]=occupants(home).length+1;dirty=true}
    return s.rooms[home]
  }
  function approves(home:string,mate:string,newcomer:string){
    const own=k.housing().approves
    if(own)return own(home,mate,newcomer)
    const v=social.read(mate,newcomer)
    return !!v&&v.stage!=='rival'&&v.trust>=0
  }
  const cohabiting=(a:string,b:string)=>lodging(a)!==undefined&&lodging(a)===lodging(b)
  // Most people are followed out of sight, so a couple counts as home unless
  // one of them has a plan or can be seen somewhere.
  const indoors=(a:string,b:string,t:number)=>cohabiting(a,b)&&[a,b].every(x=>msg.reviewReady(x)&&msg.free(x,{start:t,end:t+minute})&&
    !msg.travel.position?.(x,{point:lester.point} as Terms,t))
  // Nobody moves out if that leaves children without an adult.
  function needed(x:string){
    const left=x===player?[]:r.members(r.get(x)!.household).filter(v=>v!==x&&r.get(v)?.death===undefined)
    return left.length>0&&left.every(k.minor)
  }
  function fits(m:Pick<Move,'home'|'mover'|'partner'>){
    if(needed(m.mover))return false
    const list=occupants(m.home)
    const coming=Object.values(s.moves).filter(v=>v.status==='agreed'&&v.home===m.home&&v.mover!==m.mover).length
    return list.includes(m.partner)&&!list.includes(m.mover)&&list.length+coming<room(m.home)&&
      list.every(x=>x===m.partner||approves(m.home,x,m.mover))
  }
  function settled(a:string,b:string,at:number){
    const p=s.pacts[pairKey(a,b)]
    return !!p&&k.partner(a)===b&&k.eligible(a,b,true)&&at-p.since>=14*day&&!p.requests.length&&
      social.read(a,b)!.trust>=4&&social.read(b,a)!.trust>=4
  }
  // The inviter's home first, then the other person's.
  function home(a:string,b:string,at=now()):Omit<Move,'key'|'status'>|undefined{
    if(!settled(a,b,at)||cohabiting(a,b)||Object.values(s.moves).some(m=>m.status==='agreed'&&pairKey(m.mover,m.partner)===pairKey(a,b)))return
    for(const [partner,mover] of [[a,b],[b,a]]){
      const place=lodging(partner)
      if(place&&fits({home:place,mover,partner}))
        return {home:place,mover,partner,occupants:occupants(place),effective:(Math.floor(at/minute)+1)*minute}
    }
  }
  // Both said yes to living with these people, not whoever is there by then.
  const unchanged=(m:Pick<Move,'home'|'occupants'>)=>JSON.stringify(occupants(m.home))===JSON.stringify(m.occupants)
  function move(m:Omit<Move,'key'|'status'>){
    const at=now()
    if(m.effective<=at||!settled(m.mover,m.partner,at)||cohabiting(m.mover,m.partner)||!fits(m)||!unchanged(m))return false
    const receipt=key(id,'move',pairKey(m.mover,m.partner),String(++s.serial))
    s.moves[receipt]={...m,key:receipt,status:'agreed'}
    k.save()
    return true
  }
  function moves(at:number){
    for(const m of Object.values(s.moves)){
      if(m.status!=='agreed'||m.effective>at)continue
      // The home already changed hands. Only our acknowledgement was lost.
      let done=!!r.serial(m.key)||s.lodging?.receipt===m.key
      if(!done){
        if(!person(m.mover)||!person(m.partner))continue
        if(!settled(m.mover,m.partner,at)||!fits(m)||!unchanged(m))m.status='failed'
        else if(m.mover===player){s.lodging={home:m.home,since:m.effective,receipt:m.key};done=true}
        else done=r.commit(m.key,1,{[m.mover]:r.get(m.mover)!.revision},[{kind:'move',id:m.mover,household:m.home}]).status==='committed'
      }
      if(done)m.status='done'
      if(m.status!=='agreed'){dirty=true;k.emit('homeChanged',m.mover,m.partner)}
    }
  }

  // Everything that falls due at one committed instant: arrivals and
  // completions, then scores, then homes, then what people are owed.
  function at(t:number){
    if(spoken?.agenda.active.size){spoken.book.cursor=Math.max(spoken.book.cursor,t);spoken.agenda.tick()}
    flush();moves(t);attention(t)
    for(const e of open())if(t>=e.end+minute&&
      !(e.spoken?spoken?.book.plans??[]:msg.reserved(id)).some(p=>p.seats.some(v=>v.key===e.key))){
      // No plan is left to say what happened, so nobody is blamed.
      e.status='cancelled';effect({key:e.key+'/cancel',kind:'cancel',actor:e.guest,subject:e.host,promise:e.key,at:t})
    }
    if(dirty){dirty=false;k.save()}
  }
  function boundaries(t:number){
    const list=spoken?.agenda.active.size?spoken.agenda.boundaries():[]
    for(const m of Object.values(s.moves))if(m.status==='agreed')list.push(m.effective)
    for(const p of Object.values(s.pacts))for(const by of [p.a,p.b])if(by!==player)for(const kind of kinds){
      const q=p.requests.find(q=>q.by===by&&q[kind]!==undefined)
      list.push(q?.delivered!==undefined?patience(p,q,kind):due(p,by,kind))
    }
    return list.filter(at=>at>t)
  }
  // How long residents with a partner wait, before they ask and again after.
  const paces=()=>[...new Set(Object.values(s.pacts).flatMap(p=>[p.a,p.b].filter(x=>x!==player).flatMap(x=>kinds.map(kind=>pace(p,x,kind)))))]

  // --- Residents acting for themselves, once a minute while the game runs.
  function notice(v:{topic?:string},speaker:string,to:string,kind:'attention'|'parting',detail:string,at:number){
    const group=k.channel(speaker,to),earlier=v.topic&&msg.delivery(id,v.topic)
    // One text each, unless the first never left or its thread was lost.
    if(earlier&&(!earlier.retired||earlier.delivered!==undefined))return
    delete v.topic
    if(speaker===player||!group&&!msg.reaches(speaker,to))return
    const key=kind+'/'+ ++s.serial
    const fact:Topic={kind,source:id,key,revision:1,speaker,party:to,audience:[to],detail,evidence:key,observed:at,until:at+30*day,...(group?{group}:{})}
    if(msg.publish(fact).status==='committed'){v.topic=key;dirty=true}
  }
  function plans(at:number){
    for(const p of Object.values(s.pacts)){
      const pair=pairKey(p.a,p.b)
      for(const by of [p.a,p.b]){
        const to=other(p,by)
        if(by===player)continue
        const soon=kinds.some(kind=>due(p,by,kind)-at<=day)
        // People who live together talk at home when both are in and awake.
        if(soon&&to!==player&&due(p,by,'contact')-at<=day&&indoors(by,to,at)){
          const receipt=key(id,'home',pair,clock.at(at).date),ids=[by,to]
          if(!r.serial(receipt)&&social.apply(receipt,1,Object.fromEntries(ids.map(x=>[x,r.get(x)!.revision])),
            [{kind:'warm',actor:by,subject:to,minute:r.minute(),receipt,fact:receipt}]).status==='committed')touch(by,to,['call'],r.minute()*minute)
        }
        if(soon&&!upcoming(by,to))lead(by,to,at)
      }
      for(const q of p.requests)if(q.delivered===undefined){
        const detail=q.contact!==undefined&&q.together!==undefined?'time together, and word from you in between':
          q.together!==undefined?'time together':'word from you'
        notice(q,q.by,other(p,q.by),'attention',detail,at)
      }
    }
    for(const [pair,v] of Object.entries(s.news)){
      if(k.exchange(v.by,v.to,at)||v.topic&&msg.delivery(id,v.topic)?.delivered!==undefined){
        if(v.to!==player){delete s.news[pair];dirty=true}
      }else notice(v,v.by,v.to,'parting','this relationship',at)
    }
    invitations(at)
  }
  function current(f:Topic){
    if(f.kind==='social')return !!f.offer&&permit(f.speaker,f.audience[0],{...f.offer,reference:f.offer.reference!} as Terms)&&
      (upcoming(f.speaker,f.audience[0])?.ref??f.offer.reference)===f.offer.reference
    if(f.kind==='attention')return Object.values(s.pacts).some(p=>p.requests.some(q=>q.topic===f.key||q.topic===undefined&&q.by===f.speaker&&other(p,q.by)===f.party))
    return f.kind==='parting'&&!!s.news[pairKey(f.speaker,f.party)]
  }

  // A partnership the relationship ledger never confirmed is not one. Somebody
  // who is only away cannot be read, so leave theirs alone.
  function restore(){
    flush()
    // One save can be a moment older than the other. A seat the conversation
    // still holds for a finished date closes, and a date we still hold open
    // ends the way its seat did.
    // A finished date we have no copy of is put back first. Messaging only asks
    // us to recover the ones still open.
    for(const p of [...msg.reserved(id),...(s.spoken?.plans??[])]){
      if(!k.locked())for(const v of p.seats)
        if(!s.dates[v.key]&&v.receipt!==undefined&&['completed','missed','withdrawn','cancelled','replaced'].includes(v.status))rebuild(p,v,!!s.spoken?.plans.includes(p))
      const over=p.seats.some(v=>{
        const e=s.dates[v.key],status=v.verify??v.status
        // A kept seat asks result() how it ended, and a missed one runs out by itself.
        return e&&!underway(e)&&e.status!=='missed'&&(status==='pending'||status==='booked')
      })
      if(over&&!s.voided.includes(p.terms.reference)){s.voided.push(p.terms.reference);dirty=true}
      changed(p,now())
    }
    lapse()
    for(const [pair,p] of Object.entries(s.pacts))if([p.a,p.b].every(person)&&!social.read(p.a,p.b)?.partner){
      delete s.pacts[pair];k.split(p.a,p.b,false);dirty=true
      s.effects=s.effects.filter(e=>e.kind!=='agree'||pairKey(e.actor,e.subject)!==pair)
    }
  }
  if(s.spoken)talk()
  return {source,restore,at,boundaries,paces,current,consider,touch,upcoming,reply,leave,send,asking,offer,lead,inviting,propose,asked,suits,commit,end,cancelPending,
    plans,due,home,move,lodging,cohabiting,indoors,occupants,hear,
    book:(host:string,guest:string,t:Terms)=>agree(host,guest,t,now()),
    adopt(a:string,b:string){s.pacts[pairKey(a,b)]??=pact(a,b,now())},
    reference,
    request:(by:string,to:string)=>s.pacts[pairKey(by,to)]?.requests.find(q=>q.by===by&&q.delivered===undefined)}
}
