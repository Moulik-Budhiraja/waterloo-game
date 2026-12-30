import {planTrips,type OfferedTrip} from './demand.ts'
import {accepts,cursor,detached,type Cursor,type Save} from './save.ts'
import type {GroundMaterials} from '../ground-material-behaviour/thing.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Navigation,Profile,Pose,Handle,Itinerary} from '../navigation/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Voices} from '../voice-pipeline/index.ts'
import {Returns} from './stroll.ts'
import type {Guidance} from '../../crowd.ts'
import {SkinnedMesh} from 'three'
import {Hands} from './hands.ts'
import {Carry,childModel,childPose} from './carry.ts'
import {Tour,file} from './tour.ts'
import type {Pose as RigPose} from '../character-animation/rig.ts'
import type {Person} from '../../people.ts'
import {random} from '../../geo.ts'
import {seed} from '../resident-model/index.ts'
import {Conversation,type exchanges} from './conversation.ts'
import {Track,layout,sweep,pitch,bypass,type Strip,type Obstacle,type Slot,type Point} from './formation.ts'

export const provider='group-walking-and-formations'
export type Member={
  id:string,city:number,s:number,r:number,walk:boolean,talk:boolean,available:boolean,
  profile:Profile,phase?:number,dependentOn?:string,hands?:boolean,carry?:boolean,escort?:boolean,nonWalker?:boolean
}
export type Manifest={
  members:Member[],leader?:string,topic:keyof typeof exchanges,evidence:string,departure:number,
  start:Pose,goal:Pose,via?:Pose[],origin?:number,booking?:string,contact?:'hands'|'carry'
}
export type MovementOwner={
  body:()=>Person|undefined,pace:()=>number,free:()=>boolean,
  release:(position:Guidance,reason:string)=>void
  staging?:Guidance
  consent?:()=>Partial<Pick<Member,'walk'|'hands'|'talk'|'carry'>>
  supportProfile?:()=>boolean
  balanceLost?:(pair:{id:string,pose?:RigPose,velocity:{x:number,y:number,z:number}}[])=>void
}
export type Walker=Member&{previousY:number,g:Guidance,body?:Person,owner:MovementOwner,radius:number,held:boolean,
  slot:Slot,lag:number,handle?:Handle,cleared:boolean,branch?:number,previous:Point}
type State='proposed'|'assembling'|'moving'|'yielding'|'crossing'|'regrouping'|'suspended'|'ended'
type Event={event:string,id:string,revision:number,time:number,tick:number,member?:string,reason?:string}
type Listener=(e:Readonly<Event>)=>void
type Change={member:string,talk?:boolean,held?:boolean,hands?:boolean,carry?:boolean}
type Receipt={id:string,generation:number,ready:Promise<boolean>}
const clamp=(v:number,k:number)=>Math.max(-k,Math.min(k,v))
const delta=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const freeze=Object.freeze

