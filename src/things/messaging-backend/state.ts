import {validAttachment,type Attachment} from './consumers.ts'
import {validOffer,validPlans,type Action,type Terms,type Plan,type Effect} from './plans.ts'
import {channelKey,distinct,member,natural,text,validChannel,type Channel} from './channels.ts'
import {due,factKey,validFact,type Opening} from './topics.ts'
import {purposes,type Cursors,type Purpose} from './voice.ts'

export const intents=['note','preference','location','collection','answer','decline','clarify',...purposes] as const
export type Intent=typeof intents[number]
export type Leg={to:string,interval?:number,delivered?:number,read?:number,seen?:number,
  closed?:'failed'|'cancelled',finished?:boolean,credited?:boolean}
export type Line=Leg&{id:number,from:string,body:string,intent:Intent,created:number,parent?:number,
  sent?:number,legs?:Leg[],topic?:number,language?:string,attachment?:Attachment,offer?:Terms,action?:Action,words?:{key:string,variant:number}}
export type Receipt={event:string,producer:string,serial:number,key:string,revision:number,message:number}
export type Turn={actor:string,message:number,due:number,opening?:number,start?:number,stage?:'reserved'|'typing'|'ready'}
export type State={cursor:number,revision:number,lines:Line[],drafts:{actor:string,to:string,body:string,parent?:number}[],receipts:Receipt[],
  turns:Turn[],plans:Plan[],effects:Effect[],groups:Channel[],topics:Opening[],voices:Cursors}
