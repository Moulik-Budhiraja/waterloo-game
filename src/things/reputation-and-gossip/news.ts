import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {Perception,Pose,Sample} from '../perception/index.ts'
import type {GameClock} from '../game-clock/index.ts'

const weights={robbery:-4,fight:-4,injury:-4,shove:-2,theft:-2,damage:-2,betrayal:-2,broken:-2,
 promise:2,favour:2,shift:2,repayment:2,return:2,prevention:4,rescue:4,defence:0,ambiguous:0,neutral:0}
const kinds=['floor','workplace','team','neighbourhood','staff'] as const
const day=86400000,week=7*day
type Member={id:string,read:boolean,post:boolean,start?:number,end?:number}
export type Group={kind:typeof kinds[number],key:string,members:Member[]}
type Registry={owner:string,revision:number,rows:Group[]}
type Device={id:string,online:boolean,free:boolean,wake:number,activity:string,post:boolean,follow:string[],block:string[],addresses:string[]}
export type Outcome={owner:string,receipt:string,episode:string,act:keyof typeof weights,at:number,public:boolean,reshare:boolean,
 groups:string[],recording:boolean,subject:string}
type Origin=Outcome & {author:string,handle:string,revoked?:number,withdrawn?:number}
type Account={handle:string,root:string,id:string,learned:number,path:string[],groups:string[],via?:string,spokenBy?:string}
type Send={key:string,parent:string,group:string,at:number,urgent:boolean,readers:string[],removed?:boolean,correction:boolean}
type Inbox={send:string,id:string,due:number,delivered?:number,opened?:number,read?:number,cancelled?:boolean}
type Draft={key:string,parent:string,group:string,start:number,urgent:boolean,correction:boolean}
type State={now:number,registries:Registry[],devices:Device[],origins:Origin[],accounts:Account[],sends:Send[],inbox:Inbox[],
 drafts:Draft[],failed:{key:string,retry:number,reason:string}[],revision:number}
type Adapter={reserve:(d:Readonly<Draft>)=>boolean,send:(d:Readonly<Send>)=>'accepted'|'retry'|'refused',
 cancel:(key:string)=>void,recover:(s:Send[],i:Inbox[])=>void,subscribe:(notify:()=>void)=>()=>void}
const copy=structuredClone
const str=(x:unknown):x is string=>typeof x==='string'&&!!x.trim()
const ms=(x:number)=>Number.isSafeInteger(x)&&x>=0
const unique=(xs:string[])=>Array.isArray(xs)&&xs.every(str)&&new Set(xs).size===xs.length
const flag=(x:unknown)=>typeof x==='boolean'
const token=(...parts:string[])=>JSON.stringify(parts)
export const groupKey=(owner:string,g:Pick<Group,'kind'|'key'>)=>token(g.kind,owner,g.key)
const validGroup=(g:Group)=>kinds.includes(g.kind)&&str(g.key)&&unique(g.members.map(m=>m.id))&&g.members.every(m=>
 flag(m.read)&&flag(m.post)&&ms(m.start??0)&&ms(m.end??1)&&(m.end??Infinity)>(m.start??0))
const validDevice=(d:Device)=>str(d.id)&&flag(d.online)&&flag(d.free)&&ms(d.wake)&&typeof d.activity==='string'&&flag(d.post)&&
 unique(d.follow)&&unique(d.block)&&unique(d.addresses)