export class Party{
  state:State='proposed'
  revision=1
  tick=0
  time=0
  elapsed=0
  members:Walker[]=[]
  leader:string
  reason=''
  track!:Track
  abort=new AbortController()
  conversation:Conversation
  strips:Strip[]=[]
  obstacle?:Obstacle
  join?:number
  clearTime=0
  waiting=false
  cancelled=''
  gate?:{id:string,start:number,end:number}
  draws={speech:0,hands:0,carry:0}
  restoring=false
  draw:()=>number
  handDraw:()=>number
  carryDraw:()=>number
  pairs:Hands[]=[]
  transfer?:Carry
  tour?:Tour
  lastDt=0
  stationary=0
  lastProgress=0
  private prior=new Map<number,Point>()
  pinned=false
  minGap=Infinity
  maxSpeed=0
  maxSide=0
  checks=0
  readonly system:WalkGroups
  readonly id:string
  readonly generation:number
  readonly manifest:Manifest
  constructor(system:WalkGroups,id:string,generation:number,manifest:Manifest){
    this.system=system;this.id=id;this.generation=generation;this.manifest=manifest

    const channel=(name:keyof Party['draws'])=>()=>{
      const key=[system.world,id,manifest.departure,manifest.members.map(w=>w.id),name,this.draws[name]++]
      return random(seed(JSON.stringify(key)))()
    }
    this.draw=channel('speech');this.handDraw=channel('hands');this.carryDraw=channel('carry')
    this.leader=manifest.leader??manifest.members.find(m=>m.dependentOn)?.dependentOn??manifest.members.map(m=>m.id).sort()[0]
    this.conversation=new Conversation(system.voices,id+'/'+generation,manifest.topic,(a,b)=>{
      const {physics}=system.ctx
      for(let i=0;i<=40;i++){
        const t=i/40,x=a.g.x+(b.g.x-a.g.x)*t,z=a.g.z+(b.g.z-a.g.z)*t,y=a.g.y+(b.g.y-a.g.y)*t+1.5
        if(physics.blocked(x,y,z,.01,.06)||physics.sight?.blocked(x,y,z,.01,.06))return false
      }
      const english=(id:string)=>system.people.get(id)?.languages.some(lang=>lang==='English'||lang==='en')
      return !!english(a.id)&&!!english(b.id)&&Math.abs(a.g.y-b.g.y)<.5
    },(event,who,reason)=>this.emit(event,who,reason))
  }
  emit(event:string,member?:string,reason?:string){
    if(this.restoring)return
    this.system.publish(freeze({event,id:this.id,revision:this.revision,time:this.time,tick:this.tick,member,reason}))
  }
  stateTo(state:State){
    if(this.state!==state){this.state=state;this.emit(state)}
  }
  async assemble(saved?:Cursor){
    this.restoring=!!saved
    const {manifest:m,system:{nav,ctx,people,owners}}=this
    this.abort.signal.throwIfAborted()
    this.emit('proposed')
    const routes:Itinerary[]=[]
    for(const member of m.members){
      const profile=member.profile
      const request={actor:member.id,trip:this.id,start:m.start,goal:m.goal,via:m.via,departure:m.departure,profile}
      const route=await nav.quote(request,this.abort.signal)
      this.abort.signal.throwIfAborted()
      if(!route||route.more||'reason' in nav.project(m.start,profile)||'reason' in nav.project(m.goal,profile)||
        routes.length&&route.sections.map(e=>e.id).join()!==routes[0].sections.map(e=>e.id).join())throw Error('No common route')
      routes.push(route)
    }
    const track=this.track=new Track(routes[0],m.origin)
    const gates=track.parts.filter(p=>p.edge.gate)
    if(gates.length){
      const first=gates[0],last=gates.at(-1)!
      if(gates.some(p=>p.edge.gate!==first.edge.gate)||m.members.some(x=>x.dependentOn))throw Error('Separate authorised traversal required')
      this.gate={id:first.edge.gate!,start:first.start,end:last.end}
      if(!saved&&m.members.some(w=>w.s>first.start||Math.abs(w.r)>1e-8))throw Error('Assemble in file before controlled entry')
    }
    const radii=m.members.map(x=>x.profile.radius??.3)
    const slots=layout(radii,this.gate?1.59:track.width(Math.min(...m.members.map(x=>x.s)),Math.max(...m.members.map(x=>x.s)),[]))
    if(!slots.length)throw Error('Inaccessible origin')
    for(const [i,member] of m.members.entries()){
      const {s,r,id,city,profile}=member,owner=owners.get(id)!,body=owner.body(),p=track.point(s,r)
      const {fx,fz,edge}=track.at(s)
      const previous=saved?.cursors[i]
      if(previous&&(previous.support!==edge.support||delta(previous,p)>.001&&saved?.carry?.b!==id))throw Error('Changed route')
      const passenger=saved?.carry?.b===id
      if(!owner.free()||!body||people.forBody(body)!==id||ctx.people.guidance.has(city)&&ctx.people.guidance.get(city)!==owner.staging||
        !this.pinned&&body.group&&delta(body.group.position,previous??p)>.05||
        s<(m.origin??0)||s>track.end||Math.abs(r)+radii[i]>edge.width/2||
        !nav.clearSection(edge,[p.x,p.z],[p.x,p.z],profile)||!passenger&&this.members.some(w=>delta(w.g,p)<w.radius+radii[i]-1e-9))throw Error('Occupied stance')
      const g:Guidance={...p,y:nav.height(edge,[p.x,p.z]),a:Math.atan2(-fx,-fz),phase:member.phase??i,moving:0,running:0}
      const w:Walker={...member,owner,body,g,radius:radii[i],held:false,slot:slots[i],lag:0,cleared:false,previous:p,previousY:g.y}
      if(previous){
        Object.assign(w,{slot:previous.slot,branch:previous.branch,held:previous.held,lag:previous.lag,cleared:previous.cleared})
        g.a=previous.a;g.moving=previous.moving
      }
      this.members.push(w)
      if(this.gate){
        const exit=this.gate.end+this.exitOffset(i)
        if(exit>track.end||!nav.clearSection(track.at(exit).edge,[...this.xy(this.gate.end)],[...this.xy(exit)],profile))throw Error('No safe exit')
        if(previous?.cleared)continue
        const start={...track.point(this.gate.start),support:track.at(this.gate.start).edge.support}
        w.handle=nav.plan({actor:id,trip:this.id,start,goal:m.goal,departure:m.departure,profile},this.abort.signal)
        const route=await w.handle.result
        if(!route||route.sections[0]?.gate!==this.gate.id)throw Error('Missing crossing')
      }
    }
    if(m.topic==='tour'&&m.booking&&!this.gate){
      if(this.members[0].id!==this.leader)throw Error('Guide must lead')
      this.tour=new Tour(this)
      await this.tour.prepare()
    }
    if(this.tour)file(this.members).forEach((slot,i)=>this.members[i].slot=slot)
    this.abort.signal.throwIfAborted()
    if(this.members.some(w=>!w.owner.free()||ctx.people.guidance.has(w.city)&&ctx.people.guidance.get(w.city)!==w.owner.staging||people.forBody(w.body!)!==w.id))throw Error('Lost binding')
    if(saved){
      if(!this.system.matches(saved))throw Error('Stale membership')
      // Recover only confirmed travel. Navigation rechecks a fresh grant and
      // every segment before publishing a replacement road reservation.
      for(const [i,c] of saved.cursors.entries())if(c.gate){
        const w=this.members[i],h=w.handle
        if(!h||!this.gate||this.gate.id!==c.gate||w.s<=this.gate.start)throw Error('Changed crossing')
        let s=this.gate.start,part=0
        while(s<w.s-1e-9){
          const step=nav.next(h,h.pose,nav.elapsed)
          if(!step.edge||step.action!=='follow')throw Error('Awaiting renewed grant')
          const metres=Math.hypot(step.edge.b[0]-h.pose.x,step.edge.b[1]-h.pose.z)
          const next=Math.min(w.s,s+metres)
          if(next<=s||!nav.advance(h,{...track.point(next),support:step.edge.support,time:nav.elapsed,
            generation:h.generation,revision:h.revision,tick:part++/10000}))throw Error('Stale crossing')
          s=next
        }
        if(h.occupied!==c.gate)throw Error('Changed clearance')
      }
      const {time,tick,revision,clearTime,waiting,join,cancelled,stationary,lastProgress,draws}=saved
      Object.assign(this,{time,tick,revision,clearTime,waiting,join,cancelled,stationary,lastProgress,draws})
      Object.assign(this.conversation,saved.conversation)
      if(this.tour&&saved.tour)Object.assign(this.tour,saved.tour)
    }else this.project(this.members,true)
    this.stateTo('assembling')
    for(const w of this.members){
      ctx.people.guidance.set(w.city,w.g)
      w.g.gesture=npc=>{
        if(npc.body?.controlled)return
        this.tour?.pose(w)
        this.conversation.gesture(w,npc,this.time,this.waiting||w.cleared?this.members.at(-1):undefined)
        if(this.transfer)this.transfer.pose(w,npc)
        else if(w.dependentOn&&npc.bones.ShinL.position.length()<.3)childPose(npc,0,w.g.phase,w.g.moving)
      }
    }
    if(saved){
      const member=(id:string)=>this.members.find(w=>w.id===id)!
      if(saved.carry){
        const {a,b,yaw,pending}=saved.carry
        const transfer=this.transfer=new Carry(this,member(a),member(b))
        transfer.yaw=yaw;transfer.pending=pending
        transfer.resume()
      }
      for(const grip of saved.grips){
        const pair=new Hands(this,member(grip.a),member(grip.b))
        this.pairs.push(pair)
        pair.tested=grip.tested;pair.retry=grip.retry
        if(grip.linked&&pair.a.hands&&pair.b.hands&&pair.compatible()&&pair.aligned()){
          pair.begin();pair.began=grip.began;pair.departing=grip.departing;pair.after()
        }
      }
      if(this.transfer&&saved.cancelled)this.transfer.pending=true
      this.state=saved.state;this.restoring=false
      return true
    }
    if(!this.pinned&&this.members.length>=2&&this.members.slice(0,2).every(w=>w.talk)){
      void this.conversation.prepare(this.members[0],this.members[1]).catch(()=>this.emit('missing-take'))
    }
    this.stateTo(this.gate?'crossing':'moving')
    if(!this.pinned)this.system.checkpoint()
    return true
  }
  pose(w:Walker){
    const npc=w.body!,g=w.g
    npc.pose({...g,heading:g.a,elapsed:this.time,grounded:!(this.transfer?.loaded&&this.transfer.b===w),running:0,land:0,vy:0},
      ()=>g.y,true,'walk',false)
    g.gesture?.(npc)
  }
  offer(action?:Manifest['contact']){
    if(this.gate||this.tour||this.transfer&&this.transfer.phase!=='finished')return
    const child=this.members.find(w=>w.dependentOn)
    if(action==='carry'&&!child){this.emit('refused',this.leader,'missing dependent');return}
    if(child&&action!=='hands'&&(action==='carry'||child.nonWalker||child.carry&&this.carryDraw()<.25)){
      if(this.pairs.some(pair=>pair.phase!=='free'))return
      const adult=this.members.find(w=>w.id===child.dependentOn)!
      this.transfer=new Carry(this,adult,child)
      this.transfer.begin()
      return
    }
    if(!this.pairs.length){
      for(const [i,a] of this.members.entries()){
        const b=this.members[i+1]
        if(!b||!action&&!a.hands&&!b.hands||this.pairs.some(pair=>pair.b===a))continue
        this.pairs.push(new Hands(this,a,b))
      }
    }
    for(const pair of this.pairs)pair.offer(action==='hands')
  }
  xy(s:number):[number,number]{const p=this.track.point(s);return [p.x,p.z]}
  exitOffset(i:number){
    const roster=this.manifest.members
    let offset=(roster.at(-1)!.profile.radius??.3)+.1
    for(let k=roster.length-1;k>i;k--)offset+=pitch(roster[k].profile.radius??.3,roster[k-1].profile.radius??.3)
    return offset
  }
  project(members:Walker[],active:boolean,departing?:Walker){
    if(this.manifest.members.length===1)return
    const {people}=this.system
    const changes=members.filter(w=>people.get(w.id)?.death===undefined).map(w=>({kind:'fact' as const,id:w.id,provider,
      key:this.id,version:1,value:active&&w!==departing?{leader:this.leader,role:w.id===this.leader?'leader':'member',revision:this.revision}:null}))
    if(!changes.length)return
    for(let i=0;i<2;i++){
      const revisions=Object.fromEntries(changes.map(c=>[c.id,people.get(c.id)!.revision]))
      const result=people.commit(provider,people.serial(provider)+1,revisions,changes)
      if(result.status==='committed')return
      if(result.status!=='stale')break
    }
    throw Error('Membership commit failed')
  }
  release(w:Walker,reason:string){
    const {guidance}=this.system.ctx.people
    if(w.handle&&!w.handle.abort.signal.aborted)this.system.nav.cancel(w.handle)
    if(guidance.get(w.city)===w.g){
      guidance.delete(w.city);w.g.gesture=undefined;w.owner.release(w.g,reason)
    }
  }
  end(reason:string,dispose=false){
    if(this.state==='ended')return
    this.conversation.stop()
    if(!dispose&&this.transfer&&!['ready','finished','physics'].includes(this.transfer.phase)){
      this.cancelled=reason;this.transfer.cancel();return
    }
    for(const pair of this.pairs)pair.drop(reason)
    this.transfer?.stop();this.tour?.stop()
    if(!dispose&&this.members.some(w=>w.handle?.occupied)){
      this.cancelled=reason
      return
    }
    const committed=this.state!=='proposed'
    this.reason=reason;this.state='ended';this.revision++
    this.abort.abort()
    if(committed)this.project(this.members,false)
    for(const w of [...this.members].reverse()){
      this.release(w,reason)
      if(!this.pinned)this.system.voices.releaseReplies?.(this.conversation.producer,w.id)
    }
    this.system.retire(this)
    this.emit('ended',undefined,reason)
  }
  envelope(w:Walker){
    return this.transfer?.loaded&&this.transfer.a===w?this.transfer.radius:w.radius
  }
  speed(w:Walker){
    if(w.held||this.system.ctx.people.hold===w.city&&!w.handle?.occupied)return 0
    const {x,y,z}=w.g
    const feel=this.pinned?undefined:this.system.ground?.at({x,y,z,body:w.body,time:this.elapsed,moving:true})
    if(feel&&!feel.ready&&!w.handle?.occupied)return 0
    const speed=Math.min(this.transfer?.loaded&&this.transfer.a===w?1.1:1.6,w.profile.pace??1.33,w.owner.pace(),this.track.at(w.s).edge.limit??Infinity,feel?.cap??Infinity)
    return Number.isFinite(speed)?Math.max(0,speed):0
  }
  move(w:Walker,s:number,r:number,dt:number,part=0){
    const {nav,ctx}=this.system,p=this.track.point(s,r),a=w.g
    const d=delta(a,p)
    if(d<1e-10)return true
    if(d>this.speed(w)*dt+1e-7)return false
    const {edge}=this.track.at(w.s)
    const radius=this.envelope(w)
    this.checks++
    if(!nav.clearSection(edge,[a.x,a.z],[p.x,p.z],radius===w.radius?w.profile:{...w.profile,radius}))return false
    const [x,z]=ctx.physics.move(a.x,a.z,a.y,p.x-a.x,p.z-a.z)
    if(Math.hypot(x-p.x,z-p.z)>1e-7)return false
    if(Math.abs(a.y-ctx.player.y)<1.74&&sweep(a,p,ctx.player)<radius+.39)return false
    for(const other of this.members){
      if(other===w||this.transfer?.loaded&&this.transfer.b===other)continue
      const gap=sweep(a,p,other.previous,other.g)-radius-this.envelope(other)
      if(gap< -1e-8)return false
      this.minGap=Math.min(this.minGap,gap)
    }
    if(!this.pinned)for(const other of ctx.people.selected){
      if(this.members.some(m=>m.city===other.id)||Math.abs(a.y-other.y)>1.74)continue
      if(sweep(a,p,this.prior.get(other.id)??other,other)<radius+.3)return false
    }
    if(this.obstacle&&sweep(a,p,this.track.point(this.obstacle.s,this.obstacle.r))<radius+this.obstacle.radius)return false
    const h=w.handle
    if(h&&this.gate&&w.s>=this.gate.start-1e-9){
      const before=h.occupied
      if(!nav.advance(h,{...p,support:edge.support,tick:this.tick+part/100,generation:h.generation,revision:h.revision,time:this.elapsed}))return false
      if(!before&&h.occupied)this.emit('entered',w.id)
      if(before&&!h.occupied){w.cleared=true;this.emit('cleared',w.id)}
    }
    this.maxSpeed=Math.max(this.maxSpeed,d/dt)
    this.maxSide=Math.max(this.maxSide,Math.abs(r-w.r)/dt)
    a.a=Math.atan2(a.x-p.x,a.z-p.z)
    const span=this.tour?.phase==='back'&&w.id===this.leader?1.1:
      this.transfer?.loaded&&this.transfer.a===w?1.32:w.dependentOn&&w.radius<=.22?.82:1.62
    a.x=p.x;a.z=p.z;a.y=nav.height(edge,[p.x,p.z]);a.phase+=d*2*Math.PI/span;a.moving=1
    w.r=r;w.s=s
    return true
  }
  street(dt:number){
    const {start,end}=this.gate!,{nav}=this.system
    for(const [i,w] of this.members.entries()){
      const h=w.handle!,previous=this.members[i-1]
      if(this.cancelled&&!h?.occupied)continue
      let target=end+this.exitOffset(i)
      if(!w.cleared&&!h.occupied){
        if([...this.system.dormant.values()].some(row=>row.cursors.some(c=>c.gate===this.gate!.id)))continue
        const queue=previous&&!previous.cleared?Math.min(start-1,previous.s-pitch(w.radius,previous.radius)):start-1
        if(previous&&!previous.cleared||nav.next(h,h.pose,this.elapsed).action!=='follow'){
          if(w.s>=start-1e-9)target=start
          else target=queue
        }
      }
      let budget=this.speed(w)*dt,part=0
      while(budget>1e-9&&target>w.s+1e-9){
        const e=this.track.at(w.s)
        const next=Math.min(e.end,w.s+budget,target)
        const distance=next-w.s
        if(distance<1e-10||!this.move(w,next,0,dt,part++))break
        budget-=distance
      }
    }
    if(this.cancelled&&!this.members.some(w=>w.handle?.occupied))this.end(this.cancelled)
    else if(this.members.every((w,i)=>w.cleared&&w.s>=end+this.exitOffset(i)-1e-8)){
      this.stateTo('regrouping');this.emit('together')
      for(const w of this.members)this.emit('arrived',w.id)
      this.end('crossed')
    }
  }
  // Convert the closest live obstruction to the local frame of its own
  // section. Keep the accepted join fixed while a moving obstacle passes.
  obstruction(front:number,preview:number){
    if(this.pinned||this.obstacle)return this.obstacle
    const {ctx}=this.system
    let result:Obstacle|undefined
    const consider=(body:Point&{y:number},radius:number)=>{
      if(Math.abs(body.y-this.members[0].g.y)>1.74)return
      for(const {start,end,fx,fz,edge} of this.track.parts){
        if(end<front||start>preview||edge.gate)continue
        const x=body.x-edge.a[0],z=body.z-edge.a[1]
        const s=start+x*fx+z*fz,r=z*fx-x*fz
        if(s<Math.max(front,start)||s>Math.min(end,preview)||result&&s>=result.s)continue
        if(!this.members.some(w=>!w.g.carried&&Math.abs(r-w.slot.r)<radius+this.envelope(w)+.1))continue
        result={s,r,radius}
      }
    }
    consider(ctx.player,.39)
    for(const actor of ctx.people.selected)if(!this.members.some(w=>w.city===actor.id))consider(actor,.3)
    return result
  }
  walk(dt:number,roster=this.members){
    const radii=roster.map(w=>this.envelope(w))
    const front=Math.max(...roster.map(w=>w.s)),rear=Math.min(...roster.map(w=>w.s-this.envelope(w)))
    const preview=front+Math.max(6,radii.reduce((a,r)=>a+Math.max(1,2*r+.2),0))
    const width=this.track.width(rear,preview,this.strips)
    let slots=layout(radii,width)
    if(this.tour&&slots.length)slots=file(roster)
    for(const pair of this.pairs)if(pair.near){
      const i=roster.indexOf(pair.a),left=slots[i],right=slots[i+1]
      if(!left||!right||left.row!==right.row){
        pair.retry=true;pair.pauseUntil=this.time+16/30;pair.drop('ground');return
      }
      const mid=(left.r+right.r)/2,half=Math.max(.7,pair.a.radius+pair.b.radius+.1)/2
      left.r=mid-half;right.r=mid+half;left.back=right.back=Math.min(left.back,right.back)
    }
    const o=this.obstruction(front,preview)
    if(o&&o.s>=rear&&o.s<=preview&&this.join===undefined){
      const lines=bypass(width,o,radii,slots)
      const join=o.s+o.radius+1
      if(lines.length&&join<=this.track.end&&lines.every(({r},i)=>{
        const w=roster[i],a=this.track.point(w.s,r),b=this.track.point(join,r)
        return this.system.nav.clearSection(this.track.at(w.s).edge,[a.x,a.z],[b.x,b.z],w.profile)
      })){
        this.join=o.s+o.radius+1
        slots=lines.map((line,i)=>{
          roster[i].branch=line.side
          return {row:line.rank,r:line.r,back:line.rank*Math.max(1,2*Math.max(...radii)+.2)}
        })
        this.emit('branch')
      }else slots=[]
    }else if(this.join!==undefined&&front<this.join-1e-8)slots=roster.map(w=>w.slot)
    if(!slots.length){this.stateTo('suspended');this.clearTime=0;return}
    if(this.state==='suspended')this.stateTo('moving')
    const expanding=slots.some((slot,i)=>slot.row<roster[i].slot.row)||this.join!==undefined&&front>=this.join-1e-8
    if(expanding){
      this.clearTime+=dt
      if(this.clearTime<.267||this.join!==undefined&&roster.some(w=>w.s<this.join!-w.slot.back-1e-8)){
        slots=roster.map(w=>w.slot)
      }else{
        this.join=undefined
        for(const w of roster)w.branch=undefined
        this.stateTo('regrouping')
      }
    }else this.clearTime=0
    // Opening a row removes deliberate offsets. Hold the leading line while
    // the rear walks up, never spend a stored distance in one update.
    const narrowing=slots.some((slot,i)=>slot.row>roster[i].slot.row)
    if(narrowing)this.emit('file')
    roster.forEach((w,i)=>w.slot=slots[i])
    const lag=()=>Math.max(...roster.map(w=>w.lag=Math.max(0,front-w.slot.back-w.s)))
    if(lag()>=1.5-1e-10&&!this.waiting){this.waiting=true;this.stateTo('yielding');this.emit('waiting')}
    const pace=Math.min(...roster.map(w=>w.held?w.profile.pace??1.33:this.speed(w)))
    // While compressing, the queued walker spends part of each step on
    // lateral correction. Let the front give back that lost distance.
    const closing=Math.max(0,...roster.map(w=>w.held?0:w.lag))
    const stride=pace*dt-Math.min(closing,pace*dt*.25)
    const lead=this.waiting?front:Math.min(front+stride,this.track.end,this.join??Infinity)
    for(const [i,w] of roster.entries()){
      const {r,back,row}=w.slot
      const speed=this.speed(w)
      const budget=Math.min(speed,w.lag>1e-9?1.6:pace)*dt
      const dx=clamp(r-w.r,Math.min(.6*dt,budget))
      let target=Math.max(w.s,lead-back)
      if(row>0){
        const prior=roster.slice(0,i).filter(q=>q.slot.row===row-1&&(w.branch===undefined||w.branch===q.branch))
        if(prior.some(q=>q.s-w.s<pitch(this.envelope(w),this.envelope(q))-1e-8&&Math.abs(w.r-r)>1e-8))continue
      }
      if(this.state==='regrouping'&&roster.some(q=>q.lag>1e-8))target=Math.max(w.s,front-back)
      const ds=Math.sqrt(Math.max(0,budget*budget-dx*dx))
      const next=Math.min(target,w.s+ds,this.track.at(w.s).end)
      this.move(w,next,w.r+dx,dt)
    }
    const progress=Math.max(...roster.map(w=>w.s))
    const gap=Math.max(...roster.map(w=>w.lag=Math.max(0,progress-w.slot.back-w.s)))
    if(!this.waiting&&gap>=1.5-1e-10){this.waiting=true;this.stateTo('yielding');this.emit('waiting')}
    if((this.waiting||this.state==='regrouping')&&gap<=(this.waiting ? .35 : 1e-8)+1e-9&&roster.every(w=>Math.abs(w.r-w.slot.r)<1e-8)){
      this.waiting=false;this.emit('together');this.stateTo('moving')
    }
    if(!this.pinned){
      this.prior.clear()
      for(const actor of this.system.ctx.people.selected)this.prior.set(actor.id,{x:actor.x,z:actor.z})
    }
    const moved=roster.reduce((total,w)=>total+w.s,0)
    if(moved>this.lastProgress+1e-6||roster.some(w=>w.held)||!this.waiting)this.stationary=0
    else{
      this.stationary+=dt
      if(this.stationary>=15&&this.stationary-dt<15)this.emit('check-in')
      if(this.stationary>=60&&!roster.some(w=>w.dependentOn)&&!this.manifest.booking)this.end('separated')
    }
    this.lastProgress=moved
    if(roster.every(w=>w.s>=this.track.end-w.slot.back-1e-8)){
      for(const w of roster)this.emit('arrived',w.id)
      this.end('arrived')
    }
  }
  step(dt:number,elapsed:number){
    if(dt<=0||this.state==='ended'||this.state==='proposed')return
    this.tick++;this.elapsed=elapsed
    for(const w of this.members){
      w.body=w.owner.body()
      if(!w.body||!w.owner.free()||this.system.people.forBody(w.body)!==w.id||this.system.people.get(w.id)?.death!==undefined||
        this.system.ctx.people.guidance.get(w.city)!==w.g||w.body.body?.controlled||
        this.system.ctx.people.encounters.active.has(w.city)||(this.system.ctx.people.flee.get(w.city)??0)>elapsed){
        if(this.transfer?.loaded)this.transfer.handoff()
        // An unavailable rig cannot play a return animation. Its original
        // support still owns it before lift, otherwise handoff owns both.
        this.end('interrupted',!!this.transfer)
        if(!this.cancelled||this.transfer)return
      }
    }
    this.lastDt=dt
    for(const w of this.members){
      w.previousY=w.g.y;w.previous={x:w.g.x,z:w.g.z};w.g.moving=0
    }
    if(this.tick===1&&!this.transfer&&!this.pairs.length)this.offer(this.manifest.contact)
    if(this.tour){
      const pass=this.tour.step(dt)
      this.time+=dt
      if(pass)this.walk(dt)
      return
    }
    if(this.transfer?.phase==='finished'&&this.transfer.b.nonWalker){this.stateTo('suspended');this.time+=dt;return}
    if(this.transfer&&this.transfer.phase!=='finished'){
      this.conversation.stop()
      this.time+=dt
      this.transfer.step(dt)
      return
    }
    const hold=this.pairs.map(pair=>pair.before()).some(Boolean)
    if(!this.gate&&this.state==='moving'&&!this.members.some(w=>this.system.ctx.people.hold===w.city))this.conversation.step(this.time,this.members,this.draw)
    else this.conversation.stop()
    this.time+=dt
    if(this.gate)this.street(dt)
    else if(!hold)this.walk(dt)
    for(const pair of this.pairs)pair.after()
  }
  read(){
    const c=this.conversation
    const turn=c.started&&c.pair?freeze({speaker:c.pair[c.turn].id,listener:c.pair[1-c.turn].id,age:this.time-c.start}):undefined
    const t=this.tour,h=this.transfer
    const tour=t&&freeze({phase:t.phase,progress:t.progress,toes:t.toes,dots:freeze([...t.dots])})
    const transfer=h&&freeze({phase:h.phase,loaded:h.loaded,radius:h.radius,fit:freeze([...h.fit]),rise:h.rise})
    const contacts=freeze(this.pairs.map(pair=>freeze({phase:pair.phase,a:pair.a.id,b:pair.b.id,
      fits:freeze(pair.layers?.map(l=>freeze({status:l.results[0]?.status,position:l.results[0]?.position,angle:l.results[0]?.angle}))??[])})))
    return freeze({tour,transfer,contacts,turn,id:this.id,leader:this.leader,generation:this.generation,revision:this.revision,state:this.state,
      reason:this.reason,time:this.time,join:this.join,members:freeze(this.members.map(w=>freeze({
        id:w.id,s:w.s,r:w.r,lag:w.lag,branch:w.branch,slot:w.g.carried?undefined:freeze({...w.slot}),
        radius:this.envelope(w),carriedBy:w.g.carried?h?.a.id:undefined,x:w.g.x,y:w.g.y,z:w.g.z,a:w.g.a,
        support:this.track.at(w.s).edge.support,gate:w.handle?.occupied,cleared:w.cleared,phase:w.g.phase,moving:w.g.moving})))})
  }
}

