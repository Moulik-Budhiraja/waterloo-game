import type {Residents} from '../resident-model/index.ts'
import {integer,max,min} from '../game-clock/calendar.ts'
import {offers,eligible,write,type Guest,type Queue,type Candidate} from './attendance.ts'
import {orders,streets,type Link} from './network.ts'
import type {Session} from './catalogue.ts'
const minute=60000
export const stages=['perimeter','structures','power','inspection','isolate','remove','clean','release']
export type Controls={people?:Residents,graph?:Link[],candidates?:Record<string,Candidate>,interest?:(id:string)=>number|undefined,rain?:()=>boolean,storm?:()=>boolean,
  roster?:string[],fleet?:string[],officers?:string[],fail?:(work:string,t:number)=>boolean}
export type Report={id:string,revision:number,work:string,ok:boolean,person?:string,entrance?:string,level?:string,
  link?:string,units?:string[],origin?:string,minutes?:number}
type Receipt={owner:string,receipt:string,result:Report,at:number}
export type Job={row:Session,plan:ReturnType<typeof orders>,crew:string[],buses:string[],police:string[],simulated:string[],
  routes:Record<string,{origin:string,minutes:number}>,declines:Record<string,[string,number,number][]>,declined?:number,guests:Guest[],decided:boolean,installed:number,removed:number,startClear:number|null,retry:number|null,
  cancelled:string|null,released:number|null,opened:boolean,controls:Record<string,boolean>,damaged:string[],receipts:string[]}
export type Effect={id:string,revision:number,instant:number,type:'work'|'restriction'|'service'|'dispatch'|'decision'|'presence'|'cleared',
  cause:string,keys:string[],before:number,after:number,sequence:number,cue:null}
