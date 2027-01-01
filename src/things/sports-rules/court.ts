import * as T from 'three'
import {firstName} from '../../city-state.ts'
import {random} from '../../geo.ts'
import {basketball,basketOffset} from '../../park-plan.ts'
import {crew} from '../../picnic.ts'
import {basketballMesh,practiceAt} from '../../park-games.ts'
import {character} from '../../encounters.ts'
import type {Guidance} from '../../crowd.ts'
import {movement} from '../character-animation/rig.ts'
import type {Context} from '../feature-modules/index.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {createField,type Body,type Entry,type Field} from './field.ts'
import {over,type Data,type Kind,type Side} from './families.ts'
import {bounds,type Contact} from './officials.ts'
import {crosses} from '../perception/scene.ts'
import {uniform} from '../../people.ts'
import {distance,type createRules,type Match,type Place} from './index.ts'
import {officialPose,playPose,talkPose} from './pose.ts'
import {turns} from './bench.ts'
import {createQueue,limits,me as player,type CourtQueue,type Sides} from './queue.ts'
import {skillOf} from './skills.ts'

const world='waterloo'
/** The figure an official has: one with no bag or coat over the shirt. */
const shirt=4
/** Body numbers of players who have no walker of their own, and of guests from elsewhere. */
export const drawn=9_200_000_000,guests=9_300_000_000
export const parkPlace=(ctx:Pick<Context,'ground'>):Place=>({world,x:basketball.x,y:ctx.ground.at(basketball.x,basketball.z),z:basketball.z,
  yaw:basketball.yaw,length:basketball.length,width:basketball.width})

export function numberOf(id:string,name?:string){
  try{
    const [kind,n]=JSON.parse(id)
    if((kind==='walk'||kind==='city')&&Number.isSafeInteger(n)&&n>=0)return n as number
  }catch{/* A town resident's plain ID. */}
  const base=(id.startsWith('guest/')?guests:drawn)+seed(id)%90000*1000
  // Conversations name a body from its number, so look for one that says the resident's own first name.
  const first=name?.split(' ')[0]
  if(first)for(let i=0;i<832;i++)if(firstName(base+i).startsWith(first+' '))return base+i
  return base
}

/** What people on the court are called. A visiting player goes by a number. */
export const shortName=(residents:Pick<Residents,'get'>,id:string)=>id.startsWith('guest/')?'#'+id.split('/').at(-1):(residents.get(id)?.name??id).split(' ')[0]
export type Player={id:string,side:Side,name?:string,pace?:number,basketball?:number,stamina?:number
  /** At the benches, not in this game. */
  waits?:boolean
  /** From 0 to 1, where somebody has been playing already. */
  energy?:number}