export class WalkGroups{
  owners=new Map<string,MovementOwner>()
  active=new Map<string,Party>()
  private receipts=new Map<string,{payload:string,receipt:Receipt}>()
  private listeners=new Map<string,Set<Listener>>()
  private latest=new Map<string,ReturnType<Party['read']>>()
  private serial=0
  world=0
  dormant=new Map<string,Cursor>()
  aliases=new Map<string,number>()
  departures=new Set<string>()
  sizeOrdinals=new Map<string,number>()
  completed=new Map<string,string>()
  private decisions=new Map<string,{source:string,reason:string}>()
  note(key:string,source:string,reason:string){
    this.decisions.set(key,{source,reason})
    if(this.decisions.size>128)this.decisions.delete(this.decisions.keys().next().value!)
  }
  history(){return detached([...this.decisions])}
  private closed=false
  private retrying=new Set<string>()
  private returns=new Returns()
  readonly ctx:Context
  readonly nav:Navigation
  readonly people:Residents
  readonly voices:Voices
  readonly ground?:GroundMaterials
  constructor(ctx:Context,nav:Navigation,people:Residents,voices:Voices,ground?:GroundMaterials){
    this.ground=ground
    this.ctx=ctx;this.nav=nav;this.people=people;this.voices=voices
  }
  private bookings=new Set<()=>boolean>()
  depart(owner:string,serial:number,instant:number,trips:OfferedTrip[],dismissed?:number){
    return planTrips(this,owner,serial,instant,trips,dismissed)
  }
  registerBookings(active:()=>boolean){
    this.bookings.add(active)
    return ()=>this.bookings.delete(active)
  }
  hasBookings(){
    return [...this.bookings].some(read=>read())||[...this.active.values()].some(p=>p.manifest.booking&&!p.manifest.evidence.startsWith('inferred'))
  }
  checkpoint(){if(!this.closed)this.ctx.checkpoint?.()}
  save():Save{
    const parties=[...this.dormant.values()]
    for(const p of this.active.values())if(p.state!=='proposed'&&!p.restoring)parties.push(cursor(p))
    const live=new Set(parties.map(p=>p.id))
    const receipts=[...this.receipts].flatMap(([id,{payload,receipt}])=>live.has(id)||this.completed.has(id)?
      [{id,payload,generation:receipt.generation,reason:this.completed.get(id)}]:[])
    return detached({serial:this.serial,world:this.world,parties,receipts,aliases:[...this.aliases],departures:[...this.departures],sizeOrdinals:[...this.sizeOrdinals]})
  }
  install(data:unknown){
    if(!accepts(data)||this.active.size||this.closed)throw Error('Invalid walk checkpoint')
    const d=structuredClone(data)
    this.serial=Math.max(d.serial,this.serial);this.world=d.world
    this.aliases=new Map(d.aliases);this.departures=new Set(d.departures);this.sizeOrdinals=new Map(d.sizeOrdinals)
    this.dormant=new Map(d.parties.map(p=>[p.id,p]))
    this.receipts.clear();this.completed.clear();this.latest.clear()
    for(const {id,payload,generation,reason} of d.receipts){
      if(reason!==undefined)this.completed.set(id,reason)
      this.receipts.set(id,{payload,receipt:freeze({id,generation,ready:Promise.resolve(reason===undefined)})})
    }
  }
  matches(row:Cursor){
    if(row.manifest.members.length===1)return this.people.get(row.manifest.members[0].id)?.death===undefined
    const roster=this.people.members(row.id)
    return roster.length===row.manifest.members.length&&row.manifest.members.every(w=>{
      const fact=this.people.fact(w.id,provider,row.id) as {leader:string,revision:number}|undefined
      return roster.includes(w.id)&&fact?.leader===row.manifest.leader&&fact?.revision===row.revision&&
        this.people.get(w.id)?.death===undefined
    })
  }
  detach(p:Party){
    this.active.delete(p.id);p.restoring=true;p.abort.abort();p.conversation.stop()
    p.tour?.stop();p.transfer?.stop()
    for(const pair of p.pairs)pair.drop('finished')
    for(const w of p.members.slice().reverse()){
      if(w.handle&&!w.handle.abort.signal.aborted)this.nav.cancel(w.handle)
      if(this.ctx.people.guidance.get(w.city)===w.g)this.ctx.people.guidance.delete(w.city)
    }
    p.state='ended'
  }
  stream(id:string){
    const p=this.active.get(id)
    if(!p||p.state==='proposed'||p.members.some(w=>w.handle?.occupied))return false
    this.dormant.set(id,cursor(p));this.latest.set(id,p.read());this.detach(p)
    if(!p.pinned)this.checkpoint()
    return true
  }
  async resume(id:string,pinned=false){
    const row=this.dormant.get(id)
    if(!row||this.closed||this.active.has(id)||!this.matches(row)||this.retrying.has(id)||
      row.manifest.members.some(w=>!this.owners.get(w.id)?.free()))return
    this.retrying.add(id)
    const copy=structuredClone(row)
    for(const w of copy.manifest.members){
      const consent=this.owners.get(w.id)?.consent?.()
      if(consent?.walk===false){this.retrying.delete(id);this.stop(id,'withdrawn');return}
      for(const action of ['hands','talk','carry'] as const)if(consent?.[action]===false)w[action]=false
    }
    const p=new Party(this,id,++this.serial,copy.manifest)
    p.pinned=pinned;this.active.set(id,p)
    try{
      await p.assemble(copy)
      p.abort.signal.throwIfAborted()
      this.dormant.delete(id)
      const record=this.receipts.get(id)!
      record.receipt=freeze({id,generation:p.generation,ready:Promise.resolve(true)})
      return p
    }catch{
      if(this.active.get(id)===p)this.detach(p)
    }finally{this.retrying.delete(id)}
  }
  childModel(signal:AbortSignal){return childModel(signal)}
  private model?:ReturnType<typeof childModel>
  private fitted=new Map<number,{role:number,palette:number,fitted:true}>()
  // Install once before selecting the city slot. Both the primary and
  // overflow pools ask Crowd for this same model and its physical scale.
  async fitChild(city:number,id:string){
    const {people,ctx}=this,crowd=ctx.people,row=people.get(id)
    const available=()=>people.resolve('city',city)===id&&!crowd.uniforms.has(city)&&
      !crowd.selected.some(w=>w.id===city)&&!crowd.guidance.has(city)
    if(!row||row.age!==4||!available())throw Error('Unavailable child slot')
    const model=await (this.model??=childModel(ctx.signal).catch(error=>{this.model=undefined;throw error}))
    ctx.signal.throwIfAborted()
    if(!available())throw Error('Lost child slot')
    const role=crowd.models.includes(model)?crowd.models.indexOf(model):crowd.models.push(model)-1
    const outfit={role,palette:Number(row.appearance.palette??0),fitted:true as const}
    crowd.uniforms.set(city,outfit);this.fitted.set(city,outfit)
    return ()=>{if(crowd.uniforms.get(city)===outfit){crowd.uniforms.delete(city);this.fitted.delete(city)}}
  }
  contact(id:string,action:'hands'|'carry'|'lower'|'cancel'){
    const p=this.active.get(id)
    if(!p||p.state==='proposed')return false
    if(action==='lower')p.transfer?.lower()
    else if(action==='cancel'){
      p.transfer?.cancel()
      for(const pair of p.pairs)pair.drop('cancel')
    }else p.offer(action)
    return true
  }
  reserve(id:string,strips:Strip[]){
    const p=this.active.get(id)
    if(!p||strips.some(s=>![s.from,s.to,s.width].every(Number.isFinite)||s.to<s.from||s.width<0))return false
    p.strips=structuredClone(strips)
    return true
  }
  // A trip provider opts in a willing, currently bound ambient walker.
  // The second seeded walk is never treated as evidence of companionship.
  registerStroll(city:number,available:()=>boolean){
    const {ctx,people}=this,crowd=ctx.people
    const current=()=>crowd.selected.find(r=>r.id===city)
    const route=current()?.route,id=people.resolve('city',city)
    if(!route||!id||crowd.dogs.routes.has(route)||crowd.guidance.has(city))throw Error('Busy route')
    return this.register(id,{
      body:()=>current()?.actor?.person,pace:()=>route.speed,
      free:()=>available()&&!route.absent&&!current()?.evacuating&&!current()?.seat,
      release:(g,reason)=>{if(reason!=='disposed')this.returns.handoff(route,g,ctx)}
    })
  }
  register(id:string,owner:MovementOwner){
    if(this.closed||this.owners.has(id))throw Error('Duplicate movement owner')
    this.owners.set(id,owner)
    return ()=>{if(this.owners.get(id)===owner)this.owners.delete(id)}
  }
  request(owner:string,serial:number,manifest:Manifest){
    if(this.closed)throw Error('Disposed')
    const id=JSON.stringify([owner,serial]),payload=JSON.stringify(manifest),old=this.receipts.get(id)
    if(old){
      if(payload!==old.payload)throw Error('Changed serial')
      return old.receipt
    }
    const {members,leader,evidence,topic}=manifest,ids=new Set(members.map(m=>m.id))
    if(!Number.isFinite(manifest.departure)||!owner||!Number.isSafeInteger(serial)||serial<1||!evidence||members.length<(owner.startsWith('dismiss/')?1:2)||
       members.length>(topic==='tour'&&manifest.booking?7:6)||ids.size!==members.length||
       new Set(members.map(w=>w.city)).size!==members.length||leader&&!ids.has(leader))throw Error('Invalid party')
    for(const m of members){
      const p=this.people.get(m.id)
      if(!p||p.death!==undefined||![m.s,m.r,m.profile.pace??1.33,m.profile.radius??.3].every(Number.isFinite)||
        (m.profile.radius??.3)<=0||(m.profile.pace??1.33)<0||!Number.isSafeInteger(m.city)||!m.walk||!m.available||m.id==='player'||m.profile.mode!=='walk'||
        m.dependentOn&&(!ids.has(m.dependentOn)||m.dependentOn===m.id)||!this.owners.get(m.id)?.free()||
        [...this.dormant.values()].some(row=>row.manifest.members.some(w=>w.id===m.id))||this.forMember(m.id)||this.ctx.people.guidance.has(m.city)&&this.ctx.people.guidance.get(m.city)!==this.owners.get(m.id)?.staging)throw Error('Unavailable member')
    }
    const party=new Party(this,id,++this.serial,structuredClone(manifest))
    this.active.set(id,party)
    const ready=Promise.resolve().then(()=>party.assemble()).catch(error=>{
      if(this.active.get(id)===party)party.end(String(error))
      return false
    })
    const receipt=freeze({id,generation:party.generation,ready})
    this.receipts.set(id,{payload,receipt})
    return receipt
  }
  amend(id:string,revision:number,change:Change){
    const party=this.active.get(id),w=party?.members.find(m=>m.id===change.member)
    if(!party||!w||party.revision!==revision)return false
    if(change.hands!==undefined){
      w.hands=change.hands
      if(!w.hands)for(const pair of party.pairs)if(pair.a===w||pair.b===w)pair.drop('withdrawn')
    }
    if(change.carry!==undefined){
      w.carry=change.carry
      if(!w.carry)party.transfer?.cancel()
    }
    if(change.talk!==undefined)w.talk=change.talk
    if(change.held!==undefined&&!w.handle?.occupied)w.held=change.held
    if(!w.talk||w.held)party.conversation.stop()
    party.revision++;party.project(party.members,true);party.emit('amended',w.id);if(!party.pinned)this.checkpoint()
    return true
  }
  leave(id:string,member:string,reason:string){
    const row=this.dormant.get(id)
    if(row?.manifest.members.some(w=>w.id===member)){this.stop(id,reason);return true}
    const p=this.active.get(id),w=p?.members.find(m=>m.id===member)
    if(!p||!w)return false
    if(p.members.length<=2||p.gate||p.members.some(m=>m.dependentOn===member)||w.dependentOn)p.end(reason)
    else{
      p.conversation.stop();p.revision++
      p.pairs=p.pairs.filter(pair=>{
        if(pair.a!==w&&pair.b!==w)return true
        pair.drop(reason);return false
      })
      if(p.tour&&member===p.leader){p.tour.stop();p.tour.phase='handover';p.stateTo('suspended');p.emit('replacement',member)}
      p.members.splice(p.members.indexOf(w),1)
      if(!p.tour&&p.leader===member)p.leader=p.members.map(m=>m.id).sort()[0]
      p.project([...p.members,w],true,w)
      p.release(w,reason);p.emit('left',member,reason);if(!p.pinned)this.checkpoint()
    }
    return true
  }
  stop(id:string,reason:string){
    const row=this.dormant.get(id)
    if(!row){this.active.get(id)?.end(reason);return}
    // A carried dependent and a live gate need the owner's safe handoff.
    if(row.carry||row.cursors.some(w=>w.gate)){row.cancelled=reason;this.checkpoint();return}
    const p=this.active.get(id)
    if(p)this.detach(p)
    const changes=row.manifest.members.filter(w=>this.people.fact(w.id,provider,id)).map(w=>(
      {kind:'fact' as const,id:w.id,provider,key:id,version:1,value:null}))
    if(changes.length){
      const revisions=Object.fromEntries(changes.map(w=>[w.id,this.people.get(w.id)!.revision]))
      if(this.people.commit(provider,this.people.serial(provider)+1,revisions,changes).status!=='committed')return
    }
    this.completed.set(id,reason);this.dormant.delete(id);this.latest.delete(id)
    this.checkpoint()
    this.publish({id,reason,event:'ended',revision:row.revision+1,time:row.time,tick:row.tick})
  }
  read(id:string){return this.active.get(id)?.read()??this.latest.get(id)}
  forMember(person:string){
    for(const p of this.active.values())if(p.manifest.members.some(m=>m.id===person)&&(p.state==='proposed'||p.members.some(m=>m.id===person)))return p.read()
  }
  occupied(support:string,interval:readonly [number,number]){
    return [...this.active.values()].flatMap(p=>p.read().members.filter(w=>!w.carriedBy&&w.support===support&&w.s+w.radius>=interval[0]&&w.s-w.radius<=interval[1]))
  }
  on(event:string,fn:Listener){
    const set=this.listeners.get(event)??new Set()
    set.add(fn);this.listeners.set(event,set)
    return ()=>set.delete(fn)
  }
  publish(e:Event){
    for(const name of [e.event,'*'])for(const fn of this.listeners.get(name)??[])fn(e)
  }
  retire(p:Party){
    this.active.delete(p.id);this.latest.set(p.id,p.read());this.completed.set(p.id,p.reason)
    if(!p.pinned)this.checkpoint()
  }
  stats(){return {groups:this.active.size,owners:this.owners.size,listeners:[...this.listeners.values()].reduce((n,s)=>n+s.size,0)}}
  update(dt:number,elapsed:number){
    this.returns.update(this.ctx,this.nav,dt,elapsed)
    for(const p of this.active.values())if(!p.pinned)p.step(dt,elapsed)
  }
  dispose(){
    this.closed=true
    for(const p of this.active.values())this.detach(p)
    this.dormant.clear();this.completed.clear();this.decisions.clear();this.sizeOrdinals.clear()
    this.returns.dispose(this.ctx)
    const crowd=this.ctx.people
    for(const [city,outfit] of this.fitted)if(crowd.uniforms.get(city)===outfit)crowd.uniforms.delete(city)
    this.fitted.clear()
    void this.model?.then(model=>{
      if(crowd.models.at(-1)===model)crowd.models.pop()
      model.traverse(o=>{
        if(o instanceof SkinnedMesh){o.skeleton.dispose();o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}
      })
    },()=>{})
    this.bookings.clear();this.listeners.clear();this.owners.clear();this.receipts.clear();this.latest.clear()
  }
}