export function validNews(raw:unknown):raw is State{
 const s=raw as State
 try{
  if(!s||!ms(s.now)||!ms(s.revision)||!unique(s.registries.map(r=>r.owner))||!unique(s.devices.map(d=>d.id))||
   !unique(s.accounts.map(a=>a.handle))||!unique(s.origins.map(o=>o.handle))||!unique(s.origins.map(o=>token(o.owner,o.receipt,o.author)))||!unique(s.sends.map(m=>m.key))||
   !unique(s.inbox.map(i=>token(i.send,i.id)))||!unique(s.drafts.map(d=>d.key))||!unique(s.drafts.map(d=>d.parent))||!unique(s.failed.map(f=>f.key)))return false
  const accounts=new Map(s.accounts.map(a=>[a.handle,a])),messages=new Map(s.sends.map(m=>[m.key,m]))
  return s.registries.every(r=>ms(r.revision)&&unique(r.rows.map(g=>groupKey(r.owner,g)))&&r.rows.every(validGroup))&&
   s.devices.every(validDevice)&&s.origins.every(o=>[o.owner,o.receipt,o.episode,o.subject,o.author].every(str)&&Object.hasOwn(weights,o.act)&&
    ms(o.at)&&o.at<=s.now&&unique(o.groups)&&[o.public,o.reshare,o.recording].every(flag)&&
    [o.revoked,o.withdrawn].every(t=>t===undefined||ms(t)&&t>=o.at&&t<=s.now)&&accounts.get(o.handle)?.id===o.author)&&
   s.accounts.every(a=>{
    const root=s.origins.find(o=>o.handle===a.root)
    if(!root||!unique(a.path)||a.path.length>4||a.path.at(-1)!==a.id||!unique(a.groups)||!ms(a.learned)||a.learned>s.now)return false
    if(a.spokenBy){
     const speaker=accounts.get(a.spokenBy)
     return !a.via&&!!speaker&&speaker.root===a.root&&speaker.learned+1000<=a.learned&&
      JSON.stringify(a.path)===JSON.stringify([...speaker.path,a.id])
    }
    if(!a.via)return a.handle===root.handle&&a.learned===root.at&&a.path.length===1
    const m=messages.get(a.via),p=m&&accounts.get(m.parent)
    return !!m&&!!p&&!m.correction&&p.root===a.root&&m.at<=a.learned&&
     s.inbox.some(i=>i.send===m.key&&i.id===a.id&&i.read===a.learned)&&m.readers.includes(a.id)&&JSON.stringify(a.path)===JSON.stringify([...p.path,a.id])
   })&&s.sends.every(m=>accounts.has(m.parent)&&ms(m.at)&&m.at>=accounts.get(m.parent)!.learned&&m.at<=s.now&&
    typeof m.group==='string'&&flag(m.urgent)&&flag(m.correction)&&unique(m.readers))&&
   s.inbox.every(i=>{
    const m=messages.get(i.send)
    if(!m?.readers.includes(i.id)||!ms(i.due)||i.due<m.at||!s.devices.some(d=>d.id===i.id)||
     i.cancelled!==undefined&&!flag(i.cancelled)||i.read!==undefined&&(i.cancelled||i.id!=='player'&&i.read-i.opened!<1730))return false
    let last=m.at
    for(const t of [i.delivered,i.opened,i.read]){
     if(t===undefined){last=Infinity;continue}
     if(!ms(t)||t<last||t>s.now)return false
     last=t
    }
    return true
   })&&s.drafts.every(d=>!messages.has(d.key)&&s.devices.some(v=>v.id===accounts.get(d.parent)?.id)&&ms(d.start)&&d.start<=s.now&&flag(d.urgent)&&flag(d.correction)&&typeof d.group==='string')&&
   s.failed.every(f=>ms(f.retry)&&str(f.reason))
 }catch{return false}
}
export function network(r:Residents,p:Perception,social:Relationships,clock:GameClock,saved:unknown,checkpoint:()=>void){
 const s:State=validNews(saved)?copy(saved):{now:clock.now().instant,registries:[],devices:[],origins:[],accounts:[],sends:[],inbox:[],drafts:[],failed:[],revision:0}
 // Reservations and continuous screen exposure cannot survive a process restart.
 s.drafts=[]
 for(const i of s.inbox)if(i.read===undefined)delete i.opened
 const accounts=new Map(s.accounts.map(a=>[a.handle,a])),roots=new Map(s.origins.map(o=>[o.handle,o]))
 const devices=new Map(s.devices.map(d=>[d.id,d])),sent=new Map(s.sends.map(m=>[m.key,m]))
 const groupsById=new Map<string,Group>()
 const speech=new Map<string,{parent:string,to:string,start:number,group:string,words:boolean,done:boolean}>()
 const transports=new Map<string,Adapter>()
 const cleanups=new Set<()=>void>()
 const listeners=new Set<{id:string,fn:(kind:string,handle:string)=>void}>()
 const person=(id:string)=>id==='player'||!!r.get(id)&&r.get(id)?.death===undefined
 const member=(g:string,id:string,t=s.now)=>groupsById.get(g)?.members.find(m=>m.id===id&&(m.start??0)<=t&&t<(m.end??Infinity))
 const own=(id:string)=>[...groupsById.keys()].filter(k=>member(k,id)).sort()
 function context(id:string){
  const keys=own(id),active=devices.get(id)?.activity
  const group=active&&keys.includes(active)?active:keys.find(k=>groupsById.get(k)?.kind==='floor')??keys.find(k=>groupsById.get(k)?.kind==='neighbourhood')
  return group?[group]:[]
 }
 function rebuild(){
  groupsById.clear()
  for(const reg of s.registries)for(const g of reg.rows)groupsById.set(groupKey(reg.owner,g),g)
 }
 rebuild()
 let stopped=false,next=0,dirty=false
 function touch(){s.revision++;dirty=true;next=0}
 function notify(id:string,kind:string,handle:string){
  for(const l of listeners)if(l.id===id)try{l.fn(kind,handle)}catch{/* Independent consumer. */}
 }
 function groups(owner:string,revision:number,rows:Group[]){
  if(stopped)return 'disposed'
  const old=s.registries.find(v=>v.owner===owner)
  if(old&&old.revision>=revision)return 'stale'
  if(!str(owner)||!ms(revision)||!Array.isArray(rows)||!rows.every(g=>validGroup(g)&&g.members.every(m=>person(m.id)))||
   !unique(rows.map(g=>groupKey(owner,g))))return 'invalid'
  if(old)Object.assign(old,{revision,rows:copy(rows)})
  else s.registries.push({owner,revision,rows:copy(rows)})
  rebuild()
  for(const a of s.accounts)a.groups=a.groups.filter(g=>member(g,a.id))
  for(const i of s.inbox){
   const g=sent.get(i.send)!.group
   if(g&&!i.read&&!member(g,i.id)?.read)i.cancelled=true
  }
  touch();advance(s.now)
  return 'committed'
 }
 function device(id:string,patch:Partial<Omit<Device,'id'>>){
  if(stopped||!person(id))return false
  const old=devices.get(id)
  const d={online:false,free:true,wake:0,activity:'',post:false,follow:[],block:[],addresses:[],...old,...copy(patch),id}
  if(!validDevice(d))return false
  if(old)Object.assign(old,d)
  else {devices.set(id,d);s.devices.push(d)}
  touch();advance(s.now);return true
 }
 function record(o:Outcome,id:string,handle:string){
  if(stopped)return 'disposed'
  if(roots.has(handle)||s.origins.some(a=>a.author===id&&a.owner===o.owner&&a.receipt===o.receipt))return 'duplicate'
  const evidence=p.account(id,handle,['visible'])
  if(!person(id)||!evidence||evidence.source!==id||evidence.visible?.action!==o.act||!Object.hasOwn(weights,o.act)||
   ![o.owner,o.receipt,o.subject,o.episode,handle].every(str)||![o.public,o.reshare,o.recording].every(flag)||!unique(o.groups)||!ms(o.at)||o.at>s.now)return 'invalid'
  const root={...copy(o),author:id,handle}
  const affected=o.groups.filter(g=>member(g,id))
  const a={id,handle,root:handle,path:[id],learned:o.at,groups:affected.length?affected:context(id)}
  roots.set(handle,root);s.origins.push(root);accounts.set(handle,a);s.accounts.push(a)
  touch();advance(s.now);return 'committed'
 }
 const face=(a:Account)=>{
  const o=roots.get(a.root)!
  if(o.withdrawn!==undefined||a.via&&(!o.recording||o.revoked!==undefined))return
  let cursor=a
  while(cursor.via)cursor=accounts.get(sent.get(cursor.via)!.parent)!
  if(cursor.spokenBy)return
  return p.account(a.id,a.handle,['visible'])?.visible?.points.find(pt=>pt.role==='face')?.value
 }
 function matchInputs(id:string,pose:Pose,sample:Sample){
  const value=p.probe(pose,sample).visible?.points.find(pt=>pt.role==='face'&&sample.points.some(x=>x.role===pt.role&&x.detail==='face'))?.value
  if(!value)return null
  const matches=new Set(s.accounts.filter(a=>a.id===id&&face(a)===value).map(a=>roots.get(a.root)!.subject))
  return matches.size===1?[...matches][0]:null
 }
 function standing(group:string,subject:string|null,viewer:string,instant=s.now,exclude='',audit=false){
  const scores=new Map<string,{value:number,source:string,act:string}>()
  let expiry=Infinity
  for(const a of s.accounts){
   if(!a.groups.includes(group)||!member(group,a.id,instant)||!person(a.id)||(!audit&&a.id!==viewer)||a.learned>instant)continue
   const o=roots.get(a.root)!,age=instant-o.at
   if(o.subject!==subject||!face(a)||o.episode===exclude||age>=week)continue
   const value=Math.trunc(weights[o.act]/(a.path.length>2?2:1)/(age>=day?2:1))
   const old=scores.get(o.episode)?.value??0
   if(Math.abs(value)>Math.abs(old)||Math.abs(value)===Math.abs(old)&&value<old)
    scores.set(o.episode,{value,source:a.path.at(-2)??a.id,act:o.act})
   expiry=Math.min(expiry,o.at+(age>=day?week:day))
  }
  const reasons=[...scores.values()],points=Math.max(-8,Math.min(8,reasons.reduce((v,x)=>v+x.value,0)))
  return {points,band:points<=-2?'wary':points>=2?'trusted':'ordinary',reasons,revision:s.revision,nextExpiry:isFinite(expiry)?expiry:null}
 }
 // A conversation owner confirms the participants. No schedule jump manufactures speech.
 function conversation(from:string,to:string,group='',explicit=false){
  const pair=social.read(from,to),shared=own(from).filter(g=>member(g,to))
  if(stopped||!person(from)||!person(to)||from===to||speech.has(from)||group&&!shared.includes(group)||
   !explicit&&!shared.length&&!pair?.met||(pair?.trust??0)<0||s.drafts.some(d=>accounts.get(d.parent)?.id===from)||
   s.inbox.some(i=>i.id===from&&i.opened!==undefined&&i.read===undefined))return false
  const eligible=s.accounts.filter(a=>{
   const o=roots.get(a.root)!,prior=a.via&&sent.get(a.via)?.group
   return a.id===from&&a.path.length<4&&!a.path.includes(to)&&s.now-o.at<week&&o.withdrawn===undefined&&
    !devices.get(to)?.block.includes(o.author)&&!devices.get(to)?.block.includes(from)&&
    (o.public||o.groups.includes(group))&&(!prior||prior===group||o.reshare)&&
    !s.accounts.some(b=>b.id===to&&b.root===a.root&&(b.spokenBy===a.handle||!explicit&&b.path.length<=a.path.length+1))
  }).sort((a,b)=>Number(b.groups.includes(group))-Number(a.groups.includes(group))||
    Math.abs(weights[roots.get(b.root)!.act])-Math.abs(weights[roots.get(a.root)!.act])||b.learned-a.learned)
  if(!eligible.length)return false
  speech.set(from,{parent:eligible[0].handle,to,start:s.now,group,words:true,done:false})
  return true
 }
 function sampleConversation(from:string,speaker:Pose|undefined,listener:Pose|undefined,language=true){
  const turn=speech.get(from)
  if(!turn||stopped)return false
  const {to,group,parent,start}=turn,a=accounts.get(parent)!,o=roots.get(a.root)!,age=s.now-start
  if(!speaker||!listener||speaker.sleep||speaker.unconscious||listener.sleep||listener.unconscious||!person(from)||!person(to)||
   group&&(!member(group,from)||!member(group,to))||o.withdrawn!==undefined||devices.get(to)?.block.includes(o.author)){
   speech.delete(from);next=0;return false
  }
  if(!turn.done&&age>=500){
   const words=o.act+' · '+(p.account(from,parent,['visible'])?.visible?.place??'nearby')
   const sample:Sample={world:speaker.world,revision:0,points:[],actor:from,
    sound:{x:speaker.x,y:speaker.y+1.58,z:speaker.z,kind:'conversation',words}}
   turn.words&&=language&&p.probe(listener,sample).heard?.words===words
   if(age>=1000){
    turn.done=true
    const data=p.account(from,parent,['visible'])
    if(turn.words&&data?.visible){
     const id=token('conversation',parent,to)
     const handle=p.relay(from,to,parent,['visible'],{kind:'conversation',id,confirmed:true,time:data.time+(start+1000-o.at)/1000})??r.fact(to,'perception','delivery/'+id)
     if(typeof handle==='string'&&!accounts.has(handle)){
      const learned={handle,id:to,spokenBy:parent,root:a.root,path:[...a.path,to],learned:start+1000,groups:group?[group]:context(to)}
      accounts.set(handle,learned);s.accounts.push(learned);touch();advance(s.now);notify(to,'learned',handle)
     }
    }
   }
  }
  if(age>=1700){speech.delete(from);next=0}
  return turn.words
 }
 function windowAt(t:number){
  const c=clock.at(t)
  if(c.minuteOfDay>=420&&c.minuteOfDay<1380)return t
  return clock.nextOccurrence(c.date,420,t)??Number.MAX_SAFE_INTEGER
 }
 function quarter(t:number){return windowAt((Math.floor(t/900000)+1)*900000)}
 function access(a:Account,g:string,id:string,urgent:boolean,reading=false){
  const d=devices.get(id),o=roots.get(a.root)!,author=devices.get(a.id)
  if(!d||!person(id)||a.path.includes(id)||d.block.includes(o.author)||d.block.includes(a.id)||author?.block.includes(id))return false
  if(!g)return d.follow.includes(a.id)||!d.follow.length&&d.post&&social.read(id,a.id)?.stage==='friend'&&social.read(a.id,id)?.stage==='friend'
  return !!member(g,id)?.read&&(reading||urgent||social.decide('text',a.id,id,{reachable:!!author?.addresses.includes(id),topic:true}).allowed)
 }
 function audience(a:Account,g:string,urgent:boolean,correction:boolean){
  const ids=g?groupsById.get(g)?.members.map(m=>m.id)??[]:[...devices.keys()]
  return ids.filter(id=>access(a,g,id,urgent)&&(correction?
   s.inbox.some(i=>i.id===id&&i.read!==undefined&&sent.get(i.send)?.parent===a.handle&&sent.get(i.send)?.group===g):
   !s.accounts.some(b=>b.id===id&&b.root===a.root&&b.path.length<=a.path.length+1))).sort()
 }
 const available=(d:Device)=>d.free&&d.online&&d.wake<=s.now&&person(d.id)
 const adapter=(group:string)=>transports.get(group?'thread':'post')
 function cancel(d:Draft){
  s.drafts.splice(s.drafts.indexOf(d),1)
  try{adapter(d.group)?.cancel(d.key)}catch{/* The local reservation is already gone. */}
  touch()
 }
 function submit(d:Draft){
  const a=accounts.get(d.parent)!,readers=audience(a,d.group,d.urgent,d.correction)
  if(!readers.length){cancel(d);return}
  const m:Send={key:d.key,parent:d.parent,group:d.group,urgent:d.urgent,at:s.now,readers,correction:d.correction}
  let status
  try{status=adapter(d.group)?.send(copy(m))??'accepted'}catch{status='retry'}
  s.drafts.splice(s.drafts.indexOf(d),1)
  if(status!=='accepted'){
   s.failed.push({key:d.key,reason:status,retry:status==='retry'?quarter(s.now):Number.MAX_SAFE_INTEGER})
  }else{
   sent.set(m.key,m);s.sends.push(m)
   if(d.group&&!d.correction&&!a.groups.includes(d.group))a.groups.push(d.group)
   for(const id of readers)s.inbox.push({id,send:m.key,due:d.urgent?s.now:quarter(s.now)})
  }
  touch()
 }
 function deliver(send:string,id:string){
  if(stopped)return 'disposed'
  const i=s.inbox.find(i=>i.send===send&&i.id===id),m=sent.get(send)
  if(!i||!m||i.cancelled||m.removed)return 'invalid'
  if(i.read!==undefined)return 'duplicate'
  const a=accounts.get(m.parent)!,o=roots.get(a.root)!
  if(i.opened===undefined||id!=='player'&&s.now-i.opened<1730||!access(a,m.group,id,m.urgent,true))return 'invalid'
  let local=s.accounts.find(b=>b.id===id&&b.root===a.root)?.handle
  if(!m.correction){
   const evidence=p.account(a.id,a.handle,['visible'])
   if(!evidence?.visible||o.withdrawn!==undefined||a.path.length>=4)return 'invalid'
   const key=token(send,id)
   const handle=id==='player'?crypto.randomUUID():p.relay(a.id,id,a.handle,['visible'],{kind:m.group?'message':'post',confirmed:true,
    id:key,time:evidence.time+(s.now-o.at)/1000})??r.fact(id,'perception','delivery/'+key)
   if(typeof handle!=='string')return 'pending'
   const learned={id,root:a.root,handle,path:[...a.path,id],via:send,learned:s.now,groups:m.group?[m.group]:context(id)}
   accounts.set(handle,learned);s.accounts.push(learned);local=handle
  }
  i.read=s.now;touch()
  if(local)notify(id,m.correction?'withdrawn':'learned',local)
  return 'committed'
 }
 function open(id:string,send?:string){
  const i=s.inbox.find(i=>i.id===id&&!i.cancelled&&(!send||i.send===send)&&i.read===undefined)
  if(stopped||!i||i.delivered===undefined||!available(devices.get(id)!)||s.drafts.some(d=>accounts.get(d.parent)?.id===id))return false
  if(s.inbox.some(j=>j.id===id&&j!==i&&j.opened!==undefined&&j.read===undefined))return false
  i.opened??=s.now;touch()
  if(id==='player')deliver(i.send,id)
  advance(s.now);return true
 }
 // At each deadline finish existing reservations before selecting new work.
 function process(){
  for(const a of s.accounts){
   const current=a.groups.filter(g=>member(g,a.id))
   if(current.length!==a.groups.length){a.groups=current;touch()}
  }
  let due=Infinity
  const later=(t:number)=>{if(t>s.now)due=Math.min(due,t)}
  const busy=new Set(speech.keys())
  for(const d of [...s.drafts]){
   const a=accounts.get(d.parent)!,device=devices.get(a.id)!,o=roots.get(a.root)!
   if(!available(device)||!audience(a,d.group,d.urgent,d.correction).length||d.group&&!member(d.group,a.id)?.post||!d.group&&!device.post||
    !d.correction&&(o.withdrawn!==undefined||o.revoked!==undefined||s.now>=o.at+week)){cancel(d);continue}
   if(d.start+2052<=s.now)submit(d)
   else {busy.add(a.id);for(const dt of [250,1068,2052])later(d.start+dt)}
  }
  for(const i of s.inbox){
   if(i.read!==undefined||i.cancelled)continue
   const m=sent.get(i.send)!,a=accounts.get(m.parent)!,d=devices.get(i.id)!,o=roots.get(a.root)!
   if(m.removed||!access(a,m.group,i.id,m.urgent,true)||!m.correction&&(o.withdrawn!==undefined||o.revoked!==undefined)){
    i.cancelled=true;delete i.opened;touch();continue
   }
   if(d.online&&i.delivered===undefined){i.delivered=s.now;touch()}
   if(!available(d)){
    if(i.opened!==undefined){delete i.opened;touch()}
    later(d.wake);continue
   }
   if(i.opened!==undefined){
    if(s.now>=i.opened+1730){
     if(deliver(i.send,i.id)==='pending')later(s.now+1000)
    }else{busy.add(i.id);later(i.opened+1730)}
   }
  }
  for(const i of s.inbox){
   if(i.cancelled||i.read!==undefined||i.opened!==undefined||i.id==='player'||busy.has(i.id)||!available(devices.get(i.id)!))continue
   const m=sent.get(i.send)!,t=m.urgent?i.due:windowAt(Math.max(i.due,s.now))
   if(t>s.now){later(t);continue}
   i.opened=s.now;busy.add(i.id);touch();later(s.now+1730)
  }
  const choices:Draft[]=[]
  for(const a of s.accounts){
   const d=devices.get(a.id),o=roots.get(a.root)!
   later(o.at+day);later(o.at+week)
   if(!d||a.spokenBy&&!o.reshare||a.id==='player'||busy.has(a.id)||a.path.length>=4||s.now>=o.at+week)continue
   if(!available(d)){later(d.wake);continue}
   const correction=o.withdrawn!==undefined||o.revoked!==undefined
   const prior=a.via&&sent.get(a.via)?.group
   const destinations=own(a.id).filter(g=>member(g,a.id)?.post)
   if(d.post&&o.public&&(o.recording||Math.abs(weights[o.act])===4))destinations.push('')
   for(const group of destinations){
    if(!o.public&&!o.groups.includes(group)||prior&&prior!==group&&!o.reshare||a.via&&!prior&&!o.reshare)continue
    const key=token(a.handle,group,correction?'correction':'news')
    if(sent.has(key))continue
    const urgent=correction||groupsById.get(group)?.kind==='staff'&&o.groups.includes(group)
    const retry=s.failed.find(f=>f.key===key)?.retry??0
    const gate=urgent?s.now:quarter(a.learned)
    const start=retry===Number.MAX_SAFE_INTEGER?retry:urgent&&!retry?s.now:windowAt(Math.max(retry,s.now,gate))
    if(start>s.now){later(start);continue}
    if(!audience(a,group,urgent,correction).length)continue
    choices.push({key,group,parent:a.handle,start,urgent,correction})
   }
  }
  const origin=(d:Draft)=>roots.get(accounts.get(d.parent)!.root)!
  choices.sort((a,b)=>Number(b.correction)-Number(a.correction)||Number(b.urgent)-Number(a.urgent)||
   Math.abs(weights[origin(b).act])-Math.abs(weights[origin(a).act])||origin(b).at-origin(a).at||
   Number(!!b.group)-Number(!!a.group)||(a.key<b.key?-1:1))
  for(const d of choices){
   const id=accounts.get(d.parent)!.id
   if(busy.has(id))continue
   try{if(adapter(d.group)?.reserve(copy(d))===false)continue}catch{continue}
   s.failed=s.failed.filter(f=>f.key!==d.key)
   busy.add(id);s.drafts.push(d);touch();later(d.start+250)
  }
  for(const g of groupsById.values())for(const m of g.members){later(m.start??0);later(m.end??0)}
  next=due
 }
 function advance(t:number){
  if(stopped||!ms(t)||t<s.now)return
  while(next<=t){
   const before=s.now
   s.now=Math.max(s.now,next)
   process()
   if(s.now>before)for(const a of s.accounts){
    const age=s.now-roots.get(a.root)!.at
    if(age===day||age===week){touch();notify(a.id,age===week?'expired':'standing',a.handle)}
   }
  }
  s.now=t
  if(dirty){dirty=false;checkpoint()}
 }
 function correct(owner:string,receipt:string,clipOnly=false){
  if(stopped)return 'disposed'
  const o=s.origins.find(o=>o.owner===owner&&o.receipt===receipt)
  if(!o)return 'invalid'
  const field=clipOnly?'revoked':'withdrawn'
  if(o[field]!==undefined)return 'duplicate'
  o[field]=s.now;touch();advance(s.now);return 'committed'
 }
 function channel(kind:'thread'|'post',transport:Adapter){
  if(stopped||transports.has(kind))throw Error('Unavailable channel')
  const rows=s.sends.filter(m=>!!m.group===(kind==='thread'))
  transport.recover(copy(rows),copy(s.inbox.filter(i=>rows.some(m=>m.key===i.send))))
  const off=transport.subscribe(()=>{if(!stopped&&transports.get(kind)===transport)next=0})
  transports.set(kind,transport);next=0
  const remove=()=>{if(transports.get(kind)===transport){transports.delete(kind);cleanups.delete(remove);off();next=0}}
  cleanups.add(remove);return remove
 }
 function topics(id:string){
  return s.accounts.filter(a=>a.id===id).map(a=>{
   const o=roots.get(a.root)!
   return {handle:a.handle,source:a.path.at(-2)??id,depth:a.path.length-1,act:o.act,place:p.account(id,a.handle,['visible'])?.visible?.place,
    identified:!!face(a),learned:a.learned,withdrawn:o.withdrawn!==undefined}
  })
 }
 function remove(key:string,author:string){
  const message=sent.get(key)
  if(stopped||!message||accounts.get(message.parent)?.id!==author)return false
  message.removed=true;touch();advance(s.now);return true
 }
 function phone(){
  return s.inbox.filter(i=>i.id==='player'&&!i.cancelled&&!sent.get(i.send)?.removed&&i.delivered!==undefined&&access(accounts.get(sent.get(i.send)!.parent)!,sent.get(i.send)!.group,i.id,true,true)).map(i=>{
   const m=sent.get(i.send)!,a=accounts.get(m.parent)!,o=roots.get(a.root)!
   return {key:i.send,text:m.correction?'Correction to an earlier report':o.act+' · '+(p.account(a.id,a.handle,['visible'])?.visible?.place??'Nearby')}
  })
 }
 return {advance,groups,device,remove,record,topics,channel,correct,open,deliver,matchInputs,phone,conversation,sampleConversation,
  cancelSpeech(){speech.clear();next=0},
  members:(group:string,t=s.now)=>groupsById.get(group)?.members.filter(m=>member(group,m.id,t)).map(m=>m.id)??[],
  standing:(g:string,subject:string|null,id:string,t=s.now,exclude='')=>standing(g,subject,id,t,exclude),
  audit:(owner:string,g:string,subject:string)=>s.registries.some(v=>v.owner===owner&&v.rows.some(row=>groupKey(owner,row)===g))?standing(g,subject,'',s.now,'',true):undefined,
  subscribe(id:string,fn:(kind:string,handle:string)=>void){const l={id,fn};listeners.add(l);return ()=>listeners.delete(l)},
  invalidate(){next=0},due:()=>next,now:()=>s.now,save:()=>copy(s),
  trace:()=>({...copy(s),drafts:s.drafts.map(d=>({...d,stage:s.now-d.start>=1068?'ready':s.now-d.start>=250?'typing':'reserved'}))}),
  stop(){stopped=true;speech.clear();listeners.clear();for(const d of [...s.drafts])cancel(d);for(const off of cleanups)off()}}
}
