import {freeze} from '../game-clock/calendar.ts'

export const kinds=['play','phase','final','table','correction','schedule','publication'] as const
export type Kind=typeof kinds[number]
/** One committed fact. The same fact has the same receipt however often it is sent. */
export type Change=Readonly<{sequence:number,type:Kind,fixture:string,revision:number,instant:number,receipt:string
  /** The play that it is about, and the table. */
  play?:string,league?:string}>
/** Everything as it stands at a sequence, for whoever connects or has missed too much. */
export type Full<T>=Readonly<{type:'snapshot',sequence:number,instant:number,games:readonly T[]}>
/** Changes kept for whoever comes back. Older ones are replaced by a whole snapshot. */
export const kept=256
type Row=readonly [kind:number,fixture:string,revision:number,instant:number,receipt:string,play:string,league:string]
export type Saved=Readonly<{sequence:number,rows:readonly Row[],staged:readonly Row[],acked:readonly (readonly [string,number])[]}>

/** Changes wait here until their commit is whole, and then go to every consumer in order. */
export function createFeed<T,F>(saved:Saved|undefined,source:{full(filter:F):{instant:number,games:readonly T[]},matches(fixture:string,filter:F):boolean}){
  type Listener={owner:string,filter:F,fn:(change:Change|Full<T>)=>void,sent:number,live:boolean}
  let sequence=saved?.sequence??0,ring:Change[]=[],staged:Omit<Change,'sequence'>[]=[],sending=false,stopped=false
  const listeners=new Map<string,Listener>(),acked=new Map(saved?.acked??[])
  const read=([kind,fixture,revision,instant,receipt,play,league]:Row):Omit<Change,'sequence'>=>
    ({type:kinds[kind],fixture,revision,instant,receipt,...(play?{play}:{}),...(league?{league}:{})})
  const write=(c:Omit<Change,'sequence'>):Row=>[kinds.indexOf(c.type),c.fixture,c.revision,c.instant,c.receipt,c.play??'',c.league??'']
  ring=(saved?.rows??[]).map((r,i,all)=>freeze({sequence:sequence-all.length+i+1,...read(r)}))
  staged=(saved?.staged??[]).map(read)
  /** One consumer that fails must not cost the others their news. */
  function give(l:Listener,c:Change|Full<T>){
    l.sent=c.sequence
    try{l.fn(c)}catch(error){console.error('sports results listener',l.owner,error)}
  }
  function full(l:Listener){give(l,freeze({type:'snapshot' as const,sequence,...source.full(l.filter)}))}
  function commit(){
    if(sending||stopped||!staged.length)return
    sending=true
    try{
      // A listener may cause another commit, which then follows this one.
      while(staged.length){
        const rows=staged.map(r=>freeze({sequence:++sequence,...r}))
        staged=[]
        ring=rows.length>=kept?rows.slice(-kept):[...ring,...rows].slice(-kept)
        for(const l of [...listeners.values()])for(const c of rows)
          if(l.live&&c.sequence>l.sent&&source.matches(c.fixture,l.filter))give(l,c)
        for(const l of listeners.values())l.sent=Math.max(l.sent,rows.at(-1)!.sequence)
      }
    }finally{sending=false}
  }
  return {
    get sequence(){return sequence},
    stage(c:Omit<Change,'sequence'>){if(!stopped)staged.push(c)},
    commit,
    subscribe(owner:string,filter:F,after:number|null|undefined,fn:Listener['fn']){
      if(stopped||typeof owner!=='string'||!owner.trim()||typeof fn!=='function'||listeners.has(owner))throw Error('Results subscriber unavailable '+owner)
      const l:Listener={owner,filter,fn,sent:sequence,live:true},from=after??acked.get(owner)
      listeners.set(owner,l)
      // Whoever has missed more than is kept starts from the whole again.
      if(from===undefined||from>sequence||from<sequence-ring.length)full(l)
      else for(const c of ring)if(l.live&&c.sequence>from&&source.matches(c.fixture,filter))give(l,c)
      return ()=>{if(l.live){l.live=false;listeners.delete(owner)}}
    },
    /** What this consumer has dealt with. It can only be something that was sent to it. */
    ack(owner:string,to:number){
      const l=listeners.get(owner),was=acked.get(owner)??-1
      if(stopped||!l||!Number.isSafeInteger(to)||to>l.sent||to<=was)return false
      acked.set(owner,to)
      return true
    },
    save():Saved{
      // Nobody waits for changes that every consumer has dealt with.
      const from=acked.size?Math.min(...acked.values()):sequence
      return {sequence,rows:ring.filter(c=>c.sequence>from).map(write),staged:staged.map(write),acked:[...acked]}
    },
    stop(){stopped=true;listeners.clear();staged=[]}
  }
}
const count=(v:unknown)=>Number.isSafeInteger(v)&&(v as number)>=0
const row=(r:unknown):r is Row=>Array.isArray(r)&&r.length===7&&count(r[0])&&r[0]<kinds.length&&count(r[2])&&Number.isSafeInteger(r[3])&&
  [r[1],r[4],r[5],r[6]].every(s=>typeof s==='string')
export const validFeed=(v:unknown):v is Saved=>{
  const s=v as Saved
  return !!s&&typeof s==='object'&&count(s.sequence)&&Array.isArray(s.rows)&&s.rows.length<=kept&&s.rows.length<=s.sequence&&s.rows.every(row)&&
    Array.isArray(s.staged)&&s.staged.every(row)&&Array.isArray(s.acked)&&s.acked.every(a=>Array.isArray(a)&&a.length===2&&typeof a[0]==='string'&&count(a[1]))
}
