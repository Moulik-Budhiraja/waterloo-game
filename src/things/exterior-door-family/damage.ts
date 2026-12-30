import {Vector3} from 'three'
import {DamageModel,type Event} from '../damage-model/model.ts'
import {glass,stage,type Repair} from '../damage-model/parts.ts'
import {vector,key as validKey} from '../damage-model/body.ts'
import type {Force,Receipt} from '../door-handling/providers.ts'
import {gap,id,matrix,point,type Vec} from './fit.ts'
import {actuator,detached,fitting,inventory,movingRoot,type Component} from './parts.ts'
import type {Mechanism,Pose,Saved} from './mechanism.ts'
import type {Bodies} from './bodies.ts'

type Result={status:string,revision:number,reason:string}
type Incoming=Omit<Receipt,'condition'>&{actor:string}
export type Hit=Incoming&{phase:'impact',cause:'fist'|'kick'|'tool'|'explicit'|'fire',dose:number,
  point:Vec,direction:Vec,bare?:boolean}
export type Work=Hit|Incoming&{phase:Repair['phase'],job:string,amount?:number,replacement?:boolean}
type Last={producer:string,serial:number,signature:string,result:Result}
export type Release={incident:string,event:string,actor:string,stock:number,part:string,revision:number,pieces:string[],mass:number,
  reaction:Vec,
  matrix:number[],velocity:Vec,spin:Vec,impulse:Vec,point:Vec}
export type History={last:Last[],releases:Release[],replaced:{name:string,serial:number}[]}
const count=(n:number)=>Number.isSafeInteger(n)&&n>0
export function validDamage(d:History|undefined,key:string){
  if(d===undefined)return true
  if(!d||!Array.isArray(d.last)||!Array.isArray(d.releases)||!Array.isArray(d.replaced)||
    d.replaced.some(v=>!v||!validKey(v.name)||!count(v.serial))||new Set(d.replaced.map(v=>v.name)).size!==d.replaced.length)return false
  const names=new Set<string>()
  for(const r of d.last){
    if(!r||!validKey(r.producer)||names.has(r.producer)||!count(r.serial)||!validKey(r.signature)||
      !r.result||r.result.status!=='committed'||!count(r.result.revision)||typeof r.result.reason!=='string')return false
    try{
      const [revision,work]=JSON.parse(r.signature)
      if(!count(revision)||!work||work.revision!==revision||work.serial!==r.serial||work.producer!==r.producer||
        !count(work.generation)||!validKey(work.part)||!validKey(work.incident)||!validKey(work.actor))return false
      if(work.phase==='impact'){
        if(!vector(work.point)||!vector(work.direction)||!Number.isSafeInteger(work.dose)||work.dose<0||work.dose>200)return false
      }else if(!validKey(work.job)||!['booked','working','covered','cancelled','finished'].includes(work.phase))return false
    }catch{return false}
    names.add(r.producer)
  }
  const refs=new Set<string>()
  return d.releases.every(r=>{
    if(!r||!validKey(r.actor)||!count(r.stock)||!count(r.revision)||!validKey(r.part)||!validKey(r.incident)||!validKey(r.event)||
      !Array.isArray(r.pieces)||!r.pieces.length||!r.pieces.every(validKey)||new Set(r.pieces).size!==r.pieces.length||
      !(Number.isFinite(r.mass)&&r.mass>=0)||!Array.isArray(r.matrix)||r.matrix.length!==16||!r.matrix.every(Number.isFinite)||
      ![r.velocity,r.spin,r.impulse,r.reaction,r.point].every(vector))return false
    const ref=JSON.stringify([key,r.event,r.part])
    if(refs.has(ref))return false
    refs.add(ref)
    return true
  })
}
const asLocal=(bank:Mechanism,p:Pose,world:Vec)=>new Vector3(...world).applyMatrix4(matrix(bank.frame,p.m,p.q).invert()).toArray()

