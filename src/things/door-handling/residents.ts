import {Vector3 as V} from 'three'
import {local} from '../../geo.ts'
import {intersects,clear} from '../interaction-arbitration/geometry.ts'
import {stopLayer,type Layer} from '../character-animation/layers.ts'
import {Encounters,type Fact,type Reaction,type Passage} from './encounters.ts'
import {choose,follow,platePoint,reachLayer,retract,type Choice} from './hand.ts'
import {gesture} from './response.ts'
import {owner,width,type Leaf,type Volume} from './hinge.ts'
import type {Visitor} from './card.ts'
import type {Mount} from './mounts.ts'
import type {DoorWorld} from './world.ts'

export type Traveller=Visitor&{
  route?:string,urgent?:boolean,talking?:boolean,blind?:boolean,wait?:boolean,denied?:(reason:string)=>void,
  step?:(x:number,z:number)=>void
}
type Grip={actor:string,leaf:Leaf,layer:Layer,choice:Choice,start:number,holding?:number,committed:boolean,serial:number}
type Decision={since:number,route:string,failed?:string,passed?:boolean}
const volume=(p:Visitor):Volume=>({x:p.x,y:p.y,z:p.z,r:.30,h:1.74,id:p.id})
const distance=(a:Visitor,b:Visitor)=>Math.hypot(a.x-b.x,a.z-b.z)
export class Residents {
  approaching=new Map<string,Mount>()
  present=new Map<string,Traveller>()
  private registered=new Map<string,Traveller>()
  private decisions=new Map<string,Decision>()
  private serial=0
  private previous=0
  grip?:Grip
  private world:DoorWorld
  history=new Encounters((f,k)=>this.react(f,k))
  constructor(w:DoorWorld){this.world=w}
  enlist(actor:Traveller){
    if(!actor.id||actor.id==='player'||this.registered.has(actor.id))throw Error('Invalid resident')
    this.registered.set(actor.id,actor)
    return ()=>{
      if(this.registered.get(actor.id)!==actor)return
      this.registered.delete(actor.id);this.present.delete(actor.id)
      this.history.reset(actor.id);this.decisions.delete(actor.id)
      if(this.grip?.actor===actor.id)this.release()
    }
  }
  registeredActor(id:string){return this.registered.has(id)}
  volumes(){return [...this.registered.values()].map(volume)}
  private find(id:string){return id==='player'?this.world.admission.player():this.present.get(id)}
  private sees(a:Traveller,b:Visitor){
    if(a.blind||Math.abs(a.y-b.y)>.30||(b.x-a.x)*Math.sin(a.heading)+(b.z-a.z)*Math.cos(a.heading)>1e-8)return false
    const phys=this.world.ctx.physics
    const from=a.body.bones.Head.getWorldPosition(new V()),to=b.body.bones.Head.getWorldPosition(new V())
    // Perception sees through clear panes. Physical hand sweeps do not.
    for(const grid of [phys.walls,phys.sight,phys.headers,phys.closure,phys.furniture,phys.parcels]){
      if(!grid)continue
      for(const wall of grid.grid.around(a.x,a.z,distance(a,b)))if(intersects(from,to,wall))return false
    }
    return !this.world.solver.ray(from.toArray(),to.toArray(),{actors:false,sensors:false,
      test:(h,part)=>h.owner!==owner&&h.owner!=='world'&&part!=='glass'})[0]
  }
  private react(f:Fact,kind:Reaction){
    const w=this.world,p=this.present.get(f.resident),other=this.find(f.operator)
    if(!p||!other)return
    const performed=!p.urgent&&!p.talking&&gesture(p,other,kind,owner+'/'+kind+'/'+f.incident)
    let retreat=0
    if(performed&&kind==='guarded'&&p.step){
      const d=distance(p,other),phys=w.ctx.physics
      const dx=(p.x-other.x)*.30/(d||1),dz=(p.z-other.z)*.30/(d||1)
      const [x,z]=phys.move(p.x,p.z,p.y,dx,dz)
      if(Math.hypot(x-p.x,z-p.z)>=.30-1e-6&&Math.abs(phys.height(x,z)-p.y)<=.30&&
        ![...this.present.values()].some(a=>a!==p&&Math.hypot(a.x-x,a.z-z)<.60)){
        p.step(x,z);retreat=.30
      }
    }
    if(kind==='flinch')p.wait=true
    w.emit('noticed',{key:f.portal,q:0,revision:f.incident},{...f,kind,performed,retreat})
    w.ctx.checkpoint()
  }
  leave(){
    this.release()
    const changed=[...this.history.facts.values()].some(f=>!f.separated)
    this.history.separate()
    if(changed&&!this.world.ctx.signal.aborted)this.world.ctx.checkpoint()
    this.present.clear();this.registered.clear();this.decisions.clear()
  }
  private group(p:Pick<Traveller,'id'|'x'|'y'|'z'>){
    const chosen=this.approaching.get(p.id)
    if(chosen?.live)return chosen.leaves
    const w=this.world,near=w.district.closest(p)
    if(!w.leaves.length)return near
    if(!near.length)return w.leaves
    const distance=(l:Leaf)=>Math.hypot(p.x-l.at.x,p.z-l.at.z)
    return distance(near[0])<distance(w.leaves[0])?near:w.leaves
  }
  private passage(p:Traveller,leaves=this.group(p)):Passage{
    const w=this.world,at=leaves[0].at,half=leaves[0].bankWidth/2
    const [u,v]=local(0,0,-at.yaw,p.x-at.x,p.z-at.z)
    const [x,z]=local(at.x,at.z,at.yaw,u,0)
    const connected=Math.abs(p.y-at.y)<=.30&&Math.abs(w.ctx.physics.height(p.x,p.z)-at.y)<=.30
    const clear=Math.abs(u)+.30<half&&leaves.every(l=>l.distance({...volume(p),x,z})>0)
    return {id:p.id,route:p.route??'',u,v,r:.30,clear,connected,half}
  }
  close(leaf:Leaf,speed:number,contact?:string){
    const actor=leaf.operator
    if(!actor||!this.present.size)return
    const other=this.find(actor)
    if(!other)return
    for(const p of this.present.values())if(p.route&&p!==other&&this.group(p).includes(leaf)){
      this.history.close(this.passage(p),actor,leaf.key,speed,this.sees(p,other),contact===p.id,this.world.ctx.clock.current().minute)
    }
  }
  begin(p:Traveller,leaf:Leaf,plate=false,preheld=false){
    const w=this.world
    if(this.grip||w.attempt||!leaf.enabled||p.urgent&&preheld)return false
    const lens=p.body.bones.Head.getWorldPosition(new V())
    const side=Math.sign(new V(p.x-leaf.pivot[0],0,p.z-leaf.pivot[1]).dot(leaf.normal()))
    const aim=plate?platePoint(leaf):leaf.grip(side)
    if(!plate&&!leaf.ordinary)aim.y=leaf.at.y+1.07
    if(!clear(w.ctx.physics,lens,aim))return false
    const fit=choose(w.ctx,leaf,{lens,ray:aim.clone().sub(lens).normalize()},plate,p)
    if(!fit)return false
    const serial=++this.serial,age=preheld?.30:0
    const layer=reachLayer(w.ctx,leaf,fit.choice,owner+'/resident/'+serial,()=>w.plate?.depth??0,p,age)
    if(!layer)return false
    this.grip={actor:p.id,leaf,layer,choice:fit.choice,serial,start:w.ctx.player.elapsed-age,committed:false}
    w.emit('begin',leaf,{actor:p.id,serial,part:fit.choice.part})
    return true
  }
  release(){
    const a=this.grip
    if(!a)return
    this.grip=undefined
    const w=this.world,l=a.leaf
    if(a.choice.part==='plate')w.plate?.release(w.ctx.player.elapsed)
    if(a.committed&&l.operator===a.actor&&l.motion==='held')l.release()
    if(a.committed&&l.motion==='stroke')l.motion='coast'
    const p=this.present.get(a.actor)
    if(p)retract(a.layer,p.time)
    else stopLayer(a.layer,'release')
    if(a.committed)w.emit('released',l,{actor:a.actor,serial:a.serial})
  }
  prepare(){
    const a=this.grip
    if(a?.choice.part==='plate')this.world.plate?.press(this.world.ctx.player.elapsed-a.start)
  }
  private handle(a:Grip){
    const {actor,serial,leaf:l,choice:c,layer}=a,w=this.world,t=w.ctx.player.elapsed
    const p=this.present.get(actor),plate=c.part==='plate'
    if(!p||p.body!==layer.body||p.body.controlled||p.body.released||!p.free(c.arm)||!l.enabled){
      if(!a.committed)w.emit('cancel',l,{actor,serial})
      this.release();return
    }
    if(!a.committed){
      if(t-a.start<.30-1e-9)return
      const fit=layer.results[0]
      if(layer.ended||!layer.confirmed||fit?.status!=='fit'||plate&&(w.plate?.depth??0)<.002-1e-9){
        w.emit('miss',l,{actor,serial,status:fit?.status});this.deny(p,'fit');this.release();return
      }
      w.emit('contact',l,{actor,serial,status:fit.status,position:fit.position,angle:fit.angle})
      if(plate?!w.linkage?.activate():(w.district.decide(l,c.side,actor)?.locked??l.locked)&&!l.q){
        w.cue(l,plate?'dry':'rattle')
        w.emit('refusal',l,{actor,serial});this.deny(p,'locked');this.release();return
      }
      a.committed=true
      if(!plate){
        if(!l.ordinary)w.linkage?.disengage()
        l.operator=actor
        l.motion=l.q===1?'held':'stroke';l.speed=l.q===1?0:1/.48;l.revision++
      }
      w.cue(l,plate?'press':'release');w.emit('commit',l,{actor,serial})
      if(plate){this.release();return}
    }
    if(l.motion==='blocked'||layer.ended||!follow(layer)){this.release();return}
    if(l.q===1){
      const follower=[...this.present.values()].find(r=>{
        if(r===p||!r.route||this.decisions.get(r.id)?.passed)return false
        if(!this.group(r).includes(l))return false
        const pass=this.passage(r)
        return pass.connected&&Math.abs(pass.v)<=2&&Math.abs(pass.u)<=(pass.half??width)&&pass.clear&&this.sees(p,r)
      })
      if(p.urgent||!follower||a.holding!==undefined&&t-a.holding>=2-1e-9){this.release();return}
      if(a.holding===undefined){
        a.holding=t;l.motion='held';l.speed=0;l.operator=actor
        w.emit('held',l,{actor,serial})
      }
    }
  }
  private terms(p:Traveller){
    const w=this.world,pad=w.desk?.pads.find(q=>inLane(q.at,p))
    return JSON.stringify([p.route,pad?.power,pad&&w.admission.access(p.id,pad.key),pad?.q,w.linkage?.power,
      ...this.group(p).map(l=>[l.q,l.locked,w.district.decide(l,l.face,p.id)?.revision])])
  }
  private deny(p:Traveller,reason:string){
    const decision=this.decisions.get(p.id)
    if(decision)decision.failed=this.terms(p)
    p.wait=true;p.denied?.(reason)
    const cut=this.group(p)[0]??this.world.desk?.pads[0]
    if(cut)this.world.emit('reroute',cut,{actor:p.id,reason})
  }
  private approach(p:Traveller,d:Decision,queue:Set<string>){
    const w=this.world
    if(d.passed||!p.route)return
    const pad=w.desk?.pads.find(q=>inLane(q.at,p))
    if(pad){
      const [,v]=local(0,0,-pad.at.yaw,p.x-pad.at.x,p.z-pad.at.z)
      if(v<0||v>2||Math.abs(p.y-pad.at.y)>.30)return
      if(pad.q===1&&pad.grants.has(p.id)){p.wait=false;return}
      const waiting=queue.has(pad.key)
      queue.add(pad.key)
      const blocked=d.failed!==undefined&&d.failed===this.terms(p)
      p.wait=blocked||waiting||w.admission.active.has(p.id)||pad.grants.has(p.id)||v<=.98
      if(blocked||waiting||w.admission.busy(pad)||pad.grants.has(p.id))return
      if(w.admission.start(p,pad,owner+'/card/'+(++this.serial))){p.wait=true;d.failed=undefined}
      else if(v<=.99)this.deny(p,'reader unreachable')
      return
    }
    const leaves=this.group(p),leaf=leaves[0]
    if(!leaf)return
    const pass=this.passage(p)
    if(!pass.connected||Math.abs(pass.u)>(pass.half??width)||Math.abs(pass.v)>2)return
    if(pass.clear){p.wait=false;return}
    const waiting=queue.has(leaf.key)
    queue.add(leaf.key)
    const blocked=d.failed!==undefined&&d.failed===this.terms(p)
    p.wait=blocked||waiting||this.grip?.actor===p.id||Math.abs(pass.v)<=.58
    if(blocked||waiting||w.attempt||this.grip||w.linkage?.active||leaves.some(l=>l.speed!==0))return
    if(!leaf.ordinary&&w.plate?.face.getObjectByName('ControlFace')&&this.begin(p,leaf,true)||
      leaves.some(l=>l.q<.5&&this.begin(p,l))){p.wait=true;d.failed=undefined}
    else if(p.wait)this.deny(p,'no reach')
  }
  private collect(){
    const {ctx,isolated}=this.world
    const waiting=new Set<string>()
    for(const p of this.present.values())if(p.wait)waiting.add(p.id)
    this.present.clear()
    for(const p of this.registered.values())this.present.set(p.id,p)
    if(isolated)return
    const {people,player}=ctx
    const dt=Math.max(0,Math.min(.4,player.elapsed-this.previous))
    this.previous=player.elapsed
    const desk=this.world.desk
    const remembered=new Set<string>()
    for(const f of this.history.facts.values()){remembered.add(f.resident);remembered.add(f.operator)}
    for(const r of people.selected){
      const person=r.actor?.person,body=person?.body
      if(!person?.group.visible||!body||body.released||r.seat)continue
      const g=people.guidance.get(r.id),id=String(r.id),time=player.elapsed+(r.id%71)*1.9643
      if(this.registered.has(id))continue
      const nearby=this.group({id,x:r.x,y:r.y,z:r.z})[0],near=nearby?.at??desk?.pads[0].at
      if(!remembered.has(id)&&(!near||Math.hypot(r.x-near.x,r.z-near.z)>6))continue
      const urgent=!!r.evacuating||people.encounters.active.has(r.id)||(people.flee.get(r.id)??0)>player.elapsed
      const at=desk?.pads.find(pad=>inLane(pad.at,r))?.at??near
      let route=this.approaching.get(id)?.live?this.approaching.get(id)?.leaves[0].key:undefined
      if(at&&!urgent&&(g?.moving||r.route?.moving)&&Math.abs(at.y-r.y)<=.30){
        const [u,v]=local(0,0,-at.yaw,r.x-at.x,r.z-at.z)
        const angle=r.a-at.yaw,along=Math.cos(angle)
        const half=this.world.desk?1.169/2:nearby?nearby.bankWidth/2:width
        // A stroll parallel to the sill or already departing has no business
        // at this door. Retain the approach until its trailing edge passes.
        if(Math.abs(v)<=2&&Math.abs(along)>1e-5&&v/along>=-.31&&Math.abs(u-v*Math.tan(angle))<half)
          route=id+'/'+(g?'guide':'walk')+'/'+Math.sign(along)
      }
      if(route&&r.route&&!g&&waiting.has(id))r.route.time-=dt
      this.present.set(id,{id,x:r.x,y:r.y,z:r.z,heading:r.a,body,time,urgent,talking:people.hold===r.id,route,
        free:()=>!body.controlled,step:(x,z)=>{r.x=x;r.z=z;if(g){g.x=x;g.z=z}}})
    }
  }
  update(){
    const w=this.world
    if(!w.leaves.length&&!w.district.count&&!w.desk&&!this.history.facts.size&&!this.registered.size)return
    this.collect()
    for(const [id,m] of this.approaching)if(!m.live||!this.present.has(id))this.approaching.delete(id)
    const t=w.ctx.player.elapsed
    for(const [id,d] of this.decisions){
      const p=this.present.get(id)
      if(d.route!==p?.route){
        if(p)p.wait=false
        if(this.grip?.actor===id)this.release()
        const tap=w.admission.active.get(id)
        if(tap&&!tap.result)w.admission.cancel(tap,'route changed')
        this.decisions.delete(id);this.history.reset(id)
      }
    }
    const active:Traveller[]=[]
    for(const p of this.present.values())if(p.route){
      if(!this.decisions.has(p.id))this.decisions.set(p.id,{route:p.route,since:t})
      active.push(p)
    }
    if(this.grip)this.handle(this.grip)
    const queue=new Set<string>()
    active.sort((a,b)=>this.decisions.get(a.id)!.since-this.decisions.get(b.id)!.since||a.id.localeCompare(b.id))
    for(const p of active){
      const d=this.decisions.get(p.id)!
      const leaves=this.group(p)
      if(leaves.length&&!d.passed){
        const held=leaves.find(l=>l.motion==='held'&&l.q>0&&l.operator)
        const other=held?.operator&&this.find(held.operator)
        const pass=this.passage(p)
        if(this.history.pass(pass,t,w.ctx.clock.current().minute,
          held&&other?{actor:other.id,key:held.key,visible:this.sees(p,other)}:undefined)){
          d.passed=true
          // District already emits one crossing from the physical volumes.
          if(!leaves[0].ordinary)w.emit('crossed',leaves[pass.u<0?0:1]??leaves[0],{actor:p.id})
          if(this.grip?.holding!==undefined)this.release()
        }
      }
      const tap=w.admission.active.get(p.id)
      if(tap?.result&&tap.result!=='granted'&&!d.failed)this.deny(p,tap.result)
      this.approach(p,d,queue)
    }
    for(const f of this.history.facts.values()){
      const a=this.present.get(f.resident),b=this.find(f.operator)
      if(!a||!b)continue
      const separated=f.separated,d=distance(a,b)
      this.history.meeting(f,d,d<=2&&this.sees(a,b))
      if(!separated&&f.separated)w.ctx.checkpoint()
    }
  }
}
function inLane(at:{x:number,z:number,yaw:number},p:{x:number,z:number}){
  return Math.abs(local(0,0,-at.yaw,p.x-at.x,p.z-at.z)[0])<=1.169/2
}
