import {clamp,lerp,random,smooth,wrap} from '../../geo.ts'
import {movement} from '../character-animation/rig.ts'
import {basketOffset} from '../../park-plan.ts'
import {other,over,type Data,type Kind,type Phase,type Side} from './families.ts'
import {arc,chance,freeThrow,topSpeed} from './skills.ts'

// Everything here is in metres on the court: u runs to the rim side `a` attacks, v across it, h up.
// A body faces (cos heading, sin heading).
export const rim=3.05,ballRadius=.122,apart=.45,clearance=.69
/** How near two people are when they touch: two residents, or a resident and the player, who is kept further off. */
export const touches={resident:.45,player:.75}
const tau=1.1,gravity=9.81,halfLength=13.4,halfWidth=7
/** Hands of a figure at scale 1: where a held ball sits, where a shot and a pass leave. */
export const hands={hold:[.36,1.02],shoot:[.34,1.901],pass:[.47,1.27],dribble:[.42,.93]} as const,sideways=.27
const release={shoot:.25,pass:.18},follow={shoot:.84,pass:.45}

/** Somebody with `waits` stands at the benches for a later game, and `self` is moved by the person playing. */
export type Entry=Readonly<{id:string,side:Side,pace:number,basketball:number,stamina:number,scale?:number,waits?:boolean,self?:boolean,energy?:number}>
export type Purpose='handle'|'drive'|'spot'|'receive'|'mark'|'guard'|'fetch'|'rebound'|'rest'|'order'|'throw'|'judge'|'argue'|'leave'
export type Intent={u:number,v:number,purpose:Purpose
  /** Run past the point without slowing for it. */
  through?:boolean,limit?:number,face?:{u:number,v:number}}
export type Body={id:string,side:Side,scale:number,top:number,skill:number,stamina:number
  u:number,v:number,heading:number,vu:number,vv:number,speed:number,energy:number,phase:number,metres:number
  intent:Intent,act:null|{kind:'shoot'|'pass',t:number,aim:{u:number,v:number},to?:string,free?:boolean,cue?:Cue},spot:number,held:boolean
  waits:boolean,self:boolean
  /** Seconds left of a stagger, and seconds an official's arm stays up. */
  stagger:number,signal:number
  /** Sent off, and on the way out. */
  out:boolean}
type Point={u:number,v:number,h:number}
/** What a match that goes on by itself has next, at an instant of the match: whose play it is, and what comes of it. */
export type Cue=Readonly<{at:number,kind:Kind,actor:string,target?:string,data?:Data}>
export type Ball=Point&{spin:number,mode:'held'|'pass'|'shot'|'loose'
  by:string|null,to:string|null,t:number,time:number,from:Point,end:Point,made:boolean,points:number,free:boolean
  vu:number,vv:number,vh:number,slip:Point}
export type Rules={phase:Phase,ball:Side|null,ready:number,at:number,throws?:{side:Side,left:number}|null}
/** An official on the court. They judge; they never play. */
export type Referee=Readonly<{id:string,pace?:number,scale?:number}>
export type Mark={kind:Kind|'rim'|'check',actor:string,target?:string,speed?:number,gap?:number,shooting?:boolean,set?:boolean,at:number,u:number,v:number,h:number,made?:boolean,chance?:number,from?:number,near?:number
  /** For a shot of a listed game: milliseconds from the listed instant to the ball at the rim, and who should have taken it. */
  off?:number,cast?:string,points?:number}
export type Options={seed:number,entries:readonly Entry[]
  /** An earlier game by the same people, who start from where it left them. */
  from?:Pick<Field,'bodies'|'ball'>
  /** Read again after every event. */
  rules:()=>Rules
  emit:(kind:Kind,actor:string,data?:Data,target?:string)=>boolean
  officials?:readonly Referee[]
  /** Each side has a bench of its own, where its substitutes stand. */
  benches?:boolean
  /** The game started before this field did, so nobody checks the ball. */
  begun?:boolean
  /** The next events of a game that goes on by itself. The field then shows them and decides nothing. */
  script?:()=>{at(n:number):{at:number,event?:Omit<Cue,'at'>}|undefined}|null
  /** Metres from the middle to each rim. */
  rim?:number
  /** What a basket is worth from inside the arc and from outside. */
  worth?:readonly [number,number]
  /** Move a body one short step past walls and posts. */
  walk?:(u:number,v:number,du:number,dv:number)=>readonly [number,number]
  clear?:(u:number,v:number)=>boolean}

const rimOf=(side:Side,metres:number=basketOffset)=>side==='a'?metres:-metres
/** Places outside the arc, one for each attacker: straight out, 35 degrees to either side, and the two corners. */
export function openSpot(side:Side,n:number){
  const [r,k]=[[7.2,0],[7,35],[7,-35],[6.5,74],[6.5,-74]][n%5],a=k*Math.PI/180
  return {u:rimOf(side)-Math.sign(rimOf(side))*r*Math.cos(a),v:r*Math.sin(a)}
}
/** Where the people waiting for a game stand: by turns at the two benches. */
export const bench=(n:number)=>({u:(n%2?1:-1)*(6+Math.floor(n/2)*.95),v:8.5})
/** The same for the substitutes of a side. The first place at `±6` stays free for the player. */
export const sideBench=(side:Side,n:number)=>({u:(side==='a'?-1:1)*(6+(n+1)*.95),v:8.5})
/** Metres from the middle of the rim to the free throw line. */
const line=4.2
const gap=(a:{u:number,v:number},b:{u:number,v:number})=>Math.hypot(a.u-b.u,a.v-b.v)
/** Free flight from one point to another in a given time. */
function flight(a:Point,b:Point,t:number,time:number):Point{
  const k=t/time
  return {u:lerp(a.u,b.u,k),v:lerp(a.v,b.v,k),h:lerp(a.h,b.h,k)+gravity*.5*t*(time-t)}
}

