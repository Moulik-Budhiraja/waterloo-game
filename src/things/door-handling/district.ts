import {publish} from './collision.ts'
import {local,clamp} from '../../geo.ts'
import {Bounds} from '../../physics.ts'
import type {Layout} from '../../layout.ts'
import type {Panel,Model} from '../../buildings.ts'
import type {Navigation} from '../navigation/index.ts'
import {exterior} from '../audio-system/panes.ts'
import type {AudioService,Shape,Material} from '../audio-system/index.ts'
import type {Receipt} from './providers.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {mounts,shell,type Mount} from './mounts.ts'
import {owner,bindPhysics,doorwayBounds,drive,sweep,type Leaf,type Volume} from './hinge.ts'
import {Operator,MotorSound,protectedBy} from './operator.ts'
import {approach} from './telescope.ts'
import type {DoorWorld} from './world.ts'

type Feet={u:number,v:number,y:number}
type Saved={key:string,q:number,revision:number,delay:number,returning:boolean,stopped:boolean,locked:boolean,intact?:boolean}
export function canonical(key:unknown){
  if(typeof key!=='string'||key.length>1024)return false
  try{
    const a=JSON.parse(key)
    return Array.isArray(a)&&a.length===9&&a[0]==='waterloo-walk'&&typeof a[1]==='string'&&
      Number.isSafeInteger(a[4])&&a.every(x=>typeof x==='string'&&x.length>0||Number.isSafeInteger(x))
  }catch{return false}
}
export function validLocal(data:unknown):data is Saved[]{
  return Array.isArray(data)&&data.every(r=>r&&canonical(r.key)&&Number.isFinite(r.q)&&r.q>=0&&r.q<=1&&
    Number.isSafeInteger(r.revision)&&r.revision>0&&Number.isFinite(r.delay)&&r.delay>=0&&r.delay<=5&&
    (r.intact===undefined||typeof r.intact==='boolean')&&[r.returning,r.stopped,r.locked].every(x=>typeof x==='boolean'))&&new Set(data.map(r=>r.key)).size===data.length
}
type Active={m:Mount,release:(()=>void)[],motor:Operator,sound:MotorSound,previous:Map<string,Feet>,
  surfaces:Map<string,ReturnType<AudioService['surface']>>,crossing:Map<string,number>,forced?:boolean}
export type Decision={locked?:boolean,power?:boolean,reason?:string,revision:number}
export type Decide=(key:string,side:number,actor:string,minute:number)=>Decision|undefined
const feet=(m:Mount,p:{x:number,y:number,z:number})=>{
  const [u,v]=local(0,0,-m.at.yaw,p.x-m.at.x,p.z-m.at.z)
  return {u,v,y:p.y-m.at.y}
}
const near=(m:Mount,p:{x:number,y:number,z:number},r=5)=>Math.abs(p.y-m.at.y)<2.6&&
  Math.hypot(p.x-m.at.x,p.z-m.at.z)<r+m.width/2

