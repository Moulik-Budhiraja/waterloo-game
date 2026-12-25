import type {Event,Handle,PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Occurrence} from '../sound-asset-pipeline/index.ts'
import {motion,type Texture} from './motion.ts'
import type {Hit,MaterialImpacts} from './index.ts'

export type Sample=Omit<Hit,'closing'|'energy'|'key'>&{
  step:number,parent:string,parts:string[],mass:number,slip:number,travel:number
}
export type Moving=Sample&Texture&{key:string,gain:number,closing:0,energy:0,firm:false,attack:boolean}
export type Track={shot:Moving,choice:Occurrence,take?:number,start:number,phase:Phase}
const id=(h:Handle)=>JSON.stringify([h.owner,h.id,h.generation])
const same=(a:Handle,b:Handle)=>id(a)===id(b)
const free=(mode?:string)=>mode==='awake'||mode==='sleeping'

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

type Frame={parts:Map<string,Sample>,ends:Event[]}
export class Travel{
  active=new Map<string,Track>()
  private pending=new Map<number,Frame>()
  private serial=0
  private frame(step:number){
    let f=this.pending.get(step)
    if(!f)this.pending.set(step,f={parts:new Map(),ends:[]})
    return f
  }
  cancel(parent:string){
    for(const f of this.pending.values())for(const [key,row] of f.parts)
      if(row.parent===parent)f.parts.delete(key)
  }
  add(row:Sample){
    const parts=this.frame(row.step).parts
    const key=JSON.stringify([row.parent,row.handles?.map(id),row.parts])
    const old=parts.get(key)
    if(old){old.slip=Math.max(old.slip,row.slip);old.travel=Math.max(old.travel,row.travel)}
    else parts.set(key,row)
  }
  capture(bank:MaterialImpacts,s:PhysicsService,e:Event){
    if(e.kind!=='slide'&&e.kind!=='roll'){
      if(e.kind!=='supportChange'||e.support===null)this.frame(e.step).ends.push(e)
      return
    }
    const parts=e.parts?.[0],n=e.normal,point=e.point
    if(!parts||!point||!n||!e.b||!e.materials||!point.every(Number.isFinite)||!(Math.hypot(...n)>0))return
    const h=[e.a,e.b],states=h.map(x=>s.read(x))
    if(h.some((x,i)=>!states[i]&&x.owner!=='world')||
      h.every(x=>x.owner.startsWith('rig/'))&&e.a.id===e.b.id)return
    const im=states.reduce((a,v)=>a+(free(v?.mode)?1/v!.mass:0),0)
    const mass=im?1/im:states.find(v=>v?.mode==='driven')?.mass
    if(!mass)return
    const velocities=states.map(v=>v?.velocity??[0,0,0])
    const relative=velocities[0].map((x,i)=>x-velocities[1][i])
    const along=relative.reduce((a,x,i)=>a+x*n[i],0)/Math.hypot(...n)**2
    const travel=e.kind==='roll'?Math.hypot(...relative.map((x,i)=>x-along*n[i])):0
    const world=h.findIndex(x=>x.owner==='world')
    const parent=world<0?JSON.stringify(h.map(id).sort()):JSON.stringify([id(h[1-world]),'world',states[1-world]?.level])
    const pinned=this.active.get(parent)?.shot.handles?.[0]
    const order=[0,1].sort((a,b)=>pinned?Number(same(h[b],pinned))-Number(same(h[a],pinned)):
      Number(free(states[b]?.mode))-Number(free(states[a]?.mode))||
      Math.hypot(...velocities[b])-Math.hypot(...velocities[a])||(id(h[a])<id(h[b])?-1:1))
    const mover=h[order[0]],faces=order.map(i=>bank.resolve(h[i],parts[i],point,e.materials![i]))
    const [x,y,z]=point
    this.add({parent,step:e.step,time:e.time,point:{x,y,z},normal:n,mass,travel,slip:e.slip??0,
      actor:mover.owner==='throws'?'throws/player':JSON.stringify([mover.owner,mover.id]),
      player:h.some(x=>x.id==='player'||x.owner==='throws'),handles:order.map(i=>h[i]),
      parts:order.map(i=>parts[i]),raw:order.map(i=>e.materials![i]),inferred:faces.map(f=>f.inferred),
      pair:[faces[0].material,faces[1].material]})
  }
  flush(s:PhysicsService,now:number,epoch:number,emit:(shot:Moving,end?:string)=>void){
    if(!this.pending.size&&!this.active.size)return
    const frames=this.pending
    this.pending=new Map()
    if((frames.size||this.active.size)&&s.tick!==undefined&&!frames.has(s.tick))frames.set(s.tick,{parts:new Map(),ends:[]})
    for(const [step,{parts,ends}] of [...frames].sort(([a],[b])=>a-b)){
      const winners=new Map<string,Moving>()
      for(const row of parts.values()){
        const scale=motion(row.mass,row.slip,row.travel)
        if(!scale)continue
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
        const changed=next&&(prev.family!==next.family||String(prev.pair)!==String(next.pair))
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
