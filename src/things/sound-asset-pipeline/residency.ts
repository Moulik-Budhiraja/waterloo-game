import type {Area,Leases} from './leases.ts'
import {key} from '../world-streaming/index.ts'
import {edgeOffset,resolveScopes,roomScope,type Place} from './scopes.ts'
import {AssetError} from './store.ts'

type Held={id:string,token:Area}
export class Residency {
  private leases:Leases
  private last=''
  private location?:{cell:string,east:number,south:number,layout?:string,level?:number}
  private ownerScopes:string[]=[]
  private generation=0
  private holds=new Map<string,Held>()
  private speculative=new Map<string,number>()
  private away=false
  private staged:Held[]=[]
  private cells:string[]=[]
  private signal:AbortSignal
  constructor(leases:Leases,signal:AbortSignal){
    this.leases=leases
    this.signal=signal
    signal.addEventListener('abort',()=>this.clear(),{once:true})
  }
  // Called by directors when a portable/UI/remote owner changes. An explicit
  // prepare also works independently (for example through an open door).
  owners(scopes:readonly string[]){
    const next=[...new Set(scopes)].sort()
    if(next.join()!==this.ownerScopes.join()){this.ownerScopes=next;this.last=''}
  }
  private charge(scope:string,n:number){
    const bytes=n+(this.speculative.get(scope)??0)
    if(bytes>512000)throw new AssetError('budget','prefetch '+scope)
    this.speculative.set(scope,bytes)
  }
  travel(away:boolean,target?:Place){
    this.away=away
    if(!away||!target||this.signal.aborted)return
    const {current}=resolveScopes(target.x,target.z)
    if(!this.leases.index.has(current))return
    const generation=++this.generation
    for(const id of this.leases.index.assets(current)){
      const d=this.leases.index.active.get(id)!
      if(!d.conditions.includes('likely'))continue
      const token={scope:current,owner:d.owner,generation,revision:d.revision,timing:d.timing}
      this.staged.push({id,token})
      void this.leases.prepare(id,token,undefined,n=>this.charge(current,n)).catch(()=>{})
    }
  }
  finishTravel(){
    const staged=this.staged.splice(0)
    this.leases.index.retain(this.cells)
    queueMicrotask(()=>{
      for(const {id,token} of staged){
        this.leases.release(id,token)
        if(!this.cells.includes(token.scope))this.speculative.delete(token.scope)
      }
    })
  }
  clear(){
    for(const {id,token} of this.holds.values())this.leases.release(id,token)
    for(const {id,token} of this.staged.splice(0))this.leases.release(id,token)
    this.holds.clear();this.speculative.clear();this.cells=[];this.leases.index.retain([]);this.last=''
  }
  update(x:number,z:number,layout?:string,level?:number){
    if(this.signal.aborted||this.away)return false
    // Compare the world key and both edge flags even on ordinary motion.
    // A changed owner set or cleared bank invalidates last independently.
    const cell=key(x,z),east=edgeOffset(x),south=edgeOffset(z),old=this.location
    if(this.last&&old&&old.cell===cell&&old.east===east&&old.south===south&&old.layout===layout&&old.level===level)return false
    const {current,neighbours}=resolveScopes(x,z)
    const room=layout===undefined?'':roomScope(current,layout,level!)
    this.location={cell,east,south,layout,level}
    this.last=current+'|'+neighbours.join()+'|'+room
    const next=new Map<string,Held>(),{index}=this.leases
    const generation=++this.generation
    for(const k of this.speculative.keys())if(!neighbours.some(cell=>cell===k))this.speculative.delete(k)
    const enter=(scope:string,prefetch=false)=>{
      if(!scope||!index.has(scope))return
      for(const id of index.assets(scope)){
        const d=index.active.get(id)!
        if(prefetch&&!d.conditions.includes('likely'))continue
        const key=JSON.stringify([scope,id,prefetch])
        if(next.has(key))continue
        const old=this.holds.get(key)
        if(old){next.set(key,old);continue}
        const token={scope,owner:d.owner,generation,revision:d.revision,timing:d.timing}
        next.set(key,{id,token})
        const charge=(n:number)=>this.charge(scope,n)
        // Failures are reported through subscribe. Never retry each tick.
        void this.leases.prepare(id,token,undefined,prefetch?charge:undefined).catch(()=>{})
      }
    }
    enter(current);enter(room)
    for(const owner of this.ownerScopes)enter(owner)
    for(const cell of neighbours)if(!this.ownerScopes.includes(cell))enter(cell,true)
    const previous=this.holds
    this.holds=next
    // prepare registers the new waiters in the current microtask batch.
    // Retire the old references after acquisition, even on a same-tick snap.
    queueMicrotask(()=>{
      for(const [key,{id,token}] of previous)if(!next.has(key))this.leases.release(id,token)
    })
    this.cells=[current,...neighbours,...this.ownerScopes.map(s=>s.split(':')[0])]
    index.retain(this.cells)
    return true
  }
  snapshot(){return {covered:this.leases.index.covered,signature:this.last,scopes:[...this.holds.values()].map(e=>e.token.scope),pages:this.leases.index.pages}}
}