export const question=(l:Line)=>!!l.offer||l.action?.decision==='cancel'||['preference','location','collection','attendance','chore','shift','invite','handoff','offer','attention'].includes(l.intent)
export const legs=(l:Line)=>l.legs??[l]
const byEndpoint=new WeakMap<Line,Map<string,Leg>>()
export function recipient(l:Line,a:string){
  if(!l.legs)return l.to===a?l:undefined
  let index=byEndpoint.get(l)
  if(!index){
    index=new Map()
    for(const leg of l.legs)index.set(leg.to,leg)
    byEndpoint.set(l,index)
  }
  return index.get(a)
}
// An Answer belongs to one read question, not to the thread's general Text composer.
export function draftQuestion(d:State,actor:string,to:string,parent:number,group?:Channel,at=d.cursor){
  if(!natural(parent)||!parent)return
  const l=d.lines[parent-1]
  if(!l||!question(l)||l.offer||l.action?.decision==='cancel'||(l.legs?l.to:l.from)!==to)return
  const x=recipient(l,actor)
  if(x?.read===undefined||x.finished)return
  if(l.legs&&(member(group,actor,at)?.interval!==x.interval||member(group,l.from,at)?.interval!==l.interval))return
  if(l.topic!==undefined){
    const o=d.topics[l.topic]
    if(o.retired||o.fact.resolved||at>=o.fact.until)return
  }
  return l
}
export const pair=(a:string,b:string)=>JSON.stringify([a,b].sort())
export const threadOf=(l:Line)=>l.legs?l.to:pair(l.from,l.to)
export function accepts(raw:unknown):raw is State{
  try{
    const d=raw as State
    if(!natural(d.cursor)||!natural(d.revision)||![d.lines,d.drafts,d.receipts,d.turns].every(Array.isArray))return false
    const marks=new Map<string,number>(),events=new Set<string>(),actors=new Set<string>(),drafts=new Set<string>()
    const channels=new Map<string,Channel>(),facts=new Map<string,number>()
    if(d.groups!==undefined&&(!Array.isArray(d.groups)||!d.groups.every(validChannel)))return false
    for(const g of d.groups??[]){
      if(channels.has(channelKey(g)))return false
      channels.set(channelKey(g),g)
    }
    if(d.voices!==undefined){
      if(!d.voices||Array.isArray(d.voices)||typeof d.voices!=='object')return false
      for(const [key,n] of Object.entries(d.voices)){
        const [speaker,voice,purpose]=JSON.parse(key)
        if(!text(speaker)||!natural(voice)||voice>2||!purposes.includes(purpose)||!natural(n)||n>3)return false
      }
    }
    if(d.topics!==undefined&&!Array.isArray(d.topics))return false
    for(const [i,o] of (d.topics??[]).entries()){
      if(!validFact(o.fact,d.cursor)||!natural(o.due)||o.due!==due(o.fact)||o.retired!==undefined&&o.retired!==true||
        o.sent!==undefined&&(!natural(o.sent)||d.lines[o.sent-1]?.topic!==i))return false
      const k=factKey(o.fact)
      if((facts.get(k)??0)>=o.fact.revision)return false
      facts.set(k,o.fact.revision)
    }
    let last=0
    for(const [i,l] of d.lines.entries()){
      if(l.id!==i+1||![l.from,l.to,l.body].every(text)||l.from===l.to||!intents.includes(l.intent))return false
      if(l.created<last||!natural(l.created)||l.created>d.cursor||l.sent!==undefined&&(!natural(l.sent)||l.sent<l.created||l.sent>d.cursor))return false
      last=l.created
      if(l.topic!==undefined&&(!natural(l.topic)||!d.topics[l.topic]))return false
      if(l.attachment!==undefined&&!validAttachment(l.attachment))return false
      if(l.offer&&!validOffer(l.offer,l.created))return false
      if(l.action&&(!natural(l.action.id)||l.action.id>=l.id||!d.lines[l.action.id-1]?.offer||!text(l.action.guest)||
        !['accept','decline','counter','withdraw','delay','ask','cancel','agreeCancel','change'].includes(l.action.decision)))return false
      if(l.words){
        const [speaker,voice,purpose]=JSON.parse(l.words.key)
        if(speaker!==l.from||!natural(voice)||voice>2||purpose!==l.intent||!purposes.includes(purpose)||
          !natural(l.words.variant)||l.words.variant>3||!text(l.language))return false
      }
      const g=channels.get(l.to)
      if(g&&!l.legs||l.intent==='preference'&&g?.kind!=='match')return false
      if(g?.kind==='match'&&(l.legs?.length!==1||!g.members.some(m=>m.id===l.from&&m.interval===l.interval)||
        !g.members.some(m=>m.id===l.legs![0].to&&m.interval===l.legs![0].interval)))return false
      if(l.legs!==undefined&&(!g||!natural(l.interval!)||!l.interval||l.interval>g.sequence||
        !Array.isArray(l.legs)||!l.legs.length||!distinct(l.legs.map(x=>x.to))||l.delivered!==undefined||l.read!==undefined||
        l.closed!==undefined&&(l.sent!==undefined||!['failed','cancelled'].includes(l.closed))))return false
      for(const x of legs(l)){
        if(x.to===l.from||l.legs&&(!natural(x.interval!)||!x.interval||x.interval>g!.sequence))return false
        let t=l.sent
        for(const v of [x.delivered,x.read,x.seen]){
          if(v!==undefined&&(!natural(v)||t===undefined||v<t||v>d.cursor))return false
          t=v
        }
        if(x.closed!==undefined&&(!['failed','cancelled'].includes(x.closed)||x.delivered!==undefined||x.closed==='cancelled'&&l.sent!==undefined))return false
        if(x.credited!==undefined&&(!l.parent||x.delivered===undefined||x.credited!==true)||
          x.finished!==undefined&&(x.delivered===undefined||x.finished!==true))return false
      }
      if(l.parent!==undefined){
        const p=d.lines[l.parent-1],x=p&&recipient(p,l.from)
        if(!natural(l.parent)||l.parent>=l.id||!p||threadOf(p)!==threadOf(l)||!recipient(l,p.from)||
          x?.read===undefined||x.read>l.created||!question(p)||l.legs&&l.legs.some(row=>row.to!==p.from&&
            (recipient(p,row.to)?.delivered===undefined||recipient(p,row.to)?.interval!==row.interval)))return false
      }else if(['answer','decline','clarify'].includes(l.intent))return false
    }
    for(const v of d.drafts){
      const k=JSON.stringify([v.actor,v.to,v.parent])
      if(v.parent!==undefined&&!draftQuestion(d,v.actor,v.to,v.parent,channels.get(v.to)))return false
      if(![v.actor,v.to].every(text)||v.actor===v.to||typeof v.body!=='string'||drafts.has(k))return false
      drafts.add(k)
    }
    for(const r of d.receipts){
      if(![r.event,r.producer,r.key].every(text)||events.has(r.event)||!natural(r.serial)||r.serial!==(marks.get(r.producer)??0)+1||
        !natural(r.revision)||r.revision>d.revision||!natural(r.message)||r.message>d.lines.length)return false
      marks.set(r.producer,r.serial);events.add(r.event)
    }
    for(const t of d.turns){
      if(t.actor==='player'||actors.has(t.actor)||!natural(t.due)||t.due<=d.cursor||!natural(t.message))return false
      if(t.opening!==undefined){
        const o=d.topics[t.opening]
        if(t.message!==0||!natural(t.opening)||!o||o.sent||o.retired||o.fact.speaker!==t.actor||!natural(t.start!)||t.start!>d.cursor||
          !['reserved','typing','ready'].includes(t.stage!))return false
      }else{
        const l=d.lines[t.message-1],x=l&&recipient(l,t.actor)
        if(x?.delivered===undefined||x.finished)return false
      }
      actors.add(t.actor)
    }
    return validPlans(d)
  }catch{return false}
}
