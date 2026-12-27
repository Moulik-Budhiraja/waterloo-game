import {freeze,type Inventory} from '../inventory-and-ownership/index.ts'
import {allowed,reachable} from '../inventory-and-ownership/rights.ts'

export const kinds=['book','bike','furniture','sublet','roommate','pet','job'] as const
export type Kind=typeof kinds[number]
export type Facts={start?:number,end?:number,duration?:number,observed?:number,marks?:string,vacancy?:boolean,occupied?:boolean}
export type Copy={title:string,description:string,price:number}
export type Source=Copy&{id:string,subject:string,author:string,city:'Waterloo'|'Kitchener',area:string,kind:Kind,
  revision:number,active:boolean,inferred:boolean,until:number,facts:Facts,storage?:string,children?:string[],committed?:boolean}
export type Post=Copy&{id:string,source:string,version:number,revision:number,author:string,created:number,close:number,state:string}
type Note={from:string,text:string,at:number,delivered:number,answer:number,intent:string}
type Chat={id:string,post:string,buyer:string,lines:Note[],buyerRead:number,authorRead:number}
export type Command={actor:string,producer:string,event:string,serial:number,at:number,target:string,expected:number,
  op:'publish'|'edit'|'withdraw'|'resolve'|'send'|'read',copy?:Copy,text?:string,intent?:string,through?:number}
