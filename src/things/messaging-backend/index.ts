import type {GameClock} from '../game-clock/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'

export const id='messaging-backend'
const player='player',minute=60000
export const pair=(a:string,b:string)=>JSON.stringify([a,b].sort())
const valid=(s:string)=>typeof s==='string'&&!!s.trim()
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
type Intent='note'|'location'|'collection'|'answer'|'decline'|'clarify'
export type Command={actor:string,to:string,producer:string,event:string,serial:number,expected:number,instant:number,
  intent?:Intent,body?:string,parent?:number,message?:number}
type Line={id:number,from:string,to:string,body:string,intent:Intent,created:number,parent?:number,
  sent?:number,delivered?:number,read?:number,seen?:number,closed?:'failed'|'cancelled',finished?:boolean,credited?:boolean}
type Receipt={event:string,producer:string,serial:number,key:string,revision:number,message:number}
type State={cursor:number,revision:number,lines:Line[],drafts:{actor:string,to:string,body:string}[],receipts:Receipt[],
  turns:{actor:string,message:number,due:number}[]}
type Notice={type:string,actor:string,message:number,instant:number}
export type Access={online?:(actor:string)=>boolean,authorised?:(actor:string)=>boolean,
  busy?:(actor:string,instant:number)=>boolean,place?:(actor:string,to:string,instant:number)=>string|undefined,
  collection?:(actor:string,to:string,instant:number)=>string|undefined}
const question=(l:Line)=>l.intent==='location'||l.intent==='collection'
export function accepts(raw:unknown):raw is State{
  try{
    const d=raw as State
    if(!natural(d.cursor)||!natural(d.revision)||![d.lines,d.drafts,d.receipts,d.turns].every(Array.isArray))return false
    const marks=new Map<string,number>(),events=new Set<string>(),actors=new Set<string>(),drafts=new Set<string>()
    let last=0
    for(const [i,l] of d.lines.entries()){
      if(l.id!==i+1||![l.from,l.to,l.body].every(valid)||l.from===l.to||!['note','location','collection','answer','decline','clarify'].includes(l.intent))return false
      if(l.created<last||!natural(l.created)||l.created>d.cursor)return false
      last=l.created
      let t:number|undefined=last
      for(const v of [l.sent,l.delivered,l.read,l.seen]){
        if(v!==undefined&&(!natural(v)||t===undefined||v<t||v>d.cursor))return false
        t=v
      }
      if(l.closed!==undefined&&(!['failed','cancelled'].includes(l.closed)||l.delivered!==undefined||l.closed==='cancelled'&&l.sent!==undefined))return false
      if(l.parent!==undefined){
        const p=d.lines[l.parent-1]
        if(!natural(l.parent)||l.parent>=l.id||!p||p.to!==l.from||p.from!==l.to||p.read===undefined||p.read>l.created||!question(p))return false
      }else if(['answer','decline','clarify'].includes(l.intent))return false
      if(l.credited!==undefined&&(!l.parent||!l.delivered||l.credited!==true)||l.finished!==undefined&&(!l.delivered||l.finished!==true))return false
    }
    for(const v of d.drafts){
      const k=JSON.stringify([v.actor,v.to])
      if(![v.actor,v.to].every(valid)||v.actor===v.to||typeof v.body!=='string'||drafts.has(k))return false
      drafts.add(k)
    }
    for(const r of d.receipts){
      if(![r.event,r.producer,r.key].every(valid)||events.has(r.event)||!natural(r.serial)||r.serial!==(marks.get(r.producer)??0)+1||
        !natural(r.revision)||r.revision>d.revision||!natural(r.message)||r.message>d.lines.length)return false
      marks.set(r.producer,r.serial);events.add(r.event)
    }
    for(const t of d.turns){
      const l=d.lines[t.message-1]
      if(!natural(t.message)||!l?.delivered||l.finished||l.to!==t.actor||t.actor===player||actors.has(t.actor)||!natural(t.due)||t.due<=d.cursor)return false
      actors.add(t.actor)
    }
    return true
  }catch{return false}
}

