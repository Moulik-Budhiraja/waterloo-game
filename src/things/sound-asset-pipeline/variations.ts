import type {Cue} from '../audio-system/index.ts'

export type Take=Readonly<{id:string,slot?:number}>
export type Takes=Readonly<{id:string,revision:number,ready:readonly Take[],missing:readonly Take[]}>
// A producer retains this identity across mirrors, retries and interruptions.
// A weak key keeps old occurrences out of the session's resident working set.
export type Occurrence=Readonly<{owner:string,key:string}>
type Choice={cursor:string,take:Take,next:number,firstSide:number,sequence?:number}
const route=({owner,key}:Occurrence)=>JSON.stringify([owner,key])

export function sprite(soft:boolean,ready:boolean):Takes{
  const takes=Array.from({length:6},(_,i)=>({id:(i<3?'L':'R')+(i%3+1),slot:i+(soft?6:0)}))
  return {id:soft?'soft':'hard',revision:1,ready:ready?takes:[],missing:ready?[]:takes}
}

export class Variations {
  private cursors=new Map<string,{next:number,firstSide:number}>()
  private pending=new Map<string,Occurrence>()
  private routes=new Map<string,Occurrence>()
  private choices=new WeakMap<Occurrence,Choice>()

  // Called inside the synchronous instrument, after the mixer's ranking pass.
  select(set:Takes,actor:string,occurrence:Occurrence,seed=0,side=0){
    const previous=this.choices.get(occurrence)
    if(previous)return previous.take
    const cursor=JSON.stringify([actor,set.id,set.revision])
    if(this.pending.has(cursor)||this.routes.has(route(occurrence)))return
    const ordered=[...set.ready,...set.missing].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
    const n=ordered.length
    if(n<4||n>8||new Set(ordered.map(t=>t.id)).size!==n||seed!==(seed>>>0))return
    const legacy=set.id==='hard'||set.id==='soft'
    const {next,firstSide}=this.cursors.get(cursor)??{next:(legacy?2*seed:seed)%n,firstSide:side}
    const index=legacy?3*((firstSide+next)%2)+Math.floor(next/2):next
    const take=ordered[index]
    if(!set.ready.includes(take))return
    this.choices.set(occurrence,{cursor,take,next:(next+1)%n,firstSide})
    this.routes.set(route(occurrence),occurrence)
    this.pending.set(cursor,occurrence)
    return take
  }
  observe(event:Cue){
    if(event.phase!=='start'||!event.active||!(event.gain>0))return false
    const occurrence=this.routes.get(route(event))
    return !!occurrence&&this.admit(occurrence,event.sequence)
  }
  admit(occurrence:Occurrence,sequence:number){
    const q=this.choices.get(occurrence)
    if(!q||q.sequence!==undefined||!Number.isSafeInteger(sequence)||sequence<1||this.pending.get(q.cursor)!==occurrence)return false
    q.sequence=sequence
    this.cursors.set(q.cursor,{next:q.next,firstSide:q.firstSide})
    this.pending.delete(q.cursor)
    this.routes.delete(route(occurrence))
    return true
  }
  cancel(occurrence:Occurrence){
    const q=this.choices.get(occurrence)
    if(!q||q.sequence!==undefined)return false
    this.pending.delete(q.cursor)
    this.routes.delete(route(occurrence))
    this.choices.delete(occurrence)
    return true
  }
  clear(){
    this.cursors.clear();this.pending.clear();this.routes.clear()
    this.choices=new WeakMap()
  }
}
