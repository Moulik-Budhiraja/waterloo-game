// All track distances are in mm and all times in active simulation ms.
export const tracks = {
  treadmill:[960,1570,2126,155000,320000,250,450,900],
  elliptical:[800,1780,2050,125000,250000,250,450,1000],
  bike:[600,1200,1100,32000,48000,250,450,1000],
  rower:[610,1100,2440,26000,135000,250,450,2500],
  'power-rack':[2564,2410,2416,320000,390000,1290,1990,1500],
  bench:[800,492,1540,24000,42000,250,2290,1500],
  'dumbbell-rack':[2920,1200,680,85000,89000,150,850,1500],
  'cable-machine':[820,2150,1280,190000,280000,250,450,1500],
  kettlebell:[220,300,220,8000,5500,150,850,1500],
  mat:[610,6,1800,1300,4500,977,977,1000],
  'punching-bag':[700,1755,700,75000,48000,0,300,0]
} as const
export type Kind=keyof typeof tracks
export type Phase='idle'|'entry'|'work'|'leaving'|'reset'|'blocked'
export const clamp=(v:number)=>Math.min(1,Math.max(0,v))
export function smooth(v:number){const t=clamp(v);return t*t*(3-2*t)}
export const approach=(mm:number)=>mm>=0&&mm<=1770?Math.max(300,Math.ceil(mm/1.28-1e-8)):Infinity
// First time the moving top surface reaches an obstruction. Solve the
// same monotonic smoothstep used for drawing rather than waiting a frame.
export function stackContact(clearance:number){
  if(clearance>180)return Infinity
  if(clearance<=0)return 0
  let lo=0,hi=1
  for(let n=0;n<48;n++){
    const m=(lo+hi)/2
    if(smooth(m)*180>=clearance)hi=m
    else lo=m
  }
  return 700*hi
}
export function stride(ms:number){
  const t=(ms+900)%900
  return t<=300?{z:-360+t*2.4,y:0,loaded:true}:
    {z:360-720*smooth((t-300)/600),y:90*Math.sin(Math.PI*(t-300)/600),loaded:false}
}
export function runningFoot(ms:number,right:boolean){
  if(ms>=900)return stride(ms-900+(right?0:450))
  const travel=ms*ms/750
  if(right){
    if(ms<=300)return {loaded:true,z:529+travel,y:0}
    const u=(ms-300)/600
    return {loaded:false,z:649-1009*smooth(u),y:90*Math.sin(Math.PI*u)}
  }
  if(ms<450){
    const u=ms/450
    return {loaded:ms===0,z:889-1009*smooth(u),y:90*Math.sin(Math.PI*u)}
  }
  if(ms<=750)return {loaded:true,z:-120+travel-270,y:0}
  return stride(ms-450)
}
export function motion(kind:Kind,elapsed:number){
  const t=Math.max(0,elapsed),period=tracks[kind][7],turn=period?t%period:0
  const angle=2*Math.PI*turn/1000,peak=kind==='mat'?500:700
  const load=turn<peak?smooth(turn/peak):1-smooth((turn-peak)/(period-peak))
  const seat=-40+520*(smooth(turn/700)-smooth((turn-1650)/850))
  const torso=-15+25*(smooth((turn-400)/450)-smooth((turn-1400)/250))
  // The arms straighten before the seat rolls forward. Keep the chain
  // attached to the moving shoulders throughout the recovery.
  const draw=smooth((turn-700)/300)-smooth((turn-1000)/400)
  const handle=seat-416+440*Math.sin(torso*Math.PI/180)+235*draw
  const speed=2.4*clamp(t/900),belt=t<=900?t*speed/2:1080+2.4*(t-900)
  return {turn,angle,load,seat,torso,handle,speed,belt,stack:180*load,
    pedal:[320-165*Math.cos(angle),50+165*Math.sin(angle)],
    tray:[270+90*Math.sin(angle),-250*Math.cos(angle)]}
}
export function recoil(t:number,start=0){
  if(t<0||t>=1000)return 0
  if(t<200)return start+(12-start)*smooth(t/200)
  if(t<500)return 12*(1-smooth((t-200)/300))
  if(t<700)return -4*smooth((t-500)/200)
  return -4*(1-smooth((t-700)/300))
}
// Intersection of a straight punch with the cylindrical sleeve at knuckle
// height. Rotate into the flex post frame before measuring radial distance.
export function punchGap(dt:number,degrees:number,offset:number){
  const f=smooth(dt/140),x=190-120*f
  const z=565-(565-Math.sqrt(180**2-70**2))*f+offset
  const a=degrees*Math.PI/180
  return Math.hypot(x,z*Math.cos(a)+(1430-204)*Math.sin(a))-180
}
export type Event={event:string,time:number,actor:string,kind:Kind,serial:number,cycles:number,revision:number}
export class Station {
  kind:Kind
  phase:Phase='idle'
  actor=''
  now=0
  A=0
  S=0
  contact=0
  cycles=0
  loaded=false
  stopTime=0
  returnStart=0
  vacancy=0
  resetEnd=0
  serial=0
  revision=0
  gap=0
  power=true
  support=true
  permitted=true
  rolled=false
  empty=false
  obstructed=false
  stackStop=Infinity
  strike=-Infinity
  impact=-Infinity
  initialAngle=0
  hand=1
  resolved=false
  hit=false
  sleeveOffset=0
  history:Event[]=[]
  onEvent:(event:Event)=>void=()=>{}
  accept:(event:string)=>boolean=()=>true
  constructor(kind:Kind){this.kind=kind}
  emit(event:string){
    const e=Object.freeze({event,time:this.now,actor:this.actor,kind:this.kind,serial:this.serial,cycles:this.cycles,revision:++this.revision})
    if(this.history.length>=512)this.history.shift()
    this.history.push(e);this.onEvent(e)
  }
  get eligible(){return this.support&&this.permitted&&!this.empty&&(this.kind!=='treadmill'||this.power)}
  get elapsed(){
    const t=(this.phase==='work'?this.now:this.stopTime)-this.S
    if(this.phase==='idle'||this.phase==='entry')return 0
    if(this.phase==='reset')return t%tracks[this.kind][7]*(1-smooth((this.now-this.vacancy)/800))
    if(this.phase==='leaving'&&tracks[this.kind][7]===1500){
      const phase=Math.max(0,t%1500),progress=smooth((this.now-this.returnStart)/800)
      return phase<=700?phase*(1-progress):phase+(1500-phase)*progress
    }
    return Math.max(0,t)
  }
  get angle(){return recoil(this.now-this.impact,this.initialAngle)}
  begin(actor:string,mm=0){
    const a=approach(mm)
    if(!actor||this.phase!=='idle'||!this.eligible||!Number.isFinite(a))return false
    this.actor=actor;this.serial++;this.cycles=0;this.loaded=false;this.phase='entry'
    this.A=this.now+a
    this.contact=this.A+(this.rolled?150:tracks[this.kind][5])
    this.S=this.A+(this.rolled?850:tracks[this.kind][6])
    this.emit('begin')
    return true
  }
  punch(){
    if(this.kind!=='punching-bag'||this.phase!=='work'||this.now-this.strike<260)return false
    this.hand*=-1;this.strike=this.now;this.hit=false;this.resolved=false;this.emit('strike')
    return true
  }
  end(forced=false){
    if(this.phase!=='entry'&&this.phase!=='work'&&this.phase!=='blocked')return false
    const k=this.kind,early=this.phase==='entry'
    if(this.phase!=='blocked')this.stopTime=this.now
    this.returnStart=this.now;this.phase='leaving';this.strike=-Infinity
    const exit=k==='bench'?2290:k==='power-rack'?2290:tracks[k][7]===1500?800:k==='mat'||k==='punching-bag'?0:350
    this.vacancy=this.now+(forced?0:early?this.loaded?350:0:exit)
    this.emit(early?'cancel':forced?'forced':'stop')
    if(this.vacancy===this.now)this.vacate()
    return true
  }
  vacate(){
    const reset=['bike','rower','elliptical'].includes(this.kind)&&this.stopTime>this.S&&(this.stopTime-this.S)%tracks[this.kind][7]!==0
    this.vacancy=this.now;this.phase=reset?'reset':'idle';this.resetEnd=this.now+800;this.loaded=false
    this.emit('vacated');this.emit('finish');this.actor=''
  }
  // Advance only to actual boundaries. The caller applies invalidations
  // before a coincident load or completion, even on a long frame.
  advanceTo(until:number){
    if(!Number.isFinite(until)||until<this.now)return
    while(true){
      const k=this.kind,period=tracks[k][7]
      if((this.phase==='entry'||this.phase==='work')&&!this.eligible)this.end(!this.support)
      if(this.phase==='blocked'&&this.stackStop>motion(k,this.elapsed).stack+1e-6)this.end()
      let next=Infinity,marker=''
      const at=(t:number,m:string)=>{if(t>=this.now&&t<next){next=t;marker=m}}
      if(this.phase==='entry')at(this.loaded?this.S:this.contact,this.loaded?'commit':'contact')
      if(this.phase==='leaving'&&!this.obstructed)at(Math.max(this.now,this.vacancy),'vacated')
      if(this.phase==='reset')at(this.resetEnd,'reset')
      if(this.phase==='work'){
        if(period){
          const base=this.S+(k==='treadmill'?900:0)+period*this.cycles
          if(k==='cable-machine')at(base+stackContact(this.stackStop),'blocked')
          const peak=base+(period===1500?700:k==='rower'?1000:period/2)
          if(this.now<peak||this.now===peak&&this.history.at(-1)?.event!=='peak')at(peak,'peak')
          at(base+period,'cycle')
        }else if(Number.isFinite(this.strike)){
          if(!this.resolved){
            let sample=this.now
            while(sample<this.strike+140&&punchGap(sample-this.strike,recoil(sample-this.impact,this.initialAngle),this.sleeveOffset)>1e-8)sample++
            at(Math.min(sample,this.strike+140),'impact')
          }
          at(this.strike+260,'recovery')
        }
      }
      if(next>until)break
      this.now=next
      if(marker==='contact'||marker==='commit'){
        if(this.gap>5||this.gap< -2||!this.accept(marker)){
          this.emit('miss');this.phase='leaving';this.stopTime=this.now;this.vacancy=this.now+100;this.emit('cancel')
        }else if(marker==='contact'){this.loaded=true;this.emit(marker)}
        else{
          this.phase='work';this.emit(marker);this.emit('occupied')
          if(this.rolled){this.rolled=false;this.end()}
        }
      }else if(marker==='vacated')this.vacate()
      else if(marker==='reset'){this.phase='idle';this.emit('reset')}
      else if(marker==='blocked'){this.stopTime=this.now;this.phase='blocked';this.emit(marker)}
      else if(marker==='impact'){
        const angle=this.angle
        this.resolved=true
        this.hit=punchGap(this.now-this.strike,angle,this.sleeveOffset)<=1e-8
        if(this.hit){this.initialAngle=angle;this.impact=this.now}
        this.emit(this.hit?'hit':'miss')
      }else if(marker==='recovery'){
        this.strike=-Infinity;this.emit(marker)
        if(this.hit){this.cycles++;this.emit('cycle')}
      }else{
        if(marker==='cycle')this.cycles++
        this.emit(marker)
      }
    }
    this.now=until
  }
}
