import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {Messaging} from '../messaging-backend/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {channelKey,natural,text,type Roster} from '../messaging-backend/channels.ts'
import {validate} from '../feature-modules/storage.ts'
import type {Town} from '../../household.ts'

export const id='dating-and-romance',player='player'
export const activities=['walks','coffee','conversation']
const key=(...parts:string[])=>JSON.stringify(parts)
const pair=(a:string,b:string)=>key(...[a,b].sort())
const encoder=new TextEncoder()
export function hash(s:string){
  let n=0
  for(const b of encoder.encode(s))n=(Math.imul(31,n)+b)>>>0
  return n
}
function defaultActivity(actor:string,varied:boolean){
  if(actor===player)return activities[0]
  const n=hash('activity/'+actor)
  if(!varied)return activities[n%3]
  // Equal-length resident IDs correlate with the app enrollment hash modulo 3.
  // Mix across bits before selecting a card activity, without changing enrollment.
  const mixed=Math.imul(n^(n>>>16),0x45d9f3b)
  return activities[((mixed^(mixed>>>16))>>>0)%activities.length]
}
export type Preferences={open:boolean,enrolled:boolean,activity:string,publish:boolean,prompt:boolean,
  min?:number,max?:number,accept?:string[],exclude?:string[],willing?:boolean,age?:number|null,
  incapable?:boolean,danger?:boolean,conflict?:string[],incomplete?:boolean,unsolicited?:boolean}
type Profile=Preferences&{revision:number}
type Decision={a:string,b:string,own:number,other:number,like:boolean,instant:number}
type Match={a:string,b:string,key:string,introduced?:boolean}
type Action='profile'|'like'|'pass'|'unmatch'|'block'|'reopen'|'question'|'introduction'
type Command={actor:string,target:string,op:Action,owner:string,event:string,serial:number,instant:number,
  expected:number,other:number,profile?:Preferences}
type Receipt={command:Command,revision:number}
type State={revision:number,variedActivities?:true,profiles:Record<string,Profile>,decisions:Record<string,Decision>,matches:Record<string,Match>,
  days:Record<string,string>,cursor:Record<string,string>,blocked:string[],retired:string[],declined:string[],
  gains:Record<string,string>,attempts:string[],receipts:Receipt[]}
const blank=():State=>({revision:0,variedActivities:true,profiles:{},decisions:{},matches:{},days:{},cursor:{},blocked:[],retired:[],declined:[],gains:{},attempts:[],receipts:[]})
function valid(p:Preferences){
  return p&&[p.open,p.enrolled,p.publish,p.prompt].every(v=>typeof v==='boolean')&&text(p.activity)&&
    [p.min,p.max].every(v=>v===undefined||natural(v))&&(p.min??0)<=(p.max??Infinity)&&
    [p.accept,p.exclude,p.conflict].every(v=>v===undefined||Array.isArray(v)&&v.every(text))&&
    [p.willing,p.incapable,p.danger,p.incomplete,p.unsolicited].every(v=>v===undefined||typeof v==='boolean')&&
    (p.age==null||natural(p.age))&&(!p.enrolled||p.publish&&p.open)
}
export function accepts(raw:unknown):raw is State{
  try{
    validate(raw)
    const s=raw as State
    if(Object.hasOwn(s,'variedActivities')&&s.variedActivities!==true)return false
    if(![s.days,s.cursor,s.gains,s.profiles,s.matches,s.decisions].every(v=>v&&typeof v==='object'&&!Array.isArray(v)))return false
    if(!natural(s.revision)||s.receipts.length!==s.revision)return false
    const seq=new Map<string,number>(),events=new Set<string>()
    for(const [i,{command:c,revision}] of s.receipts.entries()){
      if(!['profile','like','pass','unmatch','block','reopen','question','introduction'].includes(c.op)||
        c.owner!==id+'/'+c.actor||c.op==='profile'&&(!c.profile||!valid(c.profile))||revision!==i+1||!text(c.event)||events.has(c.event)||!text(c.owner)||c.serial!==(seq.get(c.owner)??0)+1||
        !natural(c.instant)||!text(c.actor)||!text(c.target)||!natural(c.expected)||!natural(c.other))return false
      seq.set(c.owner,c.serial);events.add(c.event)
    }
    for(const list of [s.retired,s.declined,s.blocked])for(const k of list){
      const v=JSON.parse(k)
      if(!Array.isArray(v)||v.length!==2||!v.every(text)||v[0]===v[1])return false
    }
    return [s.retired,s.declined,s.blocked,s.attempts].every(v=>Array.isArray(v)&&v.every(text))&&
      [s.days,s.cursor,s.gains].every(v=>Object.values(v).every(text))&&
      Object.values(s.profiles).every(p=>valid(p)&&natural(p.revision))&&
      Object.entries(s.decisions).every(([k,v])=>k===key(v.a,v.b)&&v.a!==v.b&&natural(v.instant)&&natural(v.own)&&natural(v.other)&&typeof v.like==='boolean')&&
      Object.entries(s.matches).every(([k,m])=>k===pair(m.a,m.b)&&text(m.key)&&s.decisions[key(m.a,m.b)]?.like&&s.decisions[key(m.b,m.a)]?.like)
  }catch{return false}
}
export type Opportunity={kind:'class'|'work'|'party',occurrence:string,attendees:string[],speakers:string[],
  isPresent:(a:string)=>boolean,confirmed:(a:string)=>boolean,clear:(a:string,b:string)=>boolean}