export type Judge=Readonly<{id:string,name?:string,skill:number,pace?:number}>
type Desk=Pick<ReturnType<typeof createRules>,'officials'|'desk'|'gone'|'script'>
/** The substitutes' bench of a side, on the court. */
export const benchAt=(side:Side)=>({u:side==='a'?-6:6,v:8.5})
/** A player this far outside the lines is not here. */
const absent=limits.out
/** Whether no wall crosses the line between two points at eye and chest height. */
export function open(ctx:Pick<Context,'physics'>,eye:{x:number,y:number,z:number},to:{x:number,y:number,z:number}){
  return (['walls','closure','sight'] as const).every(name=>{
    const grid=ctx.physics[name]?.grid
    return !grid||![...grid.around((eye.x+to.x)/2,(eye.z+to.z)/2,Math.max(Math.abs(eye.x-to.x),Math.abs(eye.z-to.z))/2)].some(w=>crosses(eye,to,w))
  })
}
/** One match drawn on a court: bodies for its players, the ball, and the events their play makes. */
export function createCourt(ctx:Context,residents:Residents,match:Match,players:readonly Player[],dice:number,from?:Pick<Field,'bodies'|'ball'>,
  desk?:Desk,judges:readonly Judge[]=[],blow:()=>void=()=>{},
  /** Whether everybody is waiting for the player to come back, with the ball dead. */
  waits:()=>boolean=()=>false){
  const first=match.snapshot(),{place,id:key}=first,c=Math.cos(place.yaw),s=Math.sin(place.yaw),{people:crowd,physics,ground}=ctx
  const out=(u:number,v:number)=>[place.x+u*c+v*s,place.z-u*s+v*c] as const
  const into=(x:number,z:number)=>({u:(x-place.x)*c-(z-place.z)*s,v:(x-place.x)*s+(z-place.z)*c})
  // A gym's floor lies above or below the ground that the building stands on.
  const outside=ground.at(place.x,place.z),inside=Number.isFinite(outside)&&Math.abs(outside-place.y)>.05
  const floor=(x:number,z:number)=>inside?place.y:ground.at(x,z)
  const script=()=>desk?.script(key)??null
  const numbers=new Map<string,number>(),mine=new Map<number,Guidance>()
  const source='court'
  let serial=first.serials[source]??0
  const rules=()=>{const {phase,ball,ready,instant,throws}=match.snapshot();return {phase,ball,ready,at:instant,throws}}
  let state=rules()
  const entryOf=(p:Player):Entry=>{
    if(p.id===player)return {id:player,side:p.side,self:true,waits:!!p.waits,pace:50,basketball:skillOf(residents,player,'sport/basketball'),stamina:5,scale:1}
    const n=numberOf(p.id,p.name)
    numbers.set(p.id,n)
    const role=crowd.outfit({id:n,x:0,y:0,z:0,a:0,action:'play',rank:0})
    return {id:p.id,side:p.side,pace:p.pace??skillOf(residents,p.id,'sport/pace'),basketball:p.basketball??skillOf(residents,p.id,'sport/basketball'),
      stamina:p.stamina??character(n).stamina,scale:crowd.appearance(role,n).scale,waits:!!p.waits,...(p.energy===undefined?{}:{energy:p.energy})}
  }
  // The player has no body here while they sit out.
  const entries=players.filter(p=>p.id!==player||!p.waits).map(entryOf)
  const organised=judges.length>0
  // A league counts two and three, and a pickup game one and two.
  const officials=judges.map(o=>{
    const n=numberOf(o.id,o.name)
    numbers.set(o.id,n)
    crowd.uniforms.set(n,{role:shirt,palette:uniform})
    return {id:o.id,pace:o.pace??65,scale:crowd.appearance(shirt,n).scale}
  })
  const field=createField({seed:dice,entries,from,officials,benches:organised,begun:organised&&first.instant>1000,script,
    rim:Math.abs(place.length-basketball.length)<.01?basketOffset:place.length/2-1.566,worth:first.rules==='basketball-pickup'?[1,2]:[2,3],rules:()=>state.phase==='dead'&&waits()?{...state,phase:'break'}:state,
    emit(kind:Kind,actor,data?:Data,target?:string){
      const status=match.event({source,serial:serial+1,instant:match.snapshot().instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
      if(status==='committed'||status==='late'||status==='invalid')serial++
      state=rules()
      return status==='committed'
    },
    walk(u,v,du,dv){
      const [x,z]=out(u,v),[tx,tz]=out(u+du,v+dv)
      const [px,pz]=physics.move(x,z,floor(x,z),tx-x,tz-z)
      // Turning there and back costs a few parts in 1e16. A free step is taken exactly.
      if(Math.hypot(px-tx,pz-tz)<1e-9)return [u+du,v+dv]
      const p=into(px,pz)
      return [p.u,p.v]
    },
    clear(u,v){const [x,z]=out(u,v);return !physics.blocked(x,floor(x,z)+.14,z,.3,1.56)}})
  /** Where every official stands at a contact, and whether a body or a wall is on the line. */
  const blind=desk?.officials(key,(c:Contact)=>{
    const a=field.find(c.by),b=field.find(c.against)
    if(!a||!b)return []
    const u=(a.u+b.u)/2,v=(a.v+b.v)/2
    return judges.map(j=>{
      const o=field.find(j.id)!,metres=Math.hypot(o.u-u,o.v-v)
      const free=field.bodies.every(x=>{
        if(x===a||x===b)return true
        const k=((x.u-o.u)*(u-o.u)+(x.v-o.v)*(v-o.v))/(metres*metres||1)
        return k<=0||k>=1||Math.abs((x.u-o.u)*(v-o.v)-(x.v-o.v)*(u-o.u))/metres>.3
      })
      const [ex,ez]=out(o.u,o.v),[tx,tz]=out(u,v),h=place.y
      return {id:j.id,skill:j.skill,metres,clear:free&&open(ctx,{x:ex,y:h+1.6,z:ez},{x:tx,y:h+1.2,z:tz})}
    })
  },organised?{
    energy:id=>field.find(id)?.energy??1,
    here:id=>id!==player||Math.abs(ctx.player.y-place.y)<3&&distance(place,ctx.player.x,ctx.player.z)<=(match.snapshot().phase==='gathering'?0:absent),
    beside(id){
      const p=id===player?into(ctx.player.x,ctx.player.z):field.find(id),side=field.find(id)?.side
      return !!p&&!!side&&Math.hypot(p.u-benchAt(side).u,p.v-benchAt(side).v)<=turns.beside
    }
  }:undefined)
  const ball=basketballMesh()
  ctx.scene.add(ball)
  /** Who is arguing now, and whether they speak first or answer. */
  const arguing=new Map<string,boolean>()
  let blown=-1,spoken:{id:string,until:number}|null=null
  /** Balls left for practice are put away, and so are those of a gym that is entered while the game is on. */
  const practice=(on:boolean)=>practiceAt(place)(on)
  let tidy=1
  practice(false)
  const drawnHere=()=>[...field.bodies,...field.officials].filter(b=>!b.self)
  let talk=0
  /** Give a body to the crowd, which draws it. */
  function dress(b:Body){
    const judge=field.officials.includes(b),id=numbers.get(b.id)!,g:Guidance={x:0,y:0,z:0,a:0,phase:0,moving:0,running:0,action:'play',
      gesture:npc=>{
        if(arguing.has(b.id))talkPose(npc,talk,arguing.get(b.id)!)
        else if(judge)officialPose(npc,b.signal)
        else playPose(npc,b,field.ball,state.phase==='live')
      }}
    mine.set(id,g)
    if(id>=drawn&&id<guests)residents.alias(id,b.id)
    crowd.guidance.set(id,g)
  }
  drawnHere().forEach(dress)
  function come(e:Entry){field.enter(e);dress(field.find(e.id)!)}
  /** Bodies are drawn from the last step, before features update, so the ball is shown where that step left it. */
  function show(){
    const [x,z]=out(field.ball.u,field.ball.v)
    ball.position.set(x,floor(x,z)+field.ball.h,z)
    ball.rotation.set(field.ball.spin,place.yaw+.17,field.ball.spin*.23,'YXZ')
  }
  function guide(){
    for(const b of drawnHere()){
      const id=numbers.get(b.id)!,g=mine.get(id)!,[x,z]=out(b.u,b.v)
      const {moving,running}=movement(b.speed)
      const cu=Math.cos(b.heading),cv=Math.sin(b.heading)
      g.x=x;g.z=z;g.y=floor(x,z);g.a=Math.atan2(-(cu*c+cv*s),-(cv*c-cu*s))
      g.phase=b.phase;g.moving=moving;g.running=running
    }
  }
  guide();show()
  let stopped=false,free=false,greeting='',greets=0,instant=first.instant
  /** Bodies go on and off as the match's own list of players changes. */
  function sync(){
    const {line,phase,out:banned}=match.snapshot()
    if(over(phase))return
    for(const side of ['a','b'] as const)for(const id of line[side].active){
      const b=field.bodies.find(b=>b.id===id)
      if(id===player&&!b)field.enter({...entryOf({id,side}),side})
      else if(!b&&organised)come(entryOf({id,side,name:residents.get(id)?.name}))
      else if(b?.waits)field.bring(id,side)
    }
    // Late comers stand at their bench.
    if(organised)for(const side of ['a','b'] as const)for(const id of line[side].bench)
      if(id!==player&&!field.bodies.some(b=>b.id===id))come({...entryOf({id,side,name:residents.get(id)?.name}),waits:true})
    for(const b of [...field.bodies])if(!b.waits&&!line[b.side].active.includes(b.id))field.retire(b.id,true,banned.includes(b.id))
  }
  /** Bodies do what the engine says about them: argue, whistle, and leave when they are sent off. */
  function officiate(me:{u:number,v:number}|null,dt:number){
    const d=desk?.desk(key)
    talk+=dt;arguing.clear()
    const list:{id:string,face:{u:number,v:number}|null}[]=[]
    const reply=()=>{
      if(spoken&&(spoken.until-=dt)<=0)spoken=null
      if(spoken&&me&&!arguing.has(spoken.id)){list.push({id:spoken.id,face:me});arguing.set(spoken.id,false)}
      field.quarrels(list)
    }
    if(!d||over(state.phase)){reply();return}
    const spot=(id:string)=>id===player?me:field.find(id)??null
    const near=(p:{u:number,v:number})=>[...field.officials].sort((a,b)=>Math.hypot(a.u-p.u,a.v-p.v)-Math.hypot(b.u-p.u,b.v-p.v))[0]
    for(const q of d.quarrels){
      const p=spot(q.person),other=q.with??(p&&near(p)?.id)
      if(!p||!other)continue
      if(q.person!==player){list.push({id:q.person,face:spot(other)});arguing.set(q.person,true)}
      if(q.with===null){list.push({id:other,face:p});arguing.set(other,false)}
    }
    reply()
    if(d.whistle&&d.whistle.at!==blown){
      blown=d.whistle.at
      const one=d.whistle.judge??near(field.ball)?.id
      // The arm stays up until 1.25 s after the contact.
      if(one&&d.now-blown<1000)field.signal(one,(bounds.signal-bounds.whistle-(d.now-blown))/1000)
    }
    const {leaving}=d.temper
    if(leaving){
      const p=spot(leaving.person)
      if(!p||Math.abs(p.u)>place.length/2||Math.abs(p.v)>place.width/2)desk!.gone(key,leaving.person)
    }
  }
  const struck=new Set<number>()
  return {field,numbers,ball,match,out,into,floor,
    get state(){return state},
    /** The official the player could speak to about the last whistle. */
    listener(){
      const d=desk?.desk(key),p=into(ctx.player.x,ctx.player.z),{line,out:banned}=match.snapshot()
      if(!d?.whistle||over(state.phase)||d.now-d.whistle.at>bounds.argue||d.whistle.argued.includes(player)||banned.includes(player)||
        ![line.a,line.b].some(l=>l.active.includes(player)||l.bench.includes(player)))return null
      return field.officials.map(b=>({b,d:Math.hypot(b.u-p.u,b.v-p.v)})).filter(o=>o.d<=bounds.near).sort((a,b)=>a.d-b.d)[0]?.b??null
    },
    /** Whoever touched the player in the last three seconds, while there is nobody to whistle for it. */
    offender(){
      const d=judges.length?null:desk?.desk(key)
      const c=d?.contacts.filter(c=>c.against===player&&!c.called&&d.now-c.at<=bounds.call).at(-1)
      return c?field.find(c.by)??null:null
    },
    /** The nearest official to the player, after the game too. */
    official(){
      const p=into(ctx.player.x,ctx.player.z)
      return field.officials.map(b=>({b,d:Math.hypot(b.u-p.u,b.v-p.v)})).filter(o=>o.d<=bounds.near).sort((a,b)=>a.d-b.d)[0]?.b??null
    },
    /** An official turns to the player and answers. */
    answer(id:string){spoken={id,until:2.5}},
    /** One of the people here turns to the player for a moment. */
    greet(id:string){greeting=id;greets=1.8},
    update(dt:number){
      if(stopped||!(dt>0))return
      show()
      state=rules()
      if((tidy-=dt)<=0){tidy=1;if(!free)practice(false)}
      const p=ctx.player,me=into(p.x,p.z),here=Math.hypot(me.u,me.v)<40&&Math.abs(p.y-place.y)<1.5
      const dx=-Math.sin(p.heading),dz=-Math.cos(p.heading),heading=Math.atan2(dx*s+dz*c,dx*c-dz*s)
      const talking:string[]=[]
      if((greets-=dt)>0)talking.push(greeting)
      sync()
      // After a jump in time everybody is somewhere else, and nobody runs there.
      const now=match.snapshot().instant
      if(now-instant>dt*1000+3000&&script()&&!over(state.phase))field.arrange()
      instant=now
      for(const [person,n] of numbers){
        const fight=crowd.encounters.active.get(n)
        if(crowd.hold===n)talking.push(person)
        else if(fight){
          // A fight moves the body itself. Play picks it up where the fight leaves it.
          const q=into(fight.x,fight.z)
          field.place(person,q.u,q.v,field.find(person)!.heading);talking.push(person)
          // The player has hit somebody in the game, or an official.
          if(fight.hits>0&&!fight.dog&&!struck.has(n)&&!over(state.phase)&&field.bodies.some(b=>b.self)&&
            (field.officials.some(b=>b.id===person)||field.bodies.some(b=>b.id===person&&!b.waits))){
            struck.add(n)
            if(match.event({source,serial:serial+1,instant:match.snapshot().instant,kind:'contact',actor:player,target:person,data:{foul:'flagrant'}})!=='stale')serial++
            state=rules()
            blow()
          }
          if(fight.mode==='down'&&!over(state.phase)&&field.bodies.some(b=>b.id===person&&!b.waits))match.leave(person,'hurt')
        }else struck.delete(n)
      }
      officiate(here?me:null,dt)
      field.step(dt,here?{...me,heading}:null,talking)
      state=rules()
      // Between games anybody can practise again.
      if(over(state.phase)&&!free){free=true;practice(true)}
      guide()
      const own=field.bodies.find(b=>b.self)
      if(own&&here){
        // The player's own body is drawn already this frame, so the ball and the arms follow it at once.
        if(own.held)show()
        if(!over(state.phase)&&!ctx.avatar.body?.controlled)playPose(ctx.avatar,own,field.ball,state.phase==='live')
      }
    },
    stop(){
      if(stopped)return
      stopped=true
      // Navigation or another feature may have taken a number since, so only this court's entries go.
      for(const [id,g] of mine)if(crowd.guidance.get(id)===g)crowd.guidance.delete(id)
      for(const o of judges)crowd.uniforms.delete(numbers.get(o.id)!)
      blind?.()
      desk?.gone(key,player)
      ball.removeFromParent()
      practice(true)
    }}
}
export type Court=ReturnType<typeof createCourt>

type Worker={id:string,name:string,household:string,shift?:readonly number[]|null}
/** People with a part of their own elsewhere in the city, who would be in two places at once. */
const cast=new Set(['p0001','p0002','p0003','p0018','p0021','p0026','p0054','p0161','p0269',...crew])
/** Bring in a few residents from anywhere in town. Only the streets around the player are loaded otherwise. */
export async function roster(residents:Residents,workers:readonly Worker[],day:number,count=2493,want=16,tries=70){
  const rng=random(seed('park-court/roster/'+day)),found:Worker[]=[],asked=new Set<string>()
  for(let i=0;i<tries&&found.length<want;i++){
    const id='p'+String(1+Math.floor(rng()*count)).padStart(4,'0')
    if(asked.has(id))continue
    asked.add(id)
    const p=(residents.get(id)??await residents.loadIdentity?.(id)) as (Worker&{age?:number})|undefined
    if(p?.age&&p.age>=17&&p.age<=45&&!p.shift&&!cast.has(id))found.push({id,name:p.name,household:p.household,shift:p.shift})
  }
  return found.length>=6?found:[...found,...workers.filter(w=>!asked.has(w.id))]
}
/** Six adults for a day's games: one from each household, spread from quick to slow, and off work if enough are. */
export function regulars(workers:readonly Worker[],residents:Residents,day:number,minute:number,taken:(id:string,name:string)=>boolean){
  const rng=random(seed('park-court/'+day)),homes=new Set<string>()
  const found:Worker[]=[],busy=(w:Worker)=>!!w.shift&&(minute>=w.shift[0]&&minute<w.shift[1]||minute+1440<w.shift[1])
  const draw=workers.filter(w=>!cast.has(w.id)).map(w=>({w,k:rng()+Number(busy(w))}))
  for(const {w} of draw.sort((a,b)=>a.k-b.k||(a.w.id<b.w.id?-1:1))){
    const p=residents.get(w.id),age=p&&(p as {death?:unknown}).death===undefined?p.age??0:0
    if(age<17||age>45||homes.has(w.household)||taken(w.id,w.name))continue
    homes.add(w.household)
    // Nobody leaves work for this while six others are free.
    if(found.push(w)===40||found.length>=6&&busy(w))break
  }
  if(found.length>6&&busy(found.at(-1)!))found.pop()
  const pool=found.map(w=>({id:w.id,name:w.name,pace:skillOf(residents,w.id,'sport/pace'),skill:skillOf(residents,w.id,'sport/basketball')}))
  if(pool.length<6)return []
  // The more practised half turn out, and one of each third by pace goes to either side.
  const keen=pool.sort((a,b)=>b.skill-a.skill||(a.id<b.id?-1:1)).slice(0,Math.max(6,pool.length>>1)).sort((a,b)=>b.pace-a.pace||(a.id<b.id?-1:1))
  const pick=[0,1,2].flatMap(n=>{const i=Math.floor(n*(keen.length-2)/2);return [keen[i],keen[i+1]]})
  return [...new Set(pick)].map((p,i):Player=>({id:p.id,name:p.name,side:(i%4===0||i%4===3?'a':'b')}))
}

// Metres and seconds. Players may be there when the player loads in beside the court. Later they only come there while
// the player looks away, or after `patience` if the player never does.
const begins=130,ends=160,unseen=60,settling=15,patience=60,rest=90,stale=3*3600000,leap=10*60000,hours=[9,21],beside=2.5
const chat={reply:.6,after:3,ready:5}
export type Say=(line:{kind:'next'|'ahead'|'straight'|'picked'|'missed'|'dropped'|'out'|'left'|'called'|'refused'|'fouled'|'flagrant'|'captains'|'heard'|'technical'|'ejected'|
  'waiting'|'staying'|'benched'|'on'|'onto'|'seat'|'skipped'|'period'|'unskipped'|'rated'|'night'|'early'|'weather'|'hurt'|'home',name?:string,count?:number})=>void
/** What the player could do on the court now. The provider in thing.ts offers it. */
export type Choice={verb:'call'|'quit'|'pass'|'shoot'|'check'|'foul'|'argue'|'off'|'stay'|'skip'|'rate',target?:string,at?:{x:number,y:number,z:number},points?:number}
/** A match somebody else runs on the court, with prompts of its own. */
export type Visit={choices(facing:{x:number,z:number}):Choice[],act(c:Choice):boolean}
export function facingAngle(ctx:Pick<Context,'player'>,at:{x:number,z:number},facing:{x:number,z:number}){
  const dx=at.x-ctx.player.x,dz=at.z-ctx.player.z,d=Math.hypot(dx,dz)||1
  return Math.acos(Math.max(-1,Math.min(1,(dx*facing.x+dz*facing.z)/d)))
}
/** What the player can do with the ball in their hands: throw it to somebody, or at the rim, whichever they face. */
export function ballChoices(ctx:Context,court:Court,facing:{x:number,z:number}):Choice[]{
  const {field}=court,{place}=court.match.snapshot(),own=field.bodies.find(b=>b.self)
  if(!own?.held||own.act||field.ball.mode!=='held')return []
  const height=place.y
  const spot=(u:number,v:number,h:number)=>{const [x,z]=court.out(u,v);return {x,y:height+h,z}}
  const off=(at:{x:number,z:number})=>facingAngle(ctx,at,facing)
  if(court.state.phase!=='live'){
    const {stage,from,to}=field.check
    return stage===2&&to===player?[{verb:'check',target:from}]:[]
  }
  const mates=field.bodies.filter(b=>b.side===own.side&&!b.self&&!b.waits).map(b=>({b,at:spot(b.u,b.v,1.2)})).map(o=>({...o,k:off(o.at)})).sort((a,b)=>a.k-b.k)
  const rim=spot(own.side==='a'?basketOffset:-basketOffset,0,3.05),k=off(rim),near=Math.hypot(rim.x-ctx.player.x,rim.z-ctx.player.z)<9
  // Whatever the player faces: the rim, or else whichever teammate is closest to straight ahead.
  if(near&&k<.45&&!(mates[0]&&mates[0].k<k-.12&&mates[0].k<.2))return [{verb:'shoot',at:rim}]
  return mates.length?[{verb:'pass',target:mates[0].b.id,at:mates[0].at}]:[]
}
/** Danger stops a match: a storm, or a vehicle on the playing area. It goes on once there has been none for a minute. */
export function guard(ctx:Context,storm:()=>boolean){
  let look=0,quiet=0
  const vehicle=({x,y,z,yaw,length,width}:Place)=>{
    const {vehicles}=ctx.physics,c=Math.cos(yaw),s=Math.sin(yaw)
    if(!vehicles)return false
    for(let u=-length/2+1;u<length/2;u+=2)for(let v=-width/2+1;v<width/2;v+=2)
      if(vehicles.blocked(x+u*c+v*s,y+.4,z-u*s+v*c,1,.8))return true
    return false
  }
  return (match:Match,dt:number)=>{
    if((look-=dt)>0)return
    const waited=.5-look,s=match.snapshot(),danger=storm()||vehicle(s.place)
    look=.5
    if(danger){quiet=0;if(['live','dead','break'].includes(s.phase))match.suspend('danger')}
    else if(s.phase==='suspended'){if((quiet+=waited)>=60)match.resume()}
    else quiet=0
  }
}
/** The shipped game keeps one pickup game going on the park court by day in dry weather. */
export function parkGame(ctx:Context,engine:ReturnType<typeof createRules>,residents:Residents,now:()=>number,dry:()=>boolean,
  say:Say=()=>{},status:()=>{travelling:boolean,down:boolean}=()=>({travelling:false,down:false}),storm:()=>boolean=()=>false){
  const {service}=engine,key='park-court',prefix=key+'/'
  // The ground under the court arrives with its tile, so its height is read when a game is near.
  const spot=()=>parkPlace(ctx),place=basketball
  const queue:CourtQueue=createQueue(engine.court(key),id=>skillOf(residents,id,'sport/basketball'),
    id=>id===player||(residents.get(id) as {death?:unknown}|undefined)?.death===undefined,engine.keep)
  const {book}=queue
  let known:{day:number,list?:readonly Worker[]}|undefined
  let court:Court|undefined,players:readonly Player[]=[],matchId='',wait=0,age=0,held=false,asking=''
  /** Between games: who plays next once they are picked, and how long the player has to come. */
  let settled='',sides:Sides|null=null,call=0,out=0,reply:null|{t:number,straight:boolean}=null
  /** Why no new game can start now, what the player has heard about it, and whether they know that they are picked. */
  let shut:'night'|'weather'|null=null,told:'night'|'weather'|null=null,asked=false
  /** Seconds that a game from before a reload still waits for the player. */
  let back=0,then=now()
  let last:{x:number,z:number}|undefined
  /** Seconds that the player has watched an empty court where people want to play. */
  let watched=0
  const corner=new T.Vector3()
  /** Whether anybody on the court or along its sides would be on the screen. */
  function inView(){
    const {camera}=ctx
    if(!camera)return true
    for(let u=-15;u<=15;u+=3)for(let v=-9;v<=9;v+=3){
      const [x,z]=place.at(u,v)
      corner.set(x,ctx.player.y+1,z).project(camera)
      if(corner.z<1&&Math.abs(corner.x)<1.2)return true
    }
    return false
  }
  /** A match with officials, drawn by whoever runs it. */
  let visiting:Visit|undefined
  const safe=guard(ctx,storm)
  const angle=facingAngle.bind(null,ctx)
  const above=(c:Court,b:{u:number,v:number},h:number)=>{const [x,z]=c.out(b.u,b.v);return {x,y:ctx.ground.at(place.x,place.z)+h,z}}
  // Somebody calls a foul on the player, or argues about one of the player's.
  const off=engine.service.subscribe('sports-rules/court',e=>{
    if(e.type!=='foul'||!court||e.match!==court.match.snapshot().id)return
    const f=court.match.snapshot().foul,c=engine.desk(e.match)?.contacts.filter(c=>c.by===player).at(-1)
    if(f?.person===player&&f.kind!=='flagrant'&&c)say({kind:'fouled',name:nameOf(c.against)})
  })
  const away=()=>Math.hypot(ctx.player.x-place.x,ctx.player.z-place.z)
  const today=()=>Math.floor(now()/86400000)
  const nameOf=(id:string)=>(known?.list?.find(w=>w.id===id)?.name??residents.get(id)?.name??id).split(' ')[0]
  engine.host({join:(id,person)=>id.startsWith(prefix)&&queue.join(person),leave:(id,person)=>id.startsWith(prefix)&&queue.leave(person),
    next:id=>id.startsWith(prefix)?queue.next():undefined,
    saveBook(id){
      // Retained and called sides aren't a match yet. Preserve the turn without changing live play.
      if(id===key&&needsReservation())return {...book,groups:[[player],...book.groups]}
    }})
  function summon(){
    const day=today(),mine:typeof known=known={day}
    roster(residents,ctx.city.workers,day).then(list=>{mine.list=list},error=>{
      // Without the pages of the town, whoever lives nearby plays.
      if(!ctx.signal.aborted)console.warn('sports-rules roster',error)
      mine.list=[...ctx.city.workers]
    })
  }
  const taken=(id:string,name:string)=>ctx.people.guidance.has(numberOf(id,name))
  /** Two more people come along to wait for the next game. */
  function company(){
    const homes=new Set(players.map(p=>known?.list?.find(w=>w.id===p.id)?.household)),found:string[]=[]
    for(const w of known?.list??[]){
      if(found.length===2)break
      const age=residents.get(w.id)?.age??0
      if(age<17||age>45||cast.has(w.id)||homes.has(w.household)||players.some(p=>p.id===w.id)||taken(w.id,w.name))continue
      homes.add(w.household);found.push(w.id)
    }
    return found
  }
  const line=()=>{const s=court?.match.snapshot();return s&&!over(s.phase)?s.line:undefined}
  const playing=()=>{const l=line();return !!l&&(l.a.active.includes(player)||l.b.active.includes(player))}
  const short=()=>{const l=line();return !!l&&court!.state.phase==='dead'&&(l.a.active.length<3||l.b.active.length<3)}
  /** Where the player is: metres outside the lines, and metres inside them. */
  function edge(){
    const p=ctx.player,c=Math.cos(place.yaw),s=Math.sin(place.yaw),dx=p.x-place.x,dz=p.z-place.z
    const level=Math.abs(p.y-ctx.ground.at(place.x,place.z))<1.5
    return {out:level?distance({...place,world,y:0},p.x,p.z):Infinity,in:Math.min(place.length/2-Math.abs(dx*c-dz*s),place.width/2-Math.abs(dx*s+dz*c))}
  }
  const onCourt=()=>edge().in>=0&&edge().out===0
  /** Everybody has long given up on this game. No one is sent on for them, and the queue stays as it is. */
  function expire(match:Match){
    const {line}=match.snapshot(),on=[...line.a.active,...line.b.active],{groups}=book
    book.groups=[];book.streak=null
    while(!over(match.snapshot().phase))match.leave(match.snapshot().line.a.active[0]??match.snapshot().line.b.active[0],'left')
    book.groups=[...groups,on.filter(p=>p!==player)].filter(g=>g.length);engine.keep()
    if(on.includes(player))say({kind:'home'})
  }
  /** A game that was still on when the court was last here. */
  const unfinished=({x,y,z}:Place)=>service.near(world,x,y,z,1).find(m=>m.snapshot().id.startsWith(prefix)&&!over(m.snapshot().phase))
  /** The player's own game goes on after a reload, late or in rain too, as it would have without one. */
  const owed=()=>{const l=unfinished(spot())?.snapshot().line;return !!l&&(l.a.active.includes(player)||l.b.active.includes(player))}
  function start(minute:number,from?:Field){
    const place=spot()
    if(!Number.isFinite(place.y))return
    const kept=unfinished(place)
    let match=kept??null
    if(kept&&now()-kept.snapshot().start>stale){expire(kept);return}
    const member=(id:string,side:Side,waits=false):Player=>({id,side,waits,name:known?.list?.find(w=>w.id===id)?.name??residents.get(id)?.name})
    const bystanders=()=>queue.people().filter(id=>id!==player).map((id,i)=>member(id,i%2?'b':'a',true))
    if(kept){
      const {line}=kept.snapshot()
      // The queue is saved as it is, and a game as it was up to ten seconds before. Whoever is in both has their place in the game.
      for(const id of [...line.a.active,...line.b.active])queue.leave(id)
      players=[...(['a','b'] as const).flatMap(side=>line[side].active.map(id=>member(id,side))),...bystanders()]
      const missing=players.filter(p=>p.id!==player&&!residents.get(p.id))
      if(missing.length){
        // After a reload the game waits for its players' own pages.
        if(asking!==kept.snapshot().id){
          asking=kept.snapshot().id
          const gone=()=>{for(const p of missing)if(!residents.get(p.id)&&!queue.leave(p.id))kept.leave(p.id,'gone')}
          Promise.all(missing.map(p=>residents.loadIdentity?.(p.id))).then(gone,
            error=>{if(!ctx.signal.aborted){console.warn('sports-rules players',error);gone()}})
        }
        return
      }
    }else{
      // Somebody else's game has the court. One that is only planned does not need it yet.
      if(service.near(world,place.x,place.y,place.z,1).some(m=>{const {phase}=m.snapshot();return !over(phase)&&phase!=='planned'}))return
      if(from&&sides){
        const next=sides
        players=[...next.a.map(id=>member(id,'a')),...next.b.map(id=>member(id,'b')),...bystanders()]
      }else{
        players=regulars(known?.list??ctx.city.workers,residents,today(),minute,taken)
        if(players.length!==6)return
        // New arrivals join behind the turn saved when the old court closed.
        book.groups=queue.has(player)?[[player]]:[];book.streak=null
        const two=company()
        if(two.length)book.groups.push(two)
        players=[...players,...bystanders()]
      }
      const team=(k:Side)=>players.filter(p=>p.side===k&&!p.waits).map(p=>p.id)
      matchId=prefix+Math.floor(now())
      for(let n=1;service.match(matchId)||service.finals().some(f=>f.id===matchId);n++)matchId=prefix+Math.floor(now())+'/'+n
      const {status}=service.open('sports-rules',{id:matchId,rules:'basketball-pickup',start:Math.floor(now()),place,
        sides:{a:{name:'Home',players:team('a')},b:{name:'Away',players:team('b')}}})
      if(status!=='committed')return
      match=service.match(matchId)
    }
    if(!match)return
    court?.stop();sides=null;call=0;out=0;back=0
    const team=players.filter(p=>!p.waits&&p.side===players.find(o=>o.id===player&&!o.waits)?.side)
    // The page was loaded again during their game, and they are somewhere else now. The others wait for them.
    if(kept&&team.length&&!onCourt())back=limits.back
    court=createCourt(ctx,residents,match,players,seed(match.snapshot().id),from,engine,[],()=>{queue.respect(-2);say({kind:'flagrant'})},()=>back>0)
    if(back){const mate=team.find(p=>p.id!==player);if(mate)say({kind:'picked',name:nameOf(mate.id),count:back})}
  }
  const called=()=>!!sides&&[...sides.a,...sides.b].includes(player)
  const needsReservation=()=>!queue.has(player)&&(queue.retained(player)||call>0&&called())
  /** In the queue, picked, or staying on after a win. */
  const waiting=()=>queue.has(player)||called()||queue.retained(player)
  /** Somebody picked goes back to the front of the queue, and the next person plays. */
  function miss(){
    sides=queue.miss(sides!)
    if(!sides)call=0
  }
  /** The end of a game: the winners stay or not, and the player's respect. */
  function finish(){
    const s=court!.match.snapshot()
    if(settled===s.id)return
    settled=s.id
    const teams={a:s.line.a.active,b:s.line.b.active} as Sides,winner=s.winner==='a'||s.winner==='b'?s.winner:null
    const mine=(['a','b'] as const).find(k=>teams[k].includes(player))
    // A game without a called foul is worth as much as a win. The fouled person has to call it.
    if(mine&&winner)queue.respect((mine===winner?1:0)+(s.fouls[player]?0:1))
    queue.finish(teams,winner)
    sides=null;call=0;wait=queue.has(player)||mine===winner&&winner?chat.after:rest
  }
  function unload(delay:number){
    // A fresh match won't reuse the winning side. Keep the player's turn and time away.
    if(needsReservation()){
      book.groups.unshift([player]);engine.keep()
    }
    queue.releaseWinners()
    court!.stop();court=undefined;wait=delay;sides=null;call=0;back=watched=0
  }
  function between(dt:number,hour:number){
    finish()
    if(!sides&&queue.has(player))wait=Math.min(wait,chat.after)
    wait-=dt
    if(wait>0)return
    if(shut){
      if(away()>unseen*1.8)unload(rest)
      // Sides that are picked already play when they can, and the player is called again then.
      else{wait=waiting()?chat.after:rest;asked=false}
      return
    }
    if(!sides){
      sides=queue.pick();asked=false
      if(!sides){wait=rest;return}
    }
    if(called()&&!asked){
      asked=true;call=limits.call
      const team=sides.a.includes(player)?sides.a:sides.b,captain=team.find(p=>p!==player)!
      court!.greet(captain);say({kind:'picked',name:nameOf(captain)})
    }
    if(called()&&!onCourt()){
      call-=dt
      if(call>0)return
      miss()
      say({kind:'missed'})
      if(!sides){wait=chat.after;return}
    }
    start(hour*60,court!.field)
    if(sides)wait=chat.ready
  }
  /** The rule for leaving a live game, and the one for a place in the queue. */
  function presence(dt:number){
    const p=ctx.player,{travelling,down}=status(),jumped=!!last&&Math.hypot(p.x-last.x,p.z-last.z)>30
    last={x:p.x,z:p.z}
    // Nobody misses a turn while there are no games.
    if(queue.tick(shut?0:dt,away(),!!sides&&called())){
      if(sides&&called()){
        miss();queue.leave(player)
        if(!sides)wait=rest
      }
      say({kind:'dropped'})
    }
    if(!playing()){out=back=0;return}
    if(down){
      const on=replace('hurt')
      if(on!==null)say(on?{kind:'hurt',name:nameOf(on)}:{kind:'out'})
      return
    }
    if(back>0){
      if(onCourt())back=0
      else if((back-=dt)<=0){
        // As after any call, somebody goes on for them and they are next. Without anybody the place stays open.
        if(!queue.people().some(p=>p!==player)||replace('away')===null)back=limits.back
        else{book.groups.unshift([player]);engine.keep();say({kind:'missed'})}
      }
      out=0
      return
    }
    if(edge().out<=limits.out){out=0;return}
    out+=dt
    if(out<limits.leaving&&!travelling&&!jumped)return
    const on=replace('left')
    if(on===null)return
    queue.respect(-1);out=0
    say(on?{kind:'left',name:nameOf(on)}:{kind:'out'})
  }
  /** The player is out of the live game. Gives whoever took the place, if anybody did, and null when nothing changed. */
  function replace(reason:string){
    const before=line()!,side=before.a.active.includes(player)?'a':'b',i=before[side].active.indexOf(player)
    if(court!.match.leave(player,reason)!=='committed')return null
    back=0
    return line()?.[side].active[i]
  }
  /** A side that is short is filled at a dead ball: the player if they stand on the court, else a resident. */
  function fill(){
    if(!short())return
    const first=queue.people().find(p=>p!==player||edge().out===0)
    if(!first)return
    queue.leave(first)
    if(court!.match.join(first)!=='committed')queue.join(first)
  }
  return {
    queue,
    get court(){return court},
    get sides(){return sides},
    get call(){return call},
    playing,
    /** Prompts for a match with officials, from whoever draws it. */
    visit(v:Visit|undefined){visiting=v},
    engine,say,
    /** A test page takes the court for its own scenes, and gives it back. */
    hold(on:boolean){if(on){court?.stop();court=undefined}held=on},
    /** What E does here, most useful first. */
    choices(facing:{x:number,z:number}):Choice[]{
      if(visiting)return visiting.choices(facing)
      if(held)return []
      const by=court&&playing()?court.offender():null
      if(court&&by){
        // Beside whoever did it. With the ball in hand it takes a look at them.
        const at=above(court,by,1.3)
        if(angle(at,facing)<(court.field.bodies.find(b=>b.self)?.held?.4:1.2))return [{verb:'foul',target:by.id,at}]
      }
      if(court&&playing()&&court.field.bodies.some(b=>b.self))return ballChoices(ctx,court,facing)
      const e=edge()
      if(e.out>beside||e.in>beside)return []
      const dx=place.x-ctx.player.x,dz=place.z-ctx.player.z
      if((dx*facing.x+dz*facing.z)/(Math.hypot(dx,dz)||1)<.2)return []
      // Without a game to come, somebody who is picked or stays on may give that up too.
      if(queue.has(player)||shut&&waiting())return [{verb:'quit'}]
      if(!court||waiting()||shut&&!short())return []
      if(!over(court.state.phase)&&court.match.snapshot().out.includes(player))return []
      return [{verb:'call'}]
    },
    act(c:Choice):boolean{
      if(visiting)return visiting.act(c)
      if(c.verb==='quit'){
        if(sides&&called())miss()
        if(!queue.leave(player))return false
        reply=null;say({kind:'out'})
        return true
      }
      if(!court)return false
      if(c.verb==='foul'){
        const answer=court.match.call(player,c.target!,'foul')
        if(answer!=='committed'&&answer!=='disputed')return false
        say({kind:answer==='committed'?'called':'refused',name:nameOf(c.target!)})
        return true
      }
      if(c.verb==='pass'||c.verb==='check')return court.field.use(c.target)
      if(c.verb==='shoot')return court.field.use()
      const answer=over(court.state.phase)?queue.join(player)?'queued':'duplicate':court.match.join(player)
      if(answer!=='queued'&&answer!=='committed')return false
      reply={t:chat.reply,straight:answer==='committed'}
      return true
    },
    update(dt:number,hour:number){
      age+=dt
      const t=now(),jump=t-then>dt*1000+leap
      then=t
      if(held)return
      shut=hour<hours[0]||hour>=hours[1]?'night':dry()?null:'weather'
      if(court&&line()&&t-court.match.snapshot().start>stale)expire(court.match)
      if(jump){
        // Time has gone by at once. Without a game to play people went home, and others may be here by now.
        age=0
        if(!court)wait=0
        else if(!line()&&(shut||t-court.match.snapshot().start>stale))unload(0)
      }
      presence(dt)
      const d=away()
      if(!shut)told=null
      // A game that has begun goes on in the rain, which may stop before it ends. At night it is the last.
      else if(told!==shut&&d<=begins&&waiting()&&(shut==='night'||!line())){
        told=shut
        if(!reply?.straight)reply=null
        say({kind:shut==='night'&&hour<hours[0]?'early':shut})
      }
      if(court){
        if(reply&&(reply.t-=dt)<=1e-9){
          // Whoever stands nearest among those waiting answers, or anybody when nobody waits.
          const p=court.into(ctx.player.x,ctx.player.z),{bodies}=court.field
          const one=[...bodies].filter(b=>!b.self).sort((a,b)=>Number(b.waits)-Number(a.waits)||Math.hypot(a.u-p.u,a.v-p.v)-Math.hypot(b.u-p.u,b.v-p.v))[0]
          const count=queue.ahead(player)
          if(one){court.greet(one.id);say(reply.straight?{kind:'straight',name:nameOf(one.id)}:count>0&&count>=3?{kind:'ahead',name:nameOf(one.id),count}:{kind:'next',name:nameOf(one.id)})}
          reply=null
        }
        safe(court.match,dt)
        court.update(dt)
        if(d>ends){unload(0);return}
        if(!over(court.state.phase)){fill();return}
        between(dt,hour)
        return
      }
      if(d>begins||shut&&!owed()){watched=0;return}
      if(known?.day!==today())summon()
      wait-=dt
      if(!known!.list||wait>0||d<unseen&&age>settling&&inView()&&(watched+=dt)<patience)return
      start(hour*60);wait=court?rest:5
    },
    stop(){off();visiting=undefined;engine.host(undefined);court?.stop();court=undefined}
  }
}
