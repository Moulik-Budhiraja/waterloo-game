import type {Event,Handle,PhysicsService,Vec} from '../physics-and-ragdoll/service.ts'
import type {Occurrence} from '../sound-asset-pipeline/index.ts'
import {motion,type Texture} from './motion.ts'
import type {Face,Hit,MaterialImpacts} from './index.ts'

export type Sample=Omit<Hit,'closing'|'energy'|'key'>&{
  step:number,parent:string,parts:string[],mass:number,slip:number,travel:number
}
export type Moving=Sample&Texture&{key:string,gain:number,closing:0,energy:0,firm:false,attack:boolean}
export type Track={shot:Moving,choice:Occurrence,take?:number,start:number,phase:Phase}
const same=(a:Handle,b:Handle)=>a===b||a.owner===b.owner&&a.id===b.id&&a.generation===b.generation
const free=(mode?:string)=>mode==='awake'||mode==='sleeping'
const still=[0,0,0] as const
function tangent(u:readonly number[],v:readonly number[],n:Vec,length:number){
  const x=u[0]-v[0],y=u[1]-v[1],z=u[2]-v[2]
  const along=(x*n[0]+y*n[1]+z*n[2])/length**2
  return Math.hypot(x-along*n[0],y-along*n[1],z-along*n[2])
}
export function state(s:PhysicsService,h:Handle){
  if(typeof s.motion!=='function')return s.read(h)
  return h.owner==='world'?null:s.motion(h)
}
type Identity={id:string,actor:string,level?:number,parent?:string}
const identities=new WeakMap<Handle,Identity>()
function identity(h:Handle){
  let entry=identities.get(h)
  if(!entry){
    entry={id:JSON.stringify([h.owner,h.id,h.generation]),
      actor:h.owner==='throws'?'throws/player':JSON.stringify([h.owner,h.id])}
    if(Object.isFrozen(h))identities.set(h,entry)
  }
  return entry
}
function seam(h:Handle,level?:number){
  const entry=identity(h)
  if(!entry.parent||entry.level!==level){
    entry.level=level
    entry.parent=JSON.stringify([entry.id,'world',level])
  }
  return entry.parent
}

// Integral of the linear q ramps, in seconds of nominal texture playback.
// The actual take rate may not be known until the mixer grants a slot.
export class Phase{
  at:number
  from:number
  to:number
  sum=0
  constructor(at:number,q:number){this.at=at;this.from=this.to=q}
  read(t:number){
    const dt=Math.max(0,t-this.at),r=Math.min(.02,dt)
    const q=this.from+(this.to-this.from)*r/.02
    return {q,elapsed:this.sum+r*(this.from+q)/2+(dt-r)*this.to}
  }
  set(t:number,target:number){
    if(target===this.to)return
    const {q,elapsed}=this.read(t)
    this.at=t;this.sum=elapsed;this.from=q;this.to=target
  }
}

// Keep the first sample's geometry and materials, then combine slide and
// roll speeds. The flat list preserves first-contact order across parents.
type Frame={parts:Sample[],byParent:Map<string,Sample[]>,ends:Event[]}
const emptyFrame=():Frame=>({parts:[],byParent:new Map(),ends:[]})
function append(f:Frame,row:Sample){
  const rows=f.byParent.get(row.parent)
  if(rows)rows.push(row)
  else f.byParent.set(row.parent,[row])
  f.parts.push(row)
}
function merge(row:Sample,slip:number,travel:number){
  row.slip=Math.max(row.slip,slip)
  row.travel=Math.max(row.travel,travel)
}
// A quiet contact cannot go to the mixer or observers. Reuse its buffers
// only once both kinds of event have had a chance to contribute speed.
class Contact implements Sample{
  parent!:string
  step!:number
  time!:number
  point={x:0,y:0,z:0}
  normal!:Vec
  mass!:number
  travel!:number
  slip!:number
  actor!:string
  player!:boolean
  handles:Handle[]=[]
  parts=['','']
  raw=['','']
  inferred=[false,false]
  pair:[Face,Face]
  constructor(a:Face,b:Face){this.pair=[a,b]}
}
export class Travel{
  private quiet:Contact[]=[]
  private slide?:Event
  private contact!:Sample
  private left!:readonly number[]
  private right!:readonly number[]
  private length=0