type Turn={offered?:boolean,a:string,b:string,start:number,guard:()=>boolean,delivered:boolean,reply:(stage:string)=>void,
  replyTime?:{last:number,fixedMs:number}}
export function dating(r:Residents,social:Relationships,msg:Messaging,phone:PhoneNetwork,clock:GameClock,
  town:Town,saved?:State,checkpoint=()=>{},locked=()=>false,
  available:(actor:string)=>boolean=()=>true,onQuestion?:(actor:string)=>void){
  if(saved&&!accepts(saved))throw Error('Invalid dating history')
  const s=structuredClone(saved??blank()),now=()=>clock.now().instant,day=()=>clock.now().date
  const parents=new Map<string,Set<string>>(),partners=new Map<string,string>(),ids=new Set<string>()
  const listeners=new Map<string,Set<(event:object)=>void>>(),turns=new Set<Turn>()
  const events=new Map(s.receipts.map(v=>[v.command.event,v])),seq=new Map(s.receipts.map(v=>[v.command.owner,v.command.serial]))
  let minute=-1,batch=false,dirty=false
  function saveChange(){if(batch)dirty=true;else checkpoint()}
  let stopped=false,busy=false,listed:string[]=[],size=-1,edgeCount=-1
  const incomingByActor=new Map<string,Set<string>>()
  function track(a:string,b:string){
    let set=incomingByActor.get(b)
    if(!set)incomingByActor.set(b,set=new Set())
    set.add(a)
  }
  for(const v of Object.values(s.decisions))if(v.like)track(v.a,v.b)
  const defaults=new Map<string,Profile>()
  function profile(a:string):Profile{
    if(Object.hasOwn(s.profiles,a))return s.profiles[a]
    let p=defaults.get(a)
    if(!p){
      const open=a===player||hash('open/'+a)%5!==0
      const enrolled=a!==player&&open&&hash('app/'+a)%3===0
      p={revision:0,open,enrolled,publish:a!==player,
        activity:defaultActivity(a,enrolled&&s.variedActivities===true),prompt:a!==player}
      defaults.set(a,p)
    }
    return p
  }
  function index(){
    listed=[...ids,player].filter(a=>profile(a).enrolled&&!partners.has(a)&&adult(a)).sort()
  }
  function sync(){
    if(size===town.people.length&&edgeCount===town.edges.length)return
    size=town.people.length;edgeCount=town.edges.length;minute=-1
    for(const p of town.people)ids.add(p.id)
    for(const [a,kind,b] of town.edges){
      if(kind==='parentOf'){
        if(!parents.has(b))parents.set(b,new Set())
        parents.get(b)!.add(a)
      }
      if(kind==='partners'&&social.read(a,b)?.partner&&social.read(b,a)?.partner){
        partners.set(a,b);partners.set(b,a)
      }
    }
    index()
  }
  function age(a:string){return profile(a).age===undefined?a===player?21:r.get(a)?.age:profile(a).age}
  function adult(a:string){const n=age(a);return n!=null&&natural(n)&&n>=18&&(a===player||(r.get(a)?.age??0)>=18)}
  function family(a:string){
    const depths=new Map<string,number>(),path=new Set<string>()
    function visit(x:string,n:number):boolean{
      if(path.has(x)||profile(x).incomplete||x!==player&&!ids.has(x))return false
      if((depths.get(x)??Infinity)<=n)return true
      depths.set(x,n);path.add(x)
      for(const p of parents.get(x)??[])if(!visit(p,n+1))return false
      path.delete(x);return true
    }
    return visit(a,0)?depths:undefined
  }
  function agrees(a:string,b:string){
    const p=profile(a),n=age(b)
    return n!=null&&n>=(p.min??18)&&n<=(p.max??Infinity)&&(!p.accept||p.accept.includes(b))&&
      !p.exclude?.includes(b)&&!p.conflict?.includes(b)&&!p.incapable&&!p.danger&&!s.blocked.includes(key(a,b))&&
      !partners.has(a)&&adult(a)&&!r.get(a)?.conditions.some(c=>/combat|incapacitated|danger|custody/i.test(c.key)&&c.start<=r.minute()&&(c.end===null||c.end>r.minute()))&&(a===player||!!r.get(a)&&r.get(a)?.death===undefined&&!r.current(a)?.absent)
  }
  function eligible(a:string,b:string){
    if(stopped||locked()||a===b||!agrees(a,b)||!agrees(b,a)||!phone.available(a,b))return false
    const languages=(x:string)=>(r.get(x)?.languages??['en']).map(v=>v==='English'?'en':v)
    if(!languages(a).some(v=>languages(b).includes(v)))return false
    const left=family(a),right=family(b)
    if(!left||!right||left.has(b)||right.has(a))return false
    for(const [x,n] of left)if(n<=2&&(right.get(x)??Infinity)<=2)return false
    return true
  }
  function decisionFor(a:string,b:string){
    const d=s.decisions[key(a,b)]
    if(d&&d.own===profile(a).revision&&d.other===profile(b).revision)return d
  }
  function visible(a:string,b:string){
    return profile(a).enrolled&&profile(b).enrolled&&!s.matches[pair(a,b)]&&!decisionFor(a,b)&&
      !s.retired.includes(key(a,b))&&!s.retired.includes(key(b,a))&&eligible(a,b)
  }
  function card(a:string){
    const p=r.get(a)
    return Object.freeze({id:a,name:p?.name.split(' ')[0]??'You',age:age(a),routine:p?.duty??'student',
      activity:profile(a).activity,revision:profile(a).revision})
  }
  function profiles(a:string,cursor=s.cursor[a]??a,limit=12){
    sync()
    const rows:ReturnType<typeof card>[]=[]
    let lo=0,hi=listed.length
    while(lo<hi){const m=(lo+hi)>>1;if(listed[m]<=cursor)lo=m+1;else hi=m}
    for(let i=0;i<listed.length&&rows.length<limit;i++){
      const b=listed[(lo+i)%listed.length]
      if(visible(a,b))rows.push(card(b))
    }
    return Object.freeze({rows:Object.freeze(rows),cursor:rows.at(-1)?.id})
  }
  function grant(m:Match,closed=false){
    const label='Match · '+card(m.a===player?m.b:m.a).name
    const batch:Roster={kind:'match',owner:id,key:m.key,label,
      members:[m.a,m.b].map(id=>({id,read:true,post:true,enrolled:true})),revision:closed?2:1,closed}
    const serial=msg.serial(id)+1
    return msg.roster({producer:id,event:id+'/'+serial,instant:now(),serial,expected:msg.revision(),batch}).status==='committed'
  }
  const channel=(m:Match)=>channelKey({kind:'match',owner:id,key:m.key})
  function close(m:Match){
    if(!grant(m,true))return false
    delete s.matches[pair(m.a,m.b)]
    for(const k of [key(m.a,m.b),key(m.b,m.a)]){delete s.decisions[k];s.retired.push(k)}
    return true
  }
  function emit(type:string,a:string,b:string){
    for(const actor of new Set([a,b]))for(const fn of listeners.get(actor)??[]){
      try{fn(Object.freeze({type,actor,target:actor===a?b:a,instant:now(),sequence:s.revision}))}catch{/* independent observers */}
    }
  }
  function issue(actor:string,op:Action,target:string,profileChange?:Preferences){
    const owner=id+'/'+actor,serial=(seq.get(owner)??0)+1
    return act({actor,op,target,owner,serial,event:key(owner,String(serial)),instant:now(),expected:profile(actor).revision,
      other:profile(target).revision,...(profileChange?{profile:profileChange}:{})})
  }
  function act(c:Command){
    if(stopped)return 'disposed'
    if(!c||busy||locked())return 'unavailable'
    try{validate(c)}catch{return 'invalid'}
    const {actor:a,target:b,op,owner,event,serial}=c,prior=events.get(event)
    if(prior)return JSON.stringify(prior.command)===JSON.stringify(c)?'duplicate':'invalid'
    if(![a,b,event,owner].every(text)||!r.participant(a)||!r.participant(b)||owner!==id+'/'+a||
      !natural(serial)||serial!==(seq.get(owner)??0)+1||!natural(s.revision+1))return 'invalid'
    const p=profile(a),q=profile(b),k=pair(a,b),m=s.matches[k]
    if(c.expected!==p.revision||c.other!==q.revision||c.instant!==now())return 'stale'
    if((a===b)!==(op==='profile'))return 'invalid'
    busy=true
    try{
      let change=''
      switch(op){
        case 'profile':{
          if(!c.profile||!valid(c.profile)||!natural(p.revision+1)||c.profile.enrolled&&!adult(a))return 'invalid'
          if(!c.profile.enrolled)for(const match of Object.values(s.matches)){
            if([match.a,match.b].includes(a)&&!close(match))return 'unavailable'
          }
          s.profiles[a]={...structuredClone(c.profile),revision:p.revision+1}
          index();change='profileChanged';break
        }
        case 'like':case 'pass':{
          if(!visible(a,b))return 'denied'
          const like=op==='like',opposite=decisionFor(b,a)
          const decision={a,b,own:p.revision,other:q.revision,like,instant:now()}
          s.decisions[key(a,b)]=decision
          if(like&&opposite?.like){
            const match={a,b,key:'pair/'+(s.revision+1)}
            s.matches[k]=match
            if(!grant(match)){delete s.matches[k];delete s.decisions[key(a,b)];return 'unavailable'}
            change='matched'
          }
          if(like)track(a,b)
          s.cursor[a]=b
          if(a!==player)s.days[a]=day()
          break
        }
        case 'block':case 'unmatch':
          if(!m&&op==='unmatch')return 'denied'
          if(m&&!close(m))return 'unavailable'
          if(op==='block'){
            s.blocked.push(key(a,b));delete s.decisions[key(a,b)];delete s.decisions[key(b,a)]
          }
          change='routeClosed';break
        case 'reopen':
          for(const list of [s.blocked,s.retired,s.declined])if(list.includes(key(a,b)))list.splice(list.indexOf(key(a,b)),1)
          break
        case 'introduction':case 'question':{
          if(!m||!eligible(a,b)||op==='introduction'&&(!p.prompt||!q.prompt))return 'denied'
          const producer=id+'/prompt',serial=msg.serial(producer)+1
          const result=msg.command('send',{actor:a,to:channel(m),event:producer+serial,serial,producer,
            instant:now(),expected:msg.revision(),intent:'preference'})
          if(result.status!=='committed')return result.status
          break
        }
        default:return 'invalid'
      }
      const receipt={command:structuredClone(c),revision:++s.revision}
      s.receipts.push(receipt);events.set(event,receipt);seq.set(owner,serial)
      if(change)emit(change,a,b)
      saveChange()
      return 'committed'
    }finally{busy=false}
  }
  function review(a:string){
    if(a===player||s.days[a]===day()||!profile(a).enrolled||!msg.reviewReady(a))return
    const incoming=[...incomingByActor.get(a)??[]].map(b=>decisionFor(b,a))
      .filter((v):v is Decision=>!!v?.like&&visible(a,v.a))
      .sort((u,v)=>u.instant-v.instant||(u.a<v.a?-1:1))[0]
    const b=incoming?.a??profiles(a,undefined,1).rows[0]?.id
    if(!b)return
    return issue(a,profile(a).activity===profile(b).activity||hash('like/'+a+'/'+b)%4===0?'like':'pass',b)
  }
  function willing(a:string,b:string){
    const p=profile(a),v=social.read(a,b)
    return p.open&&p.willing!==false&&(p.willing===true||available(a))&&v&&v.stage!=='rival'&&v.trust>=0&&
      (p.activity===profile(b).activity||v.liking>=2)
  }
  function score(kind:'opening'|'flirt',a:string,b:string){
    const serial=r.serial(id)+1,receipt=id+'/turn/'+serial
    const expected=Object.fromEntries([a,b].filter(x=>x!==player).map(x=>[x,r.get(x)!.revision]))
    return social.apply(id,serial,expected,[{actor:a,subject:b,kind,minute:r.minute(),receipt,fact:receipt,
      ...(kind==='opening'?{encounter:receipt}:{}),eligible:true,related:false,ages:[age(a)!,age(b)!],
      consent:[true,true],interested:[true,true]}]).status==='committed'
  }
  function canAsk(a:string,b:string){
    return eligible(a,b)&&!s.declined.includes(key(b,a))&&![...turns].some(t=>[t.a,t.b].some(v=>v===a||v===b))
  }
  function ask(a:string,b:string,guard:()=>boolean,reply:(stage:string)=>void,opened=false){
    if(!guard()||!canAsk(a,b)||!natural(now()+567)||!opened&&!score('opening',a,b))return false
    const start=now()
    turns.add({a,b,start,guard,reply,delivered:false,replyTime:a===player?{last:start,fixedMs:0}:undefined});return true
  }
  function finish(t:Turn,yes:boolean){
    const {a,b}=t,k=pair(a,b)
    turns.delete(t)
    if(!t.guard()||!eligible(a,b))return t.reply('cancel')
    if(!yes)s.declined.push(key(b,a))
    else if(s.gains[k]!==day()){
      if(!score('flirt',a,b))return t.reply('cancel')
      s.gains[k]=day()
    }
    saveChange();t.reply(yes?'yes':'no')
  }
  function updateTurns(dt=0){
    for(const t of turns){
      if(!t.guard()||!eligible(t.a,t.b)){turns.delete(t);t.reply('cancel');continue}
      const instant=now(),timer=t.replyTime
      // Clock callbacks also inspect turns. Only a gameplay frame can fill in
      // time for a player question while the clock is pinned.
      if(timer&&dt>0&&Number.isFinite(dt)){
        if(timer.last===instant)timer.fixedMs+=dt*1000
        timer.last=instant
      }
      const elapsed=instant-t.start+(timer?.fixedMs??0)
      if(!t.delivered&&elapsed>=234){t.delivered=true;t.reply('heard')}
      if(elapsed>=567&&!t.offered){
        t.offered=true
        if(t.b===player)onQuestion?.(t.a)
        else finish(t,!!willing(t.b,t.a))
      }
    }
  }
  function opportunity(o:Opportunity){
    if(stopped||locked()||!text(o.occurrence)||!['party','work','class'].includes(o.kind))return
    for(const a of [...o.speakers].sort()){
      const k=key(o.kind,o.occurrence,a)
      if(a===player||!o.attendees.includes(a)||s.attempts.includes(k))continue
      const ready=(b:string)=>[a,b].every(x=>o.isPresent(x)&&o.confirmed(x))&&o.clear(a,b)&&o.clear(b,a)
      const shared=(b:string)=>Number(profile(a).activity===profile(b).activity)
      const liking=(b:string)=>social.read(a,b)?.liking??0
      const b=o.attendees.filter(b=>canAsk(a,b)&&ready(b)&&willing(a,b)&&(b!==player||profile(b).unsolicited!==false))
        .sort((x,y)=>shared(y)-shared(x)||liking(y)-liking(x)||(x<y?-1:1))[0]
      if(b&&ask(a,b,()=>ready(b),()=>{})){s.attempts.push(k);checkpoint()}
    }
  }
  sync()
  const adapters=new Map<string,()=>void>()
  function attach(owner:string,adapter:{current:()=>Opportunity[],subscribe:(run:()=>void)=>()=>void}){
    if(stopped||adapters.has(owner)||!text(owner))throw Error('Unavailable opportunity source')
    const check=()=>{if(adapters.has(owner))for(const o of adapter.current())opportunity(o)}
    const off=adapter.subscribe(check)
    const release=()=>{if(adapters.get(owner)===release){adapters.delete(owner);off()}}
    adapters.set(owner,release);check()
    return release
  }
  // A timetable alone never supplies proof that two people could talk.
  const pending=new Set<string>()
  const offResidents=r.subscribe(undefined,e=>{
    if(e.kinds.includes('activity')||e.kinds.includes('observation'))for(const a of e.ids)pending.add(a)
  })
  function meetings(){
    if(!pending.size)return
    const occurrences=new Map<string,{kind:Opportunity['kind'],attendees:string[]}>()
    for(const a of pending){
      const activity=r.current(a)?.activity
      if(!activity)continue
      const {decision,reason,place}=activity
      const kind=/class break|class release/i.test(reason)?'class':/shift end|work break/i.test(reason)?'work':/party mingling/i.test(reason)?'party':undefined
      if(!kind)continue
      const k=key(kind,decision,place)
      const group=occurrences.get(k)??{kind,attendees:[] as string[]}
      group.attendees.push(a);occurrences.set(k,group)
    }
    pending.clear()
    for(const [occurrence,{kind,attendees}] of occurrences){
      const isPresent=(a:string)=>{
        const v=r.current(a)?.activity
        return !!v&&key(kind,v.decision,v.place)===occurrence
      }
      const evidence=(a:string)=>r.fact(a,'daily-routine-planner','conversation/'+occurrence) as
        {accessible?:boolean,group?:string,admitted?:boolean,until?:number}|undefined
      const confirmed=(a:string)=>{
        const e=evidence(a)
        return !!e?.accessible&&!!e.group&&(e.until??0)>now()&&(kind!=='party'||e.admitted===true)
      }
      opportunity({kind,occurrence,attendees,speakers:attendees,isPresent,confirmed,
        clear:(a,b)=>evidence(a)?.group===evidence(b)?.group})
    }
  }
  // Distinguish cards, never their stored match channels. Keep the tie order
  // stable as a match moves between the active and Reopen lists.
  function matchNames(p:ReturnType<typeof status>,firstOnly=false){
    const names=new Map<string,string>()
    for(const m of p.matches)names.set(m.target,firstOnly?card(m.target).name:r.get(m.target)?.name??'Match')
    for(const b of p.reopen)names.set(b,firstOnly?card(b).name:r.get(b)?.name??'former match')
    function distinguish(detail:(id:string,index:number)=>string){
      const groups=new Map<string,string[]>()
      for(const [id,name] of names){
        const group=groups.get(name)??[]
        group.push(id);groups.set(name,group)
      }
      for(const [name,group] of groups)if(group.length>1)
        group.sort().forEach((id,i)=>names.set(id,name+detail(id,i)))
    }
    distinguish(id=>{const n=age(id);return n==null?'':', '+n})
    distinguish(id=>' · '+card(id).routine)
    distinguish((_,i)=>' #'+(i+1))
    return names
  }
  function matchLabels(actor:string){
    if(actor!==player)return
    const p=status(actor)
    if(p.matches.length<2)return
    const first=p.matches.map(m=>card(m.target).name),counts=new Map<string,number>()
    for(const name of first)counts.set(name,(counts.get(name)??0)+1)
    if(counts.size===first.length)return
    const names=matchNames(p,true),labels=new Map<string,string>()
    p.matches.forEach((m,i)=>{
      if(counts.get(first[i])!>1)labels.set(m.channel,'Match · '+names.get(m.target)!)
    })
    return labels
  }
  const detach=msg.attach(id,{current:()=>false,subscribe:()=>()=>{},matchLabels,
    match:(name,a,b)=>s.matches[pair(a,b)]?.key===name&&eligible(a,b)&&profile(a).enrolled&&profile(b).enrolled,
    introduction:(name,a)=>Object.values(s.matches).some(m=>m.key===name&&!m.introduced&&
      [m.a,m.b].includes(a)&&profile(m.a).prompt&&profile(m.b).prompt),
    preference:a=>profile(a).publish?profile(a).activity:undefined,
    unmatch(name,a){
      const m=Object.values(s.matches).find(v=>v.key===name)
      if(m&&[m.a,m.b].includes(a))issue(a,'unmatch',a===m.a?m.b:m.a)
    }})
  const off=social.subscribe(undefined,e=>{
    for(const {from:a,to:b} of e.changes){
      if(social.read(a,b)?.partner&&partners.get(a)!==b){partners.set(a,b);index()}
      else if(!social.read(a,b)?.partner&&partners.get(a)===b){partners.delete(a);index()}
    }
  })
  function options(a:string){
    const others=new Set<string>()
    for(const list of [s.declined,s.retired,s.blocked])for(const k of list){
      const [from,to]=JSON.parse(k)
      if(from===a)others.add(to)
    }
    return Object.freeze([...others])
  }
  let app:undefined|(()=>void)
  function takeover(open:()=>void){
    if(app||stopped)throw Error('Dating app already attached')
    app=open
    return ()=>{if(app===open)app=undefined}
  }
  function status(a:string){
    return Object.freeze({...structuredClone(profile(a)),reopen:options(a),matches:Object.freeze(Object.values(s.matches)
      .filter(m=>[m.a,m.b].includes(a)).map(m=>Object.freeze({target:a===m.a?m.b:m.a,channel:channel(m)})))})
  }
  function update(dt=0){
    if(stopped||locked())return
    sync();updateTurns(dt);meetings()
    if(minute===r.minute())return
    minute=r.minute()
    for(const m of Object.values(s.matches))if([m.a,m.b].every(a=>a===player||ids.has(a)&&!r.current(a)?.absent)&&
      (partners.has(m.a)||partners.has(m.b)||!phone.available(m.a,m.b)||[m.a,m.b].some(a=>r.get(a)?.death!==undefined)))
      issue(m.a,'unmatch',m.b)
    batch=true
    try{
      for(const a of listed)review(a)
      for(const m of Object.values(s.matches)){
        if(m.introduced||!eligible(m.a,m.b)||!profile(m.a).prompt||!profile(m.b).prompt)continue
        const speaker=[m.a,m.b].find(x=>x!==player&&msg.reviewReady(x))
        if(speaker&&msg.introduce(speaker,channel(m))){m.introduced=true;dirty=true}
      }
    }finally{batch=false;if(dirty){dirty=false;checkpoint()}}
  }
  const releaseClock=clock.participate(id,{
    due:()=>turns.size>0,
    snapshot:()=>({cursor:now(),due:[...turns].flatMap(t=>[t.start+234,t.start+567])}),
    nextBoundary(after,through,draft){
      const instant=Math.min(...draft.due.filter(at=>at>after))
      return instant<=through?{id:'speech',instant}:null
    },
    advance(_,through,draft){draft.cursor=through},
    reduce(event,draft){draft.due=draft.due.filter(at=>at>event.instant)},
    validate:draft=>natural(draft.cursor),commit(){},restore(){}
  })
  const unclock=clock.subscribe(id,e=>{if('reached' in e&&turns.size)updateTurns()})
  return {attach,takeover,app:()=>app,act,issue,review,ask,canAsk,eligible,opportunity,update,updateTurns,profiles,status,matchNames,
    answer(yes:boolean){for(const t of turns)if(t.b===player&&now()>=t.start+567)finish(t,yes)},
    cancel(){for(const t of turns)if(t.a===player||t.b===player)turns.delete(t)},
    view:(a:string,b:string)=>Object.freeze({id:b,name:r.known(a,b)?.name,availability:visible(a,b)?'single':'unknown'}),
    receipt(a:string,event:string){const v=events.get(event);return v?.command.actor===a?structuredClone(v):undefined},
    subscribe(a:string,fn:(event:object)=>void){
      const set=listeners.get(a)??new Set();set.add(fn);listeners.set(a,set);return ()=>set.delete(fn)
    },
    save:()=>structuredClone(s),stop(){if(!stopped){stopped=true;turns.clear();listeners.clear();off();offResidents();for(const release of adapters.values())release();unclock();releaseClock();detach()}},
    partner:(a:string)=>partners.get(a)}
}
export type Dating=ReturnType<typeof dating>
