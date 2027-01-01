import {freeze,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Place as Custody} from '../inventory-and-ownership/graph.ts'
import {allowed,reachable} from '../inventory-and-ownership/rights.ts'

export const kinds=['book','bike','furniture','sublet','roommate','pet','job'] as const
export type Kind=typeof kinds[number]
export type Facts={start?:number,end?:number,duration?:number,observed?:number,marks?:string,vacancy?:boolean,occupied?:boolean}
export type Copy={title:string,description:string,price:number}
export type Source=Copy&{id:string,subject:string,author:string,city:'Waterloo'|'Kitchener',area:string,kind:Kind,
  revision:number,active:boolean,inferred:boolean,until:number,facts:Facts,storage?:string,children?:string[],committed?:boolean}
export type Post=Copy&{id:string,source:string,version:number,revision:number,author:string,created:number,close:number,state:string,
  buyers?:{next:number,tried:string[]},
  // A resident's ad from the daily round. No command placed it, so it keeps its own closing time.
  daily?:true,closed?:number}
export type Bid={price:number,until:number,state:'open'|'countered'|'declined'|'expired'|'accepted'|'unavailable'}
type Note={from:string,text:string,at:number,delivered:number,answer:number,intent:string,bid?:Bid}
export type Chat={id:string,post:string,buyer:string,lines:Note[],buyerRead:number,authorRead:number}
export type Point=[number,number]
// The player stands on the first spot. Between two residents that is the buyer.
export type Place={lot:number,name:string,x:number,y:number,z:number,spots:[Point,Point]}
export type Deal={id:string,chat:string,line:number,seller:string,buyer:string,subject:string,price:number,version:number,
  revision:number,at:number,start:number,end:number,travel:Record<string,number>,place:Place,moved?:Place,
  state:'booked'|'reaching'|'sold'|'cancelled'|'missed'|'unavailable'|'disputed',intent?:{at:number,to:Custody},
  walk?:{x:number,y:number,z:number,at:number},closed?:number,ended?:number}
export type Command={actor:string,producer:string,event:string,serial:number,at:number,target:string,expected:number,
  op:typeof ops[number],copy?:Copy,text?:string,intent?:string,through?:number,price?:number,to?:Custody}
const ops=['publish','edit','withdraw','resolve','send','read','offer','counter','accept','decline','cancel','exchange','move'] as const
type Receipt={command:Command,id:string}
export type State={sources:Source[],posts:Post[],chats:Chat[],receipts:Receipt[],drafts:{key:string,value:string}[],sequence:number,deals?:Deal[],
  // When the next round is, and the last ad number given out once old ads have been cleared away.
  round?:number,issued?:number}