  active=new Map<string,Track>()
  private pending=new Map<number,Frame>()
  private serial=0
  private frame(step:number){
    let f=this.pending.get(step)
    if(!f)this.pending.set(step,f=emptyFrame())
    return f
  }
  cancel(parent:string){
    this.slide=undefined
    for(const f of this.pending.values())if(f.byParent.delete(parent))f.parts=f.parts.filter(row=>row.parent!==parent)
  }
  add(row:Sample){
    const f=this.frame(row.step)
    const old=f.byParent.get(row.parent)?.find(r=>r.handles?.length===row.handles?.length&&
      (!r.handles||r.handles.every((h,i)=>same(h,row.handles![i])))&&
      r.parts?.length===row.parts?.length&&(!r.parts||r.parts.every((p,i)=>p===row.parts[i])))
    if(old)merge(old,row.slip,row.travel)
    else append(f,row)
  }
  capture(bank:MaterialImpacts,s:PhysicsService,e:Event){
    const slide=this.slide
    this.slide=undefined
    if(e.kind!=='slide'&&e.kind!=='roll'){
      if(e.kind!=='supportChange'||e.support===null)this.frame(e.step).ends.push(e)
      return
    }
    const {a,b,normal:n,point,materials}=e,parts=e.parts?.[0]
    if(!parts||!point||!n||!b||!materials||a.id===b.id&&a.owner.startsWith('rig/')&&b.owner.startsWith('rig/'))return
    // The solver shares one frozen contact between adjacent slide and
    // roll reports. Velocities stay fixed while it delivers the pair.
    if(slide&&e.kind==='roll'&&s.notifying&&slide.normal===n&&slide.point===point&&slide.parts===e.parts&&
      slide.materials===materials&&slide.a===a&&slide.b===b&&slide.step===e.step){
      merge(this.contact,e.slip??0,tangent(this.left,this.right,n,this.length))
      return
    }
    const length=Math.hypot(n[0],n[1],n[2])
    if(!(length>0)||!point.every(Number.isFinite))return
    const left=state(s,a),right=state(s,b)
    if(!left&&a.owner!=='world'||!right&&b.owner!=='world')return
    const freeA=free(left?.mode),freeB=free(right?.mode)
    const im=(freeA?1/left!.mass:0)+(freeB?1/right!.mass:0)
    const mass=im?1/im:left?.mode==='driven'?left.mass:right?.mode==='driven'?right.mass:undefined
    if(!mass)return
    const u=left?.velocity??still,v=right?.velocity??still
    const travel=e.kind==='roll'?tangent(u,v,n,length):0
    const parent=a.owner==='world'?seam(b,right?.level):b.owner==='world'?seam(a,left?.level):
      JSON.stringify([identity(a).id,identity(b).id].sort())
    const pinned=this.active.get(parent)?.shot.handles?.[0]
    const flip=pinned?same(b,pinned)&&!same(a,pinned):freeA!==freeB?freeB:
      (Math.hypot(u[0],u[1],u[2])-Math.hypot(v[0],v[1],v[2])||(identity(b).id<identity(a).id?-1:1))<0
    const i=flip?1:0,j=1-i,mover=flip?b:a,other=flip?a:b,slip=e.slip??0
    const f=this.frame(e.step),prior=f.byParent.get(parent)
    if(prior)for(let k=0;k<prior.length;k++){
      const row=prior[k]
      if(row.handles?.length===2&&same(row.handles[0],mover)&&same(row.handles[1],other)&&
        row.parts?.length===2&&row.parts[0]===parts[i]&&row.parts[1]===parts[j]){
        merge(row,slip,travel)
        return
      }
    }
    const first=bank.resolve(mover,parts[i],point,materials[i]),second=bank.resolve(other,parts[j],point,materials[j])
    const row=this.quiet.pop()??new Contact(first.material,second.material)
    row.parent=parent;row.step=e.step;row.time=e.time
    row.point.x=point[0];row.point.y=point[1];row.point.z=point[2]
    row.normal=n;row.mass=mass;row.travel=travel;row.slip=slip
    row.actor=identity(mover).actor
    row.player=a.id==='player'||b.id==='player'||a.owner==='throws'||b.owner==='throws'
    row.handles[0]=mover;row.handles[1]=other
    row.parts[0]=parts[i];row.parts[1]=parts[j]
    row.raw[0]=materials[i];row.raw[1]=materials[j]
    row.inferred[0]=first.inferred;row.inferred[1]=second.inferred
    row.pair[0]=first.material;row.pair[1]=second.material
    append(f,row)
    if(e.kind==='slide'&&s.notifying){
      this.slide=e;this.contact=row;this.left=u;this.right=v;this.length=length
    }
  }
  flush(s:PhysicsService,now:number,epoch:number,emit:(shot:Moving,end?:string)=>void){
    this.slide=undefined
    if(!this.pending.size&&!this.active.size)return
    const frames=this.pending
    this.pending=new Map()
    if(s.tick!==undefined&&!frames.has(s.tick))frames.set(s.tick,emptyFrame())
    for(const [step,{parts,ends}] of [...frames].sort(([a],[b])=>a-b)){
      const winners=new Map<string,Moving>()
      for(const row of parts){
        const scale=motion(row.mass,row.slip,row.travel)
        if(!scale){
          if(row instanceof Contact&&this.quiet.length<256)this.quiet.push(row)
          continue
        }
        const old=winners.get(row.parent)
        if(!old||old.gain<scale.gain||old.gain===scale.gain&&JSON.stringify(row.parts)<JSON.stringify(old.parts))
          winners.set(row.parent,{...row,...scale,closing:0,energy:0,firm:false,key:'',attack:false})
      }
      for(const [parent,track] of this.active){
        const prev=track.shot,next=winners.get(parent)
        // A multi-step update can reverse centre speeds before the first flush.
        if(next?.handles&&prev.handles&&same(next.handles[1],prev.handles[0])){
          next.pair=[next.pair[1],next.pair[0]]
          next.handles.reverse();next.parts.reverse();next.raw?.reverse();next.inferred?.reverse()
          next.actor=prev.actor
        }
        const changed=next&&(prev.family!==next.family||prev.pair[0]!==next.pair[0]||prev.pair[1]!==next.pair[1])
        const missed=step-prev.step-(next?1:0)>=2
        if(changed||missed){
          if(next)next.attack=!!changed&&!missed
          emit({...prev,time:missed?(prev.step+2)/120:next!.time},missed?'rest':'transfer')
          this.active.delete(parent)
        }
      }
      for(const [parent,shot] of winners){
        let track=this.active.get(parent)
        shot.key=track?.shot.key??'motion/'+epoch+'/'+(++this.serial)
        if(!track){
          track={shot,start:now,phase:new Phase(now,shot.q),choice:{owner:'material-impact-sounds',key:shot.key}}
          this.active.set(parent,track)
        }
        track.shot=shot
        emit(shot)
      }
      for(const [parent,{shot}] of this.active){
        const h=shot.handles
        if(!h)continue
        const end=ends.find(e=>!(e.kind==='supportChange'&&winners.has(parent))&&h.some(x=>same(x,e.a))&&(!e.b||h.some(x=>same(x,e.b!)))&&
          !(e.kind==='contactEnd'&&winners.has(parent)&&h.some(x=>x.owner==='world')))
        if(end||h.some(x=>x.owner!=='world'&&s.location(x)?.suspended)){
          emit({...shot,time:end?.kind==='removed'?step/120:end?.time??step/120},end?.kind??'suspended')
          this.active.delete(parent)
        }
      }
    }
    for(const track of this.active.values())track.phase.set(now,track.shot.q)
  }
}
