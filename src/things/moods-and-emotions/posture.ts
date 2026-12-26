import {Quaternion,Vector3} from 'three'
import type {Person} from '../../people.ts'
import {contacted,owns} from '../character-animation/layers.ts'
import type {Feeling} from './index.ts'

// Radians added to the finished pose at full strength, a multiplier for the
// arm swing, the walking speed and the seconds a body takes to change to it.
type Row=[spine:number,chest:number,head:number,swing:number,arm:number,fore:number,speed:number,ease:number]
const table:Record<Feeling,Row>={
  happy:[.02,.05,.05,1.25,0,0,1.08,.9],
  sad:[-.08,-.14,-.28,.45,.06,0,.82,.9],
  angry:[-.07,.02,-.05,1.2,0,.45,1.12,.42],
  scared:[-.04,-.08,-.04,.55,.05,.6,1.15,.42],
  stressed:[-.06,-.06,-.12,.8,0,.25,1.06,.9],
  bored:[-.04,-.09,-.14,.6,0,0,.9,.9],
  embarrassed:[-.02,-.08,-.24,.6,0,.1,1.05,.42],
  excited:[.03,.06,.08,1.35,0,.2,1.12,.9]
}
const quick=.42
/** The arm hangs at this angle, and its swing is measured from here. */
const rest=-.1
/** How strongly a feeling shows. Faint feelings leave a person as they are. */
export const shown=(strength:number)=>Math.min(1,Math.max(0,(strength-.15)/.65))
export function posture(leading:Feeling|undefined,strength:number){
  const e=leading?shown(strength):0
  const [spine,chest,head,swing,arm,fore,speed]=leading?table[leading]:[0,0,0,1,0,0,1]
  return view(leading,e,[spine*e,chest*e,head*e,(swing-1)*e,arm*e,fore*e,(speed-1)*e])
}
type Values=ArrayLike<number>
const view=(leading:Feeling|undefined,e:number,v:Values)=>Object.freeze({leading,e,
  angles:Object.freeze({spine:v[0],chest:v[1],head:v[2],swing:1+v[3],arm:v[4],fore:v[5]}),speed:1+v[6]})

const smooth=(u:number)=>{const x=Math.min(1,Math.max(0,u));return x*x*(3-2*x)}
const lift=(t:number,gap:number)=>t<2*gap?Math.sin(Math.PI*t/gap)**2:0
export type Movement='scared'|'angry'|'excited'
const cycles:Record<Movement,number>={scared:6.12,angry:6.7,excited:6.6}
/** A small movement `t` seconds into its cycle, as head turn and forearm lifts. */
export function movement(kind:Movement,t:number):readonly [head:number,left:number,right:number]{
  if(kind==='angry')return [0,0,.45*lift(t,.85)]
  if(kind==='excited'){const a=.6*lift(t,.8);return [0,a,a]}
  return [.5*(smooth(t/.18)-2*smooth((t-1.38)/.36)+smooth((t-2.94)/.18)),0,0]
}

/** Who leads a person and how strongly. The same object means nothing changed. */
export type Lead={leading?:Feeling,strength:number}
export type Part='posture'|'speed'|'beats'
export type Situation={
  /** Seated bodies keep their hands where they rest. */
  seated:boolean
  walking:boolean
  /** The arms swing with the stride in this activity. */
  strides:boolean
  /** Signed angle from the face to a player close enough to be looked at. */
  toward?:number
}
const joints=['Spine','Chest','Head','ArmL','ForeL','ArmR','ForeR'] as const
const paceJoint=joints.length
type Body={
  lead?:Lead,leading?:Feeling,e:number,time:number,drawn:number,yielded:boolean
  from:Float64Array,now:Float64Array,start:number,ease:number
  /** When another owner last had each joint, and the pace after them. */
  taken:Float64Array
  offset:number,cycle:number,beat?:Movement,beatWeight:number,glance:number,side:number
  route?:object,mark:number,paced:number
}
const people=500

