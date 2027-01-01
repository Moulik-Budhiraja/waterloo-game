import {canonical,categories,count,instant,issued,notice,valid,type Category,type Fact} from './facts.ts'

export type Read=[letter:number,at:number]
type Device={letters:number,reads:number,pending:Read[],synced?:number}
type Letter={fact:Fact,accepted:number}
// Letters and reads only ever grow, so a device needs no more than how far
// along each list it has got. Letter numbers start at 1.
export type Saved={letters:Letter[],reads:Read[],devices:Record<string,Device>,announced:number}
export type State='open'|'accepted'|'declined'|'expired'|'done'|'unconfirmed'
export type Route='timetable'|'shifts'
export type Status={state:State,route?:Route}
export type Provider={
  categories:readonly Category[]
  /** Every notice this sender has issued, for a mailbox that missed some. */
  replay():readonly Fact[]
  status(fact:Fact):Status|undefined
}
export type Receipt={status:'accepted'|'duplicate'|'staged'|'conflict'|'invalid'|'denied',letter?:number}
export type Row={letter:number,fact:Fact,read:boolean}
export type View=Row&{correction?:number,corrects?:number,status?:Status}
export type Batch={device:string,letters:number,reads:Read[]}
/** Carries one batch. Call done once, with false if it never arrived. */
export type Transport=(batch:Batch,done:(ok:boolean)=>void)=>void
export type Change={type:'published'|'delivered'|'read'}
const pageSize=6

const exact=(raw:unknown,keys:string[],optional:string[]=[])=>!!raw&&typeof raw==='object'&&!Array.isArray(raw)&&
  keys.every(k=>Object.hasOwn(raw,k))&&Object.keys(raw).every(k=>keys.includes(k)||optional.includes(k))
export function accepts(raw:unknown):raw is Saved{
  if(!exact(raw,['letters','reads','devices','announced']))return false
  const {letters,reads,devices,announced}=raw as Saved
  if(!Array.isArray(letters)||!Array.isArray(reads)||!exact(devices,[],Object.keys(devices??{})))return false
  const revisions=new Map<string,number>()
  for(const l of letters){
    if(!exact(l,['fact','accepted'])||!instant(l.accepted)||!valid(l.fact))return false
    const key=notice(l.fact),last=revisions.get(key)??0
    if(l.fact.revision!==last+1)return false
    revisions.set(key,l.fact.revision)
  }
  const list=(rows:unknown,through:number)=>Array.isArray(rows)&&new Set(rows.map(r=>r?.[0])).size===rows.length&&
    rows.every(r=>Array.isArray(r)&&r.length===2&&count(r[0])&&r[0]>0&&r[0]<=through&&instant(r[1]))
  return list(reads,letters.length)&&count(announced)&&announced<=letters.length&&Object.values(devices).every(d=>
    exact(d,['letters','reads','pending'],['synced'])&&count(d.letters)&&d.letters<=letters.length&&count(d.reads)&&d.reads<=reads.length&&
    (d.synced===undefined||instant(d.synced))&&list(reads.slice(0,d.reads),d.letters)&&list(d.pending,d.letters)&&
    d.pending.every(p=>!reads.slice(0,d.reads).some(r=>r[0]===p[0])))
}