type Receipt={command:Command,id:string}
export type State={sources:Source[],posts:Post[],chats:Chat[],receipts:Receipt[],drafts:{key:string,value:string}[],sequence:number}
export const empty=():State=>({sources:[],posts:[],chats:[],receipts:[],drafts:[],sequence:0})
export const minute=60000,day=1440*minute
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
export function chat(d:State,id:string,a:string){
  return d.chats.find(c=>c.id===id&&(c.buyer===a||post(d,c.post).author===a))
}
export function visible(c:Chat,a:string){return c.lines.filter(l=>l.from===a||l.delivered)}
export function readKey(c:Chat,a:string){return c.buyer===a?'buyerRead':'authorRead'}
export type Filters={city?:string,kind?:string,max?:number,search?:string}
export type Cursor={anchor:number,time:number,id:string}
const fold=(v:string)=>v.normalize('NFC').toUpperCase().toLowerCase().normalize('NFC')
export function project(d:State,p:Post,a:string){
  const {kind,area,city,facts}=source(d,p.source)
  const {author,source:_,...row}=p
  return {...row,kind,area,city,facts,own:a===author,basis:kind==='pet'?'':kind==='roommate'||kind==='sublet'?'/month':kind==='job'?' total':'',
    actions:p.state!=='open'?[]:a===author?['edit',good(kind)?'withdraw':'resolve']:['send']}
}
export function query(d:State,a:string,f:Filters={},cursor?:Cursor){
  const anchor=cursor?.anchor??d.posts.length,terms=fold(f.search??'').split(/\s+/)
  const rows=d.posts.slice(0,anchor).filter(p=>{
    const s=source(d,p.source)
    return p.state==='open'&&(!cursor||p.created<cursor.time||p.created===cursor.time&&p.id>cursor.id)&&
      (!f.city||s.city===f.city)&&(!f.kind||s.kind===f.kind)&&(f.max===undefined||p.price>0&&p.price<=f.max)&&
      terms.every(term=>fold(p.title+' '+p.description).includes(term))
  }).sort((x,y)=>y.created-x.created||(x.id<y.id?-1:1))
  const last=rows[11]
  return freeze(structuredClone({rows:rows.slice(0,12).map(p=>project(d,p,a)),next:rows.length>12?{anchor,time:last.created,id:last.id}:null}))
}
export function accepts(raw:unknown):raw is State{
  try{
    const d=raw as State,live=new Set<string>(),marks=new Map<string,number>(),keys=new Set<string>()
    const unique=(xs:string[])=>xs.length===new Set(xs).size
    if(!nat(d.sequence)||!unique(d.sources.map(s=>s.id))||!d.sources.every(validSource)||
      !unique(d.drafts.map(r=>r.key))||!d.drafts.every(r=>clean(r.key)&&typeof r.value==='string'&&r.value.length<=4096))return false
    for(const [i,p] of d.posts.entries()){
      const s=source(d,p.source)
      if(p.id!=='L'+(i+1)||p.author!==s.author||!validCopy(p,s.kind)||!nat(p.created)||!nat(p.close)||p.close<=p.created||
        p.close>p.created+lifetime(s)||!nat(p.revision)||p.revision<1||!nat(p.version)||!p.version||p.version>s.revision||
        !['open','withdrawn','expired','resolved','unavailable','changed'].includes(p.state))return false
      if(p.state==='open'){
        if(live.has(s.subject)||!s.active||p.version!==s.revision)return false
        live.add(s.subject)
      }
    }
    if(!unique(d.chats.map(c=>JSON.stringify([c.post,c.buyer]))))return false
    for(const [i,c] of d.chats.entries()){
      const p=post(d,c.post)
      if(c.id!=='T'+(i+1)||!clean(c.buyer)||c.buyer===p.author||!c.lines.length)return false
      for(const a of [p.author,c.buyer])if(!nat(c[readKey(c,a)])||c[readKey(c,a)]>visible(c,a).length)return false
      if(!c.lines.every((l,j)=>[p.author,c.buyer].includes(l.from)&&clean(l.text)&&nat(l.at)&&l.at>=(c.lines[j-1]?.at??p.created)&&
        l.at<p.close&&nat(l.delivered)&&(!l.delivered||l.delivered>=l.at)&&nat(l.answer)&&(!l.answer||l.delivered&&l.answer>=l.delivered+5*minute)))return false
    }
    const publications=new Set<string>(),versions=new Map<string,number>(),sent=new Map<string,number>(),owners=new Map<string,string>()
    for(const {command:q,id} of d.receipts){
      if(owners.has(q.producer)&&owners.get(q.producer)!==q.actor)return false
      owners.set(q.producer,q.actor)
      if(!clean(q.actor)||!clean(q.producer)||!clean(q.event)||!nat(q.at)||!nat(q.expected)||!nat(q.serial)||
        q.serial!==(marks.get(q.producer)??0)+1||keys.has(q.event)||!['publish','edit','withdraw','resolve','send','read'].includes(q.op))return false
      if(q.op==='send'||q.op==='read'){
        const c=chat(d,id,q.actor)
        if(!c||!publications.has(c.post)||q.expected!==(versions.get(c.post)??0)&&q.op==='send')return false
        if(q.op==='send'){
          const index=sent.get(id)??0,line=c.lines.filter(l=>l.intent!=='automatic')[index]
          if(!line||line.text!==clean(q.text!)||line.at!==q.at||line.from!==q.actor)return false
          sent.set(id,index+1)
        }
        if(q.op==='send'?!clean(q.text!)||c.post!==q.target:c.id!==q.target)return false
      }else{
        const p=post(d,id)
        if(q.op==='publish'){
          if(publications.has(id)||q.at!==p?.created||q.expected!==p.version)return false
          publications.add(id);versions.set(id,1)
        }else{
          if(versions.get(id)!==q.expected)return false
          versions.set(id,q.expected+1)
        }
        if(!p||p.author!==q.actor||q.target!==(q.op==='publish'?p.source:id)||q.copy&&!validCopy(q.copy,source(d,p.source).kind))return false
      }
      keys.add(q.event);marks.set(q.producer,q.serial)
    }
    return d.posts.every(p=>publications.has(p.id)&&p.revision===(versions.get(p.id)??0)+(['changed','expired','unavailable'].includes(p.state)?1:0))&&
      d.chats.every(c=>sent.get(c.id)===c.lines.filter(l=>l.intent!=='automatic').length)
  }catch{return false}
}