/** Eases, draws and yields the body of everybody who is on screen. */
export function motion(lead:(id:string)=>Lead,seed:(text:string)=>number){
  const bodies=new Map<string,Body>(),claims=new Map<string,Map<Part,string>>()
  let now=NaN,last=NaN
  function frame(elapsed:number){
    if(elapsed!==now){last=now;now=elapsed}
  }
  function body(id:string){
    let b=bodies.get(id)
    if(b)return b
    const offset=seed('beat/'+id)/2**32
    b={e:0,time:NaN,drawn:NaN,yielded:false,from:new Float64Array(7),now:new Float64Array(7),start:-Infinity,ease:.9,
      taken:new Float64Array(8).fill(-Infinity),offset,cycle:NaN,beatWeight:0,glance:0,side:offset<.5?-1:1,mark:NaN,paced:NaN}
    bodies.set(id,b)
    if(bodies.size>people)for(const [old,row] of bodies)if(row.time!==now&&row.time!==last&&old!==id){bodies.delete(old);break}
    return b
  }
  const claimed=(id:string,part:Part)=>!!claims.get(id)?.has(part)
  const recent=(t:number)=>t===now||t===last
  function target(b:Body,i:number){
    if(!b.leading||!b.e)return 0
    const n=table[b.leading][i]
    return (i===3||i===6?n-1:n)*b.e
  }
  function settle(b:Body){
    const w=smooth((now-b.start)/b.ease)
    for(let i=0;i<7;i++)b.now[i]=b.from[i]+(target(b,i)-b.from[i])*w
  }
  /** Nobody saw the change, so start in the held state. */
  function hold(b:Body){
    b.start=-Infinity;b.taken.fill(-Infinity);b.yielded=false
    settle(b)
    b.beat=wanted(b);b.beatWeight=b.beat?1:0;b.glance=0
  }
  const wanted=(b:Body):Movement|undefined=>
    b.e>=.3&&(b.leading==='scared'||b.leading==='angry'||b.leading==='excited')?b.leading:undefined
  function advance(id:string,b:Body){
    const next=lead(id)
    if(b.time===now&&b.lead===next&&!b.yielded)return
    const e=next.leading?shown(next.strength):0,fresh=!recent(b.time)
    // A fade moves less than this in a frame. A larger step is a change to ease.
    const changed=b.yielded||(next.leading!==b.leading||Math.abs(e-b.e)>.02)&&(e>0||b.e>0)
    if(!fresh&&changed){
      b.from.set(b.now);b.start=b.time
      b.ease=table[(e>0?next.leading:b.leading)??'happy'][7]
    }
    b.lead=next;b.leading=next.leading;b.e=e;b.time=now;b.yielded=false
    if(fresh)hold(b)
    else settle(b)
  }
  function release(b:Body){
    b.yielded=true;b.time=b.drawn=now
    b.now.fill(0);b.from.fill(0);b.taken.fill(-Infinity);b.beatWeight=b.glance=0;b.beat=undefined
  }
  const gain=(b:Body,i:number)=>smooth((now-b.taken[i])/b.ease)
  const toward=(from:number,to:number,dt:number)=>from<to?Math.min(to,from+dt/quick):Math.max(to,from-dt/quick)

  return {
    /** Another owner has this body. The next free frame eases in from neutral. */
    release(id:string,elapsed:number){frame(elapsed);release(body(id))},
    /** Extra route time for this frame. Nothing is added to a route that someone
     * else held or advanced since the last call. */
    pace(id:string,route:{time:number},dt:number,elapsed:number){
      frame(elapsed)
      const b=body(id)
      advance(id,b)
      if(claimed(id,'speed'))b.taken[paceJoint]=now
      const free=b.route===route&&b.mark===route.time&&recent(b.paced)
      const extra=free?b.now[6]*gain(b,paceJoint)*dt:0
      b.route=route;b.mark=route.time+extra;b.paced=now
      return extra
    },
    /** How much of the ordinary look at the player remains. */
    look(id:string){return 1-smooth(bodies.get(id)?.glance??0)},
    draw(id:string,npc:Person,s:Situation,elapsed:number){
      frame(elapsed)
      const b=body(id),seen=recent(b.drawn),dt=seen?Math.max(0,now-b.drawn):0
      advance(id,b)
      if(!seen)hold(b)
      b.drawn=now
      const free=!claimed(id,'beats')
      let kind=free?wanted(b):undefined
      if(kind&&kind!=='scared'&&(s.walking||s.seated))kind=undefined
      if(!seen){b.beat=kind;b.beatWeight=kind?1:0}
      else{
        if(kind!==b.beat&&b.beatWeight===0)b.beat=kind
        b.beatWeight=toward(b.beatWeight,b.beat&&kind===b.beat?1:0,dt)
      }
      const averts=free&&b.leading==='embarrassed'&&b.e>=.3&&s.toward!==undefined
      // Keep one side until the glance is over, so it never swings across.
      if(averts&&b.glance===0&&Math.abs(s.toward!)>.05)b.side=-Math.sign(s.toward!)
      b.glance=seen?toward(b.glance,averts?1:0,dt):averts?1:0
      const v=b.now
      if(!b.beatWeight&&!b.glance&&!v[0]&&!v[1]&&!v[2]&&!v[3]&&!v[4]&&!v[5])return
      const bones=npc.bones,h=npc.body,posed=!claimed(id,'posture')
      const own=(i:number)=>{
        const taken=owns(h,joints[i])
        // A claim takes the posture and leaves the joints to the movements.
        if(taken||!posed)b.taken[i]=now
        return taken
      }
      let turn=0,left=0,right=0
      if(b.beat&&b.beatWeight){
        const length=cycles[b.beat]
        const at=Number.isNaN(b.cycle)?now+b.offset*length:now-b.cycle
        const w=smooth(b.beatWeight)
        ;[turn,left,right]=movement(b.beat,(at%length+length)%length)
        turn*=w*b.side;left*=w;right*=w
      }
      turn+=.35*b.side*smooth(b.glance)
      if(!own(2)){
        const head=bones.Head.rotation
        head.set(head.x+v[2]*gain(b,2),head.y+turn,head.z)
      }
      if(s.seated){
        const angle=own(1)?0:v[1]*gain(b,1)
        if(angle){
          const arms=(['L','R'] as const).filter(side=>!owns(h,'Arm'+side)||contacted(h,side))
          for(const side of arms)remember(npc,side)
          bones.Chest.rotation.x+=angle
          for(const side of arms)restore(npc,side)
        }
        return
      }
      const reaching=(['L','R'] as const).filter(side=>contacted(h,side))
      for(const side of reaching)remember(npc,side)
      if(!own(0))bones.Spine.rotation.x+=v[0]*gain(b,0)
      if(!own(1))bones.Chest.rotation.x+=v[1]*gain(b,1)
      for(const side of reaching)restore(npc,side)
      for(let j=0;j<2;j++){
        const side=j?'R':'L',arm=bones['Arm'+side],i=3+j*2
        if(!own(i)){
          const swung=s.strides?(arm.rotation.x-rest)*v[3]:0
          arm.rotation.x+=(swung+v[4])*gain(b,i)
        }
        if(!own(i+1))bones['Fore'+side].rotation.x+=v[5]*gain(b,i+1)+(j?right:left)
      }
    },
    /** The eased row of someone on screen, or undefined when nobody drew them. */
    read(id:string){
      const b=bodies.get(id)
      if(!b||!recent(b.time))return
      return {...view(b.leading,b.e,b.now),yielded:b.yielded}
    },
    claim(id:string,part:Part,owner:string){
      const parts=claims.get(id)??new Map<Part,string>()
      if(!owner||!['posture','speed','beats'].includes(part))throw RangeError('Invalid mood claim')
      if(parts.has(part))return
      claims.set(id,parts.set(part,owner))
      let held=true
      return ()=>{
        if(!held)return
        held=false;parts.delete(part)
        if(!parts.size&&claims.get(id)===parts)claims.delete(id)
      }
    },
    /** Test control: place someone `seconds` into their movement. */
    phase(id:string,seconds:number){
      const b=body(id)
      if(!Number.isNaN(now))advance(id,b)
      b.cycle=now-seconds;b.side=1;b.beat=wanted(b);b.beatWeight=b.beat?1:0
    },
    cycle(id:string){
      const b=bodies.get(id)
      if(!b?.beat||!b.beatWeight)return
      const length=cycles[b.beat],at=Number.isNaN(b.cycle)?now+b.offset*length:now-b.cycle
      return {kind:b.beat,at:(at%length+length)%length}
    },
    reset(){bodies.clear()},
    clear(){bodies.clear();claims.clear()}
  }
}
export type Motion=ReturnType<typeof motion>

