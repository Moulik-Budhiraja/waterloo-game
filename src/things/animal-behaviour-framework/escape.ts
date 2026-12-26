import type {Figure} from './gauge.ts'
export type Point={x:number,z:number}
export type Refuge=Point&{id:string,kind:string,radius?:number,taken?:boolean}
export type Danger=Point&{id:string,kind:string,speed:number,d:number,F:number,A:number,canFlee:boolean}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export const heading=(a:Point,b:Point)=>Math.atan2(b.z-a.z,b.x-a.x)
export const along=(a:Point,t:number,d:number)=>({x:a.x+Math.cos(t)*d,z:a.z+Math.sin(t)*d})
const delta=(t:number)=>Math.atan2(Math.sin(t),Math.cos(t))
const directions=[0,.61,-.61,1.27,-1.27]
export function rank(a:Point,sites:Refuge[],away:number){
 return sites.map(site=>{
  const d=distance(a,site)
  return {site,d,cost:d+10*Math.max(0,-Math.cos(heading(a,site)-away))}
 }).filter(v=>v.d<=25).sort((a,b)=>a.d-b.d||a.site.id.localeCompare(b.site.id)).slice(0,3)
 .sort((a,b)=>a.cost-b.cost||a.site.id.localeCompare(b.site.id))
}
export class Memory {
 records=new Map<string,{time:number,value:number}>()
 visits=new Map<string,{kind:string,close:boolean}>()
 read(kind:string,time:number){
  const m=this.records.get(kind)
  if(!m)return 1
  const age=time-m.time
  return 1+(m.value-1)*(m.value>1?Math.max(0,1-age/86400):2**(-age/600))
 }
 change(kind:string,time:number,factor:number){
  this.records.set(kind,{time,value:Math.max(.6,Math.min(1.6,this.read(kind,time)*factor))})
 }
 see(rows:Danger[],time:number){
  for(const s of rows)if(s.d<=s.A)this.visits.set(s.id,{kind:s.kind,close:!!this.visits.get(s.id)?.close||s.d<.5*s.F})
  for(const [id,v] of this.visits)if(!rows.some(s=>s.id===id&&s.d<=s.A)){
   if(!v.close)this.change(v.kind,time,.9)
   this.visits.delete(id)
  }
 }
}
export type Habitat={
 floor:(x:number,z:number)=>number,sites:()=>Refuge[],taken:(s:Refuge)=>boolean,
 clear:(from:Point,to:Point,kind:string,height:number)=>boolean,
 feel:()=>{response:number,snowDepthM:number},random:()=>number,
 event:(name:string,detail?:object)=>void
}
export class Escape {
 memory=new Memory()
 phase='idle'
 since=0
 due=0
 chased=false
 speed=0
 target?:Danger
 site?:Refuge
 threats:Danger[]=[]
 away=0
 stopped?:number
 left?:number
 ignored?:string
 lastRisk=0
 feedAt=0
 height=0
 start?:Point
 rejected=new Set<string>()
 failures:number[]=[]
 progress?:Point
 check=0
 readonly a:Figure
 readonly env:Habitat
 constructor(a:Figure,env:Habitat){this.a=a;this.env=env}
 enter(phase:string,time:number,state=phase){
  this.phase=phase;this.since=time;this.a.state=state
  this.env.event(phase,{site:this.site,speed:this.speed})
 }
 observe(rows:Danger[],t:Danger|undefined,away:number,time:number,reaction:number){
  const {a}=this
  this.threats=rows
  this.memory.see(rows,time)
  if(rows.some(v=>v.d<=v.A))this.lastRisk=time
  if(t?.speed)this.ignored=undefined
  if(this.phase==='idle'){
   if(!t||t.d>t.A||t.id===this.ignored)return
   this.target=t;this.away=away;this.left=this.stopped=undefined
   this.due=time+reaction
   this.enter('notice',time,a.state)
  }
  if(this.phase==='flee'&&t&&t.id===this.target?.id){
   const previous=this.target
   this.target=t
   if(!this.chased&&t.speed>0&&t.d<.5*t.F&&t.d<previous.d){
    this.chased=true;this.memory.change(t.kind,time,1.25)
   }
   if(t.d<=2&&this.site?.kind==='open'&&directions.every(v=>!this.env.clear(a,along(a,away+v,1.5),'open',0))){
    this.away=away;this.choose(time)
   }
  }
  if(!['notice','alert','walk'].includes(this.phase))return
  if(t){
   this.target=t;this.away=away
   if(t.speed<.05)this.stopped??=time
   else this.stopped=undefined
  }
  if(!t||t.d>t.A)this.left??=time
  else this.left=undefined
  if(this.phase==='notice')return
  if(this.stopped!==undefined&&time-this.stopped>=4-1e-8&&(!t||t.d>t.F)){
   this.ignored=t?.id;this.enter('idle',time,'feed');return
  }
  if(this.left!==undefined&&time-this.left>=1.5-1e-8&&this.stopped===undefined){
   this.enter('idle',time,'feed');return
  }
  if(!t||!t.canFlee||t.d>t.F||time-this.since<.24-1e-8)return
  const bird=a.r.refuge.includes('air')
  if(bird&&t.speed<=2.2&&t.d>.5*t.F){
   if(this.phase!=='walk')this.enter('walk',time)
   return
  }
  this.chased=false;this.rejected.clear();this.failures=[]
  this.choose(time)
  if(this.site){
   this.due=time+(bird?.05:.06)
   this.enter('load',time)
  }
 }
 choose(time:number){
  const {a,env,target:t,away}=this
  if(!t)return
  this.site=undefined
  const clear=(angle:number,len:number)=>env.clear(a,along(a,angle,len),'open',0)
  const dir=directions.find(v=>clear(away+v,1.5))
  const ranked=rank(a,env.sites(),away)
  env.event('choice',{ranked})
  for(const {site:s,d} of ranked){
   if(s.taken||env.taken(s)||this.rejected.has(s.id)||this.threats.some(v=>distance(v,s)/Math.max(v.speed,1.93)<d/a.r.sprint))continue
   const end=along(s,heading(s,a),s.radius??0)
   if(env.clear(a,end,s.kind,0)){this.site=s;break}
  }
  if(!this.site&&a.r.refuge.includes('air')){
   for(const len of [20,30,40,50,60])for(const offset of directions){
    const end=along(a,away+offset,len)
    if(this.threats.every(v=>distance(v,end)>v.A)&&env.clear(a,end,'air',0)){
     this.site={...end,id:'sky',kind:'air'};return
    }
   }
  }
  if(this.site)return
  if(dir===undefined&&t.d<=2||this.failures.length>=3){
   this.memory.change(t.kind,time,1.25)
   if(a.r.stands.includes('cornered')){
    this.enter('cornered',time,'charge');return
   }
   const gap=.35+.3+a.r.length/2
   const sides=[1,-1].map(sign=>along(t,away+sign*Math.PI/2,gap)).filter(p=>env.clear(a,p,'open',0))
   if(!sides.length){this.enter('cornered',time,'alert');return}
   this.site={...sides[0],id:'gap',kind:'open'}
  }else this.site={...along(a,away+(dir??0),2*t.F),kind:'open',id:'open:'+this.failures.length}
 }
 hide(time:number){
  this.speed=0;this.due=time+8+17*this.env.random()
  this.feedAt=20+40*this.env.random()
  this.enter('hide',time)
 }
 tick(time:number,dt:number){
  const {a,env,target:t}=this
  if(!t||this.phase==='idle')return
  if(this.phase==='notice'&&time+1e-8>=this.due){
   a.yaw+=Math.max(-Math.PI/4,Math.min(Math.PI/4,delta(-Math.PI/2-heading(a,t)-a.yaw)))
   a.sector=undefined;this.enter('alert',time)
  }
  if(this.phase==='walk'){
   const p=along(a,this.away,a.r.walk*dt)
   if(env.clear(a,p,'open',0))Object.assign(a,p,{yaw:-Math.PI/2-this.away,y:env.floor(p.x,p.z)})
  }
  if(this.phase==='cornered'){
   const v=this.threats.find(v=>v.id===t.id)
   if(!v||v.d>2){this.enter('idle',time,'calm');return}
   a.yaw=-Math.PI/2-heading(a,v)
   return
  }
  if(this.phase==='load'&&time+1e-8>=this.due){
   dt=Math.max(0,time-this.due);this.enter('flee',this.due)
   this.start={x:a.x,z:a.z};this.progress=this.start;this.check=time+.5
  }
  let s=this.site
  if(!s)return
  if(this.phase==='flee'){
   if(time>=this.check&&this.progress){
    if(distance(a,this.progress)<.1){
     this.failures=this.failures.filter(v=>time-v<5);this.failures.push(time);this.rejected.add(s.id)
    }
    this.progress={x:a.x,z:a.z};this.check=time+.5
   }
   const goal=s
   if(this.rejected.has(s.id)||env.taken(s)||this.threats.some(v=>v.id!==t.id&&distance(v,goal)<distance(a,goal))){
    this.rejected.add(s.id);this.choose(time);s=this.site
    if(!s)return
    this.start={x:a.x,z:a.z};env.event('reroute',{site:s,speed:this.speed})
   }
   if(s.kind==='open'&&s.id!=='gap'&&directions.every(v=>!env.clear(a,along(a,this.away+v,1.5),'open',0)))return
   const air=s.kind==='air',feel=env.feel()
   this.speed=air?12:Math.min(a.r.sprint*(a.r.mass<10&&feel.snowDepthM>.1?.6:1),this.speed+a.r.acceleration*feel.response*dt)
   const d=distance(a,s),remaining=d-(s.radius??0)
   const jink=a.r.id==='rabbit'&&remaining>1?(Math.floor((time-this.since)/.6)%2?1:-1)*35*Math.PI/180:0
   const h=heading(a,s)+jink
   for(const turn of directions){
    const p=along(a,h+turn,Math.min(Math.max(0,remaining),this.speed*dt*(air?Math.cos(35*Math.PI/180):1)))
    const y=air?Math.min(distance(this.start!,p),distance(p,s))*Math.tan(35*Math.PI/180):0
    if(this.threats.some(v=>distance(p,v)<.3+a.r.length/2&&distance(p,v)<distance(a,v))||!env.clear(a,p,s.kind,y))continue
    Object.assign(a,p,{yaw:-Math.PI/2-h-turn,y:env.floor(p.x,p.z)+y});break
   }
   if(distance(a,s)>(s.radius??0)+.001)return
   if(s.kind==='trunk'){this.height=3+2*env.random();this.enter('climb',time)}
   else if(['burrow','hollow'].includes(s.kind))this.enter('enter',time)
   else this.hide(time)
  }
  if(this.phase==='enter'){
   a.y=env.floor(a.x,a.z)-a.r.height*Math.min(1,(time-this.since)/.24)
   if(time-this.since>=.24){a.hidden=true;this.hide(time)}
  }
  if(s.kind==='trunk'&&['climb','hide','peek','wait','return'].includes(this.phase)){
   const v=this.threats.find(v=>v.id===t.id)??t
   const angle=heading(s,a),r=s.radius!,turn=delta(heading(v,s)-angle)
   const p=along(s,angle+Math.sign(turn)*Math.min(dt/r,Math.abs(turn)),r)
   Object.assign(a,p,{yaw:-Math.PI/2-heading(p,s)})
   const base=env.floor(s.x,s.z)
   if(this.phase==='climb'){
    a.y=Math.min(base+this.height,a.y+dt*2.5)
    if(a.y>=base+this.height)this.hide(time)
   }
   if(this.phase==='return'){
    a.y=Math.max(base,a.y-dt*2.5)
    if(a.y>base)return
   }
  }
  if(this.phase==='hide'&&time>=this.due){a.hidden=false;this.enter('peek',time,'alert')}
  if(this.phase==='peek'&&time-this.since>=2){
   if(this.lastRisk>=this.since){a.hidden=['burrow','hollow'].includes(s.kind);this.hide(time)}
   else this.enter('wait',time,'calm')
  }
  if(this.phase==='wait'&&time-this.lastRisk>=this.feedAt){this.enter('return',time,'calm');return}
  if(this.phase==='return'){
   a.y=env.floor(a.x,a.z);this.site=undefined;this.enter('idle',time,'feed')
  }
 }
}