export type Ledger={jobs:Job[],reports:Receipt[],queue:Queue,events:Effect[],sent:number}
export const empty=():Ledger=>({jobs:[],reports:[],queue:{serial:0,pending:[],retry:[],error:''},events:[],sent:0})
export function emit(l:Ledger,j:Job,t:number,type:Effect['type'],cause:string,before:number,after:number){
  l.events.push({id:j.row.id,revision:j.row.revision,instant:t,type,cause,keys:[j.row.site,...j.plan.links],
    before,after,sequence:l.events.length+1,cue:null})
}
export function attendance(j:Job){
  const count=(state:Guest['state'])=>j.guests.filter(g=>g.state===state).length
  const reserved=count('reserved'),departed=count('departed')
  return {reserved,departed,pending:reserved+departed,observed:count('present'),declined:count('declined')+(j.declined??0)+Object.values(j.declines).reduce((n,a)=>n+a.length,0),
    missed:count('missed'),returning:count('left'),complete:count('complete'),visits:j.guests.filter(g=>g.entered!==null).length}
}
// Draws only matter while someone can still come. Afterwards history needs the count.
export function settle(j:Job){
  if(j.released===null||!Object.keys(j.declines).length)return
  j.declined=attendance(j).declined-j.guests.filter(g=>g.state==='declined').length
  j.declines={}
}
export function units(r:Session,j?:Job){
  const inventory={...r.inventory,barrier:j?2*j.plan.entries.length:r.inventory.barrier??0}
  return Object.entries(inventory).flatMap(([kind,count])=>Array.from({length:count},(_,i)=>{
    const id=r.id+'.'+kind+'-'+(i+1)
    const stage=kind==='barrier'?1:kind==='speakerStack'?3:2
    const removal=kind==='barrier'?4:kind==='waste'?3:2
    return {id,kind,site:r.site,owner:'events-calendar',stage:stages[stage-1],entry:kind==='barrier'?j?.plan.entries[Math.floor(i/2)]??null:null,
      installed:!!j&&j.installed>=stage&&j.removed<removal,damaged:j?.damaged.includes(id)??false,
      powered:kind==='speakerStack'&&j?.installed===4&&!j.removed&&!j.cancelled,
      removal:j&&j.installed>=stage&&j.removed>=removal?j.receipts.find(x=>x.endsWith('/'+stages[removal+3]))??null:null,
      permit:kind==='display'?r.id+'.permit-'+(i+1):null}
  }))
}
function reserve(l:Ledger,r:Session,c:Controls){
  const plan=orders(r,c.graph??streets),simulated:string[]=[]
  const active=l.jobs.filter(j=>j.released===null)
  const used=new Set(active.flatMap(j=>[...j.crew,...j.buses,...j.police]))
  function slots(role:string,n:number,pool?:string[]){
    const choices=pool?[...new Set(pool)].sort():Array.from({length:n},(_,i)=>r.site+'/'+role+'/'+i)
    const available=choices.filter(id=>!used.has(id)).slice(0,n)
    if(!pool)simulated.push(...available)
    for(const id of available)used.add(id)
    return available
  }
  const roster=c.roster?.filter(id=>c.people&&(c.people.get(id)?.age??0)>=18&&eligible(c.people,id,r,30,true)&&
    !active.some(j=>j.guests.some(g=>g.id===id&&!['declined','complete','missed'].includes(g.state))))
  const crew=slots('crew',r.workers,roster),buses=slots('bus',2*plan.inbound,c.fleet),police=slots('officer',plan.posts.length,c.officers)
  const j:Job={row:r,plan,crew,buses,police,simulated,routes:{},declines:{},guests:[],decided:false,installed:0,removed:0,startClear:null,
    cancelled:null,released:null,retry:null,opened:false,controls:{},damaged:[],receipts:[]}
  l.jobs.push(j)
  return j
}
function activate(l:Ledger,j:Job){
  const {row:r,plan,buses,police}=j
  emit(l,j,r.setup,'restriction','drain',0,plan.links.length)
  emit(l,j,r.setup,'service','trips',0,buses.length)
  emit(l,j,r.setup,'dispatch','posts',0,police.length)
}
function transition(l:Ledger,j:Job,g:Guest,state:Guest['state'],t:number,due:number|null,reason=''){
  g.state=state;g.due=due;g.reason=reason
  if(state==='present')g.entered=t
  if(['reserved','present','complete','missed'].includes(state))write(l.queue,j.row,g,t)
}
export function close(l:Ledger,j:Job,t:number,reason:string|null){
  if(j.startClear!==null)return
  j.cancelled=reason;j.startClear=t
  if(reason){
    emit(l,j,t,'service',reason,j.buses.length,0)
    j.buses=[]
  }
  for(const g of j.guests){
    if(g.state==='reserved'||g.state==='departed')transition(l,j,g,'missed',t,null,reason??'closed')
    if(g.state==='present'&&j.controls.exit!==false&&!j.controls['bound:'+g.id])
      transition(l,j,g,'left',t,t+g.travel*minute)
  }
  emit(l,j,t,'presence','closing',j.guests.filter(g=>g.state==='left').length,attendance(j).observed)
}
function stageTime(j:Job,i:number){
  const r=j.row
  return i<=4?r.setup+i*(r.open-r.setup)/4:j.startClear!+(i-4)*r.cleanup*minute/4
}
export function deadlines(l:Ledger,rows:Session[],from:number,until:number){
  let next=Infinity
  function add(t:number|null){if(t!==null&&t>from&&t<=until)next=Math.min(next,t)}
  for(const r of rows)if(Math.min(r.setup,r.open-60*minute)<=until&&r.release>from){
    add(r.setup);add(r.open-minute*60);add(r.open);add(r.close)
  }
  for(const j of l.jobs){
    if(j.released===null){
      if(j.startClear===null)for(let i=1;i<=4;i++)add(stageTime(j,i))
      else add(j.retry??stageTime(j,5+j.removed))
    }
    for(const g of j.guests)add(g.due)
  }
  return next
}
function build(l:Ledger,j:Job,t:number,c:Controls){
  const r=j.row
  while(j.installed<4&&stageTime(j,j.installed+1)<=t){
    const work=stages[j.installed]
    if(j.crew.length<r.workers||j.controls[work]===false||c.fail?.(work,t)||
      j.damaged.some(id=>!id.includes('.stall-')))break
    j.receipts.push(r.id+'/'+r.revision+'/'+work)
    emit(l,j,t,'work',work,j.installed,++j.installed)
  }
  if(t===r.open){
    if(j.installed<4)close(l,j,t,stages[j.installed]+' refused')
    else j.opened=true
  }
}
function clear(l:Ledger,j:Job,t:number,c:Controls){
  if(t<(j.retry??stageTime(j,5+j.removed)))return
  const work=stages[4+j.removed]
  if(j.controls[work]===false||c.fail?.(work,t)||j.crew.length<j.row.workers&&j.installed>0||j.removed===3&&
    (j.controls.exit===false||j.controls.clearance===false||attendance(j).observed)){
    j.retry=t+5*minute;return
  }
  j.retry=null
  j.receipts.push(j.row.id+'/'+j.row.revision+'/'+work)
  emit(l,j,t,'work',work,j.removed,++j.removed)
  if(j.removed===4){
    j.released=t
    emit(l,j,t,'cleared','release',j.plan.links.length,0)
    j.buses=[];j.police=[]
    settle(j)
  }else if(stageTime(j,5+j.removed)<=t)clear(l,j,t,c)
}
function decide(l:Ledger,jobs:Job[],c:Controls,world:number,t:number){
  if(!jobs.length||!c.people)return
  const p=c.people
  const taken=new Set(l.jobs.flatMap(j=>[...(j.released===null?j.crew:[]),...j.guests.filter(g=>
    !['missed','complete','declined'].includes(g.state)).map(g=>g.id)]))
  const groups=jobs.flatMap(j=>{
    j.decided=true
    const {guests,groups}=offers(p,j.row,world,c.candidates??{},taken,j.routes,c.interest)
    j.guests=guests
    emit(l,j,t,'decision','considered',0,guests.length)
    return groups.map(g=>({...g,j}))
  })
  const cmp=(a:string,b:string)=>a<b?-1:a>b?1:0
  const counts=new Map<Job,number>()
  for(const {members,j} of groups.sort((a,b)=>b.score-a.score||cmp(a.j.row.id,b.j.row.id)||cmp(a.id,b.id))){
    const n=(counts.get(j)??0)+members.length
    const reason=n>Math.min(j.row.peak,j.row.capacity??Infinity)?'capacity':members.some(g=>taken.has(g.id))?'committed':''
    if(reason){for(const g of members)g.reason=reason;continue}
    counts.set(j,n)
    for(const g of members){
      taken.add(g.id)
      transition(l,j,g,'reserved',t,j.row.open-g.travel*minute)
    }
  }
  for(const j of jobs){
    // Keep declined draws and reasons without carrying an empty itinerary for every household.
    j.guests=j.guests.filter(g=>{
      if(g.state!=='declined')return true
      ;(j.declines[g.reason]??=[]).push([g.id,g.draw,g.threshold])
      return false
    })
    const a=attendance(j)
    emit(l,j,t,'decision','declined',0,a.declined)
    emit(l,j,t,'decision','reserved',0,a.reserved)
  }
}
function travel(l:Ledger,j:Job,c:Controls,t:number){
  const r=j.row,p=c.people
  if(!p)return
  const failed=new Set<string>()
  for(const g of j.guests)if(g.due===t&&g.state==='reserved'&&
    (l.queue.retry.some(w=>w.id===g.id)||!eligible(p,g.id,r,g.travel,false,g.origin)||c.fail?.('travel',t)||j.controls.travel===false))failed.add(g.lead)
  const totals=new Map<string,number>()
  for(const g of j.guests){
    if(g.due!==t)continue
    if(p.current(g.id)?.present||j.routes[g.id])j.controls['bound:'+g.id]=true
    const bound=j.controls['bound:'+g.id]
    if(g.state==='reserved'){
      if(failed.has(g.lead))transition(l,j,g,'missed',t,null,'travel')
      else transition(l,j,g,'departed',t,bound?null:r.open)
    }
    if(g.state==='departed'&&g.due===t){
      if(bound&&(!g.arrived||!j.controls['admitted:'+g.id]))g.due=null
      else if(j.opened&&j.startClear===null&&t<r.close&&p.get(g.id)?.death===undefined&&j.controls.entry!==false)
        transition(l,j,g,'present',t,null)
      else transition(l,j,g,'missed',t,null,'entry')
    }else if(g.state==='left'&&!bound)transition(l,j,g,'complete',t,null)
    totals.set(g.state,(totals.get(g.state)??0)+1)
  }
  for(const [state,n] of totals)emit(l,j,t,'presence',state,0,n)
}
export function advance(l:Ledger,rows:Session[],t:number,c:Controls,world:number){
  const rain=c.rain?.()
  const storm=c.storm?.()||c.fail?.('storm',t)
  for(const j of l.jobs)if(j.released===null&&t>=j.row.setup){
    if(j.startClear!==null)clear(l,j,t,c)
    else if(rain&&j.row.cancellation.includes('rain'))close(l,j,t,'rain')
    else if(storm&&j.row.cancellation.includes('storm'))close(l,j,t,'storm')
    else if(t>=j.row.close)close(l,j,t,null)
  }
  for(const r of rows.filter(r=>r.setup===t||r.lead<60&&r.open-60*minute===t).sort((a,b)=>a.id.localeCompare(b.id))){
    const j=l.jobs.find(j=>j.row.id===r.id&&j.row.revision===r.revision)??reserve(l,r,c)
    if(t<r.setup)continue
    activate(l,j)
    if(rain&&r.cancellation.includes('rain'))close(l,j,t,'rain')
    else if(storm&&r.cancellation.includes('storm'))close(l,j,t,'storm')
  }
  for(const j of l.jobs)if(j.startClear===null&&[1,2,3,4].some(i=>stageTime(j,i)===t))build(l,j,t,c)
  decide(l,l.jobs.filter(j=>!j.decided&&j.startClear===null&&j.row.open-60*minute===t),c,world,t)
  for(const j of l.jobs)if(j.guests.some(g=>g.due===t))travel(l,j,c,t)
}
export function receive(l:Ledger,owner:string,receipt:string,result:Report,t:number,c:Controls){
  if(!/^[a-z][a-z0-9-]*$/.test(owner)||!receipt||typeof receipt!=='string'||typeof result.ok!=='boolean')throw Error('Invalid receipt')
  const old=l.reports.find(e=>e.owner===owner&&e.receipt===receipt)
  if(old){
    if(JSON.stringify(old.result)!==JSON.stringify(result))throw Error('Conflicting receipt')
    return false
  }
  const {id,revision,work,ok,person,link,units:ids}=result
  const j=l.jobs.find(j=>j.row.id===id&&j.row.revision===revision)
  if(!j)return false
  if(j.receipts.includes(receipt)){
    if(!result.ok||receipt!==id+'/'+revision+'/'+work)throw Error('Conflicting work receipt')
    return false
  }
  const r=j.row
  if(work==='restriction'){
    if(!link||!j.plan.links.includes(link))throw Error('Unknown link')
    emit(l,j,t,'restriction',link,Number(!ok),Number(ok))
  }else if(j.released!==null&&work!=='home')return false
  else if(work==='rain'||work==='storm'||work==='cancel'){
    if(ok&&(work==='cancel'||r.cancellation.includes(work)))close(l,j,t,work)
  }else if(work==='damage'){
    if(!ids?.length||ids.some(k=>!units(r,j).some(u=>u.id===k)))throw Error('Unknown equipment')
    j.damaged=[...new Set([...j.damaged,...ids])]
    if(j.opened&&ids.some(k=>!k.includes('.stall-')))close(l,j,t,'damage')
  }else if(work==='crew'||work==='buses'||work==='police'){
    const pool=ok?ids??[]:[]
    const limit=work==='crew'?r.workers:work==='buses'?2*j.plan.inbound:j.plan.posts.length
    if(pool.length>limit||new Set(pool).size!==pool.length||pool.some(k=>!k||typeof k!=='string'||
      l.jobs.some(other=>other.released===null&&(['crew','buses','police'] as const).some(role=>
        (other!==j||role!==work)&&other[role].includes(k)))||
      work==='crew'&&(!c.people||(c.people.get(k)?.age??0)<18||!eligible(c.people,k,r,30,true))))throw Error('Invalid dispatch')
    emit(l,j,t,'dispatch',work,j[work].length,pool.length)
    j[work]=[...pool]
    if(work==='crew'&&j.opened&&pool.length<limit)close(l,j,t,'crew')
    if(work==='crew'&&pool.length===limit&&j.retry!==null){j.retry=t;clear(l,j,t,c)}
  }else if(work==='itinerary'){
    if(!person||!c.people?.get(person)||j.decided||result.entrance!==r.entrance||result.level!==r.level)return false
    if(!result.origin||typeof result.origin!=='string')throw Error('Missing origin')
    j.routes[person]={origin:result.origin,minutes:integer(result.minutes!,1,1440)}
    j.controls['bound:'+person]=true
    if(!ok)j.routes[person].minutes=1440
  }else if(person){
    const g=j.guests.find(g=>g.id===person)
    if(!g||!c.people)return false
    if(work==='death'&&c.people.get(person)?.death!==undefined&&['reserved','departed','left'].includes(g.state)){
      transition(l,j,g,'missed',t,null,'death')
    }else if(work==='arrival'&&g.state==='departed'&&!g.arrived&&j.startClear===null){
      if(result.entrance!==r.entrance||result.level!==r.level)return false
      if(!ok)transition(l,j,g,'missed',t,null,'travel')
      else {g.arrived=true;g.due=Math.max(t,r.open);travel(l,j,c,t)}
    }else if(work==='entry'&&g.state==='departed'&&g.arrived&&j.opened&&j.startClear===null){
      if(result.entrance!==r.entrance||result.level!==r.level)return false
      if(!ok)transition(l,j,g,'missed',t,null,'entry')
      else {j.controls['admitted:'+person]=true;g.due=t;travel(l,j,c,t)}
    }else if(work==='exit'&&g.state==='present'&&ok)transition(l,j,g,'left',t,j.controls['bound:'+person]?null:t+g.travel*minute)
    else if(work==='home'&&g.state==='left'&&ok)transition(l,j,g,'complete',t,null)
    else return false
    if(g.state!=='present')emit(l,j,t,'presence',g.state,0,1)
    if(work==='exit'&&j.retry!==null){j.retry=t;clear(l,j,t,c)}
  }else{
    const i=stages.indexOf(work)
    if(i===-1&&!['entry','exit','travel','clearance'].includes(work))throw Error('Unknown work')
    if(i>=0&&(i<4?(j.startClear!==null||i<j.installed):i-4<j.removed))return false
    j.controls[work]=ok
    emit(l,j,t,'work',work+(ok?' accepted':' refused'),Number(!ok),Number(ok))
    if(ok&&work==='exit'&&j.startClear!==null)for(const g of j.guests)
      if(g.state==='present'&&!j.controls['bound:'+g.id])transition(l,j,g,'left',t,t+g.travel*minute)
    if(ok&&j.retry!==null){j.retry=t;clear(l,j,t,c)}
  }
  l.reports.push({owner,receipt,result:structuredClone(result),at:t})
  return true
}
export function validateLedger(l:Ledger,cursor:number,get:(id:string)=>Session|null){
  integer(l.sent,0,l.events.length);integer(l.queue.serial,0,Number.MAX_SAFE_INTEGER)
  const unique=(ids:string[])=>new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&id.length)
  if(!unique(l.jobs.map(j=>j.row.id+'/'+j.row.revision))||!unique(l.reports.map(e=>e.owner+'/'+e.receipt)))return false
  for(const e of l.reports){
    integer(e.at,min,cursor)
    if(!get(e.result.id)||typeof e.result.ok!=='boolean')return false
  }
  for(const w of [...l.queue.pending,...l.queue.retry]){
    if(!get(w.key)||!w.id||w.provider!=='events-calendar'||w.version!==1||!['commitment','fact'].includes(w.kind))return false
    integer(w.value.at,min,cursor);integer(w.value.until)
  }
  let last=min
  for(const [i,e] of l.events.entries()){
    last=integer(e.instant,last,cursor)
    if(e.sequence!==i+1||!get(e.id)||!['work','dispatch','decision','presence','restriction','service','cleared'].includes(e.type))return false
    integer(e.before,0,max);integer(e.after,0,max)
  }
  for(const j of l.jobs){
    const r=j.row,ref=get(r.id)
    if(!ref||ref.revision<r.revision||r.revision===ref.revision&&JSON.stringify(r)!==JSON.stringify(ref))return false
    integer(Math.min(r.setup,r.open-60*minute),min,cursor);integer(j.installed,0,4);integer(j.removed,0,4)
    if(j.startClear!==null)integer(j.startClear,r.setup,cursor)
    if(j.released!==null)integer(j.released,j.startClear!,cursor)
    if(j.retry!==null)integer(j.retry,cursor,max)
    if((j.released!==null)!==(j.removed===4)||j.removed&&j.startClear===null||j.opened&&j.installed!==4||
      !unique([...j.crew,...j.buses,...j.police])||!unique(j.receipts)||!unique(j.guests.map(g=>g.id))||
      j.receipts.length!==j.installed+j.removed||j.receipts.some((x,i)=>x!==r.id+'/'+r.revision+'/'+stages[i<j.installed?i:i-j.installed+4]))return false
    integer(j.declined??0,0,max)
    if(j.declined&&j.released===null)return false
    const declined=Object.values(j.declines).flat()
    if(!unique([...declined.map(d=>d[0]),...j.guests.map(g=>g.id)])||declined.some(d=>!(d[1]>=0&&d[1]<1&&d[2]>=0&&d[2]<=1)))return false
    if(!unique(j.plan.links)||j.plan.links.some(k=>!r.links.includes(k))||j.plan.posts.length!==2*j.plan.inbound||
      j.plan.inbound!==j.plan.outbound||j.police.length>j.plan.posts.length||j.crew.length>r.workers||
      j.buses.length>j.plan.inbound*2||Object.values(j.controls).some(v=>typeof v!=='boolean'))return false
    integer(j.plan.inbound,0,max)
    const a=attendance(j)
    if(a.pending+a.observed>r.peak)return false
    for(const g of j.guests){
      if(!['reserved','departed','present','left','complete','missed','declined'].includes(g.state)||
        !(g.draw>=0&&g.draw<1&&g.threshold>=0&&g.threshold<=1))return false
      if(g.entered!==null)integer(g.entered,r.open,Math.min(cursor,r.close-1))
      if(g.due!==null)integer(g.due,cursor,max)
    }
  }
  return true
}