// A hand on a desk, a lap or a door stays there when the chest above it leans.
// Its place is kept in the pelvis frame, which no mood moves.
type Kept={at:Vector3,turn:Quaternion}
const kept:Record<'L'|'R',Kept>={L:{at:new Vector3(),turn:new Quaternion()},R:{at:new Vector3(),turn:new Quaternion()}}
const A=new Vector3(),B=new Vector3(),C=new Vector3(),P=new Quaternion(),Q=new Quaternion()
function remember({bones:b}:Person,side:'L'|'R'){
  const arm=b['Arm'+side],fore=b['Fore'+side],hand=b['Hand'+side],{at,turn}=kept[side]
  at.copy(hand.position).applyQuaternion(fore.quaternion).add(fore.position).applyQuaternion(arm.quaternion).add(arm.position)
  turn.copy(arm.quaternion).multiply(fore.quaternion).multiply(hand.quaternion)
  for(const bone of [b.Chest,b.Spine]){
    at.multiply(bone.scale).applyQuaternion(bone.quaternion).add(bone.position)
    turn.premultiply(bone.quaternion)
  }
}
function restore({bones:b}:Person,side:'L'|'R'){
  const arm=b['Arm'+side],fore=b['Fore'+side],hand=b['Hand'+side],{at,turn}=kept[side]
  for(const bone of [b.Spine,b.Chest]){
    P.copy(bone.quaternion).invert()
    at.sub(bone.position).applyQuaternion(P).divide(bone.scale)
    turn.premultiply(P)
  }
  at.sub(arm.position)
  // Open the elbow about its own axis until the reach is right, then aim the arm.
  const upper=fore.position.length(),lower=hand.position.length()
  const reach=Math.min(upper+lower-.001,Math.max(Math.abs(upper-lower)+.001,at.length()))
  A.copy(hand.position).applyQuaternion(fore.quaternion)
  B.crossVectors(fore.position,A)
  if(B.lengthSq()>1e-12){
    const angle=Math.acos(Math.min(1,Math.max(-1,(reach*reach-upper*upper-lower*lower)/(2*upper*lower))))
    fore.quaternion.premultiply(Q.setFromAxisAngle(B.normalize(),angle-fore.position.angleTo(A)))
  }
  C.copy(hand.position).applyQuaternion(fore.quaternion).add(fore.position).applyQuaternion(arm.quaternion).normalize()
  arm.quaternion.premultiply(Q.setFromUnitVectors(C,at.normalize()))
  hand.quaternion.copy(P.copy(arm.quaternion).multiply(fore.quaternion).invert().multiply(turn))
}
