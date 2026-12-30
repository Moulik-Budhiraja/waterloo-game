import {idOf,type Body} from './body.ts'
import {joint,type JointDef} from './impulses.ts'
import type {Space} from './space.ts'

type Endpoint={owner:string,id:string,persistenceOwner:string}
export type Link=Omit<JointDef,'a'|'b'>&{a:Endpoint,b:Endpoint}
const name=(v:unknown)=>typeof v==='string'&&v.length>0
function valid(d:Link){
  return d&&name(d.id)&&['fixed','hinge','ball','distance','rope'].includes(d.kind)&&
    [d.a,d.b].every(h=>h&&name(h.owner)&&name(h.id)&&name(h.persistenceOwner))&&idOf(d.a)!==idOf(d.b)&&
    [d.anchorA,d.anchorB,d.axis].every(v=>v===undefined||Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))&&
    (!d.axis||Math.hypot(...d.axis)>0)&&[d.length,d.maxForce,d.breakImpulse].every(n=>n===undefined||n>=0&&Number.isFinite(n))&&
    [d.target,d.min,d.max].every(n=>n===undefined||Number.isFinite(n))&&(d.min??-Infinity)<=(d.max??Infinity)&&
    (d.collide===undefined||typeof d.collide==='boolean')
}
export const validLinks=(v:unknown):v is Link[]=>Array.isArray(v)&&v.every(valid)&&new Set(v.map(d=>d.id)).size===v.length
const endpoint=(b:Body)=>({owner:b.handle.owner,id:b.handle.id,persistenceOwner:b.persistenceOwner!})

// The save holds intentions between durable owners, never a live generation,
// impulse cache, drive or temporary rig. Owners re-register their own bodies.
export class Links {
  private waiting=new Map<string,Link>()
  restore(records:Link[]){
    for(const d of records)this.waiting.set(d.id,structuredClone(d))
  }
  reconcile(space:Space){
    for(const [id,d] of this.waiting){
      const a=space.bodies.get(idOf(d.a)),b=space.bodies.get(idOf(d.b))
      if(space.joints.has(id)||a&&a.persistenceOwner!==d.a.persistenceOwner||b&&b.persistenceOwner!==d.b.persistenceOwner){
        this.waiting.delete(id);continue
      }
      if(!a||!b)continue
      space.joints.set(id,joint({...d,a:a.handle,b:b.handle},a,b))
      this.waiting.delete(id)
    }
  }
  forget(body:Body){
    for(const [id,d] of this.waiting)if(body.key===idOf(d.a)||body.key===idOf(d.b))this.waiting.delete(id)
  }
  save(space:Space){
    const records=new Map(this.waiting)
    for(const {def,a,b} of space.joints.values())if(a.persistenceOwner&&b.persistenceOwner&&!a.rig&&!b.rig){
      const d={...def,a:endpoint(a),b:endpoint(b)}
      if(valid(d))records.set(d.id,d)
    }
    return structuredClone([...records.values()])
  }
}
