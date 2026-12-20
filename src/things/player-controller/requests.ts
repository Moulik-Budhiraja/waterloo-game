import type {Handle,Vec} from '../physics-and-ragdoll/service.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import {capsule,span,type Posture} from './cast.ts'
import {legacy,type Gaits} from './drive.ts'

export type Request={owner:string,token:string,session:number,generation:number,step:number}
export type Destination={feet:Vec,heading:number,level?:number,defer?:boolean,swim?:boolean,velocity?:Vec}
export type Coating={
  owner:'ice-and-snow-footing'|'wading-and-mud',id:string,part:string,revision:number,
  acceleration:number,traction:number,cap:number
}
export type Result={ok:true}|{ok:false,reason:string}
export const reject=(reason:string)=>({ok:false,reason} as const)
export const accepted={ok:true} as const
export const finite=(v:Vec)=>v.length===3&&v.every(Number.isFinite)
export function posture(s:Posture){
  return s.kind==='capsule'&&s.radius===capsule.radius&&s.halfLength>=0&&span(s)<=span(capsule)
}
const valid=(value:number)=>Number.isFinite(value)&&value>0

// Contact-local overlays replace grip, never compound it. A lower pace
// ceiling always applies, even when another coating wins the traction tie.
export class Profiles {
  private nominal:Gaits=legacy
  private coatings=new Map<string,Coating>()
  bind(owner:'locomotion-gaits',g:Gaits){
    if(owner!=='locomotion-gaits'||this.nominal!==legacy||![g.walk,g.run,g.walkSpan??1,g.runSpan??1].every(valid))
      throw Error('Invalid or duplicate gait provider')
    const profile=this.nominal=freeze({walk:g.walk,run:g.run,walkSpan:g.walkSpan,runSpan:g.runSpan})
    return ()=>{if(this.nominal===profile)this.nominal=legacy}
  }
  apply(q:Coating){
    if(!q.id||!['ice-and-snow-footing','wading-and-mud'].includes(q.owner)||
      ![q.acceleration,q.traction,q.cap].every(valid))return reject('invalid coating')
    this.coatings.set(q.owner+'/'+q.id,freeze({...q}))
    return accepted
  }
  clear(){this.coatings.clear()}
  read(part?:string,revision?:number){
    if(!this.coatings.size)return this.nominal
    let winner:Coating|undefined,cap=Infinity
    for(const [id,c] of this.coatings){
      if(c.part!==part||c.revision!==revision){this.coatings.delete(id);continue}
      cap=Math.min(cap,c.cap)
      if(!winner||c.traction<winner.traction||c.traction===winner.traction&&id<winner.owner+'/'+winner.id)winner=c
    }
    return winner?{...this.nominal,cap,acceleration:winner.acceleration*winner.traction}:this.nominal
  }
}

// A retry never refreshes an old capability. Tokens are scoped to the
// actor generation, while a pending receipt may span multiple solves.
export class Proposals {
  private used=new Set<string>()
  private pending?:Request
  private later:(()=>void)[]=[]
  dispatching=false
  clear(){this.used.clear();this.pending=undefined;this.later=[]}
  check(r:Request,current:Pick<Request,'generation'|'session'|'step'>,allowed:boolean){
    if(!allowed||!r.owner||!r.token)return reject('denied')
    if(r.session!==current.session||r.generation!==current.generation||r.step!==current.step)return reject('stale')
    const id=JSON.stringify([r.owner,r.token])
    if(this.used.has(id))return reject('duplicate')
    this.used.add(id)
    return accepted
  }
  enqueue(fn:()=>void){this.later.push(fn)}
  flush(){for(const fn of this.later.splice(0))fn()}
  get busy(){return !!this.pending}
  reserve(request:Request,arrive:()=>Result){
    if(this.pending)return reject('busy')
    const id=this.pending=freeze({...request})
    const cancel=()=>{
      if(id!==this.pending)return false
      this.pending=undefined
      return true
    }
    const commit=()=>{
      if(!cancel())return reject('stale')
      if(this.dispatching){this.enqueue(arrive);return accepted}
      return arrive()
    }
    return {ok:true as const,commit,cancel}
  }
}
export type Attachment=Request&{body:Handle,part:string}