export function messaging(clock:GameClock,r:Residents,social:Relationships,phone:PhoneNetwork,
  access:Access={},saved?:State,checkpoint=()=>{},locked=()=>false){
  if(saved&&!accepts(saved))throw Error('Invalid conversation history')
  const d:State=structuredClone(saved??{cursor:clock.now().instant,revision:0,lines:[],drafts:[],receipts:[],turns:[]})
  const listeners=new Map<(n:Notice)=>void,string>(),cleanup:(()=>void)[]=[],watched=new Set<string>()
  const pending=new Set<Line>(),work=new Set<Line>(),outbox=new Set<Line>()
  const totals=new Map<string,number>(),counts=new Map<string,number>()
  const marks=new Map(d.receipts.map(v=>[v.producer,v.serial])),events=new Map(d.receipts.map(v=>[v.event,v]))
  let disposed=false,busy=false,dirty=false,changed=false
  const notices:Notice[]=[]
  const now=()=>clock.now().instant
  const auth=(a:string)=>!disposed&&!locked()&&(access.authorised?.(a)??true)
  const visible=(l:Line,a:string)=>l.from===a||l.to===a&&l.delivered!==undefined
  function count(l:Line,n:number){
    const k=JSON.stringify([l.to,l.from])
    counts.set(k,(counts.get(k)??0)+n)
    totals.set(l.to,(totals.get(l.to)??0)+n)
  }
  function emit(type:string,l:Line,actor:string){
    changed=true
    notices.push({type,message:l.id,actor,instant:d.cursor})
  }
  function mutate<T>(fn:()=>T){
    busy=true
    try{
      const result=fn()
      if(changed){d.revision++;changed=false;checkpoint()}
      for(const n of notices.splice(0))for(const [fn,a] of [...listeners])if(a===n.actor&&auth(a)&&listeners.has(fn)){
        try{fn({...n})}catch{/* Isolate app listeners. */}
      }
      return result
    }finally{busy=false}
  }
  const person=(a:string)=>a===player||!!r.get(a)&&!r.current(a)?.absent
  const allowed=(a:string,b:string)=>!!phone.self(a)&&!!phone.contact(a,b)&&phone.available(a,b)
  function watch(a:string){
    if(watched.has(a))return
    watched.add(a)
    cleanup.push(phone.subscribe(a,(e:{type:string})=>{
      if(e.type==='contactsChanged')refresh()
      else dirty=true // Carrier handles cannot be admitted from inside its callback.
    }))
  }
  function online(a:string){
    return (access.online?.(a)??true)&&(a!==player||!!phone.status()?.allowed.includes('sms'))
  }
  // The installed carrier owns the player's device only. Check the other endpoint
  // independently so a store-and-forward delivery never needs the sender online.
  function leg(a:string,l:Line,kind:string){
    if(!online(a))return false
    if(a!==player)return true
    const device=phone.status()?.id
    if(!device)return false
    const req={actor:player as 'player',device,channel:'sms' as const,bytes:0,event:[id,l.id,kind,a].join(':')}
    if(phone.can(req)!=='ok')return false
    const h=phone.admit(req)
    if(typeof h==='string')return String(h)==='duplicate'
    try{return phone.complete(h)}finally{phone.release(h)}
  }
  function score(l:Line){
    if(!l.parent||!l.delivered)return
    const key=id+':'+l.parent
    const ids=[l.from,l.to].filter(a=>a!==player)
    const at=Math.floor(l.delivered/minute)
    if(!r.serial(key)&&ids.every(person)&&r.minute()===at){
      social.apply(key,1,Object.fromEntries(ids.map(a=>[a,r.get(a)!.revision])),[{
        kind:'reply',minute:at,actor:l.from,subject:l.to,message:id+':'+l.parent,response:id+':'+l.id,
        encounter:key,receipt:key,fact:key}])
    }
    if(r.serial(key)){l.credited=true;outbox.delete(l)}
  }
  function transmit(l:Line){
    if(!person(l.from)||!person(l.to))return
    if(!l.sent&&l.intent==='collection'&&!access.collection?.(l.to,l.from,d.cursor)){
      pending.delete(l);l.closed='failed';emit('failed',l,l.from);return
    }
    if(!allowed(l.from,l.to)){
      pending.delete(l)
      if(!l.delivered){l.closed='failed';emit('failed',l,l.from)}
      return
    }
    if(!l.sent){
      if(!auth(l.from))return
      if(!leg(l.from,l,'send'))return
      l.sent=d.cursor;emit('sent',l,l.from)
    }
    if(!l.delivered){
      if(!leg(l.to,l,'deliver'))return
      l.delivered=d.cursor;count(l,1)
      for(const a of [l.from,l.to])emit('delivered',l,a)
      emit('unread',l,l.to);emit('notification',l,l.to)
      if(l.parent){outbox.add(l);score(l)}
      if(l.to!==player)work.add(l)
    }
    pending.delete(l)
    if(l.read&&!l.seen){
      if(!online(l.from)||!online(l.to)||!leg(l.to,l,'ack')||!leg(l.from,l,'receipt')){pending.add(l);return}
      l.seen=d.cursor;emit('read',l,l.from)
    }
  }
  function create(from:string,to:string,intent:Intent,body:string,parent?:number){
    const l:Line={from,to,intent,body,created:d.cursor,id:d.lines.length+1}
    if(parent){l.parent=parent;d.lines[parent-1].finished=true}
    watch(from);watch(to);d.lines.push(l)
    emit('threadChanged',l,from);pending.add(l);transmit(l)
    return l.id
  }
  function expose(l:Line){
    if(l.read)return
    l.read=d.cursor;count(l,-1);emit('read',l,l.to)
    if(!question(l)){l.finished=true;work.delete(l)}
    transmit(l)
  }
  function occupied(a:string,t:number){
    if(phone.busy(a)||!person(a)||!phone.self(a))return true
    if(access.busy)return access.busy(a,t)
    const p=r.get(a),activity=r.current(a)?.activity
    const m=clock.at(t).minuteOfDay
    const absolute=Math.floor(t/minute)
    if(p?.conditions.some(c=>c.start<=absolute&&(c.end===null||absolute<c.end)&&/custody|incapacitated|combat/.test(c.key)))return true
    if(activity&&/break/i.test(activity.reason))return false
    return !!(p?.shift&&((m>=p.shift[0]&&m<p.shift[1])||m+1440<p.shift[1]))||
      !!activity&&/sleep|drive|combat|custody|incapacitated|class|shift/i.test(activity.reason)
  }
  function free(a:string,t:number){
    if(occupied(a,t))return false
    const local=clock.at(t)
    return local.minuteOfDay>=420&&local.minuteOfDay<1380
  }
  function due(l:Line,t:number){
    if(free(l.to,t))return t+(l.read?734:1034)
  }
  function schedule(){
    const active=new Set<string>()
    d.turns=d.turns.filter(turn=>{
      const l=d.lines[turn.message-1]
      if(l.finished||occupied(turn.actor,d.cursor)||!allowed(l.from,l.to)){changed=true;return false}
      active.add(turn.actor);return true
    })
    for(const l of work){
      if(l.finished){work.delete(l);continue}
      if(active.has(l.to))continue
      if(!allowed(l.from,l.to)){
        if(person(l.to)&&person(l.from)){work.delete(l);l.finished=true;changed=true}
        continue
      }
      const at=due(l,d.cursor)
      if(at){d.turns.push({message:l.id,actor:l.to,due:at});changed=true;active.add(l.to)}
    }
  }
  function advance(t:number){
    if(t<d.cursor)return
    d.cursor=t
    for(const turn of [...d.turns]){
      if(turn.due>t)continue
      const l=d.lines[turn.message-1]
      if(!allowed(l.from,l.to)||occupied(l.to,t))continue
      if(!l.read){
        expose(l)
        if(!l.finished){turn.due=t+734;continue}
      }else{
        const point=l.intent==='collection'?access.collection?.(l.to,l.from,t):access.place?.(l.to,l.from,t)
        if(allowed(l.to,l.from)&&(point||l.intent!=='collection')){
          create(l.to,l.from,'answer',point?(l.intent==='collection'?'I have the books by the glass doors at '+point+'.':'I’m at '+point+'.'):'I’d rather keep my location private.',l.id)
        }
        l.finished=true;changed=true
      }
    }
    schedule()
  }
  function refresh(){
    if(disposed||busy||locked()||now()<d.cursor)return
    dirty=false
    mutate(()=>{
      d.cursor=now()
      for(const l of [...pending])transmit(l)
      for(const l of outbox)score(l)
      advance(d.cursor)
    })
  }
  function command(op:'draft'|'send'|'cancel'|'read'|'respond',c:Command){
    if(disposed)return {status:'disposed'}
    if(!['send','draft','cancel','read','respond'].includes(op)||!c||typeof c!=='object')return {status:'invalid'}
    if(busy||!auth(c.actor)||now()<d.cursor)return {status:'unavailable'}
    const {actor:a,to:b,event,serial,producer,intent='note',body=''}=c
    if(![a,b,producer,event].every(valid)||a===b||!natural(serial)||!serial||!natural(c.expected)||!natural(c.instant)||
      typeof body!=='string'||Object.keys(c).some(k=>!['actor','to','producer','event','serial','expected','instant','intent','body','parent','message'].includes(k))||
      Object.values(c).some(v=>typeof v!=='string'&&!natural(v))||
      (c.parent!==undefined&&(!natural(c.parent)||op!=='respond'))||(c.message!==undefined&&(!natural(c.message)||!['read','cancel'].includes(op))))return {status:'invalid'}
    const key=JSON.stringify([op,JSON.stringify(c,Object.keys(c).sort())]),prior=events.get(event)
    if(prior)return prior.key===key?{status:'duplicate',receipt:{...prior}}:{status:'invalid'}
    if(serial!==(marks.get(producer)??0)+1||!natural(d.revision+1))return {status:'invalid'}
    if(c.expected!==d.revision||c.instant!==now())return {status:'stale'}
    const l=d.lines[(c.message??0)-1],parent=d.lines[(c.parent??0)-1]
    if(op==='read'){
      if(!l?.delivered||l.to!==a||l.from!==b||l.read)return {status:'invalid'}
    }else if(op==='cancel'){
      if(!l||l.from!==a||l.to!==b||l.sent||l.closed)return {status:'invalid'}
    }else{
      if(!allowed(a,b))return {status:'unavailable'}
      if(op==='respond'){
        if(!parent?.read||parent.to!==a||parent.from!==b||!question(parent)||parent.finished||
          !['answer','decline','clarify'].includes(intent)||intent==='answer'&&!valid(body))return {status:'invalid'}
      }else if(c.parent!==undefined||!['note','location','collection'].includes(intent))return {status:'invalid'}
      if(op==='send'&&(intent==='note'&&!valid(body)||intent==='collection'&&!access.collection?.(b,a,c.instant)))return {status:'invalid'}
      if(op==='send'&&a!==player&&(!social.decide('text',a,b,{reachable:true,topic:intent!=='note'}).allowed||!free(a,c.instant)))return {status:'unavailable'}
    }
    return mutate(()=>{
      d.cursor=c.instant
      let message=0
      if(op==='read'){expose(l);message=l.id}
      else if(op==='cancel'){pending.delete(l);l.closed='cancelled';message=l.id;emit('threadChanged',l,a)}
      else{
        d.drafts=d.drafts.filter(x=>x.actor!==a||x.to!==b)
        if(op==='draft')d.drafts.push({actor:a,to:b,body})
        else{
          const words={location:'Where are you?',collection:'Where should I pick up the books?',note:body,answer:body,decline:'I’d rather not say.',clarify:'Which place do you mean?'}
          message=create(a,b,intent,words[intent],c.parent)
        }
      }
      changed=true;schedule()
      const receipt={event,serial,producer,key,message,revision:d.revision+1}
      events.set(event,receipt);marks.set(producer,serial);d.receipts.push(receipt)
      return {status:'committed',receipt:{...receipt}}
    })
  }
  function project(a:string,l:Line){
    const {seen,read,credited,finished,...line}=l
    const status:NonNullable<Line['closed']>|'read'|'delivered'|'sent'|'queued'=l.closed??((a===l.from?seen:read)?'read':l.delivered?'delivered':l.sent?'sent':'queued')
    return {...line,typing:a===l.from&&!!seen&&d.turns.some(t=>t.message===l.id)&&online(l.to)&&online(l.from),read:a===l.from?seen:read,thread:pair(l.from,l.to),
      status}
  }
  function history(a:string,thread:string,before:number|null=null){
    if(!auth(a))return []
    return d.lines.filter(l=>visible(l,a)&&pair(l.from,l.to)===thread&&(!before||l.id<before)).slice(-50).map(l=>project(a,l))
  }
  function threads(a:string,before:number|null=null){
    const latest=new Map<string,Line>()
    if(auth(a))for(const l of d.lines)if(visible(l,a))latest.set(l.from===a?l.to:l.from,l)
    return [...latest].filter(([,l])=>!before||l.id<before).sort((x,y)=>y[1].id-x[1].id).slice(0,50)
      .map(([to,l])=>({peer:to,name:phone.contact(a,to)?.name??r.known(a,to)?.name??'Former contact',
        unread:counts.get(JSON.stringify([a,to]))??0,...project(a,l)}))
  }
  function stop(){
    if(disposed)return
    disposed=true;listeners.clear()
    for(const off of cleanup.reverse())off()
  }
  // Dry-run the turn queue in the clock draft. The clock publishes crossed
  // boundaries in order after every participant has committed successfully.
  type Timer={cursor:number,queue:{actor:string,at:number,answer:boolean}[]}
  let cursor=d.cursor
  try{
    for(const l of d.lines){
      if(!l.closed&&(!l.delivered||l.read&&!l.seen))pending.add(l)
      if(l.delivered&&!l.read)count(l,1)
      if(l.delivered&&!l.finished&&l.to!==player)work.add(l)
      if(l.parent&&l.delivered&&!r.serial(id+':'+l.parent))outbox.add(l)
      watch(l.from);watch(l.to)
    }
    watch(player)
    cleanup.push(phone.watch(()=>{dirty=true}),r.subscribe(undefined,e=>{if(e.kinds.includes('death')||work.size)dirty=true}))
    cleanup.push(clock.participate<Timer>(id,{
      due:()=>!!work.size,
      snapshot(){
        const queue:Timer['queue']=[]
        const ends=new Map<string,number>()
        for(const l of work){
          const turn=d.turns.find(v=>v.message===l.id)
          const at=turn?.due??due(l,ends.get(l.to)??d.cursor)
          if(!at)continue
          queue.push({actor:l.to,at,answer:!l.read&&question(l)})
          ends.set(l.to,at+(!l.read&&question(l)?734:0))
        }
        return {cursor,queue}
      },
      nextBoundary(after,through,draft){
        let at=Infinity
        for(const q of draft.queue)if(q.at>after)at=Math.min(at,q.at)
        if(draft.queue.length<work.size)at=Math.min(at,after-after%minute+minute)
        return at<=through?{id:'turn',instant:at}:null
      },
      advance(_,through,draft){draft.cursor=through},
      reduce(e,draft){
        for(const q of draft.queue)if(q.at===e.instant&&q.answer){q.at+=734;q.answer=false}
        if(!draft.queue.length)for(const l of work){
          const at=due(l,e.instant)
          if(at)draft.queue.push({actor:l.to,at,answer:!l.read&&question(l)})
        }
      },
      validate:draft=>natural(draft.cursor),
      commit(draft){cursor=draft.cursor},restore(original){cursor=original.cursor}
    }))
    cleanup.push(clock.subscribe(id,e=>{
      if(disposed||locked()||busy)return
      if('instant' in e&&e.owner===id)mutate(()=>advance(e.instant))
      if('reached' in e&&(dirty||d.turns.some(t=>t.due<=e.reached)))refresh()
    }))
    refresh()
  }catch(error){stop();throw error}
  return {threads,history,unread:(a:string)=>auth(a)?totals.get(a)??0:0,
    choices(a:string,message:number){
      const l=d.lines[message-1]
      return auth(a)&&l?.to===a&&l.delivered&&question(l)&&!l.finished&&allowed(a,l.from)?['answer','decline','clarify']:[]},
    receipt(a:string,message:number){
      const l=d.lines[message-1]
      return auth(a)&&l&&visible(l,a)?project(a,l):undefined},
    draftText:(a:string,to:string)=>auth(a)?d.drafts.find(v=>v.actor===a&&v.to===to)?.body:undefined,
    revision:()=>d.revision,serial:(producer:string)=>marks.get(producer)??0,
    command,draft:(c:Command)=>command('draft',c),send:(c:Command)=>command('send',c),read:(c:Command)=>command('read',c),
    cancel:(c:Command)=>command('cancel',c),respond:(c:Command)=>command('respond',c),
    subscribe(a:string,fn:(n:Notice)=>void){
      if(auth(a))listeners.set(fn,a)
      return ()=>{listeners.delete(fn)}
    },
    save:()=>structuredClone(d),stop,refresh,update(){if(dirty)refresh()}}
}
export type Messaging=ReturnType<typeof messaging>