export type Gates={usable:(s:Source,t:number)=>boolean,available:(a:string,b:string)=>boolean,online:(a:string)=>boolean,
  free:(a:string,t:number)=>boolean,working:(t:number)=>number}
export type Change={type:'listingChanged'|'messageDelivered'|'leadCreated',id:string,instant:number,reason:string,sequence:number,revision:number}
export function reduce(d:State,g:Gates,events:Change[]){
  const emit=(type:Change['type'],id:string,instant:number,reason:string,revision:number)=>
    events.push({type,id,instant,reason,sequence:++d.sequence,revision})
  function close(p:Post,reason:string,t:number){
    p.state=reason
    emit('listingChanged',p.id,t,reason,++p.revision)
  }
  function deliver(c:Chat,l:Note,t:number){
    const p=post(d,c.post),to=l.from===p.author?c.buyer:p.author
    if(!g.online(to)||!g.available(l.from,to))return
    l.delivered=t
    if(to!=='player'&&l.from==='player'&&l.from!==p.author)l.answer=g.working(t+5*minute)
    emit('messageDelivered',c.id,t,'received',c.lines.indexOf(l)+1)
  }
  function append(c:Chat,from:string,text:string,t:number,intent:string){
    const l={from,text,at:t,delivered:0,answer:0,intent}
    c.lines.push(l)
    deliver(c,l,t)
  }
  function advance(t:number){
    for(const p of d.posts)if(p.state==='open'){
      const s=source(d,p.source)
      if(p.close<=t)close(p,'expired',p.close)
      else if(s.revision!==p.version||!g.usable(s,t))close(p,s.active?'changed':'unavailable',t)
    }
    for(const c of d.chats){
      const p=post(d,c.post)
      for(const l of c.lines.slice()){
        if(!l.delivered)deliver(c,l,t)
        if(!l.answer||l.answer>t)continue
        if(p.state!=='open'||!g.available(p.author,c.buyer)){l.answer=0;continue}
        if(!g.online(p.author)||!g.free(p.author,t)||g.working(t)!==t){l.answer=g.working(t+minute);continue}
        l.answer=0
        const reply=l.intent==='sighting'?'Thank you. I’ll check there.':l.intent==='viewing'?'Yes, we can arrange a viewing.':
          l.intent==='work'?'Yes, the work is still available.':p.description
        append(c,p.author,reply,t,'automatic')
        if(['viewing','work'].includes(l.intent))emit('leadCreated',c.id,t,l.intent,c.lines.indexOf(l)+1)
      }
    }
  }
  function apply(q:Command){
    const {actor:a,op,target,at:t,expected}=q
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
      let c=d.chats.find(r=>r.post===p.id&&(r.buyer===a||a===p.author&&q.intent===r.id))
      if(a===p.author&&!c)throw Error('Choose a conversation')
      const to=a===p.author?c!.buyer:p.author
      if(!g.available(a,to))throw Error('Unavailable')
      const text=clean(q.text!)
      if(!text)throw Error('Use 1 to 400 characters')
      if(!c){
        c={id:'T'+(d.chats.length+1),post:p.id,buyer:a,lines:[],buyerRead:0,authorRead:0}
        d.chats.push(c)
      }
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
      if(d.posts.some(x=>x.state==='open'&&source(d,x.source).subject===s.subject))throw Error('Already listed')
      p={...copy,author:a,id:'L'+(d.posts.length+1),version:s.revision,revision:1,created:t,close:deadline(s,t),state:'open',source:s.id}
      d.posts.push(p)
    }else Object.assign(p,copy,{revision:p.revision+1})
    emit('listingChanged',p.id,t,op,p.revision)
    return p.id
  }
  return {apply,advance,close}
}
export function due(d:State){
  let t=Infinity
  for(const p of d.posts)if(p.state==='open')t=Math.min(t,p.close)
  for(const c of d.chats)for(const l of c.lines)if(l.answer)t=Math.min(t,l.answer)
  return t
}
