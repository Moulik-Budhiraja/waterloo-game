import {Channels,type Token} from './channels.ts'
const epsilon=1e-9
export const baseSprintRate=20
export function accepts(data:unknown):data is {practiceMetres:number}{
  if(!data||typeof data!=='object'||Object.getPrototypeOf(data)!==Object.prototype||
    Reflect.ownKeys(data).length!==1)return false
  const p=Object.getOwnPropertyDescriptor(data,'practiceMetres')?.value
  return Number.isFinite(p)&&p>=0&&p<=17500
}
function practice(m:number){
  const bounded=Math.min(17500,Math.max(0,m)),mark=Math.round(bounded/175)*175
  return Math.abs(mark-bounded)<=1e-6?mark:bounded
}
export type Interval={generation:number,tick:number,duration:number,drive:number,metres:number,mode?:string,token?:Token}
type EventKind='effort'|'empty'|'recovered'|'fitnessChanged'|'changed'
type Listener=(event:Readonly<{kind:EventKind,cause:string,delta:number,interval:Readonly<Interval>,snapshot:ReturnType<Reserve['read']>}>)=>void
export class Reserve {
  private listeners=new Set<Listener>()
  private metres=0
  private get fitness(){return Math.floor(this.metres/175)}
  private get maximum(){return 100+this.fitness}
  private get rate(){return baseSprintRate*2**(-this.fitness/25)}
  private current=100
  private delay=0
  private gate=false
  private time=0
  private sequence=0
  private generation=-1
  private tick=-1
  private spending=false
  private notifying=false
  private stopped=false
  readonly session:number
  private sprinting=false
  readonly channels:Channels
  private actorGeneration?:()=>number
  constructor(session:number,actorGeneration?:()=>number){
    this.actorGeneration=actorGeneration
    this.session=session
    this.channels=new Channels(()=>this.read(),(cost,mode,token)=>{
      if(this.stopped||this.notifying)return false
      this.apply({generation:token.generation,tick:this.tick,duration:0,drive:0,metres:0,mode,token:Object.freeze({...token})},mode==='practice'?0:cost,0,mode==='practice'?cost*175:0)
      return true
    })
  }
  reset(current?:number,metres=0){
    if(!accepts({practiceMetres:metres}))throw RangeError('Invalid practice')
    const maximum=100+Math.floor(practice(metres)/175)
    current??=maximum
    if(!Number.isFinite(current)||current<0||current>maximum)throw RangeError('Invalid reserve')
    this.metres=practice(metres);this.channels.clear();this.sprinting=false;this.current=current;this.gate=current===0;this.delay=current===maximum?0:2.5
    this.time=this.sequence=0;this.generation=this.tick=-1;this.spending=false
  }
  read(){
    const maximum=this.maximum,R=.3*maximum
    const phase=(2.5-this.delay+(this.delay?0:this.current/R))%1
    const breath=this.gate?Math.max(0,Math.min(phase/.35,(1-phase)/.65)):0
    return Object.freeze({player:'player',session:this.session,generation:this.actorGeneration?.()??Math.max(0,this.generation),sequence:this.sequence,
      time:this.time,current:this.current,maximum,fraction:this.current/maximum,low:this.current<=maximum/4,
      gate:this.gate,delay:this.delay,activity:this.spending?'spending':this.delay?'waiting':this.current<maximum?'refilling':'ready',
      sprinting:this.sprinting,breath,F:this.fitness,practiceMetres:this.metres,R,D:this.rate})
  }
  subscribe(fn:Listener){
    if(!this.stopped)this.listeners.add(fn)
    return ()=>{this.listeners.delete(fn)}
  }
  get observers(){return this.listeners.size}
  stop(){this.stopped=true;this.channels.clear();this.listeners.clear()}
  commit(interval:Interval){
    const {generation,tick,duration,drive,metres}=interval
    if(this.stopped||this.notifying||![generation,tick].every(n=>Number.isSafeInteger(n)&&n>=0)||
      generation<this.generation||generation===this.generation&&tick<=this.tick||
      ![duration,drive,metres].every(Number.isFinite)||duration<=0||drive<0||drive>duration+epsilon||metres<0)return false
    this.generation=generation;this.tick=tick
    const start=this.time
    const ends=this.channels.boundaries(start,duration,generation)
    ends.push(start+duration)
    let earned=0,debit=0,last=0,offset=0,mode='rest'
    for(const end of ends){
      const span=end-start
      const {motion,load,waterOnly}=this.channels.resolve(start+offset,span-offset,generation)
      const override=waterOnly&&interval.mode==='mantle'?undefined:motion
      const kind=override?.mode??interval.mode??'sprint'
      const rate=kind==='normal'?4:kind==='fast'?10:kind==='hang'?6:kind==='mantle'||kind==='climb'?12:kind==='sprint'?this.rate:0
      const active=override?.drive??Math.max(0,Math.min(span,drive)-offset)
      const paid=rate&&((override?.metres??metres)>0||kind==='hang'||rate===12)?active:0
      if(kind==='normal'||kind==='fast')earned+=paid*175/60
      else if(!override&&!this.gate&&drive>0&&(kind==='run'||kind==='sprint'))earned+=metres*(active/drive)
      debit+=rate*paid+load
      if(paid||load){mode=paid?kind:'load';last=load?span:offset+paid}
      offset=span
    }
    this.apply({...interval,mode},debit,last,earned)
    return true
  }
  private apply(interval:Interval,cost:number,paid=0,earned=0){
    const opening=this.maximum
    const {duration,mode}=interval
    this.time+=duration;this.sequence++
    const before=this.current,closed=this.gate
    this.spending=!closed&&cost>0
    this.sprinting=this.spending&&mode==='sprint'
    if(this.spending||cost<0)this.current=Math.max(0,before-cost)
    if(this.spending)this.delay=2.5
    const rest=this.spending?Math.max(0,duration-paid):duration
    const refill=Math.max(0,rest-this.delay)
    this.delay=Math.max(0,this.delay-rest)
    if(this.delay<epsilon)this.delay=0
    this.current=Math.min(opening,this.current+.3*opening*refill)
    this.metres=practice(this.metres+earned)
    const maximum=this.maximum,threshold=.15*maximum
    if(this.current>=opening-epsilon&&!this.spending)this.current=maximum
    this.current=Math.min(maximum,this.current)
    for(const mark of [0,threshold,maximum/4,maximum])if(Math.abs(this.current-mark)<epsilon)this.current=mark
    this.gate=this.current===0||closed&&this.current<threshold
    const snapshot=this.read(),delta=this.current-before
    const listeners=[...this.listeners],cause=mode??'rest'
    const emit=(kind:EventKind)=>{
      const event=Object.freeze({kind,cause,delta,interval:Object.freeze({...interval}),snapshot})
      for(const fn of listeners)try{fn(event)}catch{}
    }
    this.notifying=true
    try{
      if(this.spending)emit('effort')
      if(closed!==this.gate)emit(closed?'recovered':'empty')
      if(opening!==maximum)emit('fitnessChanged')
      emit('changed')
    }finally{this.notifying=false}
  }
}