// Several shapes on the same body can belong to one damage part. Resolve
// them after the solver chooses its first solid, keeping the other owners'
// lookup for the rest of the world. Staged generations share declarations.
export class DoorMaterials {
  model:DamageModel
  private live=new Set<Damage>()
  private claims=new Map<string,{owners:Set<Damage>,profile:string,release:()=>void}>()
  private stop:()=>void
  constructor(model:DamageModel){
    this.model=model
    const remove=model.bindOwner(id),prior=model.locate
    const lookup:typeof model.locate=(handle,name,position)=>{
      if(handle.owner!==id)return prior?.(handle,name,position)
      for(const damage of this.live){
        const p=damage.bank.leaves.find(p=>damage.bodies?.handle(p)===handle)
        if(p){
          const part=damage.surface(p,name)
          if(part)return {key:part.def.key,local:v=>asLocal(damage.bank,p,v)}
        }
      }
    }
    model.locate=lookup
    const unsubscribe=model.subscribe(events=>{
      for(const damage of this.live)damage.receive(events)
    })
    this.stop=()=>{unsubscribe();remove();if(model.locate===lookup)model.locate=prior}
  }
  add(d:Damage){
    this.live.add(d)
    try{
      for(const {def} of d.parts){
        const prior=this.claims.get(def.key)
        if(prior&&prior.profile!==def.profile)throw Error('Changed stock requires a new record')
        const owners=prior?.owners??new Set<Damage>()
        if(!prior)this.claims.set(def.key,{owners,profile:def.profile,release:this.model.registerPart(def,{
          clear:()=>[...owners].every(owner=>owner.clear())
        })})
        owners.add(d)
      }
    }catch(error){this.remove(d);throw error}
  }
  remove(d:Damage){
    this.live.delete(d)
    for(const {def} of d.parts){
      const row=this.claims.get(def.key)
      if(row&&row.owners.delete(d)&&!row.owners.size){row.release();this.claims.delete(def.key)}
    }
  }
  dispose(){for(const d of this.live)d.dispose();this.stop()}
}

