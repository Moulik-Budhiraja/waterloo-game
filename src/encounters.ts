import {DamageModel,type Resolution} from './things/damage-model/model.ts'
import type {Contact,Vec} from './things/damage-model/body.ts'
import {ground} from './contact.ts'
import {insideWorld,local,random,smooth,wrap} from './geo.ts'
import type {Walker,Physics} from './physics.ts'
import type {Car} from './stalls.ts'
import type {Resident} from './crowd.ts'
import type {Person} from './people.ts'
import {reach} from './gestures.ts'

export type ThrownContact=Required<Pick<Contact,'point'|'normal'|'impact'>> & Pick<Contact,'zone'> & Partial<Pick<Contact,'time'>>
type Point={x:number,y:number,z:number}
export const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export function character(id:number){
  const dice=random(Math.imul(id+173,90421))
  return {resolve:dice(),stamina:3+Math.floor(dice()*3),bag:dice()<.34,protective:dice()<.68,interest:dice()}
}
export type FistContact={cause?:'fist'|'charged'|'runningPunch',point:Vec,normal:Vec,zone:'head'|'torso',bare:boolean}
export type Reaction=Point&{
  recoil?:{start:number,dx:number,dz:number,travel:number},
  vehicle?:Car, walking?:number, detour?:Point[], retry?:number,
  bodyKey?:string,recovering?:boolean,crash?:{vx:number,vz:number,vy:number,lift:number,spin:number,force:number},fatal?:boolean,
  id:number,a:number,home:Point,route?:Resident['route'],mode:'fight'|'run'|'down'|'return',
  phase:number,speed:number,impact:number,until:number,hits:number,counter:number,swung:boolean,dog:boolean,
  // Fixed at the first blow, so a change of character waits for the next encounter.
  temper?:number,hot?:boolean,
  // When the player's car last touched them.
  struck?:number
}
export type Bag=Point&{id:number,angle:number}
export function carries(r:Resident,encounters?:Encounters){
  const issued=encounters?.issuedBag?.(r.id)
  if(issued!==undefined)return issued
  return !r.seat&&r.terrace===undefined&&(r.action==='walk'||r.action==='talk')&&character(r.id).bag&&!encounters?.missingBag?.(r.id)
}
export function inReach(p:Point,yaw:number,r:Point){
  const d=gap(p,r)
  return Math.abs(p.y-r.y)<.72&&d<=1.28&&((p.x-r.x)*Math.sin(yaw)+(p.z-r.z)*Math.cos(yaw)>.65*d||d<.25)
}
export function fall(person:Person,weight:number){
  if(person.body?.controlled)return
  const b=person.bones
  b.Hips.rotation.z=weight*1.48
  b.Hips.position.y*=1-.79*weight
  b.Spine.rotation.x-=.28*weight
  b.Head.rotation.z-=.13*weight
  for(const s of ['L','R']){
    b['Arm'+s].rotation.x+=.61*weight
    b['Fore'+s].rotation.x+=.7*weight
  }
  ground(person)
  person.footShade.visible=false
  for(const shadow of person.shadow)shadow.visible=false
}
// A bumper can force the first step away from the door. Search only when
// local steering stalls and recheck each stride against the moving queue.
function aroundQueue(f:Reaction,phys:Physics){
  const points=[{x:f.x,y:f.y,z:f.z,parent:-1,i:0,j:0}]
  const seen=new Set([0])
  for(let n=0;n<points.length&&n<1800;n++){
    const p=points[n]
    if(gap(p,f.home)<.34){
      const path:Point[]=[]
      for(let k=n;k>0;k=points[k].parent)path.push(points[k])
      return path
    }
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const i=p.i+di,j=p.j+dj,key=i*4096+j
      if(seen.has(key))continue
      seen.add(key)
      const x=f.x+i*.39,z=f.z+j*.39,y=phys.plan.floor(x,z)
      if(!insideWorld(x,z,.42)||phys.wet(x,z)||phys.plan.at(x,z)||Math.abs(y-p.y)>.2||
        phys.blocked(x,y+.14,z,.34,1.58)||phys.blocked((p.x+x)/2,y+.14,(p.z+z)/2,.295,1.58))continue
      points.push({x,y,z,i,j,parent:n})
    }
  }
}
export const residentKey=(id:number)=>'resident:'+id
function contactLine(source:Point,target:Point,leg=false){
  const distance=gap(source,target)
  const point:Vec=[target.x,target.y+(leg?.38:1.3),target.z]
  const normal:Vec=distance?[(target.x-source.x)/distance,0,(target.z-source.z)/distance]:[1,0,0]
  return {point,normal}
}
export class Encounters {
  active=new Map<number,Reaction>()
  property?:(action:'drop'|'pickup'|'return',bag:Bag)=>boolean
  issuedBag?:(n:number)=>boolean|undefined
  missingBag?:(n:number)=>boolean
  bags=new Map<number,Bag>()
  carrying?:number
  hurt=-10
  // Standalone encounters use the same reducer, driven by their caller's elapsed time.
  model:DamageModel
  bound:boolean
  private sampled=0
  constructor(model?:DamageModel){this.model=model??new DamageModel();this.bound=!!model}
  get health(){return Math.ceil(this.model.hp/20)}
  private sample(t:number){
    if(!this.bound&&t>this.sampled){
      this.model.advance(t-this.sampled)
      this.sampled=t
    }
  }
  project(t:number){
    const due=this.model.deadline
    this.outUntil=due===null?-1:t+Math.max(0,due-this.model.now)/1000
  }
  identity?:(id:number)=>string
  companion?:(id:number)=>string|undefined
  unavailable?:(id:number)=>boolean
  // Courage and a short fuse, for people whose character is known.
  temper?:(id:number)=>number|undefined
  hot?:(id:number)=>boolean
  register(id:number){
    const key=this.identity?.(id)??residentKey(id)
    if(!this.model.hasBody(key))this.model.registerBody({key,owner:'resident',kind:'resident',maximum:20*character(id).stamina})
    return key
  }
  // Restore a non-standing projection without replaying the contact, bag or report.
  restore(r:Resident,t:number){
    const key=this.identity?.(r.id)??residentKey(r.id)
    const state=this.model.stateOf(key)
    if(state==='standing'||this.active.get(r.id)?.mode==='down')return
    const f=this.respond(r,t,false,key,false)
    if(f)f.impact=t-1
    return f
  }
  outUntil=-1
  readonly bites=new Map<number,number>()
  set nextBite(t:number){for(const id of this.bites.keys())this.bites.set(id,t)}
  get nextBite(){return Math.max(0,...this.bites.values())}
  swing?:{style?:number,start:number,yaw:number,connected:boolean,turning?:boolean}
  strike(r:Resident,t:number,dog:boolean,source?:Point,extraction=false,thrown?:ThrownContact,fist?:FistContact){
    this.sample(t)
    if(this.active.get(r.id)?.mode==='down'||this.unavailable?.(r.id))return
    const key=this.register(r.id)
    if(this.model.stateOf(key)!=='standing')return
    if(!extraction){
      const hit=thrown?this.model.contact(key,'player','impact',thrown):this.model.contact(key,'player',fist?.cause??'fist',fist??contactLine(source??r,r))
      if(!hit)return
    }
    return this.respond(r,t,dog,key,!extraction)
  }
  private respond(r:Resident,t:number,dog:boolean,key:string,blow:boolean){
    const body=this.model.readBody(key)!
    const trait=character(r.id)
    const f:Reaction=this.active.get(r.id)??{id:r.id,x:r.x,y:r.y,z:r.z,a:r.a,home:{x:r.x,z:r.z,y:r.y},route:r.route,
      mode:'run',speed:0,phase:0,hits:0,impact:0,until:0,counter:0,swung:false,dog}
    if(f.mode==='down')return
    if(f.temper===undefined||f.mode==='return'){
      f.temper=this.temper?.(r.id)??trait.resolve
      f.hot=!!this.hot?.(r.id)
    }
    f.bodyKey=key
    if(blow)f.hits++
    f.impact=t;f.recoil=undefined
    // Standalone satchel previews can seed a fall pose via the legacy hit
    // count. It has no health effect and a bound world only reads body state.
    const previewFall=!this.bound&&blow&&f.hits>=trait.stamina
    f.mode=body.state!=='standing'||previewFall?'down':f.temper>.47&&f.hits<trait.stamina-1?'fight':'run'
    f.fatal=body.state==='dead'
    const duration=body.due===null?21:(body.due-this.model.now)/1000
    f.until=f.fatal||body.state==='critical'?Infinity:t+(f.mode==='down'?duration:8+trait.resolve*7)
    f.counter=t+.55+(f.hot?0:trait.resolve*.3)
    f.swung=false
    f.speed=0
    this.active.set(r.id,f)
    return f
  }
  private reported=new WeakSet<Resolution>()
  vehicleHit(r:Resident,t:number,vx:number,vz:number,mass=1500,solved?:ThrownContact,actor='vehicle',resolved?:Resolution){
    const force=solved?.impact.speed??Math.hypot(vx,vz),old=this.active.get(r.id)
    if(force<.75||!this.bound&&old&&(old.mode==='down'||old.impact===t))return
    // The damage batch publishes death before the car reports its impact.
    // Let that same receipt finish the reaction once, even though the
    // resident has already closed to subsequent contacts.
    if(this.unavailable?.(r.id)){
      if(resolved?.state!=='dead'||resolved.cause!=='impact'||resolved.actor!==actor||
        resolved.target!==(this.identity?.(r.id)??residentKey(r.id))||this.reported.has(resolved)||
        this.model.readBody(resolved.target)?.last?.event!==resolved.event)return
      this.reported.add(resolved)
    }
    this.sample(t)
    const key=this.register(r.id)
    const hit=resolved??this.model.contact(key,actor,'impact',solved??{impact:{mass,speed:force,down:force>=3.2,otherMass:75},
      point:[r.x,r.y+.7,r.z],normal:[vx/force,0,vz/force]})
    if(!hit)return
    if(old?.mode==='down'){
      old.fatal=hit.state==='dead'
      if(old.fatal||hit.state==='critical')old.until=Infinity
      return old
    }
    const f=this.respond(r,t,false,key,false)
    if(!f)return
    const speed=Math.min(12,force*.69)
    f.a=Math.atan2(vx,vz)
    if(f.mode==='down'){
      // Keep the original crash pose interval for standalone driving fixtures.
      if(!this.bound&&!f.fatal)f.until=t+3+force*.81
      f.crash={vx:vx*speed/force,vz:vz*speed/force,vy:Math.min(4.2,force*.3),lift:0,spin:(r.id%2?1:-1)*speed*.44,force}
    }else f.mode='run'
    return f
  }
  drop(id:number,source:Point,angle:number,phys:Physics){
    if(this.bags.has(id))return
    const y=source.y
    for(const offset of [0,Math.PI/2,-Math.PI/2,Math.PI]){
      const [x,z]=local(source.x,source.z,angle+offset,-.48,this.active.get(id)?.mode==='down'&&this.carrying!==id?-.91:-.32)
      const base=phys.current?phys.height(x,z):phys.plan.floor(x,z)
      if(phys.wet(x,z)||phys.blocked(x,y+.08,z,.26,.38)||Math.abs(y-base)>.21)continue
      const bag={x,y:base,z,id,angle}
      if(this.property&&!this.property('drop',bag))return false
      this.bags.set(id,bag)
      return true
    }
    return false
  }
  pickup(p:Point,bag:Bag){
    if(this.carrying!==undefined||this.bags.get(bag.id)!==bag||gap(p,bag)>1.6||Math.abs(p.y-bag.y)>.65)return false
    if(this.property&&!this.property('pickup',bag))return false
    this.carrying=bag.id
    this.bags.delete(bag.id)
    return true
  }
  separate(p:Walker,x:number,z:number){
    for(const f of this.active.values()){
      if(Math.abs(f.y-p.y)>.81||f.mode==='down')continue
      const d=gap(p,f)
      if(d<.66&&d<Math.hypot(x-f.x,z-f.z)){
        p.x=x;p.z=z;p.vx=p.vz=p.speed=0
        break
      }
    }
  }
  damage(t:number,source?:Point&{id?:number},target?:Point,dog=false){
    this.sample(t)
    if(!this.bound&&t-this.hurt<.64)return false
    const id=source?.id
    const actor=id===undefined?(dog?'dog:unknown':'resident:unknown'):
      dog?this.companion?.(id)??'dog:'+id:this.identity?.(id)??residentKey(id)
    if(this.model.stateOf(actor)!=='standing')return false
    const hit=this.model.contact('player',actor,dog?'bite':'counter',{
      zone:dog?'leftLeg':'torso',...(source&&target?contactLine(source,target,dog):{})})
    if(!hit)return false
    this.hurt=t
    this.project(t)
    return true
  }
  step(dt:number,p:Walker,phys:Physics,visible:(f:Reaction)=>boolean,hurt:(f:Reaction)=>void,contact:(f:Reaction)=>boolean=()=>true){
    const t=p.elapsed
    this.sample(t)
    for(const [id,f] of this.active){
      if(f.bodyKey&&this.identity&&this.identity(id)!==f.bodyKey){this.active.delete(id);continue}
      if(f.route)f.route.time-=dt
      if(phys.bodies?.falls?.owns(id))continue
      const d=gap(f,p)
      if(f.crash&&dt>0&&t-f.impact<2.6){
        const c=f.crash,n=Math.ceil(dt*90),h=dt/n
        for(let i=0;i<n;i++){
          const x=f.x+h*c.vx,z=f.z+h*c.vz,y=phys.plan.floor(x,z)
          if(!phys.blocked(x,f.y+.1+c.lift,z,.3,.6)&&!phys.wet(x,z)&&!phys.plan.at(x,z)&&Math.abs(y-f.y)<.3){
            f.x=x;f.y=y;f.z=z
          }else{c.vx*=-.19;c.vz*=-.19}
          c.vy-=13*h;c.lift+=c.vy*h
          if(c.lift<=0){c.lift=0;c.vy=c.vy< -1?-.21*c.vy:0}
          f.a+=c.spin*h
          const drag=Math.exp(-h*(c.lift?.88:5.4))
          c.vx*=drag;c.vz*=drag;c.spin*=drag
        }
      }
      if(f.mode==='down'&&this.bound){
        if(this.model.stateOf(this.identity?.(id)??residentKey(id))!=='standing')continue
        if(!Number.isFinite(f.until))f.until=t
      }else if(f.mode==='down'&&t<f.until)continue
      if(f.mode==='down'){f.recovering=!!f.crash;f.crash=undefined;f.hits=0;f.mode='return'}
      if(t>f.until||d>20||this.outUntil>t)f.mode='return'
      // Extracted drivers have no underlying street resident to resume.
      // Wait at the door for Cabins, or keep walking after losing the car.
      if(f.mode==='return'&&f.vehicle){
        if(f.walking===undefined&&t>f.until+24)f.walking=f.vehicle.a
        if(f.walking!==undefined){
          f.detour=undefined
          if(d>107){this.active.delete(id);continue}
          if(!f.speed||gap(f,f.home)<.21){
            // Choose a clear way out before changing the walking target.
            // In a closed pocket wait and retry, keeping the last heading.
            if(!f.speed&&t<(f.retry??0))continue
            const heading=f.walking
            const turn=[0,1,-1,2,-2,3,-3,4].find(i=>{
              for(const distance of [.06,.24,.48,.72]){
                const [x,z]=local(f.x,f.z,heading+i*Math.PI/4,0,-distance)
                const y=phys.plan.floor(x,z)
                if(!insideWorld(x,z,.42)||phys.wet(x,z)||phys.plan.at(x,z)||Math.abs(y-f.y)>.23||
                  phys.blocked(x,y+.14,z,.29,1.58))return false
              }
              return true
            })
            if(turn===undefined){f.speed=0;f.retry=t+.4;continue}
            f.walking=heading+turn*Math.PI/4
            const [x,z]=local(f.x,f.z,f.walking,0,-8)
            f.home={x,z,y:f.y}
          }
        }else if(gap(f,f.home)<.14){
          f.speed=0
          f.a+=wrap(f.vehicle.a-Math.PI/2-f.a)*Math.min(1,dt*12)
          continue
        }
      }else if(f.mode==='return'&&(gap(f,f.home)<.21||d>52||t>f.until+24)){
        this.active.delete(id)
        continue
      }
      const returning=f.mode==='return',running=f.mode==='run'
      if(!returning)f.detour=undefined
      if(f.detour?.length&&gap(f,f.detour.at(-1)!)<.11)f.detour.pop()
      const q=returning?f.detour?.at(-1)??f.home:p
      const a=Math.atan2(f.x-q.x,f.z-q.z)+(running?Math.PI:0)
      f.a+=wrap(a-f.a)*Math.min(1,dt*12)
      f.speed=0
      if(f.recoil&&t-f.recoil.start>=.35)f.recoil=undefined
      if(f.recoil&&f.recoil.travel<.22&&t>=f.recoil.start){
        const a=f.recoil,travel=.22*smooth(0,.22,t-a.start)
        const x=f.x+a.dx*(travel-a.travel),z=f.z+a.dz*(travel-a.travel)
        const y=phys.height(x,z)
        if(Math.abs(y-f.y)<.18&&!phys.wet(x,z)&&!phys.blocked(x,y+.12,z,.29,1.54)){
          f.x=x;f.z=z;f.y=y
        }else{a.dx=0;a.dz=0}
        a.travel=travel
        if(t-a.start<.22)continue
      }
      if(t-f.impact<.26)continue
      if(f.mode==='fight'&&d<1.05){
        if(t>=f.counter+.08&&t<=f.counter+.27&&!f.swung&&contact(f)){
          f.swung=true
          if(inReach(f,f.a,p)&&visible(f))hurt(f)
        }
        if(t>f.counter+.51){f.counter=t+.73;f.swung=false}
        continue
      }
      if(running&&d>11)continue
      const stride=dt*(returning?(f.recovering?.95:1.45):running?3.55:2.55)
      if(!stride)continue
      for(const turn of [0,.61,-.61,1.27,-1.27]){
        const [x,z]=local(f.x,f.z,a+turn,0,-stride)
        const y=phys.plan.floor(x,z)
        if(!insideWorld(x,z,.42)||phys.wet(x,z)||phys.plan.at(x,z)||Math.abs(y-f.y)>.23||
          phys.blocked(x,y+.14,z,.29,1.58))continue
        f.x=x;f.y=y;f.z=z;f.speed=1;f.phase+=stride*3.9
        break
      }
      if(returning&&f.vehicle&&f.walking===undefined&&!f.speed&&t>=(f.retry??0)){
        f.detour=aroundQueue(f,phys)
        f.retry=t+.8
      }
    }
  }
}
export function reactionPose(npc:Person,f:Reaction,t:number){
  if(npc.body?.controlled)return
  if(f.mode==='down'){
    const c=f.crash
    if(c){
      const b=npc.bones,k=Math.exp(-2.4*(t-f.impact))*Math.min(1,c.force/8)
      for(const side of ['L','R']){
        const phase=(t-f.impact)*11+(side==='L'?Math.PI:0)
        b['Thigh'+side].rotation.x+=k*(.53+Math.sin(phase))
        b['Shin'+side].rotation.x-=k*(.84+.63*Math.sin(phase-.42))
        b['Arm'+side].rotation.z+=k*Math.cos(phase)*1.4
        b['Fore'+side].rotation.x+=k*(.68+.53*Math.cos(phase+.3))
      }
      b.Spine.rotation.y+=k*Math.sin((t-f.impact)*8)
      npc.group.position.y+=c.lift
    }
    fall(npc,smooth(0,c?.31:.53,t-f.impact)*smooth(0,.74,f.until-t))
    return
  }
  const recoil=f.recoil?0:1-smooth(0,.34,t-f.impact),side=(f.hits%2?1:-1)
  npc.bones.Chest.rotation.x+=(f.hits%3===0?-.41:.29)*recoil
  npc.bones.Head.rotation.y+=side*.46*recoil
  npc.bones.Spine.rotation.z+=side*.24*recoil
  if(f.mode==='fight'){
    const v=Math.max(0,1-Math.abs(t-f.counter-.17)/.19)
    const right=counterRight(f),sign=right?1:-1
    npc.bones.Chest.rotation.y+=sign*.38*v
    reach(npc,!right,-sign*.23,1.36,-.33,.95)
    reach(npc,right,sign*.18,right?1.33:1.46,-.29-.48*v,.97)
  }
}

export const counterRight=(f:Reaction)=>(Math.floor(f.counter*10)+f.id)%2===0