export class District {
  world:DoorWorld
  nav?:Navigation
  private serial=0
  private shells=new WeakMap<Panel,Mount>()
  private saved=new Map<string,Saved>()
  private active=new Map<Mount,Active>()
  private byKey=new Map<string,Active>()
  private stop?:()=>void
  private policy?:Decide
  private dirty=false
  private disposed=false
  constructor(world:DoorWorld){
    this.world=world
    this.nav=world.ctx.get<Navigation>('navigation')
    const arch=world.ctx.sound.architecture
    if(arch)arch.operate=this.operate
  }
  access(read:Decide){
    this.policy=read
    return ()=>{if(this.policy===read)this.policy=undefined}
  }
  decide(l:Leaf,side:number,actor:string){
    const m=this.byKey.get(l.key)?.m
    if(m?.mode==='fixed')return {locked:true,reason:'locked',revision:1}
    if(m?.forced!==undefined)return {locked:!m.forced&&side>0,revision:m.forced?2:1}
    return this.policy?.(l.key,side,actor,this.world.ctx.clock.current().minute)
  }
  private operate=(layout:Layout,model:Model,d:Panel,forced?:boolean)=>{
    const {world:w}=this
    if(this.disposed||w.isolated||!d.parts)return false
    const p=w.ctx.player
    let m=this.shells.get(d)
    if(!m&&Math.abs(p.y-d.y)<2.6&&Math.hypot(p.x-d.center[0],p.z-d.center[1])<5+d.width/2){
      m=shell(layout,model,d);this.shells.set(d,m)
    }
    if(m&&m.leaves.some(l=>w.providers.read(l.key)))return true
    if(m&&near(m,p)){
      // The evacuation override drove the panels directly. Give the closer
      // their actual angles once, so repeated lock updates cannot delay it.
      if(m.live&&m.mode==='manual'&&m.forced===true&&forced!==true){
        for(const leaf of m.leaves)leaf.rest()
        const first=m.leaves[0]
        this.active.get(m)?.sound.travel(false,m.at,(e,d)=>w.emit(e,first,d))
      }
      m.forced=forced
      if(!m.live)this.enter(m)
      if(m.live)return true
    }
    // Outside interaction range the legacy path supplies the seated
    // transform only. Never let proximity write a suspended pose.
    return !!m?.live||!!d.open
  }
  get count(){return this.active.size}
  find(key:string){return this.byKey.get(key)?.m.leaves.find(l=>l.key===key)}
  group(l:Leaf){return this.byKey.get(l.key)?.m}
  closest(p:{x:number,y:number,z:number}){
    let best=Infinity,group:Leaf[]=[]
    for(const {m} of this.active.values()){
      if(m.mode!=='manual'||Math.abs(p.y-m.at.y)>.30)continue
      const d=(m.at.x-p.x)**2+(m.at.z-p.z)**2
      if(d<best){best=d;group=m.leaves}
    }
    return group
  }
  list(){return [...this.byKey.keys()].sort().map(key=>this.read(key)!)}
  read(key:string){
    const a=this.byKey.get(key),l=this.find(key)
    if(!a||!l)return
    const {m,motor}=a,decision=this.decide(l,l.face||1,'player')
    const locked=decision?.locked??l.locked
    return {key,q:l.q,angle:l.q*l.arc*l.sign,at:m.at,width:l.width,height:l.height,role:m.role,variant:m.variant,
      generation:l.generation,revision:l.revision,motion:l.track||m.mode==='swing'?motor.motion:l.motion,
      matrix:l.matrix().toArray(),geometry:l.geometry(),side:l.face,held:l.operator??null,owner,
      policy:m.mode==='fixed'?'private':decision?.reason??(locked?'locked':'public'),
      power:decision?.power??motor.power,locked:locked&&!l.q,pendingLock:locked&&!!l.q,clearance:l.gap,
      parts:l.intact?'intact':'damaged',grip:l.enabled?l.grip(1).toArray():undefined}
  }
  restore(rows:Saved[]){for(const row of rows)this.saved.set(row.key,row)}
  private remember({m,motor}:Active){
    if(this.world.isolated||m.mode==='fixed')return
    for(const l of m.leaves){
      if(!l.q&&l.revision===1&&!l.locked)continue
      const auto=m.mode!=='manual'
      this.saved.set(l.key,{key:l.key,q:l.q,revision:l.revision,locked:l.locked,intact:l.intact,
        delay:auto?motor.delay:l.motion==='waiting'?l.delay:2,
        returning:auto?motor.motion==='closing':l.motion==='return',stopped:auto?motor.motion==='stopped':l.motion==='stopped'})
    }
  }
  save(){
    for(const a of this.active.values())this.remember(a)
    return [...this.saved.values()]
  }
  prepare(){
    const w=this.world,{rooms,physics,player:p,plan,sound}=w.ctx
    if(this.disposed)return
    if(w.isolated){this.clear();return}
    const wanted=new Set<Mount>()
    const consider=(host:object)=>{for(const m of mounts(host))if(near(m,p))wanted.add(m)}
    consider(physics)
    for(const l of new Set(plan.blocks.around(p.x,p.z,10))){
      const root=rooms.live.get(l)
      if(root)for(const r of root.layers??[root])consider(r)
      const model=sound.architecture?.live.get(l)
      if(model)consider(model.group)
    }
    for(const [m,a] of this.active){
      if(m.panel?(!near(m,p)||sound.architecture?.live.get(m.layout!)!==m.model):!wanted.has(m))this.leave(a)
    }
    for(const m of wanted)if(!m.live)this.enter(m)
    this.flush()
  }
  private enter(m:Mount){
    const w=this.world,l=m.leaves[0]
    if(!l||m.leaves.some(q=>this.byKey.has(q.key)||w.providers.read(q.key)))return
    const generation=++this.serial
    const a:Active={m,release:[],motor:new Operator(m.mode==='swing'?5:2),
      sound:new MotorSound(w.ctx.sound,m.mode==='swing'?'operator':'belt'),previous:new Map(),crossing:new Map(),surfaces:new Map()}
    a.sound.prefix=l.key+'/'
    try{
      for(const [i,q] of m.leaves.entries()){
        const row=this.saved.get(q.key)
        q.generation=generation;q.q=row?.q??0;q.revision=row?.revision??1;q.face=0;q.rest()
        if(row){
          q.locked=row.locked;q.delay=row.delay
          if(row.intact===false&&m.pane?.(i)){
            q.intact=false;q.attached=false;q.enabled=false
            m.pane(i)!.visible=false
          }
          if(row.stopped)q.motion='stopped'
          else if(row.returning)q.motion='return'
          if(q.q){a.motor.motion=row.stopped?'stopped':row.returning?'closing':'waiting';a.motor.delay=row.delay}
        }
        if(m.mode==='fixed')continue
        const mask=m.mask?.(i)
        if(mask)a.release.push(w.solver.replaceWorld(mask,doorwayBounds(m.at,m.width)))
        bindPhysics(w.solver,q);a.release.push(()=>q.dispose())
      }
      if(m.gate&&this.nav)a.release.push(this.nav.registerGate(owner,m.gate,(actor,_,edge)=>{
        const side=edge?.id.endsWith(':reverse')?-1:1
        const denied=m.leaves.every(q=>this.decide(q,side,actor)?.locked??q.locked)
        const walk=m.leaves.some(q=>{
          const [x,z]=q.point(q.width/2,0,0)
          return m.leaves.every(d=>d.distance({x,z,y:m.at.y,id:actor,h:1.74,r:.30})>0)&&
            !w.ctx.physics.blocked(x,m.at.y,z,.30,1.74)
        })
        return {walk,conflict:!walk,exit:walk,denied,ready:true,available:!denied}
      },{transition:(event,h)=>{
        const id=h.request.actor
        if(event==='waiting')w.emitRoute(m,id)
        else if(w.residents.approaching.get(id)===m)w.residents.approaching.delete(id)
      }}))
      const p=w.ctx.player
      a.previous.set('player',feet(m,p))
      this.active.set(m,a);m.live=true
      for(const q of m.leaves){
        this.byKey.set(q.key,a)
        if(q.enabled)w.index.put(q,q.at,m.width+1.2)
      }
      if(!this.stop)this.stop=w.solver.beforeStep((_,tick)=>this.step(tick),'tick')
      this.publish(a);this.flush()
      for(const q of m.leaves)w.emit('ready',q,{generation})
    }catch(error){
      if(m.live)this.leave(a)
      else for(const stop of a.release.reverse())stop()
      w.emit('failed',l,{reason:String(error)})
    }
  }
  handoff(keys:Set<string>){
    for(const a of this.active.values())if(a.m.leaves.every(l=>keys.has(l.key)))this.leave(a)
    this.flush()
  }
  private leave(a:Active){
    const {m}=a,w=this.world
    if(!this.active.delete(m))return
    m.live=false;m.call=false
    for(const [id,group] of w.residents.approaching)if(group===m)w.residents.approaching.delete(id)
    a.sound.travel(false,m.at,()=>{})
    for(const q of m.leaves){
      w.drop(q);w.index.remove(q);this.byKey.delete(q.key)
    }
    this.remember(a)
    for(const s of a.surfaces.values())s.remove()
    for(const stop of a.release.reverse())stop()
    for(const q of m.leaves)w.emit('removed',q,{generation:q.generation})
    this.dirty=true
    if(!this.active.size){this.stop?.();this.stop=undefined}
  }
  clear(){
    for(const a of [...this.active.values()])this.leave(a)
    this.flush()
  }
  dispose(){
    this.disposed=true;this.clear()
    const arch=this.world.ctx.sound.architecture
    if(arch?.operate===this.operate)arch.operate=undefined
    this.policy=undefined
  }
  private publish(a:Active){
    const {m,surfaces}=a
    if(m.mode==='fixed')return
    m.leaves.forEach(m.draw)
    this.dirty=true
    const service=this.world.ctx.sound.service
    if(!service)return
    const span=(id:string,l:Leaf,lo:number,hi:number,base:number,top:number,kind:Material['kind'],replacement?:Shape['replacement'])=>{
      const point=(u:number)=>{const [x,z]=l.point(u);return {x,y:m.at.y+base,z}}
      const shape={a:point(lo),b:point(hi),base:m.at.y+base,top:m.at.y+top,radius:.01,replacement}
      const handle=surfaces.get(id)
      if(handle)handle.update(shape,{kind})
      else surfaces.set(id,service.surface(owner,l.key+'/'+id,shape,{kind}))
    }
    if(m.model&&m.layout&&m.edge!==undefined){
      const group=m.model.group,panes=exterior.get(group)
      if(panes)exterior.set(group,[...panes])
      const d=m.layout.edges[m.edge]?.door
      if(d&&!surfaces.has('cut')){
        const l=m.leaves[0]
        span('cut',l,0,m.width,0,m.height,'opening',{layout:m.building,level:m.level,edge:m.edge,
          interval:[d.t-m.width/2,d.t+m.width/2]})
      }
    }
    for(const [i,l] of m.leaves.entries()){
      span(i+'/leaf',l,0,l.width,l.bottom,l.bottom+l.height,!l.intact?'opening':l.mass===28?'glass':'solid door')
      if(l.mass===28){
        for(const edge of [0,l.width-.06])span(i+'/'+edge,l,edge,edge+.06,0,l.height,'solid door')
        span(i+'/rail',l,0,l.width,.98,1.06,'solid door')
      }
    }
  }
  flush(){
    if(!this.dirty)return
    this.dirty=false
    const grid=new Bounds()
    for(const {m} of this.active.values())if(m.mode!=='fixed')for(const l of m.leaves)l.bounds(grid)
    publish(this.world.ctx.physics,'entrances',this.active.size?grid:undefined)
  }
  private sense(a:Active,bodies:Volume[]){
    const {m,motor}=a,w=this.world,l=m.leaves[0]
    const current=new Map<string,Feet>()
    const policy=m.mode==='manual'&&m.forced===undefined?undefined:this.decide(l,1,'player')
    if(motor.power!==(policy?.power??true))motor.supply(policy?.power??true)
    if(m.call||m.forced===true){
      if(m.forced===true||!policy?.locked)motor.command(l.q===1)
      m.call=false
    }
    for(const p of bodies){
      const f=feet(m,p),old=a.previous.get(p.id)
      current.set(p.id,f)
      if(Math.abs(f.u)>m.width/2||Math.abs(f.y)>.30){a.crossing.delete(p.id);continue}
      if(Math.abs(f.v)>p.r){
        const side=Math.sign(f.v),prior=a.crossing.get(p.id)
        if(prior&&prior!==side){
          const crossed=m.leaves[f.u<0?0:1]??l
          w.emit('crossed',crossed,{actor:p.id,side:prior,unauthorized:this.decide(crossed,prior,p.id)?.locked??crossed.locked})
        }
        a.crossing.set(p.id,side)
      }
      if(!old||!motor.power||m.mode==='manual'||p.eligible===false||motor.motion==='opening')continue
      const hit=approach(old,f,m.width)
      if(!hit||(this.decide(l,hit.side,p.id)?.locked??l.locked))continue
      const [x,z]=local(m.at.x,m.at.z,m.at.yaw,hit.u,hit.side*.08)
      if(Math.abs(w.ctx.physics.height(x,z)-m.at.y)>.30)continue
      const y=p.y+1
      if(w.solver.ray([p.x,y,p.z],[x,y,z],{actors:false,sensors:false,test:h=>h.owner!==owner})[0])continue
      // A restored waiting bank can still be partway open. Only a fully
      // open bank should renew its hold instead of finishing the stroke.
      const renew=motor.motion==='waiting'&&l.q===1
      motor.command(l.q===1)
      if(!renew)w.emit('sensor',l,{actor:p.id,...hit})
    }
    for(const id of a.crossing.keys())if(!current.has(id))a.crossing.delete(id)
    a.previous=current
  }
  private step(tick:number){
    const w=this.world,bodies=w.volumes()
    w.before(tick)
    for(const a of this.active.values()){
      const {m,motor,sound}=a
      if(m.mode==='fixed')continue
      const l=m.leaves[0]
      this.sense(a,bodies)
      if(m.mode==='manual'&&m.forced!==true){
        let changed=false
        for(const q of m.leaves)changed=w.manual(q,tick,bodies)||changed
        if(changed)this.publish(a)
        continue
      }
      if(!motor.power||motor.motion==='seated'||motor.motion==='stopped'){
        if(sound.moving)sound.travel(false,m.at,(e,d)=>w.emit(e,l,d))
        continue
      }
      const signal=(e:string,d?:Record<string,unknown>)=>w.emit(e,l,d)
      const occupant=motor.motion==='opening'?undefined:protectedBy(w.solver,m.at,m.width,m.height,bodies)
      const dir=motor.before(dt,occupant,signal)
      if(!dir)continue
      const slide=m.mode==='slide'
      let q=clamp(l.q+dt*dir/(slide?dir>0?.8:1.2:dir>0?3:3.4),0,1)
      if(q<1e-9||q>1-1e-9)q=Math.round(q)
      let hit:string|undefined
      for(const leaf of m.leaves){
        hit=bodies.find(p=>{
          const next=leaf.distance(p,q)
          if(next>.05)return false
          const now=leaf.distance(p)
          if(next>now)return false
          if(slide&&dir>0&&leaf.intact&&next>=now-1e-9){
            // A runner against the broad face can slide along it. The player
            // envelope is .30 m, but the controller capsule stops at .29 m.
            const {u,v}=feet(m,p)
            const radius=p.id==='player'?.29:p.r
            const centre=-leaf.sign*(m.width-leaf.width)/2+leaf.track*leaf.q
            if(Math.abs(u-centre)<=leaf.width/2&&Math.abs(v)>=leaf.depth/2+radius-1e-9)return false
          }
          return true
        })?.id??sweep(w.solver,leaf,q)?.body.id
        if(hit)break
      }
      if(motor.obstacle(hit,signal)){sound.travel(false,m.at,signal);continue}
      for(const leaf of m.leaves)drive(w.solver,leaf,q,tick)
      this.publish(a)
      sound.travel(true,m.at,signal)
      if(q===0||q===1){sound.travel(false,m.at,signal);motor.end(q===1,signal)}
    }
    this.flush()
  }
  apply(key:string,r:Receipt){
    const a=this.byKey.get(key),l=this.find(key),solver=this.world.solver
    const pane=a&&l&&a.m.pane?.(a.m.leaves.indexOf(l))
    if(!l||!a||!l.handle||!pane||l.mass!==28||r.part!=='pane'||r.condition!=='removed'||
      !l.intact||l.generation!==r.generation||l.revision!==r.revision)
      return {status:'refused',reason:'stale or missing part'}
    const body=solver.read(l.handle)
    if(!body||!solver.replaceParts(l.handle,l.frameParts(),body.revision+1).ok)return {status:'refused',reason:'body unavailable'}
    pane.visible=false
    l.enabled=false;l.attached=false;l.intact=false;l.revision++;l.rest()
    this.world.drop(l);this.world.index.remove(l)
    this.moved(l)
    this.world.emit('removed',l,{part:'pane',incident:r.incident})
    this.world.ctx.checkpoint()
    return {status:'accepted',revision:l.revision}
  }
  moved(l:Leaf){
    const a=this.byKey.get(l.key)
    if(a)this.publish(a)
    this.flush()
  }
}