export class Damage {
  bank:Mechanism
  materials:DoorMaterials
  bodies?:Bodies
  parts:Component[]
  private byKey=new Map<string,Component>()
  private saved=new Map<Pose,History>()
  private stopped=false
  checkpoint=()=>{}
  constructor(bank:Mechanism,materials:DoorMaterials,saved:Saved[]=[]){
    this.bank=bank;this.materials=materials
    this.parts=bank.leaves.flatMap(p=>inventory(bank,p))
    materials.add(this)
    for(const part of this.parts){
      this.byKey.set(part.def.key,part)
      part.view=materials.model.readPart(part.def.key)
    }
    for(const p of bank.leaves){
      const old=saved.find(s=>s.key===p.m.key)?.damage
      this.saved.set(p,old?structuredClone(old):{last:[],releases:[],replaced:[]})
    }
    bank.damage=this
    this.project()
  }
  history(p:Pose){
    const h=this.saved.get(p)!
    return h.last.length||h.releases.length?structuredClone(h):undefined
  }
  private stock(p:Pose,name:string){
    return this.saved.get(p)!.replaced.find(v=>v.name===name)?.serial??1
  }
  snapshot(p:Pose){
    return this.parts.filter(c=>c.p===p).map(({name,def,mass,view})=>({
      name,key:def.key,stock:this.stock(p,name),material:def.profile,mass,cp:view!.cp,state:stage(view!.cp),supported:!p.missing.has(name),
      revision:view!.revision,job:view!.job?.phase??null
    }))
  }
  find(p:Pose,name:string){return this.parts.find(c=>c.p===p&&c.name===name)}
  surface(p:Pose,shape:string){
    const name=shape==='frame'&&this.find(p,'leaf')?'leaf':shape.startsWith('grip/')?
      (this.find(p,'lever')?'lever':'pull'):shape.split('/')[0]
    return this.find(p,name)??this.find(p,name==='wire'?'pane':name==='gasket'?'frame':'')??
      this.parts.find(c=>c.p===p&&movingRoot(c.name))
  }
  clear(){
    const b=this.bank,{width,height}=b.assembly.options,f=b.frame
    // A repair crew needs the threshold and the replacement volume free,
    // including a displaced door at its last safe pose.
    for(const body of b.occupants()){
      const x=body.x-f.x,z=body.z-f.z,a=f.yaw
      if(body.y<f.y+height&&body.y+body.h>f.y&&Math.abs(x*Math.cos(a)-z*Math.sin(a))<=width/2+body.r&&
        Math.abs(x*Math.sin(a)+z*Math.cos(a))<=body.r+.20)return false
      for(const [i,p] of b.leaves.entries()){
        if(!p.missing.size)continue
        const original=b.assembly.members[i],boxes=original.boxes.filter(box=>p.missing.has(box.part))
        if(gap(body,f,{...original,boxes},p.q)<=0)return false
      }
    }
    return !this.bodies?.occupied()
  }
  disabled(p:Pose,name:string){
    const target=this.find(p,name)??this.find(this.bank.named('surround')!,name)
    return !!target&&((target.view?.cp??100)<25||target.p.missing.has(name))
  }
  version=0
  private project(){
    this.version++
    const b=this.bank,fixed=b.named('surround')!,main=b.named('main')!
    const missing=detached(b,this.parts)
    const stalled=this.parts.some(c=>actuator(c.name)&&c.view!.cp<25)
    const keeper=this.find(fixed,'strike')?.view
    for(const [i,p] of b.leaves.entries()){
      const original=b.assembly.members[i]
      p.missing=missing.get(p)!
      p.detached=!!p.m.mass&&[...p.missing].some(movingRoot)
      p.m.boxes=original.boxes.filter(box=>!p.missing.has(box.part))
      p.m.sockets=original.sockets.filter(s=>!p.missing.has(s.part))
      p.marks.clear()
      p.mass=0;p.jammed=!!(p===main&&keeper&&keeper.cp>0&&keeper.cp<25)
      for(const c of this.parts){
        if(c.p!==p||p.missing.has(c.name))continue
        p.mass+=c.mass
        const {cp,last,char}=c.view!
        if(cp<100&&last)p.marks.set(c.name,{cp,point:last.point,char})
        if(cp<25&&fitting(c.name))p.jammed=true
      }
      const independent=p.locked&&!!this.find(p,'bolt')&&!p.missing.has('bolt')
      p.breached=p.detached||p===main&&missing.get(fixed)!.has('strike')||
        p.missing.has('hook')||p.missing.has('bolts')||p.missing.has('latch')&&!independent
      if(p.detached||p.jammed){
        p.target=null;p.held='';p.returning=false;b.quiet(p)
      }
    }
    if(keeper?.last&&keeper.cp<100){
      const root=main.m.pieces.find(v=>movingRoot(v.name))!
      // In the seated pose the torn keeper also scars the closing stile.
      if(root){
        const at=point(b.frame,fixed.m,0,keeper.last.point)
        const scar=at.applyMatrix4(matrix(b.frame,main.m,0).invert()).toArray()
        main.marks.set(root.name,{cp:keeper.cp||1,point:scar,char:keeper.char})
      }
    }
    if(b.operator){
      const damaged=stalled||b.operator.moving.some(p=>p.detached||p.jammed||p.missing.has('rollers'))
      b.operator.fault(damaged)
    }
  }
  // A released group inherits only the mass still attached immediately
  // before failure. CP is never converted to impulse or launch velocity.
  private release(p:Pose,names:string[],hit:Component,rate:number,events:readonly Event[]){
    const {bank}=this,{last,revision}=hit.view!
    if(!last)return
    const pose=matrix(bank.frame,p.m,p.q),center=new Vector3()
    let mass=0
    for(const name of names){
      const kg=this.find(p,name)?.mass??0
      const boxes=bank.assembly.members.find(m=>m.key===p.m.key)!.boxes.filter(v=>v.part===name)
      for(const box of boxes)center.addScaledVector(new Vector3(...box.center),kg/boxes.length)
      mass+=kg
    }
    if(mass)center.divideScalar(mass)
    const delta=rate?(p.q>.5?-1:1)*1e-6:0
    const next=matrix(bank.frame,p.m,p.q+delta)
    const omega=p.m.guide&&delta?(Math.atan2(next.elements[6],next.elements[5])-Math.atan2(pose.elements[6],pose.elements[5]))*rate/delta:0
    const velocity=center.clone().applyMatrix4(next).sub(center.applyMatrix4(pose)).multiplyScalar(delta?rate/delta:0)
    const e=events.find(e=>e.kind==='resolved'&&e.event===last.event)
    // Preserve the originating solver reaction only on the struck group.
    // With no explicit transfer allocation its support absorbs all of it.
    const impulse=e?.kind==='resolved'&&'event' in e.contact&&p===hit.p?e.contact.impact?.impulse??0:0
    const reaction=new Vector3(...last.normal).normalize().multiplyScalar(impulse).toArray()
    const receipt:Release={incident:last.incident,event:last.event,actor:last.actor,stock:this.stock(hit.p,hit.name),part:hit.name,revision,pieces:names,mass,reaction,
      matrix:pose.toArray(),velocity:velocity.toArray(),spin:[omega*Math.cos(bank.frame.yaw),p.m.arc*rate,-omega*Math.sin(bank.frame.yaw)],
      impulse:[0,0,0],point:point(bank.frame,hit.p.m,hit.p.q,last.point).toArray()}
    this.saved.get(p)!.releases.push(receipt)
  }
  receive(events:readonly Event[]){
    if(this.stopped)return
    const changed=new Set<Component>(),impacts:Component[]=[]
    for(const e of events){
      if(e.kind!=='partChanged'&&e.kind!=='repairChanged')continue
      const c=this.byKey.get(e.target)
      if(!c)continue
      c.view=e.after;changed.add(c)
      if(e.kind==='partChanged'&&e.before.cp>e.after.cp)impacts.push(c)
      if(e.kind==='partChanged'&&e.restored){
        const h=this.saved.get(c.p)!,record=h.replaced.find(r=>r.name===c.name)
        if(record)record.serial++
        else h.replaced.push({name:c.name,serial:2})
      }
    }
    if(!changed.size)return
    const b=this.bank,main=b.named('main')!,fixed=b.named('surround')!
    const prior=b.leaves.map(p=>({p,missing:p.missing,breached:p.breached,speed:p.speed,target:p.target}))
    const breaks=impacts.filter(c=>!c.view!.cp)
    const oldJam=b.operator?.jammed
    this.project()
    const physical=new Set<Pose>()
    const touched=new Set([...changed].map(c=>c.p))
    if(touched.has(fixed))touched.add(main)
    for(const {p,missing,breached,speed,target} of prior){
      if(target!==p.target||oldJam!==b.operator?.jammed&&p.m.mass)touched.add(p)
      const lost=p.m.pieces.filter(v=>!missing.has(v.name)&&p.missing.has(v.name)).map(v=>v.name)
      if(lost.length||[...missing].some(k=>!p.missing.has(k))){
        physical.add(p);touched.add(p)
        const hit=breaks.find(c=>c.p===p)??breaks[0]
        if(lost.length&&hit)this.release(p,lost,hit,speed,events)
      }
      if(p.breached!==breached)touched.add(p)
      if(!p.breached&&breached&&p.q&&p.locked){
        // A keeper repaired on an open door can engage only on seating.
        p.pendingLock=true;p.locked=false
      }
    }
    if(physical.size)this.bodies?.snap(physical)
    const forced=new Set<Pose>()
    for(const c of breaks){
      const p=c.name==='strike'?main:c.p,last=c.view!.last!
      if(!p.breached||p.detached||!['strike','latch','hook','bolts'].includes(c.name))continue
      p.actor=last.actor;p.held='';p.target=null;b.quiet(p)
      forced.add(p)
      const into=new Vector3(...last.normal).dot(new Vector3(0,0,1).transformDirection(matrix(b.frame,p.m,p.q)))
      if(!p.jammed&&p.m.arc&&p.m.hand*p.m.arc*into<0&&p.q<1&&
        !(p.m.name==='passive'&&main.q<1&&!main.detached)&&!b.safe(p,p.q,1).hit){
        if(b.operator)b.operator.force(p)
        else {p.target=1;p.blocked='';p.returning=false;p.hold=0}
      }
    }
    for(const p of touched)p.revision++
    b.changed()
    for(const c of impacts){
      const {last,cp,profile}=c.view!
      const cue=cp?'impact':glass(profile)?'shatter':'torn'
      const p=c.name==='strike'?main:c.p
      const at=p===c.p?last!.point:asLocal(b,p,point(b.frame,c.p.m,c.p.q,last!.point).toArray())
      b.cue(p,cue,c.name,at,last!.actor)
    }
    const resolved=events.find(e=>e.kind==='resolved'&&this.byKey.has(e.target))
    const details=resolved?.kind==='resolved'?{actor:resolved.actor,incident:resolved.incident,parts:[...changed].map(c=>c.def.key)}:undefined
    for(const p of touched){
      const direct=[...changed].some(c=>c.p===p)
      b.emit(p,forced.has(p)?'forced':!direct?'changed':impacts.length?'impact':'repair',
        [...changed].map(c=>c.name).join(','),details)
    }
    this.checkpoint()
  }
  // DoorHandling forwards confirmed blows through the same interface as
  // hosts. Validate the contact here, using the current oriented boxes.
  impact(key:string,actor:string,serial:number,hit:Force){
    const p=this.bank.find(key)
    if(!p||!hit.direction.some(v=>v!==0))return
    return {...hit,serial,actor,revision:p.revision,condition:'intact' as const,
      cause:hit.retention==='kick'?'kick' as const:'explicit' as const,dose:hit.strength,
      point:[...hit.point] as Vec,direction:[...hit.direction] as Vec}
  }
  read(key:string){
    const p=this.bank.find(key)
    if(p)return {generation:this.bank.generation,revision:p.revision}
  }
  private pick(p:Pose,r:Hit){
    if(!vector(r.point)||!vector(r.direction)||!r.direction.some(v=>v!==0))return
    const local=asLocal(this.bank,p,r.point)
    if(r.part==='handle'&&p.m.name==='surround'&&this.bank.operator?.garage){
      const {drop}=this.bank.operator.cord()
      if(drop.distanceTo(new Vector3(...local))<.055)return this.find(p,'handle')
    }
    const box=p.m.boxes.find(b=>b.part===r.part&&b.center.every((v,i)=>Math.abs(v-local[i])<=b.size[i]/2+.001))
    if(!box)return
    const [x,y]=local
    if(r.cause==='kick'&&p.m.model==='patio'&&p.m.mass&&!p.q&&y>=.75&&y<=1.25&&
      x*p.m.hand<=-.34&&['frame','hook'].includes(box.part))return this.find(p,'hook')
    if(r.cause==='kick'&&p.m.arc&&p.q===0&&y>=.75-1e-9&&y<=1.25+1e-9&&
      x*p.m.hand>=Math.abs(p.m.pivot[0])-.1-1e-9&&x*p.m.hand<=Math.abs(p.m.pivot[0])+.001&&
      (movingRoot(box.part)||box.part==='latch'||box.part==='bolt')){
      const keeper=p.m.name==='main'&&this.find(this.bank.named('surround')!,'strike')
      return keeper||this.find(p,p.m.name==='passive'?'bolts':'latch')
    }
    return this.find(p,box.part)
  }
  apply(key:string,revision:number,r:Receipt|Work):Result{
    const b=this.bank,p=b.find(key)
    const no=(reason:string)=>({status:'refused',revision:p?.revision??0,reason})
    if(!p||this.stopped||!r||r.generation!==b.generation||!('phase' in r)||!validKey(r.producer)||
      !validKey(r.incident)||!validKey(r.actor)||!count(r.serial)||!count(revision)||r.revision!==revision)return no('invalid receipt')
    const history=this.saved.get(p)!,prior=history.last.find(q=>q.producer===r.producer)
    for(const [other,record] of this.saved)if(other!==p&&record.last.some(q=>q.producer===r.producer&&q.serial>=r.serial))
      return no('serial conflict')
    const signature=JSON.stringify([revision,r])
    if(prior&&prior.serial>=r.serial)return prior.serial===r.serial&&prior.signature===signature?prior.result:no('serial conflict')
    if(p.revision!==revision)return no('stale revision')
    const target=r.phase==='impact'?this.pick(p,r):this.find(p,r.part)
    if(!target)return no('miss')
    const {view,def}=target,model=this.materials.model
    const base={producer:id,serial:model.next(id),target:def.key,actor:r.actor,incident:r.incident,revision:view!.revision}
    const event=JSON.stringify([key,r.producer,r.serial,r.incident])
    let result
    if(r.phase==='impact'){
      if(!view!.cp||target.p.missing.has(target.name)||!['kick','fist','explicit','tool','fire'].includes(r.cause))return no('missing part')
      result=model.applyBatch([{...base,cause:r.cause,event,point:asLocal(b,target.p,r.point),zone:'rightArm',
        time:model.now,normal:new Vector3(...r.direction).normalize().toArray(),dose:r.dose,bare:r.bare}])
    }else{
      if(!b.assembly.cut.authorizeRepair?.(r.actor,r.part,r.job))return no('authorization')
      if(r.phase==='finished'&&!this.clear())return no('occupied')
      result=model.applyBatch([{...base,cause:'repair',phase:r.phase,receipt:event,job:r.job,authorizedBy:id,
        ...r.phase==='finished'?{amount:r.amount??100,replacement:r.replacement,clear:true}:{}}])
    }
    if(result.status==='rejected')return no(result.reason)
    const answer=Object.freeze({status:'committed',revision:p.revision,reason:''})
    if(prior)history.last.splice(history.last.indexOf(prior),1)
    history.last.push({producer:r.producer,serial:r.serial,signature,result:answer})
    this.checkpoint()
    return answer
  }
  dispose(){
    if(this.stopped)return
    this.stopped=true;this.materials.remove(this)
  }
}