export const empty=():State=>({sources:[],posts:[],chats:[],receipts:[],drafts:[],sequence:0})
export const minute=60000,day=1440*minute,patience=120*minute,wait=20*minute,cooldown=7*day
export const good=(k:Kind)=>k==='book'||k==='bike'||k==='furniture'
export const lifetime=(s:Source)=>day*(s.kind==='pet'?30:['sublet','roommate'].includes(s.kind)?14:7)
export function deadline(s:Source,t:number){
  return Math.min(t+lifetime(s),s.until,s.facts.end??Infinity)
}
export function clean(value:string,max=400,lines=false){
  if(typeof value!=='string'||/\p{Cc}/u.test(lines?value.replace(/\n/g,''):value))return ''
  const v=value.trim().normalize('NFC')
  return [...v].length<=max?v:''
}
const nat=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>=0
function validCopy(c:Copy,k:Kind){
  return !!clean(c.title,60)&&!!clean(c.description,400,true)&&nat(c.price)&&
    (k==='pet'?c.price===0:c.price>=1&&c.price<=100000)
}
export function validSource(s:Source){
  const f=s.facts
  if(!f||Object.keys(f).some(k=>!['start','end','duration','observed','marks','vacancy','occupied'].includes(k))||
    s.storage!==undefined&&!clean(s.storage)||s.children!==undefined&&(!Array.isArray(s.children)||!s.children.every(v=>clean(v))))return false
  return kinds.includes(s.kind)&&['Waterloo','Kitchener'].includes(s.city)&&[s.id,s.subject,s.author,s.area].every(v=>clean(v))&&
    nat(s.revision)&&s.revision>0&&nat(s.until)&&typeof s.active==='boolean'&&typeof s.inferred==='boolean'&&validCopy(s,s.kind)&&
    !!f&&(good(s.kind)|| (s.kind==='pet'?!!clean(f.marks!,100)&&nat(f.observed):
    nat(f.start)&&(s.kind==='roommate'?f.vacancy===true&&f.occupied===true:
    nat(f.end)&&f.start<f.end&&(s.kind==='sublet'||nat(f.duration)&&f.duration>0))))
}
export function eligible(s:Source,inv:Inventory,t:number){
  if(!s.active||s.committed||deadline(s,t)<=t)return false
  if(!good(s.kind))return s.kind!=='pet'||s.facts.observed!<=t
  const ids=[s.subject,...s.children??[]],seen=new Set<string>()
  function visit(id:string):boolean{
    const v=inv.get(id)
    if(!v||!ids.includes(id)||seen.has(id)||v.loss||v.thefts?.length||v.def.fixed||v.def.credentials?.length||
      /weapon|gun|explosive|animal|wallet|key|card|phone|laptop|car$|device|uniform|credential/i.test(v.def.kind)||
      !allowed(v,s.author,'sell',Math.floor(t/minute))||!reachable(v,s.author,inv.get,s.storage))return false
    seen.add(id)
    return inv.contents(id).every(child=>visit(child.id))
  }
  return visit(s.subject)&&seen.size===ids.length
}
export function canonical(x:unknown):string{
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']'
  if(x&&typeof x==='object')return '{'+Object.entries(x).sort(([a],[b])=>a<b?-1:1).map(([k,v])=>JSON.stringify(k)+':'+canonical(v)).join(',')+'}'
  return JSON.stringify(x)
}
export const source=(d:State,id:string)=>d.sources.find(s=>s.id===id)!
export const post=(d:State,id:string)=>d.posts.find(p=>p.id===id)!
const number=(p:Post)=>Number(p.id.slice(1))
const issued=(d:State)=>d.issued??d.posts.length
const listed=(p:Post)=>p.state==='open'||p.state==='reserved'
export function chat(d:State,id:string,a:string){
  return d.chats.find(c=>c.id===id&&(c.buyer===a||post(d,c.post).author===a))
}
export function visible(c:Chat,a:string){return c.lines.filter(l=>l.from===a||l.delivered)}
export function readKey(c:Chat,a:string){return c.buyer===a?'buyerRead':'authorRead'}
export const live=(x:Deal)=>x.state==='booked'||x.state==='reaching'
export const deal=(d:State,id:string,a?:string)=>d.deals?.find(x=>x.id===id&&(a===undefined||x.seller===a||x.buyer===a))
export const standing=(c:Chat)=>c.lines.find(l=>l.bid?.state==='open')
// What a resident takes for an ad asking this much, and bids for it first.
export const least=(ask:number)=>Math.ceil(4*ask/5)
const offered=(price:number)=>'Offer: $'+price
export const stocked=(source:string)=>source.startsWith('classifieds/')
export type Filters={city?:string,kind?:string,max?:number,search?:string}
export type Cursor={anchor:number,time:number,id:string}
const fold=(v:string)=>v.normalize('NFC').toUpperCase().toLowerCase().normalize('NFC')
export function project(d:State,p:Post,a:string){
  const {kind,area,city,facts}=source(d,p.source)
  const {author,source:_,buyers,daily,closed,...row}=p
  return {...row,kind,area,city,facts,own:a===author,basis:kind==='pet'?'':kind==='roommate'||kind==='sublet'?'/month':kind==='job'?' total':'',
    actions:p.state!=='open'?[]:a===author?['edit',good(kind)?'withdraw':'resolve']:good(kind)?['send','offer']:['send']}
}
export function query(d:State,a:string,f:Filters={},cursor?:Cursor){
  const anchor=cursor?.anchor??issued(d),terms=fold(f.search??'').split(/\s+/)
  const rows=d.posts.filter(p=>{
    const s=source(d,p.source)
    return number(p)<=anchor&&p.state==='open'&&(!cursor||p.created<cursor.time||p.created===cursor.time&&p.id>cursor.id)&&
      (!f.city||s.city===f.city)&&(!f.kind||s.kind===f.kind)&&(f.max===undefined||p.price>0&&p.price<=f.max)&&
      terms.every(term=>fold(p.title+' '+p.description).includes(term))
  }).sort((x,y)=>y.created-x.created||(x.id<y.id?-1:1))
  const last=rows[11]
  return freeze(structuredClone({rows:rows.slice(0,12).map(p=>project(d,p,a)),next:rows.length>12?{anchor,time:last.created,id:last.id}:null}))
}
const closed=['changed','expired','unavailable']
function validPlace(p:Place){
  return nat(Math.abs(p.lot))&&!!clean(p.name)&&[p.x,p.y,p.z].every(Number.isFinite)&&p.spots.length===2&&
    p.spots.every(q=>q.length===2&&q.every(Number.isFinite))
}
function validDeals(d:State){
  return (d.deals??[]).every((x,i)=>{
    const c=d.chats.find(c=>c.id===x.chat)!,p=post(d,c.post),l=c.lines[x.line-1],walk=x.walk
    return x.id==='D'+(i+1)&&l.bid?.state==='accepted'&&l.bid.price===x.price&&x.seller===p.author&&x.buyer===c.buyer&&
      x.subject===source(d,p.source).subject&&nat(x.version)&&x.version<=p.version&&nat(x.at)&&x.at>=l.at&&x.start%minute===0&&
      x.start>=x.at+15*minute&&x.start<=x.at+day&&x.end===x.start+wait&&x.end<=p.close&&validPlace(x.place)&&(!x.moved||validPlace(x.moved))&&
      Object.entries(x.travel).every(([a,ms])=>(a===x.seller||a===x.buyer)&&nat(ms)&&x.start-ms>=x.at)&&
      (!walk||[walk.x,walk.y,walk.z].every(Number.isFinite)&&nat(walk.at))&&
      ['booked','reaching','sold','cancelled','missed','unavailable','disputed'].includes(x.state)&&
      (x.state==='reaching')===!!x.intent&&(!x.intent||nat(x.intent.at)&&!!x.intent.to)&&
      (live(x)?x.closed===undefined&&x.ended===undefined&&p.state==='reserved':nat(x.closed)&&x.closed>=x.at&&nat(x.ended)&&x.ended>x.revision)&&
      (x.state!=='sold'||p.state==='sold')
  })
}
export function accepts(raw:unknown):raw is State{
  try{
    const d=raw as State,active=new Set<string>(),marks=new Map<string,number>(),keys=new Set<string>(),deals=d.deals??[]
    const unique=(xs:string[])=>xs.length===new Set(xs).size
    if(!nat(d.sequence)||!unique(d.sources.map(s=>s.id))||!d.sources.every(validSource)||
      !unique(d.drafts.map(r=>r.key))||!d.drafts.every(r=>clean(r.key)&&typeof r.value==='string'&&r.value.length<=4096))return false
    if(d.round!==undefined&&!nat(d.round)||d.issued!==undefined&&!nat(d.issued))return false
    let last=0
    for(const p of d.posts){
      const s=source(d,p.source),b=p.buyers,n=number(p)
      // Numbers only skip where old ads have been cleared away.
      if(!nat(n)||p.id!=='L'+n||n<=last||n>issued(d)||p.author!==s.author||!validCopy(p,s.kind)||!nat(p.created)||!nat(p.close)||p.close<=p.created||
        p.close>p.created+lifetime(s)||!nat(p.revision)||p.revision<1||!nat(p.version)||!p.version||p.version>s.revision||
        (p.daily?p.author==='player'||listed(p)!==(p.closed===undefined)||p.closed!==undefined&&!nat(p.closed):p.daily!==undefined||p.closed!==undefined)||
        b&&(!nat(b.next)||!unique(b.tried)||!b.tried.every(a=>clean(a)))||
        !['open','withdrawn','resolved','reserved','sold',...closed].includes(p.state))return false
      last=n
      if(listed(p)){
        if(active.has(s.subject)||!s.active||p.version!==s.revision)return false
        active.add(s.subject)
      }
      if(deals.filter(x=>live(x)&&d.chats.find(c=>c.id===x.chat)?.post===p.id).length!==Number(p.state==='reserved'))return false
    }
    if(!unique(d.chats.map(c=>JSON.stringify([c.post,c.buyer]))))return false
    for(const [i,c] of d.chats.entries()){
      const p=post(d,c.post)
      if(c.id!=='T'+(i+1)||!clean(c.buyer)||c.buyer===p.author||!c.lines.length)return false
      for(const a of [p.author,c.buyer])if(!nat(c[readKey(c,a)])||c[readKey(c,a)]>visible(c,a).length)return false
      if(!c.lines.every((l,j)=>[p.author,c.buyer].includes(l.from)&&clean(l.text)&&nat(l.at)&&l.at>=(c.lines[j-1]?.at??p.created)&&
        l.at<p.close&&nat(l.delivered)&&(!l.delivered||l.delivered>=l.at)&&nat(l.answer)&&(!l.answer||l.delivered&&l.answer>=l.delivered+5*minute)))return false
      const bids=c.lines.filter(l=>l.bid)
      if(bids.filter(l=>l.bid!.state==='open').length>Number(p.state==='open')||!bids.every(l=>{
        const {price,until,state}=l.bid!
        return nat(price)&&price>=1&&price<=100000&&l.text===offered(price)&&nat(until)&&until>l.at&&until<=Math.min(p.close,l.at+patience)&&
          ['open','countered','declined','expired','accepted','unavailable'].includes(state)&&
          deals.filter(x=>x.chat===c.id&&x.line===c.lines.indexOf(l)+1).length===Number(state==='accepted')
      }))return false
    }
    if(!validDeals(d))return false
    const sent=new Map<string,number>(),owners=new Map<string,string>(),latest=new Map<string,number>()
    // Each publication, edit, closure, reservation and its end takes exactly one revision of the ad.
    const revisions=new Map(d.posts.map(p=>[p.id,[] as number[]]))
    for(const x of deals)revisions.get(d.chats.find(c=>c.id===x.chat)!.post)!.push(x.revision,...x.ended?[x.ended]:[])
    const booked=new Set(d.posts.filter(p=>revisions.get(p.id)!.length).map(p=>p.id))
    for(const p of d.posts)if(p.daily){latest.set(p.id,1);revisions.get(p.id)!.push(1)}
    for(const {command:q,id} of d.receipts){
      if(owners.has(q.producer)&&owners.get(q.producer)!==q.actor)return false
      owners.set(q.producer,q.actor)
      if(!clean(q.actor)||!clean(q.producer)||!clean(q.event)||!nat(q.at)||!nat(q.expected)||!nat(q.serial)||
        q.serial!==(marks.get(q.producer)??0)+1||keys.has(q.event)||!ops.includes(q.op))return false
      const x=['accept','cancel','exchange','move'].includes(q.op)?deal(d,id,q.actor):undefined
      const c=chat(d,x?.chat??id,q.actor),p=post(d,c?.post??id),seen=latest.get(p?.id)
      if(!p)return false
      const current=seen!==undefined&&(booked.has(p.id)?q.expected>=seen&&q.expected<=p.revision:q.expected===seen)
      if(['send','offer','counter'].includes(q.op)){
        const index=sent.get(id)??0,line=c?.lines.filter(l=>l.intent!=='automatic')[index]
        if(!c||!current||!line||line.at!==q.at||line.from!==q.actor||q.target!==(q.op==='counter'?c.id:p.id)||
          line.text!==(q.op==='send'?clean(q.text!):offered(q.price!))||(q.op==='send')!==!line.bid)return false
        sent.set(id,index+1)
      }else if(q.op==='read'||q.op==='decline'){
        if(!c||seen===undefined||c.id!==q.target||q.op==='decline'&&c.lines[q.through!-1]?.bid?.state!=='declined')return false
      }else if(x){
        if(!current||q.target!==(q.op==='accept'?x.chat:x.id)||q.op==='accept'&&(x.at!==q.at||x.revision!==q.expected+1)||
          q.op==='cancel'&&(x.state!=='cancelled'||x.ended!==q.expected+1))return false
      }else{
        if(c||['accept','cancel','exchange','move'].includes(q.op))return false
        if(q.op==='publish'){
          if(seen!==undefined||q.at!==p.created||q.expected!==p.version)return false
          latest.set(id,1);revisions.get(id)!.push(1)
        }else{
          if(!current)return false
          latest.set(id,q.expected+1);revisions.get(id)!.push(q.expected+1)
        }
        if(p.author!==q.actor||q.target!==(q.op==='publish'?p.source:id)||q.copy&&!validCopy(q.copy,source(d,p.source).kind))return false
      }
      keys.add(q.event);marks.set(q.producer,q.serial)
    }
    return d.posts.every(p=>{
      const used=revisions.get(p.id)!.sort((a,b)=>a-b)
      if(closed.includes(p.state)&&used.length<p.revision)used.push(p.revision)
      return latest.has(p.id)&&used.length===p.revision&&used.every((n,i)=>n===i+1)
    })&&d.chats.every(c=>(sent.get(c.id)??0)===c.lines.filter(l=>l.intent!=='automatic').length)
  }catch{return false}
}

