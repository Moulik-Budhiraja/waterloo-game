import type {Perception,Pose,Sample} from '../perception/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'

type Account={person:string,handle:string,kind:'contact'|'impact'|'participant'}
type Statement={from:string,to:string,parent:string,handle:string,learned:number,withdrawn?:number,correction?:string}
type Episode={sequence:number,instant:number,accounts:Account[],statements:Statement[]}
type Turn={story:Episode,account:Account,to:string,start:number,voice:boolean,words:boolean,spoken:boolean,complete:boolean,language:boolean}
const uuid=()=>crypto.randomUUID()
const key=(s:unknown)=>typeof s==='string'&&!!s.trim()
const time=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function accepts(data:unknown):data is Episode[]{
 if(!Array.isArray(data))return false
 const seen=new Set<string>()
 function once(k:string){if(!key(k)||seen.has(k))return false;seen.add(k);return true}
 return data.every((e:Episode)=>e&&time(e.sequence)&&e.sequence>0&&once('episode/'+e.sequence)&&time(e.instant)&&
  Array.isArray(e.accounts)&&Array.isArray(e.statements)&&
  e.accounts.some(a=>a?.person==='player'&&a.kind==='participant')&&
  e.accounts.filter(a=>a?.kind==='participant').length===2&&e.accounts.some(a=>a?.kind==='contact')&&
  e.accounts.every(a=>a&&key(a.person)&&once(e.sequence+'/'+a.person)&&
   once(a.handle)&&['contact','impact','participant'].includes(a.kind))&&e.statements.every(s=>s&&key(s.to)&&s.from!==s.to&&
    e.accounts.some(a=>a.person===s.from&&a.handle===s.parent&&a.kind!=='participant')&&once(s.handle)&&
    once(JSON.stringify([s.parent,s.to]))&&time(s.learned)&&s.learned>=e.instant&&
    (s.withdrawn===undefined?s.correction===undefined:time(s.withdrawn)&&s.withdrawn>=s.learned&&once(s.correction!))))
}
export function gossip(r:Residents,p:Perception,relationships:Relationships,initial:unknown,
 pose:(id:string)=>Pose|undefined,caption:(line:string)=>void,checkpoint:()=>void){
 const stories=accepts(initial)?structuredClone(initial):[]
 const turns=new Map<string,Turn>()
 let disposed=false
 const save=()=>structuredClone(stories)
 function record(sequence:number,instant:number,owner:string,handles:Map<string,string>){
  if(disposed)return 'disposed'
  if(stories.some(s=>s.sequence===sequence))return 'duplicate'
  if(!time(instant)||!time(sequence)||!sequence||!r.get(owner))return 'invalid'
  const accounts:Account[]=[]
  for(const [person,handle] of handles){
   const a=p.account(person,handle,['visible','heard'])
   if(!a||a.sequence!==sequence||a.source!==person)continue
   if(a.visible?.action==='shove'&&a.visible.place==='University of Waterloo Station')accounts.push({person,handle,kind:'contact'})
   else if(a.heard?.kind==='impact')accounts.push({person,handle,kind:'impact'})
  }
  if(!accounts.some(a=>a.kind==='contact'&&a.person!==owner))return 'invalid'
  for(const person of [owner,'player']){
   const existing=accounts.find(a=>a.person===person)
   if(existing)existing.kind='participant'
   else accounts.push({person,handle:uuid(),kind:'participant'})
  }
  stories.push({sequence,instant,accounts,statements:[]})
  checkpoint()
  return 'committed'
 }
 function topics(person:string){
  return stories.flatMap(e=>e.accounts.filter(a=>a.person===person).map(a=>Object.freeze({handle:a.handle,kind:a.kind,instant:e.instant})))
 }
 function turn(from:string,to:string,now:number,language=true,automatic=false){
  if(disposed||turns.has(from)||from===to||!pose(from)||!pose(to)||!time(now))return false
  const pair=relationships.read(from,to)
  if((pair?.trust??0)<0||automatic&&!pair?.met)return false
  for(const story of [...stories].reverse()){
   const account=story.accounts.find(a=>a.person===from&&a.kind!=='participant')
   if(!account||story.statements.some(s=>s.from===from&&(s.to===to||s.withdrawn!==undefined))||now<story.instant||now-story.instant>=604800000)continue
   const evidence=p.account(from,account.handle,['visible','heard'])
   if(evidence?.sequence!==story.sequence||evidence.source!==from||
    (account.kind==='contact'?evidence.visible?.action!=='shove':evidence.heard?.kind!=='impact'))continue
   turns.set(from,{story,account,to,start:now,voice:false,words:true,spoken:false,complete:false,language})
   return true
  }
  return false
 }
 function deliver(t:Turn){
  const {story,account:{person:from,handle:parent,kind},to,start}=t
  if(story.statements.some(s=>s.from===from&&s.to===to))return 'duplicate'
  const field=kind==='contact'?'visible':'heard'
  const source=p.account(from,parent,[field])
  if(!source?.[field])return 'invalid'
  const id=JSON.stringify(['spoken',parent,to])
  // The player is an endpoint but has no Residents row for Perception.relay.
  const handle=to==='player'?uuid():p.relay(from,to,parent,[field],{kind:'conversation',id,confirmed:true,time:source.time+(start+1000-story.instant)/1000})
   ??r.fact(to,'perception','delivery/'+id)
  if(typeof handle!=='string')return 'invalid'
  story.statements.push({from,to,parent,handle,learned:start+1000})
  checkpoint()
  return 'committed'
 }
 function advance(now:number,elapsed:number){
  if(disposed)return
  for(const [from,t] of turns){
   const age=now-t.start,speaker=pose(from),listener=pose(t.to)
   if(!speaker||!listener||speaker.unconscious||speaker.sleep||listener.unconscious||listener.sleep){turns.delete(from);continue}
   if(age>=500&&!t.complete){
    const words=t.account.kind==='contact'?'I saw someone shove that passenger.':'I heard a thump.'
    const sample:Sample={world:speaker.world,revision:0,points:[],actor:from,
     sound:{x:speaker.x,y:speaker.y+1.58,z:speaker.z,kind:'conversation',words}}
    const heard=p.probe(listener,sample).heard
    t.voice=heard?.kind==='conversation'
    t.words&&=t.language&&heard?.words===words
    if(!t.spoken){
     t.spoken=true
     // The completed phrase alone carries the words. An interrupted sound is just a voice.
     const sound={...sample.sound!,words:undefined}
     p.prepare({...sample,sound},undefined,elapsed).commit()
     if(t.to==='player'&&t.words)caption(t.account.kind==='contact'?'I saw it…':'I heard something…')
    }
    if(age>=1000){
     t.complete=true
     if(t.words&&deliver(t)==='committed'&&t.to==='player')caption(words)
    }
   }
   if(age>=1700)turns.delete(from)
  }
 }
 function correct(from:string,parent:string,now:number){
  if(disposed)return 'disposed'
  const story=stories.find(e=>e.accounts.some(a=>a.person===from&&a.handle===parent))
  if(!story||!time(now))return 'invalid'
  const rows=story.statements.filter(s=>s.parent===parent)
  if(!rows.length||rows.some(s=>s.learned>now))return 'invalid'
  if(rows.every(s=>s.withdrawn!==undefined))return 'duplicate'
  for(const s of rows)if(s.withdrawn===undefined){
   const a=p.account(s.to,s.handle,[])
   const correction=s.to==='player'?uuid():a&&p.correct(s.to,s.handle,[],a.time+(now-story.instant)/1000)
   if(!correction)continue
   s.withdrawn=now;s.correction=correction
   if(s.to==='player')caption('I take back what I said.')
  }
  if(turns.get(from)?.account.handle===parent)turns.delete(from)
  checkpoint()
  return rows.every(s=>s.withdrawn!==undefined)?'committed':'pending'
 }
 function replay(receipt:Statement){
  if(disposed)return 'disposed'
  const found=stories.some(e=>e.statements.some(s=>s.handle===receipt.handle&&s.from===receipt.from&&s.to===receipt.to&&s.parent===receipt.parent&&s.learned===receipt.learned))
  return found?'duplicate':'invalid'
 }
 return {record,topics,turn,correct,advance,save,replay,cancel:(id:string)=>turns.delete(id),
  active:()=>Array.from(turns.values(),t=>({speaker:t.account.person,voice:t.voice,words:t.words,spoken:t.spoken,complete:t.complete})),
  stop(){disposed=true;turns.clear()}}
}
export {groupKey} from './news.ts'
export type {Group,Outcome} from './news.ts'
export type Gossip=ReturnType<typeof gossip>&{news:ReturnType<typeof import('./news.ts').network>}