export function createField(options:Options){
  const {entries}=options,rng=random(options.seed),hoop=(side:Side)=>rimOf(side,options.rim)
  /** In a listed game the events are the match's own, and the rules are read once a step. */
  let cue:Cue|null=null,scripted=false,view:Rules|undefined,clock=0
  const rules=()=>scripted?view!:options.rules()
  const emit=(...e:Parameters<Options['emit']>)=>scripted?e[0]!=='contact':options.emit(...e)
  /** Read the list at an instant of the match. */
  function prompt(at:number){
    const list=options.script?.()
    clock=at;scripted=!!list;cue=null
    if(!list)return
    for(let n=0;n<8&&!cue;n++){const x=list.at(n);if(!x)break;if(x.event)cue={at:x.at,...x.event}}
    const s=options.rules()
    // Nobody has the ball yet when a period starts. The list knows who will.
    view=s.ball||!cue?s:{...s,ball:sideFor(cue.actor)}
  }
  const sideFor=(id:string)=>bodies.find(b=>b.id===id)?.side??null
  const soon=()=>cue?(cue.at-clock)/1000:Infinity
  /** Whoever the list says takes the next shot, free throw or foul. A ball the other side gets is a miss by whoever has it. */
  const star=()=>cue&&(cue.kind==='touch'?at(ball.by):cue.kind==='contact'?at(cue.target??null):cue.kind==='restart'?undefined:at(cue.actor))
  const walk=options.walk??((u:number,v:number,du:number,dv:number)=>[u+du,v+dv] as const),clear=options.clear??(()=>true)
  const pose=(id:string)=>{
    const b=options.from?.bodies.find(b=>b.id===id)
    return b&&{u:b.u,v:b.v,heading:b.heading,phase:b.phase,metres:b.metres,energy:b.energy}
  }
  const make=(e:Entry,i:number,n:number):Body=>{
    const d=e.side==='a'?1:-1
    // Side a waits outside the arc with the ball, and side b stands between it and the rim.
    const spot=openSpot('a',n),u=e.side==='a'?spot.u-1.2:spot.u+1.6,v=e.side==='a'?spot.v:spot.v*.8
    return {id:e.id,side:e.side,scale:e.scale??1,top:topSpeed(e.pace),skill:e.basketball,stamina:e.stamina,
      u,v,heading:d>0?0:Math.PI,vu:0,vv:0,speed:0,energy:e.energy??1,phase:i*1.7,metres:0,
      intent:{u,v,purpose:'spot'},act:null,spot:n%5,held:false,waits:!!e.waits,self:!!e.self,stagger:0,signal:0,out:false,...pose(e.id)}
  }
  const bodies:Body[]=entries.map((e,i)=>{
    const b=make(e,i,entries.slice(0,i).filter(x=>x.side===e.side&&!x.waits===!e.waits).length)
    if(b.waits&&!pose(b.id))Object.assign(b,options.benches?sideBench(b.side,entries.slice(0,i).filter(x=>x.waits&&x.side===b.side).length):bench(entries.slice(0,i).filter(x=>x.waits).length),{heading:-Math.PI/2})
    return b
  })
  /** The officials, who start by turns on either side of the middle. */
  const judges=(options.officials??[]).map((o,i)=>Object.assign(make({id:o.id,side:'a',pace:o.pace??50,basketball:50,stamina:5,scale:o.scale},i,i),
    {u:i%2?2:-2,v:i%2?-7.6:7.6,heading:i%2?Math.PI/2:-Math.PI/2}))
  const worth=options.worth??[1,2] as const
  const at=(id:string|null)=>bodies.find(b=>b.id===id)
  /** Those in the game now. The player counts while they are near the court. */
  let team:Body[]=[]
  const gather=()=>{team=bodies.filter(b=>!b.waits&&!(b.self&&!guest))}
  const zero=():Point=>({u:0,v:0,h:0})
  const ball:Ball={u:0,v:0,h:0,spin:0,mode:'held',by:null,to:null,t:0,time:1,from:zero(),end:zero(),made:false,points:1,free:false,
    vu:0,vv:0,vh:0,slip:zero()}
  const orders=new Map<string,Intent>(),marks:Mark[]=[]
  let due:Cue|null=null,before:Phase|undefined
  let time=0,thinkAt=0,since=0,possession=0,attack:Side|null=null,plan:'bring'|'drive'='bring',driveFrom=0,marker:string|null=null
  let guest:{u:number,v:number,heading?:number}|null=null,victim='',sharing=0,call=0,begun=!!options.begun
  // The ball goes to a defender and back before the first restart.
  const check={stage:0,after:.4+.8*rng(),since:0,hold:.35+.6*rng(),from:'',to:'',side:'a' as Side}
  gather()

  const note=(kind:Mark['kind'],actor:string,p:Point,more:Partial<Mark>={})=>{
    marks.push({kind,actor,at:time,u:p.u,v:p.v,h:p.h,...more})
    if(marks.length>4000)marks.splice(0,1000)
  }
  /** Where the ball sits relative to the hands of the body that has it. */
  function carried(b:Body):Point{
    const s=b.scale,live=rules().phase==='live'
    let f:number=hands.hold[0],r=0,h:number=hands.hold[1]
    if(b.act){
      const [af,ah]=hands[b.act.kind],k=smooth(.02,release[b.act.kind],b.act.t)
      f=lerp(f,af,k);h=lerp(h,ah,k)
    }else if(live){
      // One bounce every half second, quickest at the ground.
      const x=Math.abs(2*(ball.t%.5)/.5-1),low=ballRadius/s
      f=hands.dribble[0];r=sideways;h=low+(hands.dribble[1]-low)*(1-(1-x)**2)
    }
    const c=Math.cos(b.heading),n=Math.sin(b.heading)
    return {u:b.u+s*(f*c-r*n),v:b.v+s*(f*n+r*c),h:h*s}
  }
  function take(b:Body){
    ball.mode='held';ball.by=b.id;ball.to=null;ball.t=0
    for(const x of bodies)x.held=x===b
    const p=carried(b)
    ball.slip={u:ball.u-p.u,v:ball.v-p.v,h:ball.h-p.h}
    since=time;thinkAt=0
  }
  function begin(side:Side){
    if(attack===side)return
    attack=side;sharing=0;possession=time;plan='bring'
    // Each attacker keeps one open place until the ball changes hands.
    const mine=team.filter(b=>b.side===side),free=[0,1,2,3,4].slice(0,Math.max(3,mine.length))
    // Whatever place the player is nearest is theirs, and the others share the rest.
    for(const b of [...mine].sort((x,y)=>Number(y.self)-Number(x.self)||Number(y.held)-Number(x.held)||(x.id<y.id?-1:1))){
      const n=free.reduce((m,i)=>gap(openSpot(side,i),b)<gap(openSpot(side,m),b)?i:m,free[0])
      b.spot=n;free.splice(free.indexOf(n),1)
    }
  }
  const nearest=(list:readonly Body[],p:{u:number,v:number},keep?:string|null)=>
    list.reduce<Body|undefined>((m,b)=>!m||gap(b,p)-(b.id===keep?.4:0)<gap(m,p)-(m.id===keep?.4:0)?b:m,undefined)
  const pressure=(b:Body)=>Math.min(Infinity,...team.filter(x=>x.side!==b.side).map(x=>gap(x,b)))

  /** Seconds the ball is in the air to the rim. */
  const airtime=(r:number)=>.62+.1*r
  /** Where the listed shot is taken from: outside the arc for a three, and as near as there is time for otherwise. */
  function stand(b:Body){
    const rimAt={u:hoop(b.side),v:0},r=gap(b,rimAt)||1,want=cue!.data?.points===3?7.25:1.5+(cue!.at%29)/29*3.1
    return {u:rimAt.u+(b.u-rimAt.u)*want/r,v:(b.v-rimAt.v)*want/r,r,want}
  }
  /** The handler's next choice. */
  function decide(b:Body,ready:boolean){
    const target={u:hoop(b.side),v:0},r=gap(b,target),spent=time-possession,kept=time-since
    const foes=team.filter(x=>x.side!==b.side),near=pressure(b)
    const shoot=()=>{b.act={kind:'shoot',t:-1,aim:target}}
    const pass=()=>{
      const mates=team.filter(m=>m.side===b.side&&m!==b&&!held(m)&&foes.every(f=>{
        // Nobody of the other side stands in the lane.
        const d=gap(b,m),k=((f.u-b.u)*(m.u-b.u)+(f.v-b.v)*(m.v-b.v))/(d*d||1)
        return k<.08||k>1.02||Math.abs((f.u-b.u)*(m.v-b.v)-(f.v-b.v)*(m.u-b.u))/d>.55
      })&&gap(b,m)<13&&gap(b,m)>2.4)
      // The player gets the ball a little more readily than somebody as open.
      const room=(m:Body)=>pressure(m)+(m.self?1.5:0)
      const to=mates.sort((p,q)=>room(q)-room(p)||(p.id<q.id?-1:1))[0]
      if(to)b.act={kind:'pass',t:-1,aim:{u:to.u,v:to.v},to:to.id}
      return !!to
    }
    if(!ready||kept<.35)return
    // The list says who shoots. Until then the ball only goes round.
    if(scripted){if(kept>.8&&soon()>6.5&&rng()<.12)pass();return}
    // With the player on the side the ball moves more, or they would only watch.
    if(kept>.6&&team.some(m=>m.self&&m.side===b.side)&&rng()<.3&&pass())return
    if(plan==='drive'){
      if(r<1.5||r<3.2&&near>1.7||time-driveFrom>3.2&&r<arc)return shoot()
      if(time-driveFrom>3.2)plan='bring'
      else if(r<6&&time-driveFrom>.5){
        // Pull up when there is room, or give it back out when there is none.
        const x=rng()
        if(near>1.35&&r>2.6&&x<.16)shoot()
        else if(near<1.1&&x<.34)pass()
      }
      return
    }
    const ahead=foes.some(x=>gap(x,target)<r-.2&&Math.abs(x.v-b.v*gap(x,target)/Math.max(1,r))<2.6)
    const start=()=>{plan='drive';driveFrom=time}
    if(!ahead&&r<13&&near>1.5)return start()
    if(gap(b,openSpot(b.side,b.spot))>1.4&&r>9.4&&spent<9)return
    if(spent>15)return r<8.2?shoot():start()
    const x=rng(),open=near>1.75
    if(kept>.6&&x<(open?.4:.09))return shoot()
    if(x<(open?.5:.22))return start()
    if(kept>.6&&x<.8)pass()
  }
  /** Whoever was fouled takes the free throws, or somebody of theirs when that is the player or nobody. */
  const thrower=(side:Side)=>(scripted&&cue?.data?.free?team.find(b=>b.id===cue!.actor&&b.side===side):undefined)??team.find(b=>b.id===victim&&b.side===side&&!b.self)??team.find(b=>b.side===side&&!b.self)
  /** An official keeps about eight metres from the ball beside the line of play: one each side of it, one ahead and one behind. */
  function officiate(b:Body){
    if(quarrel.has(b.id))return
    // After the end they stand where they are, for whoever has something to say to them.
    if(over(rules().phase)){b.intent={u:b.u,v:b.v,purpose:'judge',face:ball};return}
    // They start for where a pass is going while it is still in the air, and give way before somebody who runs at them.
    const by=at(ball.by),to=ball.mode==='pass'?ball.end:by?{u:ball.u+by.vu*.9,v:ball.v+by.vv*.9}:ball
    const n=judges.indexOf(b),edge=n%2?-1:1,ahead=(n?1:-1)*(attack==='b'?-1:1)
    let best=Infinity,u=b.u,v=b.v
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,x=to.u+8.4*Math.cos(a),y=to.v+8.4*Math.sin(a)
      if(Math.abs(x)>14.8||Math.abs(y)>8.2||!clear(x,y))continue
      // The way there must not lead through the play.
      const d=Math.hypot(x-b.u,y-b.v),k=clamp(((to.u-b.u)*(x-b.u)+(to.v-b.v)*(y-b.v))/(d*d||1),0,1)
      const close=Math.hypot(b.u+(x-b.u)*k-to.u,b.v+(y-b.v)*k-to.v)
      const cost=d+2*Math.max(0,6.5-close)+.3*Math.max(0,7.6-y*edge)+(Math.sign(x-to.u)===ahead?0:2.5)
      if(cost<best){best=cost;u=x;v=y}
    }
    b.intent={u,v,purpose:'judge',face:ball}
  }
  function think(){
    const s=rules(),holder=at(ball.by),live=s.phase==='live',playing=live||s.phase==='dead'
    const set=(b:Body,intent:Intent)=>{if(!b.self||intent.purpose==='receive')b.intent=intent}
    const wait=(b:Body)=>set(b,b.out?{u:b.u>0?17:-17,v:13,purpose:'leave',limit:1.8}:{...options.benches?sideBench(b.side,bodies.filter(x=>x.waits&&!x.out&&x.side===b.side).indexOf(b)):bench(bodies.filter(x=>x.waits).indexOf(b)),purpose:'rest',limit:options.benches?2.6:1.4,face:ball})
    const me=team.find(b=>b.self)
    if(me)me.intent={u:me.u,v:me.v,purpose:'spot'}
    for(const b of judges)officiate(b)
    if(!playing&&s.phase!=='gathering'&&s.phase!=='planned'){
      // After the final both sides walk to the benches along the near line.
      for(const b of bodies)if(!b.self){
        if(b.waits){wait(b);continue}
        const n=bodies.filter(x=>x.side===b.side&&!x.waits).indexOf(b)
        set(b,{u:(b.side==='a'?-6:6)+(n-1)*.95,v:7.9,purpose:'rest',limit:1.4,face:{u:0,v:0}})
      }
      return
    }
    for(const b of bodies)if(b.waits)wait(b)
    const side=(scripted?s.ball:undefined)??(live?holder?.side:undefined)??(live&&ball.mode!=='pass'?null:s.ball??(check.stage?check.side:null))??holder?.side??attack??'a'
    if(holder&&live)begin(holder.side)
    if(!live&&(s.ball??(begun?null:'a'))!==attack)begin(s.ball??attack??'a')
    const loose=ball.mode==='loose'||ball.mode==='shot'
    const going=new Set<Body>()
    if(loose){
      // The ball is met where it will be shortly, by the nearest of each side that may have it.
      const p=ball.mode==='shot'?{u:ball.end.u-Math.sign(ball.end.u)*1.5,v:ball.end.v}:{u:clamp(ball.u+ball.vu*.35,-halfLength,halfLength),v:clamp(ball.v+ball.vv*.35,-halfWidth,halfWidth)}
      for(const k of (live||begun&&!s.ball)&&!scripted?['a','b'] as const:[s.ball??'a'] as const){
        const b=nearest(team.filter(x=>!x.self&&x.side===k&&(ball.mode!=='shot'||x.id!==ball.by)),p)
        if(b){going.add(b);set(b,{...p,purpose:ball.mode==='shot'?'rebound':'fetch',face:ball,through:ball.mode==='loose'&&live})}
      }
    }
    if(s.throws&&!live){
      // One shoots from the line. Six stand along the lane, and the rest stay outside the arc.
      const k=Math.sign(hoop(s.throws.side)),one=thrower(s.throws.side)
      let lane=0
      for(const b of team)if(!going.has(b)){
        if(b===one){set(b,{u:hoop(b.side)-k*line,v:0,purpose:'throw',limit:3.4,face:{u:hoop(b.side),v:0}});continue}
        const n=lane++,edge=n%2?1:-1
        set(b,n<6?{u:hoop(s.throws.side)-k*(1.3+Math.floor(n/2)*1.05),v:edge*2.75,purpose:'guard',limit:3,face:ball}:
          {u:hoop(s.throws.side)-k*7.6,v:edge*(2.4+Math.floor((n-6)/2)*1.7),purpose:'guard',limit:3,face:ball})
      }
      return
    }
    const foes=team.filter(b=>b.side!==side),mates=team.filter(b=>b.side===side),target={u:hoop(side),v:0}
    const receiver=ball.mode==='pass'?at(ball.to):undefined
    for(const b of mates){
      if(going.has(b))continue
      const spot=openSpot(side,b.spot)
      if(b===receiver)set(b,{u:ball.end.u,v:ball.end.v,purpose:'receive',face:ball.from})
      else if(b!==holder)set(b,{...spot,purpose:'spot',face:holder??ball,...(scripted&&!live?{limit:3.8}:{})})
      // Between possessions of a listed game somebody walks the ball out to their own half.
      else if(scripted&&!live)set(b,{u:-Math.sign(target.u)*3.4,v:clamp(b.v,-3,3),purpose:'handle',face:target,limit:2.4})
      // The first ball is walked out to the arc, where the check is taken.
      else if(!live&&!begun&&!check.stage)set(b,{...spot,purpose:'handle',face:target,limit:3})
      else if(!live)set(b,{u:b.u,v:b.v,purpose:'handle',face:at(check.stage===1?check.to:null)??target})
      else if(b.self)continue
      else{
        decide(b,!b.act)
        const r=gap(b,target)||1
        const go=scripted&&b===star()?stand(b):null
        if(b.act)set(b,{u:b.u,v:b.v,purpose:'handle',face:b.act.aim})
        else if(go&&soon()<airtime(go.want)+(go.want>arc?2.6:.9)+Math.abs(go.r-go.want)/3.4)set(b,{u:go.u,v:go.v,purpose:'drive',face:target,limit:go.want>arc?3.2:b.top*.92})
        else if(plan==='drive')set(b,{limit:b.top*.88,u:target.u+(b.u-target.u)*.9/r,v:(b.v-target.v)*.9/r,purpose:'drive',through:r>3,face:target})
        else set(b,{...spot,purpose:'handle',face:target,limit:4.1})
      }
    }
    // One defender takes the ball at 1.2 m on the rim side, and the rest take whoever is free at 2 m.
    const goal=(p:{u:number,v:number},metres:number)=>{
      const r=gap(p,target)||1,k=Math.min(metres,r*.6)/r
      return {u:p.u+(target.u-p.u)*k,v:p.v+(target.v-p.v)*k}
    }
    const threat=holder?.side===side?holder:receiver??(ball.mode==='held'||loose&&live?undefined:nearest(mates,ball))
    // A defender with the ball at the check, or waiting for it, stands still. The player marks whom they like.
    const checking=foes.find(b=>b===receiver||b===holder)
    if(checking)set(checking,receiver?{u:ball.end.u,v:ball.end.v,purpose:'receive',face:ball.from}:{u:checking.u,v:checking.v,purpose:'handle',face:at(check.from)})
    let left=foes.filter(b=>!going.has(b)&&b!==checking&&!b.self)
    const free=mates.filter(m=>m!==threat)
    if(threat){
      const b=nearest(left,threat,marker)
      marker=b?.id??null
      if(b){set(b,{...goal(threat,1.2),purpose:'mark',face:threat});left=left.filter(x=>x!==b)}
    }
    while(left.length){
      let best:[Body,Body]|undefined
      for(const b of left)for(const m of free)if(!best||gap(b,m)<gap(...best))best=[b,m]
      const [b,m]=best??[left[0],threat??left[0]]
      set(b,{...goal(m,2),purpose:'guard',face:ball})
      left=left.filter(x=>x!==b)
      if(best)free.splice(free.indexOf(m),1)
    }
  }
  let bumped:Body|undefined
  const everyone=()=>judges.length?[...bodies,...judges]:bodies
  /** Pairs that are touching, so that one touch is one contact, and how everybody moved before this step. */
  const touching=new Set<string>(),was=new Map<Body,{vu:number,vv:number}>()
  const quarrel=new Map<string,{u:number,v:number}|null>()
  /** Two people of different sides have met. Whoever was moving faster towards the other did it. */
  function meet(a:Body,b:Body){
    const key=a.id<b.id?a.id+' '+b.id:b.id+' '+a.id
    if(touching.has(key)||a.side===b.side||rules().phase!=='live')return
    touching.add(key)
    const d=gap(a,b)||1,to=(p:Body,q:Body)=>{const v=was.get(p)!;return (v.vu*(q.u-p.u)+v.vv*(q.v-p.v))/d}
    const x=to(a,b),y=to(b,a),[by,on,speed,back]=x>=y?[a,b,x,y]:[b,a,y,x]
    if(speed<=0)return
    // Somebody who is not running in themselves had the place.
    const shooting=on.act?.kind==='shoot',set=back<.75,points=shooting?worth[gap(on,{u:hoop(on.side),v:0})>arc?1:0]:undefined
    victim=on.id
    note('contact',by.id,{u:(a.u+b.u)/2,v:(a.v+b.v)/2,h:1.1},{target:on.id,speed,gap:d,shooting,set})
    if(!emit('contact',by.id,{speed,shooting,set,...(points===undefined?{}:{points})},on.id)||on.self||speed<1.5)return
    // The one who was hit takes a step or two back. The player is never moved.
    on.stagger=Math.min(.6,.25+.07*speed)
    const k=Math.min(1.6,.35*speed)/d
    on.vu+=(on.u-by.u)*k;on.vv+=(on.v-by.v)*k
  }
  /** After everybody has moved: let go of pairs that have parted, and find who has reached the player. */
  function part(){
    for(const key of touching){
      const [p,q]=key.split(' ').map(at)
      if(!p||!q||gap(p,q)>(p.self||q.self?touches.player:touches.resident)+.25)touching.delete(key)
    }
  }
  function legal(b:Body,u:number,v:number){
    for(const o of everyone())if(o!==b&&!o.self){
      const d=Math.hypot(o.u-u,o.v-v)
      if(d<apart&&d<gap(o,b)+1e-9){bumped=o;return false}
    }
    if(guest){
      const d=Math.hypot(guest.u-u,guest.v-v)
      if(d<clearance&&d<gap(guest,b)+1e-9)return false
    }
    return true
  }
  function shift(b:Body,du:number,dv:number){
    const go=(p:number,q:number)=>{
      if(Math.hypot(p,q)<1e-9)return false
      const [u,v]=walk(b.u,b.v,p,q)
      bumped=undefined
      if(!legal(b,u,v)||Math.hypot(u-b.u,v-b.v)<1e-6)return false
      b.u=u;b.v=v
      return true
    }
    const free=go(du,dv)
    if(!free&&bumped&&!b.waits&&!bumped.waits&&team.includes(b)&&team.includes(bumped))meet(b,bumped)
    return free||[.7,-.7,1.3,-1.3].some(k=>{
      const c=Math.cos(k),s=Math.sin(k)*1
      return go((du*c-dv*s)*.75,(du*s+dv*c)*.75)
    })
  }
  function run(b:Body,dt:number){
    let {intent}=b
    if(!intent.through&&!clear(intent.u,intent.v)){
      // A blocked point gives way to the nearest clear one within two metres, or to standing still.
      let found:Intent|undefined
      for(let r=.5;r<=2&&!found;r+=.5)for(let i=0;i<8&&!found;i++){
        const u=intent.u+r*Math.cos(i*Math.PI/4),v=intent.v+r*Math.sin(i*Math.PI/4)
        if(clear(u,v))found={...intent,u,v}
      }
      intent=b.intent=found??{...intent,u:b.u,v:b.v}
    }
    const du=intent.u-b.u,dv=intent.v-b.v,far=Math.hypot(du,dv)
    const still=b.stagger>0||held(b)||!!b.act&&b.act.t<.5||far<(b.speed>.05?.1:.34)
    const best=b.top*(.8+.2*b.energy)
    let want=still?0:Math.min(best,intent.limit??Infinity,intent.through?Infinity:Math.sqrt(2*3.2*far))
    let cu=far>1e-6?du/far:Math.cos(b.heading),cv=far>1e-6?dv/far:Math.sin(b.heading)
    if(want>0&&!orders.has(b.id)){
      // Lean past whoever stands in the way.
      let su=0,sv=0
      for(const o of [...everyone(),...(guest?[guest]:[])])if(o!==b&&!(o as Body).self){
        const eu=o.u-b.u,ev=o.v-b.v,d=Math.hypot(eu,ev)
        if(d>1.5||d>far+.3||(eu*cu+ev*cv)<.35*d)continue
        const turn=cu*ev-cv*eu>0?-1:1,k=(1.5-d)*1.1
        su+=-cv*turn*k;sv+=cu*turn*k
        // Right behind the player there is no way ahead, so go round.
        if(o===guest&&d<1){const out=(1-d)*3.6;su-=eu/d*out+cv*turn*out*.6;sv-=ev/d*out-cu*turn*out*.6}
      }
      const n=Math.hypot(cu+su,cv+sv)||1
      cu=(cu+su)/n;cv=(cv+sv)/n
    }
    const along=b.vu*cu+b.vv*cv
    let pu=b.vu-along*cu,pv=b.vv-along*cv
    const cross=Math.hypot(pu,pv),keep=cross>1e-9?Math.max(0,cross-9*dt)/cross:0
    let next:number,reach:number
    if(along<0){next=Math.min(0,along+8*dt);reach=(along+next)*.5*dt}
    else if(along<want){
      const e=Math.exp(-dt/tau)
      next=want+(along-want)*e;reach=want*dt+(along-want)*tau*(1-e)
    }else{next=Math.max(want,along-(still?8:5)*dt);reach=(along+next)*.5*dt}
    const mu=cu*reach+pu*(1+keep)*.5*dt,mv=cv*reach+pv*(1+keep)*.5*dt
    pu*=keep;pv*=keep
    const u0=b.u,v0=b.v,length=Math.hypot(mu,mv)
    b.vu=cu*next+pu;b.vv=cv*next+pv
    if(length>1e-7){
      shift(b,mu,mv)
      const d=Math.hypot(b.u-u0,b.v-v0)
      if(Math.hypot(b.u-u0-mu,b.v-v0-mv)>1e-6){b.vu=(b.u-u0)/dt;b.vv=(b.v-v0)/dt}
      b.metres+=d
    }
    if(guest&&gap(guest,b)<clearance){
      // The player walked into somebody, who steps back.
      const d=gap(guest,b)||1,k=(clearance+.01-d)/d
      shift(b,(b.u-guest.u)*k,(b.v-guest.v)*k)
    }
    b.speed=Math.hypot(b.vu,b.vv)
    b.phase+=Math.hypot(b.u-u0,b.v-v0)*2*Math.PI/(movement(b.speed).span*b.scale)
    b.energy=clamp(b.energy+dt*(b.speed>.8*b.top?-1/(12*b.stamina):b.waits?1/45:1/90),0,1)
    const look=b.act?b.act.aim:held(b)&&guest?guest:quarrel.get(b.id)&&b.speed<.7?quarrel.get(b.id)!:b.speed>.7?{u:b.u+b.vu,v:b.v+b.vv}:intent.face
    if(look&&gap(look,b)>.05){
      const turn=wrap(Math.atan2(look.v-b.v,look.u-b.u)-b.heading),most=(b.act?13:9)*dt
      b.heading=wrap(b.heading+clamp(turn,-most,most))
    }
  }
  const paused=new Set<string>()
  const held=(b:Body)=>paused.has(b.id)
  /** Throw to somebody, leading them, so that it arrives in front of their hands and not in the chest. */
  function toss(b:Body,to:Body){
    const from=carried(b)
    const lead=(t:number)=>({u:clamp(to.u+to.vu*t,-halfLength,halfLength),v:clamp(to.v+to.vv*t,-halfWidth,halfWidth)})
    const seconds=Math.max(.22,gap(from,lead(gap(from,to)/9))/9)
    const p=lead(seconds),d=Math.hypot(from.u-p.u,from.v-p.v)||1
    const end={u:p.u+(from.u-p.u)*hands.hold[0]/d,v:p.v+(from.v-p.v)*hands.hold[0]/d,h:hands.hold[1]*to.scale+.1}
    return {from,put(){Object.assign(ball,{mode:'pass',by:null,to:to.id,t:0,time:seconds,from,end})}}
  }
  function act(b:Body,dt:number){
    const a=b.act!
    if(a.t<0&&a.cue&&scripted){
      // The arms move when the ball has to leave, wherever the feet are.
      if((a.cue.at-clock)/1000>airtime(gap(b,a.aim))+release.shoot)return
      a.t=0
    }else if(a.t<0){
      // The feet are set and the body faces its target before the arms move.
      const turn=Math.abs(wrap(Math.atan2(a.aim.v-b.v,a.aim.u-b.u)-b.heading))
      a.t=turn<.2&&b.speed<1.6?0:Math.max(-1,a.t)
      if(a.t<0)return
    }
    const was=a.t
    a.t+=dt
    if(a.cue&&!scripted)a.cue=undefined
    if(was<release[a.kind]&&a.t>=release[a.kind]&&b.held){
      a.t=release[a.kind]
      const from=carried(b),to=at(a.to??null)
      const live=rules().phase==='live'
      if(!live&&!(check.stage&&to)&&!(rules().throws&&(a.free||to))){b.act=null;return}
      if(a.kind==='pass'&&to){
        const throwing=toss(b,to)
        if(live&&!emit('pass',b.id)){b.act=null;return}
        throwing.put()
        note(live?'pass':'check',b.id,from)
      }else{
        const target={u:hoop(b.side),v:0},r=gap(b,target)
        const foe=nearest(team.filter(x=>x.side!==b.side),b),near=foe?gap(foe,b):Infinity
        const p=a.free?freeThrow(b.skill):chance(r,b.skill,foe?.skill,near),made=a.cue?a.cue.kind==='score':rng()<p
        if(!a.free&&!emit('shot',b.id)){b.act=null;return}
        const angle=rng()*Math.PI*2,end={u:target.u+(made?0:.15*Math.cos(angle)),v:made?0:.15*Math.sin(angle),h:rim}
        const seconds=a.cue?clamp((a.cue.at-clock)/1000,.4,2.4):airtime(gap(from,target))
        due=a.cue??null
        Object.assign(ball,{mode:'shot',by:b.id,to:null,t:0,time:seconds,from,end,made,points:a.free?1:a.cue?.data?.points??worth[r>arc?1:0],free:!!a.free})
        note('shot',b.id,from,{made,chance:p,from:r,near})
      }
      b.held=false;thinkAt=0
    }
    if(a.t>=follow[a.kind])b.act=null
  }
  function fly(dt:number){
    ball.t+=dt
    const s=rules()
    if(ball.mode==='held'){
      const b=at(ball.by)
      if(!b){ball.mode='loose';ball.by=null;return}
      const p=carried(b),k=Math.exp(-dt/.07)
      ball.slip={u:ball.slip.u*k,v:ball.slip.v*k,h:ball.slip.h*k}
      ball.u=p.u+ball.slip.u;ball.v=p.v+ball.slip.v;ball.h=Math.max(ballRadius,p.h+ball.slip.h)
      ball.spin+=dt*b.speed*2
      return
    }
    if(ball.mode==='pass'||ball.mode==='shot'){
      const p=flight(ball.from,ball.end,Math.min(ball.t,ball.time),ball.time)
      ball.spin-=dt*(ball.mode==='shot'?7.5:3)
      ball.u=p.u;ball.v=p.v;ball.h=p.h
      if(ball.t<ball.time)return
      const vu=(ball.end.u-ball.from.u)/ball.time,vv=(ball.end.v-ball.from.v)/ball.time
      const vh=(ball.end.h-ball.from.h)/ball.time-gravity*.5*ball.time
      if(ball.mode==='pass'){
        const to=at(ball.to)
        if(to&&gap(to,ball)<.95&&(s.phase==='dead'?check.stage||s.throws:emit('caught',to.id))){note(s.phase==='dead'?'check':'caught',to.id,ball);return take(to)}
        Object.assign(ball,{mode:'loose',to:null,vu:vu*.6,vv:vv*.6,vh})
      }else{
        const by=ball.by!,{made,points}=ball
        note('rim',by,ball,{made,...(due?{off:clock-due.at,cast:due.kind==='touch'?by:due.actor,points:ball.free?0:ball.points,from:gap(ball.from,ball.end)}:{})})
        due=null
        ball.mode='loose';ball.by=null
        // The net takes the pace off a basket. A miss comes back off the ring.
        if(made)Object.assign(ball,{vu:vu*.08,vv:vv*.08,vh:Math.max(-3.4,vh*.45)})
        else{
          const out=Math.atan2(ball.v,(ball.u-Math.sign(ball.u)*basketOffset))
          const back=1.1+1.9*rng(),k=Math.sign(ball.u)
          Object.assign(ball,{vu:-k*back*.8+Math.cos(out)*.7,vv:Math.sin(out)*1.5+(rng()-.5)*1.6,vh:1.6+1.7*rng()})
        }
        if(ball.free){emit(made?'score':'shot',by,{free:true,points:1});if(made)note('score',by,ball)}
        else if(made&&emit('score',by,{points}))note('score',by,ball)
      }
      thinkAt=0
      return
    }
    ball.vh-=gravity*dt
    ball.u+=ball.vu*dt;ball.v+=ball.vv*dt;ball.h+=ball.vh*dt
    ball.spin-=dt*Math.hypot(ball.vu,ball.vv)/ballRadius*.5
    if(ball.h<ballRadius){
      ball.h=ballRadius
      ball.vh=Math.abs(ball.vh)>.6?-ball.vh*.72:0
      ball.vu*=.86;ball.vv*=.86
    }
    // Lines are judged by the sport's own item. Here the ball stays on the court.
    if(Math.abs(ball.u)>halfLength){ball.u=clamp(ball.u,-halfLength,halfLength);ball.vu*=-.4}
    if(Math.abs(ball.v)>halfWidth){ball.v=clamp(ball.v,-halfWidth,halfWidth);ball.vv*=-.4}
    if(ball.t<.2||s.phase!=='live'&&s.phase!=='dead')return
    const may=team.filter(b=>(s.phase==='live'&&!scripted||b.side===(s.ball??(begun?b.side:'a')))&&!held(b)&&!(b.act&&b.act.t>=0))
    const b=nearest(may,ball)
    if(b&&gap(b,ball)<.62&&ball.h<2.15*b.scale){
      if(s.phase==='live'){
        if(!emit('touch',b.id))return
        note('touch',b.id,ball)
        if(attack===b.side){possession=time;plan='bring'}
      }
      take(b)
    }else if(ball.t>3&&ball.h<ballRadius+.05){
      // Nobody walks through the player, or through whoever stands beside them. A ball that lies behind them is rolled out.
      const to=nearest(may.filter(b=>!b.self&&b.intent.purpose==='fetch'&&b.speed<.1),ball),d=to?gap(to,ball):0
      if(to&&d>.5)Object.assign(ball,{vu:(to.u-ball.u)/d*1.6,vv:(to.v-ball.v)/d*1.6})
    }
  }
  /** At the first check everybody is somewhere near their place. */
  const settled=()=>marks.some(m=>m.kind==='restart')||bodies.every(b=>b.waits||b.self||gap(b,b.intent)<2.5)
  const restart=(b:Body)=>{
    if(!emit('restart',b.id))return
    note('restart',b.id,ball)
    check.stage=0;begun=true
    possession=since=time;plan='bring';ball.t=0;ball.slip=zero();attack=null;begin(b.side);thinkAt=0
  }
  /** The first restart: out to a defender, and back to whoever starts. The player takes it when they are on that side. */
  function begins(b:Body|undefined,side:Side){
    if(!check.stage){
      if(!b||held(b)||!(time>=check.after&&settled()&&(b.self||gap(b,b.intent)<1.3)||time>20))return
      // Whoever stands nearest the middle of the attack answers it, or the player when they defend.
      const foes=team.filter(x=>x.side!==side&&!held(x)),to=foes.find(x=>x.self&&gap(x,b)<9)??nearest(foes,b)
      if(!to)return restart(b)
      Object.assign(check,{stage:1,side,since:time,to:to.id,from:(team.find(x=>x.self&&x.side===side&&gap(x,to)<13)??b).id})
      if(b.self)toss(b,to).put(),b.held=false;else b.act={kind:'pass',t:-.3,aim:to,to:to.id}
      return
    }
    const to=at(check.to),from=at(check.from)??team.find(x=>x.side===side)
    const past=time-check.since
    if(b?.side===side&&check.stage===2)return past>=1?restart(b):undefined
    if(b&&b===to&&from&&!b.act){
      if(check.stage===1){check.stage=2;call=time}
      if(!held(b)&&time-call>=(b.self?2.2:check.hold))b.act={kind:'pass',t:b.self?0:-.3,aim:from,to:from.id}
    }
    if(past>5){
      // Play starts anyway.
      const one=from??b
      if(!one)return
      for(const x of bodies)x.act=null
      if(ball.by!==one.id)take(one)
      restart(one)
    }
  }
  /** Follow the player, whom nobody else moves. */
  function track(b:Body,p:{u:number,v:number,heading?:number},k:number,dt:number){
    const u=lerp(b.u,p.u,k),v=lerp(b.v,p.v,k),d=Math.hypot(u-b.u,v-b.v),e=1-Math.exp(-dt/.08)
    // A step of more than a sprint is a jump in space, not a run.
    const [x,y]=d/dt<12?[(u-b.u)/dt,(v-b.v)/dt]:[0,0]
    b.vu+=(x-b.vu)*e;b.vv+=(y-b.vv)*e
    b.u=u;b.v=v;b.speed=Math.hypot(b.vu,b.vv);b.metres+=d
    if(p.heading!==undefined)b.heading=p.heading
  }
  /** The open place nearest the player is theirs. Whoever had it takes the one left over. */
  function share(dt:number){
    const me=team.find(b=>b.self)
    if(!me||me.side!==attack){sharing=0;return}
    const n=(team.length>6?[0,1,2,3,4]:[0,1,2]).reduce((m,i)=>gap(openSpot(me.side,i),me)<gap(openSpot(me.side,m),me)?i:m,0)
    if(me.spot===n){sharing=0;return}
    sharing+=dt
    if(sharing<.3)return
    const mate=team.find(b=>b.side===me.side&&b!==me&&b.spot===n)
    if(mate)mate.spot=me.spot
    me.spot=n;sharing=0;thinkAt=0
  }
  /** Show what the list has next: the ball is given to whoever it names, and leaves their hands in time. */
  function perform(s:Rules){
    const was=before,holder=ball.mode==='held'?at(ball.by):undefined
    before=s.phase
    if(s.phase==='live'&&was!=='live'){
      // Play begins at the listed instant, with whoever has the ball or is nearest to it.
      const b=holder&&holder.side===s.ball?holder:nearest(team.filter(b=>b.side===s.ball&&!b.self),ball)
      if(!b)return
      if(b!==holder)take(b)
      note('restart',b.id,ball)
      begun=true;possession=since=time;plan='bring';ball.t=0;attack=null;begin(b.side);thinkAt=0
      return
    }
    const spare=s.throws&&cue?.data?.free?star():undefined
    if(!holder&&spare&&ball.mode!=='shot'&&!held(spare)&&soon()<airtime(line)+release.shoot+.5){
      // The ball of the first free throw is not back yet, so an official's spare one is used.
      take(spare);ball.slip=zero()
    }
    if(!holder||s.phase!=='live'&&s.phase!=='dead')return
    if(s.ball&&holder.side!==s.ball){
      if(!holder.act||holder.act.t<0){holder.act=null;holder.held=false;Object.assign(ball,{mode:'loose',t:0,by:null,vu:0,vv:0,vh:0})}
      return
    }
    const one=star(),seconds=soon()
    if(!cue||!one||one.side!==holder.side||holder.act||held(holder))return
    if(s.phase==='dead'&&!s.throws)return
    const rimAt={u:hoop(holder.side),v:0}
    if(holder!==one){
      if(seconds<(s.throws?20:6.5)&&seconds>2.6){holder.act={kind:'pass',t:-.3,aim:one,to:one.id};return}
      if(seconds>2.6)return
    }
    // Somebody else shoots when the ball could not reach them in time.
    if(cue.kind!=='contact'&&seconds<=airtime(gap(holder,rimAt))+release.shoot+.45)
      holder.act={kind:'shoot',t:-1,aim:rimAt,cue,...(cue.data?.free?{free:true}:{})}
  }
  /** Put everybody where they would be at this moment, before anybody sees them. */
  function arrange(){
    const s=rules(),all=everyone().filter(b=>!b.self),side=s.ball??attack??'a'
    for(const b of bodies){b.act=null;b.held=false;b.stagger=0;b.vu=b.vv=b.speed=0}
    gather();before=s.phase;attack=null;due=null
    // Whoever shoots within a few seconds has the ball already.
    const one=star(),first=one&&one.side===side&&!one.self&&soon()<6.5?one:team.find(b=>b.side===side&&!b.self)
    if(!first)return
    if(s.phase==='live'){
      begin(side)
      Object.assign(first,openSpot(side,first.spot))
    }else{begin(side);Object.assign(first,{u:-Math.sign(hoop(side))*3.4,v:0})}
    take(first);ball.slip=zero();Object.assign(ball,carried(first))
    // Defenders stand by the attackers, and officials by the ball, so the places settle in a few rounds.
    for(let i=0;i<4;i++){
      think()
      const put:{u:number,v:number}[]=guest?[guest]:[]
      for(const b of all){
        let to:{u:number,v:number}={u:b.intent.u,v:b.intent.v}
        for(let k=0;k<40&&(put.some(p=>gap(p,to)<.72)||!clear(to.u,to.v));k++){
          const r=.4*(1+Math.floor(k/8)),a=k*Math.PI/4
          to={u:b.intent.u+r*Math.cos(a),v:b.intent.v+r*Math.sin(a)}
        }
        put.push(to);b.u=to.u;b.v=to.v
        const face=b.intent.face
        if(face)b.heading=Math.atan2(face.v-b.v,face.u-b.u)
      }
      Object.assign(ball,carried(first))
    }
    since=possession=time;thinkAt=0
  }
  function tick(dt:number,k=1){
    time+=dt
    const s=rules()
    for(const b of bodies)if(b.self&&guest)track(b,guest,k,dt)
    for(const b of bodies)was.set(b,{vu:b.vu,vv:b.vv})
    // A skip can pass the first restart. The ball is not checked once play has been on.
    if(s.phase==='live'&&!begun){begun=true;check.stage=0}
    if(scripted)perform(s)
    else if(s.phase==='dead'&&!orders.size){
      const b=at(ball.by),side=s.ball??(check.stage?check.side:b?.side)
      if(!begun&&side&&(check.stage||b?.side===side))begins(ball.mode==='held'?b:undefined,side)
      else if(b&&ball.mode==='held'){
        if(s.ball&&b.side!==s.ball){ball.mode='loose';ball.t=0;ball.by=null;b.held=false;Object.assign(ball,{vu:0,vv:0,vh:0})}
        else if(s.throws){
          const one=thrower(s.throws.side)
          if(b!==one){
            // The ball goes to whoever shoots. The player has five seconds to give it up.
            if(one&&(!b.self||s.at>=s.ready+5000)&&!b.act&&!held(b)){
              if(b.self){toss(b,one).put();b.held=false}else b.act={kind:'pass',t:-.3,aim:one,to:one.id}
            }
          }else if(s.at>=s.ready&&!b.act&&!held(b)&&(b.speed<.3&&gap(b,{u:hoop(b.side)-Math.sign(hoop(b.side))*line,v:0})<.5||s.at>=s.ready+12000))
            b.act={kind:'shoot',t:-1,aim:{u:hoop(b.side),v:0},free:true}
        }else if(s.at>=s.ready&&!held(b)&&![...quarrel.keys()].some(at))restart(b)
      }
    }
    share(dt)
    if(time>=thinkAt){
      if(!orders.size)think()
      thinkAt=time+.25
    }
    for(const b of bodies){
      const o=orders.get(b.id)
      if(o)b.intent=o
      const q=quarrel.get(b.id)
      if(q)b.intent=gap(q,b)>1.6?{u:q.u,v:q.v,purpose:'argue',limit:3.4,face:q}:{u:b.u,v:b.v,purpose:'argue',face:q}
      if(!b.self)run(b,dt)
      if(b.act)act(b,dt)
      b.stagger=Math.max(0,b.stagger-dt)
    }
    for(const b of judges){
      const q=quarrel.get(b.id)
      if(q)b.intent={u:b.u,v:b.v,purpose:'judge',face:q}
      run(b,dt);b.signal=Math.max(0,b.signal-dt)
    }
    const me=team.find(b=>b.self)
    if(me)for(const b of team)if(b!==me&&gap(b,me)<=touches.player)meet(b,me)
    part()
    fly(dt)
    // Everybody answers an event at once, not at the next quarter second.
    if(!thinkAt&&!orders.size){think();thinkAt=time+.25}
  }
  const first=bodies.find(b=>b.side===(rules().ball??'a')&&!b.waits&&!b.self)
  const lying=options.from?.ball
  if(lying)Object.assign(ball,{mode:'loose',u:lying.u,v:lying.v,h:lying.h,spin:lying.spin})
  else if(first){first.held=true;ball.by=first.id;Object.assign(ball,carried(first))}
  prompt(options.rules().at)
  if(scripted){begun=true;arrange()}
  return {
    arrange(){prompt(options.rules().at);arrange()},
    bodies:bodies as readonly Body[],officials:judges as readonly Body[],ball:ball as Readonly<Ball>,marks,
    get time(){return time},
    /** `player` is where the player stands on the court, if they are near it. `talking` stand still and face them. */
    step(dt:number,player:{u:number,v:number,heading?:number}|null=null,talking:readonly string[]=[]){
      const me=bodies.find(b=>b.self)
      if(me&&player&&!guest)Object.assign(me,{u:player.u,v:player.v,vu:0,vv:0})
      guest=player
      // A player who has gone too far to play leaves the ball where they were.
      if(me&&!guest&&me.held){me.held=false;me.act=null;Object.assign(ball,{mode:'loose',by:null,t:0,vu:0,vv:0,vh:0})}
      gather()
      paused.clear()
      for(const id of talking)paused.add(id)
      const n=Math.max(1,Math.ceil(dt*60-1e-6))
      const at=options.rules().at
      for(let i=0;i<n;i++){prompt(at-Math.round(dt*1000*(n-1-i)/n));tick(dt/n,1/(n-i))}
    },
    /** Anybody here, an official too. */
    find:(id:string)=>at(id)??judges.find(b=>b.id===id),
    /** Who is arguing, and the point each of them talks to. */
    quarrels(list:readonly {id:string,face:{u:number,v:number}|null}[]){
      quarrel.clear()
      for(const q of list)quarrel.set(q.id,q.face)
    },
    /** An official blows the whistle and holds an arm up. */
    signal(id:string,seconds:number){const b=judges.find(b=>b.id===id);if(b)b.signal=seconds},
    /** What the player does with the ball: throw it to somebody, or at the rim they attack. */
    use(to?:string){
      const b=bodies.find(b=>b.self),mate=at(to??null)
      if(!b?.held||b.act||ball.mode!=='held'||to!==undefined&&!mate)return false
      b.act=mate?{kind:'pass',t:0,aim:mate,to:mate.id}:{kind:'shoot',t:0,aim:{u:hoop(b.side),v:0}}
      return true
    },
    /** Somebody comes into the game, or to the benches, while it goes on. */
    enter(e:Entry){
      if(at(e.id))return
      const same=team.filter(b=>b.side===e.side),b=make(e,bodies.length,0)
      b.spot=[0,1,2,3,4].find(n=>!same.some(x=>x.spot===n))??0
      if(!pose(e.id))Object.assign(b,options.benches?sideBench(e.side,bodies.filter(x=>x.waits&&x.side===e.side).length):bench(bodies.filter(x=>x.waits).length))
      bodies.push(b);gather();thinkAt=0
    },
    /** Somebody already at the benches goes into the game, on a side. */
    bring(id:string,side:Side){
      const b=at(id)
      if(!b)return
      const same=team.filter(x=>x.side===side)
      b.waits=false;b.out=false;b.side=side;b.spot=[0,1,2,3,4].find(n=>!same.some(x=>x.spot===n))??0
      gather();thinkAt=0
    },
    /** Somebody is out of the game: they go back to the benches, or away. */
    retire(id:string,stay=true,out=false){
      const b=at(id)
      if(!b)return
      b.out=out
      if(b.held){b.held=false;Object.assign(ball,{mode:'loose',by:null,t:0,vu:0,vv:0,vh:0})}
      if(ball.to===id)ball.to=null
      b.act=null;b.waits=true
      if(!stay||b.self)bodies.splice(bodies.indexOf(b),1)
      gather();thinkAt=0
    },
    /** Whether the ball is out for the check, and with whom. */
    get check():Readonly<{stage:number,from:string,to:string}>{return check},
    /** Send bodies somewhere instead of playing. */
    order(id:string,intent:Omit<Intent,'purpose'>|null){
      if(intent)orders.set(id,{...intent,purpose:'order'});else orders.delete(id)
    },
    /** Leave the ball lying somewhere. */
    drop(u:number,v:number){
      for(const b of bodies)b.held=false
      Object.assign(ball,{mode:'loose',by:null,to:null,t:0,u,v,h:ballRadius,vu:0,vv:0,vh:0})
    },
    place(id:string,u:number,v:number,heading:number){
      const b=at(id)??judges.find(b=>b.id===id)
      if(b)Object.assign(b,{u,v,heading,vu:0,vv:0,speed:0,metres:0})
    },
    change(id:string,key:'pace'|'basketball'|'stamina',value:number){
      const b=at(id)
      if(!b)return
      if(key==='pace')b.top=topSpeed(value);else if(key==='basketball')b.skill=value;else b.stamina=value
    }
  }
}
export type Field=ReturnType<typeof createField>