export type Meeting={place:Place,travel:Record<string,number>}|{reason:string,pending?:boolean}
// What a sale needs from the people, map, clock and ledger around it.
export type Trade={meet:(s:Source,seller:string,buyer:string,t:number)=>Meeting,
  clear:(a:string,from:number,to:number)=>boolean,open:(from:number,to:number)=>boolean,morning:(t:number)=>number,
  cash:(a:string)=>number,value:(s:Source)=>number,buyer:(p:Post,s:Source,t:number)=>string|undefined,
  condition:(s:Source)=>string|undefined,
  // Somebody may soon agree to a price, so work out early how they would get there.
  warm?:(a:string,t:number)=>void,
  // When the ledger took this deal's payment, if it did.
  paid:(x:Deal)=>number|'conflict'|undefined}
// Who places the next ad of a kind. `free` tells whether a resident may use a source today.
export type Round={on:()=>boolean,next:(kind:Kind,t:number,free:(author:string,source:string)=>boolean)=>Source|undefined}
export type Gates={usable:(s:Source,t:number)=>boolean,available:(a:string,b:string)=>boolean,online:(a:string)=>boolean,
  free:(a:string,t:number)=>boolean,working:(t:number)=>number,trade?:Trade,round?:Round}
export type Change={type:'listingChanged'|'messageDelivered'|'leadCreated'|'dealChanged'|'sold',id:string,instant:number,reason:string,sequence:number,revision:number}
// The ad an event is about. Deals and threads both belong to one.
export function about(d:State,id:string){
  return post(d,d.chats.find(c=>c.id===(deal(d,id)?.chat??id))?.post??id)
}
export function reduce(d:State,g:Gates,events:Change[]){
  const emit=(type:Change['type'],id:string,instant:number,reason:string,revision:number)=>
    events.push({type,id,instant,reason,sequence:++d.sequence,revision})
  const {trade}=g
  function close(p:Post,reason:string,t:number){
    p.state=reason
    if(p.daily)p.closed=t
    emit('listingChanged',p.id,t,reason,++p.revision)
    for(const c of d.chats)if(c.post===p.id)lapse(c,'unavailable',t)
  }
  // An open ad ends with its deadline, its source or the goods.
  function check(p:Post,t:number){
    if(p.state!=='open')return
    const s=source(d,p.source)
    if(p.close<=t)close(p,'expired',p.close)
    else if(s.revision!==p.version||!g.usable(s,t))close(p,s.active?'changed':'unavailable',t)
  }
  function deliver(c:Chat,l:Note,t:number){
    const p=post(d,c.post),to=l.from===p.author?c.buyer:p.author
    if(!g.online(to)||!g.available(l.from,to))return
    l.delivered=t
    if(to!=='player'&&(l.bid?.state==='open'||l.from==='player'&&l.from!==p.author&&l.intent!=='automatic'&&!l.bid))l.answer=g.working(t+5*minute)
    emit('messageDelivered',c.id,t,'received',c.lines.indexOf(l)+1)
  }
  function append(c:Chat,from:string,text:string,t:number,intent:string,bid?:Bid){
    const l={from,text,at:t,delivered:0,answer:0,intent,...(bid?{bid}:{})}
    c.lines.push(l)
    deliver(c,l,t)
  }
  function thread(p:Post,buyer:string){
    let c=d.chats.find(r=>r.post===p.id&&r.buyer===buyer)
    if(!c){
      c={id:'T'+(d.chats.length+1),post:p.id,buyer,lines:[],buyerRead:0,authorRead:0}
      d.chats.push(c)
    }
    return c
  }
  function propose(c:Chat,from:string,price:number,t:number,intent:string){
    const old=standing(c)
    if(old){old.bid!.state='countered';old.answer=0}
    append(c,from,offered(price),t,intent,{price,until:Math.min(t+patience,post(d,c.post).close),state:'open'})
  }
  function lapse(c:Chat,state:Bid['state'],t:number){
    const l=standing(c),b=post(d,c.post).buyers
    if(!l)return
    l.bid!.state=state;l.answer=0
    emit('dealChanged',c.id,t,state,c.lines.indexOf(l)+1)
    // The next resident gets a turn in the morning.
    if(b&&trade&&!b.next)b.next=trade.morning(t)
  }
  function slot(p:Post,pair:string[],travel:Record<string,number>,t:number){
    const lead=Math.max(15*minute,...pair.map(a=>travel[a]??0))
    for(let start=Math.ceil((t+lead)/minute)*minute;start<=t+day&&start+wait<=p.close;start+=minute){
      const end=start+wait
      if(trade!.open(start,end)&&pair.every(a=>{
        const from=start-(travel[a]??0)
        return trade!.clear(a,from,end)&&!d.deals?.some(x=>live(x)&&(x.seller===a||x.buyer===a)&&
          from<x.end&&x.start-(x.travel[a]??0)<end)
      }))return start
    }
  }
  // Settle where and when before anyone is bound. The first valid acceptance
  // takes the goods and closes every other proposal.
  function book(c:Chat,l:Note,by:string,t:number):{reason:string,pending?:boolean}|undefined{
    const p=post(d,c.post),s=source(d,p.source)
    const meeting=trade?.meet(s,p.author,c.buyer,t)??{reason:'Meetings are unavailable'}
    if('reason' in meeting)return meeting
    const start=slot(p,[p.author,c.buyer],meeting.travel,t)
    if(start===undefined)return {reason:'There’s no time that suits both of you before this ad closes.'}
    l.bid!.state='accepted';l.answer=0
    p.state='reserved'
    for(const r of d.chats)if(r.post===p.id)lapse(r,'unavailable',t)
    if(p.buyers)p.buyers.next=0
    const x:Deal={id:'D'+((d.deals??=[]).length+1),chat:c.id,line:c.lines.indexOf(l)+1,seller:p.author,buyer:c.buyer,subject:s.subject,
      price:l.bid!.price,version:p.version,revision:++p.revision,at:t,start,end:start+wait,travel:meeting.travel,place:meeting.place,state:'booked'}
    d.deals.push(x)
    emit('listingChanged',p.id,t,'reserved',p.revision)
    emit('dealChanged',x.id,t,'booked',p.revision)
    append(c,by,'Agreed. See you at the meeting point.',t,'automatic')
  }
  function end(x:Deal,state:Exclude<Deal['state'],'booked'|'reaching'>,t:number){
    const p=about(d,x.id)
    x.state=state;x.closed=t;delete x.intent;delete x.moved
    p.state=state==='sold'?'sold':state==='disputed'?'unavailable':'open'
    if(state==='sold')source(d,p.source).active=false
    if(p.daily&&p.state!=='open')p.closed=t
    x.ended=++p.revision
    emit('listingChanged',p.id,t,p.state==='open'?'reopened':p.state,p.revision)
    emit('dealChanged',x.id,t,state,p.revision)
    if(state==='sold')emit('sold',x.id,t,'paid',p.revision)
    if(p.buyers&&trade&&p.state==='open')p.buyers.next=trade.morning(t)
    check(p,t)
  }
  // A seller names one price for low bids. A buyer raises the first bid once.
  function respond(c:Chat,l:Note,t:number){
    const p=post(d,c.post),s=source(d,p.source),{price}=l.bid!
    const selling=l.from!==p.author,a=selling?p.author:c.buyer
    const limit=selling?least(p.price):Math.min(p.price,trade!.cash(a),trade!.value(s))
    if(selling?price>=limit:price<=limit){
      const refused=book(c,l,a,t)
      if(refused){
        l.answer=g.working(t+minute)
        if(!refused.pending&&!c.lines.some(n=>n.from===a&&n.text===refused.reason))append(c,a,refused.reason,t,'automatic')
      }
      return
    }
    const bids=c.lines.filter(n=>n.from===a&&n.bid).map(n=>n.bid!.price)
    if(selling?!bids.length:bids.length<2&&limit>(bids.at(-1)??0))return propose(c,a,limit,t,'automatic')
    lapse(c,'declined',t)
    append(c,a,selling?'Sorry, that’s too low for me.':'Sorry, that’s more than I can pay.',t,'automatic')
  }
  // Each morning a resident takes every place that stands empty. Mornings are
  // worked through one at a time, so a long skip ends where playing it would.
  function restock(t:number){
    const {round}=g
    if(!round?.on()||!trade){delete d.round;return}
    if(d.round!==undefined&&d.round>t)return
    clear(t)
    const ads=()=>d.posts.filter(p=>listed(p)&&p.author!=='player'&&stocked(p.source))
    for(const kind of kinds){
      if(ads().some(p=>source(d,p.source).kind===kind))continue
      const s=round.next(kind,t,(a,id)=>!ads().some(p=>p.author===a)&&!d.posts.some(p=>p.source===id&&(p.closed??p.close)+cooldown>t))
      if(!s)continue
      const prior=source(d,s.id)
      s.revision=(prior?.revision??0)+1
      if(!g.usable(s,t))continue
      if(prior)d.sources[d.sources.indexOf(prior)]=s
      else d.sources.push(s)
      const {title,description,price}=s,p=add({title,description,price,author:s.author,version:s.revision,revision:1,created:t,close:deadline(s,t),state:'open',source:s.id,daily:true})
      emit('listingChanged',p.id,t,'publish',1)
    }
    d.round=trade.morning(t)
  }
  // An ad from an earlier round that nobody wrote to is gone for good once its source has rested.
  function clear(t:number){
    const old=new Set(d.posts.filter(p=>p.closed!==undefined&&p.closed+cooldown<=t&&!d.chats.some(c=>c.post===p.id)))
    if(!old.size)return
    d.issued=issued(d)
    d.posts=d.posts.filter(p=>!old.has(p))
    for(const {source:id} of old)if(!d.posts.some(p=>p.source===id))d.sources=d.sources.filter(s=>s.id!==id)
  }
  function add(fields:Omit<Post,'id'>){
    const n=issued(d)+1,p={id:'L'+n,...fields}
    if(d.issued!==undefined)d.issued=n
    d.posts.push(p)
    return p
  }
  function advance(t:number){
    // Paid receipts come first, then lost goods and closing times, then decisions.
    for(const x of d.deals??[])if(live(x)){
      const p=about(d,x.id),s=source(d,p.source),paid=trade?.paid(x)
      if(paid!==undefined)end(x,paid==='conflict'?'disputed':'sold',paid==='conflict'?t:paid)
      else if(x.end<=t)end(x,'missed',x.end)
      else if(!g.available(x.seller,x.buyer))end(x,'cancelled',t)
      else if(s.revision!==p.version||!g.usable(s,t))end(x,'unavailable',t)
    }
    for(const p of d.posts)check(p,t)
    for(const c of d.chats){
      const until=standing(c)?.bid!.until
      if(until===undefined)continue
      if(until<=t)lapse(c,'expired',until)
      else if(!g.available(post(d,c.post).author,c.buyer))lapse(c,'unavailable',t)
    }
    for(const c of d.chats){
      const p=post(d,c.post)
      for(const l of c.lines.slice()){
        if(!l.delivered)deliver(c,l,t)
        if(!l.answer||l.answer>t)continue
        const a=l.from===p.author?c.buyer:p.author
        if(p.state!=='open'||!g.available(p.author,c.buyer)){l.answer=0;continue}
        if(!g.online(a)||!g.free(a,t)||g.working(t)!==t){l.answer=g.working(t+minute);continue}
        l.answer=0
        if(l.bid){respond(c,l,t);continue}
        const reply=l.intent==='sighting'?'Thank you. I’ll check there.':l.intent==='viewing'?'Yes, we can arrange a viewing.':
          l.intent==='work'?'Yes, the work is still available.':p.description
        append(c,p.author,reply,t,'automatic')
        if(['viewing','work'].includes(l.intent))emit('leadCreated',c.id,t,l.intent,c.lines.indexOf(l)+1)
      }
    }
    if(trade)for(const p of d.posts){
      const s=source(d,p.source)
      if(p.state!=='open'||p.author!=='player'||!good(s.kind))continue
      // Ads saved before residents could bid start waiting now.
      const b=p.buyers??={next:g.working(t+5*minute),tried:[]}
      if(!b.next||b.next>t)continue
      const a=trade.buyer(p,s,t)
      if(a)b.tried.push(a)
      const limit=a?Math.min(p.price,trade.cash(a),trade.value(s)):0
      b.next=limit<1?trade.morning(t):0
      if(a&&limit>=1)propose(thread(p,a),a,Math.min(least(p.price),limit),t,'automatic')
    }
    restock(t)
  }
  function bargain(q:Command){
    const {actor:a,op,target,at:t,expected,price}=q
    const x=['cancel','exchange','move'].includes(op)?deal(d,target,a):undefined
    const c=op==='offer'?undefined:chat(d,x?.chat??target,a),p=post(d,c?.post??target)
    if(!p||expected!==p.revision)throw Error('Listing changed')
    const whole=()=>{
      if(!nat(price)||price<1||price>p.price)throw Error('Offer whole dollars, up to the asking price')
      return price
    }
    if(x){
      if(!live(x)||trade?.paid(x)!==undefined||x.end<=t)throw Error('This meeting is over')
      if(op==='cancel'){
        end(x,'cancelled',t)
        append(c!,a,'I can’t make it. The sale is off.',t,'automatic')
      }else if(op==='move'){
        if(!x.moved)throw Error('The meeting point has not changed')
        x.place=x.moved;delete x.moved
        emit('dealChanged',x.id,t,'moved',p.revision)
      }else{
        if(t<x.start||x.state!=='booked'||!q.to)throw Error('It is not time to trade yet')
        x.state='reaching';x.intent={at:t,to:q.to}
        emit('dealChanged',x.id,t,'reaching',p.revision)
      }
      return x.id
    }
    const s=source(d,p.source)
    if(p.state!=='open'||p.close<=t||!good(s.kind)||!g.usable(s,t))throw Error('Listing changed')
    if(op==='offer'){
      if(a===p.author)throw Error('You can’t bid on your own ad')
      if(!g.available(a,p.author))throw Error('Unavailable')
      const amount=whole(),c=thread(p,a)
      propose(c,a,amount,t,'offer')
      return c.id
    }
    const l=c&&standing(c)
    if(!c||!l||l.from===a||!l.delivered||l.bid!.until<=t||q.through!==c.lines.indexOf(l)+1||op!=='counter'&&price!==l.bid!.price)
      throw Error('That offer has closed')
    if(!g.available(p.author,c.buyer))throw Error('Unavailable')
    if(op==='counter')propose(c,a,whole(),t,'offer')
    else if(op==='decline')lapse(c,'declined',t)
    else{
      const refused=book(c,l,a,t)
      if(refused)throw Error(refused.reason)
      return d.deals!.at(-1)!.id
    }
    return c.id
  }
  function apply(q:Command){
    const {actor:a,op,target,at:t,expected}=q
    if(['offer','counter','accept','decline','cancel','exchange','move'].includes(op))return bargain(q)
    let p=post(d,target)
    if(op==='read'){
      const c=chat(d,target,a)
      if(!c||!nat(q.through)||q.through>visible(c,a).length||expected!==post(d,c.post).revision)throw Error('Unavailable')
      c[readKey(c,a)]=Math.max(c[readKey(c,a)],q.through)
      return c.id
    }
    const s=source(d,op==='publish'?target:p?.source)
    if(!s||expected!==(op==='publish'?s.revision:p.revision)||op!=='publish'&&p.state!=='open'||!g.usable(s,t))throw Error('Listing changed')
    if(op==='send'){
      const prior=d.chats.find(r=>r.post===p.id&&(r.buyer===a||a===p.author&&q.intent===r.id))
      if(a===p.author&&!prior)throw Error('Choose a conversation')
      const to=a===p.author?prior!.buyer:p.author
      if(!g.available(a,to))throw Error('Unavailable')
      const text=clean(q.text!)
      if(!text)throw Error('Use 1 to 400 characters')
      const c=prior??thread(p,a)
      const intent=a===p.author?'reply':q.intent??'question'
      if(!(intent==='question'||intent==='reply'||intent==='work'&&s.kind==='job'||intent==='viewing'&&['sublet','roommate'].includes(s.kind)||intent==='sighting'&&s.kind==='pet'))throw Error('Invalid response')
      append(c,a,text,t,intent)
      return c.id
    }
    if(a!==s.author)throw Error('Unavailable')
    if(op==='withdraw'||op==='resolve'){
      if(op==='resolve'&&good(s.kind))throw Error('Withdraw this item instead')
      close(p,op==='withdraw'?'withdrawn':'resolved',t)
      if(op==='resolve')s.active=false
      return p.id
    }
    if(op!=='publish'&&op!=='edit')throw Error('Unknown action')
    const fields=q.copy??s
    if(!validCopy(fields,s.kind)||!good(s.kind)&&fields.price!==s.price)throw Error('Check title, description and price')
    const copy={title:clean(fields.title,60),description:clean(fields.description,400,true),price:fields.price}
    if(op==='publish'){
      if(d.posts.some(x=>listed(x)&&source(d,x.source).subject===s.subject))throw Error('Already listed')
      p=add({...copy,author:a,version:s.revision,revision:1,created:t,close:deadline(s,t),state:'open',source:s.id,
        ...(trade&&a==='player'&&good(s.kind)?{buyers:{next:g.working(t+5*minute),tried:[]}}:{})})
    }else{
      Object.assign(p,copy,{revision:p.revision+1})
      // Nobody is held to a price agreed for different terms.
      for(const c of d.chats)if(c.post===p.id)lapse(c,'unavailable',t)
    }
    emit('listingChanged',p.id,t,op,p.revision)
    return p.id
  }
  return {apply,advance}
}
export function due(d:State){
  let t=d.round??Infinity
  for(const p of d.posts)if(p.state==='open')t=Math.min(t,p.close,p.buyers?.next||Infinity)
  for(const c of d.chats)for(const l of c.lines){
    if(l.answer)t=Math.min(t,l.answer)
    if(l.bid?.state==='open')t=Math.min(t,l.bid.until)
  }
  for(const x of d.deals??[])if(live(x))t=Math.min(t,x.end)
  return t
}