export function mailbox(now:()=>number,saved?:Saved){
  const data:Saved=saved?structuredClone(saved):{letters:[],reads:[],devices:{},announced:0}
  const {letters,reads,devices}=data
  const known=new Map<string,number[]>(),opened=new Set(reads.map(r=>r[0]))
  const staged=new Map<string,Map<number,Fact>>(),providers=new Map<string,Provider>()
  const order:number[]=[],listeners=new Set<(e:Change)=>void>()
  let stopped=false,publishing=false
  const fact=(n:number)=>letters[n-1].fact
  // Sent time first, then the order the mailbox took them in.
  function index(n:number){
    const f=fact(n),key=notice(f),revisions=known.get(key)
    if(revisions)revisions.push(n)
    else known.set(key,[n])
    let i=order.length
    while(i&&fact(order[i-1]).effective>f.effective)i--
    order.splice(i,0,n)
  }
  letters.forEach((_,i)=>index(i+1))
  function emit(type:Change['type']){
    for(const fn of [...listeners])try{fn({type})}catch(error){console.warn('email-and-notices listener',error)}
  }
  function accept(f:Fact):Receipt{
    const key=notice(f),prior=known.get(key)??[],same=prior[f.revision-1]
    if(same)return canonical(fact(same))===canonical(f)?{status:'duplicate',letter:same}:{status:'conflict'}
    if(f.revision>prior.length+1){
      const waiting=staged.get(key)??new Map<number,Fact>(),held=waiting.get(f.revision)
      if(held&&canonical(held)!==canonical(f))return {status:'conflict'}
      waiting.set(f.revision,held??f);staged.set(key,waiting)
      return {status:'staged'}
    }
    letters.push({fact:f,accepted:now()})
    const letter=letters.length
    index(letter)
    const waiting=staged.get(key),next=waiting?.get(f.revision+1)
    if(next){waiting!.delete(next.revision);accept(next)}
    return {status:'accepted',letter}
  }
  function publish(authority:string,provider:Provider,batch:readonly Fact[]):Receipt[]{
    if(stopped||publishing||providers.get(authority)!==provider)return batch.map(()=>({status:'denied'}))
    publishing=true
    const before=letters.length,results=new Map<Fact,Receipt>()
    try{
      for(const raw of [...batch].sort((a,b)=>valid(a)&&valid(b)?issued(a,b):0))
        results.set(raw,!valid(raw)?{status:'invalid'}:raw.authority!==authority||!provider.categories.includes(raw.category)?
          {status:'denied'}:accept(Object.freeze(structuredClone(raw))))
    }finally{publishing=false}
    if(letters.length!==before)emit('published')
    return batch.map(raw=>results.get(raw)!)
  }
  /** Only the returned publish can issue letters as this sender. */
  function register(authority:string,provider:Provider){
    if(stopped||!authority||providers.has(authority)||!provider.categories.every(c=>categories.includes(c)))throw Error('Invalid sender '+authority)
    providers.set(authority,provider)
    return {
      publish:(...facts:Fact[])=>publish(authority,provider,facts),
      remove(){if(providers.get(authority)===provider)providers.delete(authority)}
    }
  }
  function status(f:Fact){
    return providers.get(f.authority)?.status(f)??{state:'unconfirmed' as const}
  }
  // A unit keeps its copy of the mail. Without one, as on a public computer,
  // the copy lasts as long as the session.
  function session(unit:string|undefined,device:string,allowed:()=>boolean,connected:()=>boolean,transport:()=>Transport){
    const own:Device=unit&&Object.hasOwn(devices,unit)?devices[unit]:{letters:0,reads:0,pending:[]}
    if(unit)devices[unit]=own
    const seen=new Set([...reads.slice(0,own.reads),...own.pending].map(r=>r[0]))
    let closed=false,outstanding:Batch|undefined
    const live=()=>!closed&&!stopped&&allowed()
    const behind=()=>own.letters<letters.length||own.reads<reads.length||own.pending.length>0
    function sync():'done'|'current'|'pending'|'offline'|'denied'{
      if(!live())return 'denied'
      if(outstanding)return 'pending'
      if(!behind())return 'current'
      if(!connected())return 'offline'
      const batch=outstanding={device,letters:letters.length,reads:[...own.pending]}
      transport()(batch,ok=>{
        if(outstanding!==batch)return
        outstanding=undefined
        if(!ok||!live())return
        for(const r of batch.reads)if(!opened.has(r[0])){opened.add(r[0]);reads.push(r)}
        own.pending=own.pending.filter(r=>!batch.reads.includes(r))
        own.letters=batch.letters
        for(;own.reads<reads.length&&reads[own.reads][0]<=own.letters;own.reads++)seen.add(reads[own.reads][0])
        own.pending=own.pending.filter(r=>!reads.slice(0,own.reads).some(([n])=>n===r[0]))
        own.synced=now()
        emit('delivered')
        // Whatever changed while this was on its way goes in the next batch.
        sync()
      })
      return outstanding?'pending':'done'
    }
    const has=(n:number)=>live()&&Number.isSafeInteger(n)&&n>0&&n<=own.letters
    const row=(letter:number):Row=>({letter,fact:fact(letter),read:seen.has(letter)})
    return {
      sync,allowed:live,connected:()=>live()&&connected(),
      through:()=>live()?own.letters:0,
      synced:()=>own.synced,
      unread:()=>live()?own.letters-seen.size:0,
      /** Six letters sent before `from`, leaving out any that came after `through`. */
      list(through:number,from?:number){
        const rows:Row[]=[]
        let i=from===undefined?order.length-1:order.indexOf(from)-1
        for(;live()&&i>=0;i--){
          if(order[i]>Math.min(through,own.letters))continue
          if(rows.length===pageSize)return {rows,older:rows[pageSize-1].letter}
          rows.push(row(order[i]))
        }
        return {rows}
      },
      rows:(ids:number[])=>ids.filter(has).map(row),
      view(n:number):View|undefined{
        if(!has(n))return
        const f=fact(n),revisions=known.get(notice(f))!
        const next=revisions[f.revision],last=revisions[f.revision-2]
        return {...row(n),correction:has(next)?next:undefined,corrects:last,status:connected()?status(f):undefined}
      },
      /** The letter's first line is on screen. Later looks change nothing. */
      visible(n:number){
        if(!has(n)||seen.has(n))return false
        seen.add(n);own.pending.push([n,now()])
        emit('read');sync()
        return true
      },
      /** Checks the letter again as it is answered, then says where the sender takes the answer. */
      act(n:number):Route|State|'denied'|'stale'{
        if(!has(n))return 'denied'
        const f=fact(n),{state,route}=status(f)
        if(known.get(notice(f))!.length>f.revision)return 'stale'
        return route??state
      },
      close(){closed=true;outstanding=undefined}
    }
  }
  return {
    register,session,status,publish:(...facts:Fact[])=>facts.map(f=>{
      const provider=providers.get(f.authority)
      return provider?publish(f.authority,provider,[f])[0]:{status:'denied' as const}
    }),
    // A letter already opened somewhere needs no announcement.
    announce(through:number){
      const fresh:number[]=[]
      for(let n=data.announced+1;n<=through;n++)if(!opened.has(n))fresh.push(n)
      data.announced=Math.max(data.announced,through)
      return fresh
    },
    fact,length:()=>letters.length,
    subscribe(fn:(e:Change)=>void){
      if(!stopped)listeners.add(fn)
      return ()=>{listeners.delete(fn)}
    },
    listeners:()=>listeners.size,
    save:():Saved=>structuredClone(data),
    stop(){stopped=true;listeners.clear();providers.clear();staged.clear()}
  }
}
export type Mailbox=ReturnType<typeof mailbox>
export type Session=ReturnType<Mailbox['session']>
