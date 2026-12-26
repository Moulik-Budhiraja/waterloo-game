const epsilon=1e-9
export type Interval={generation:number,tick:number,duration:number,drive:number,metres:number}
type EventKind='effort'|'empty'|'recovered'|'changed'
type Listener=(event:Readonly<{kind:EventKind,cause:string,delta:number,interval:Readonly<Interval>,snapshot:ReturnType<Reserve['read']>}>)=>void
export class Reserve {
  private listeners=new Set<Listener>()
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
  constructor(session:number){this.session=session}
  reset(current=100){
    if(!Number.isFinite(current)||current<0||current>100)throw RangeError('Invalid reserve')
    this.current=current;this.gate=current===0;this.delay=current===100?0:2.5
    this.time=this.sequence=0;this.generation=this.tick=-1;this.spending=false
  }
  read(){
    const phase=(2.5-this.delay+(this.delay?0:this.current/30))%1
    const breath=this.gate?Math.max(0,Math.min(phase/.35,(1-phase)/.65)):0
    return Object.freeze({player:'player',session:this.session,generation:this.generation,sequence:this.sequence,
      time:this.time,current:this.current,maximum:100,fraction:this.current/100,low:this.current<=25,
      gate:this.gate,delay:this.delay,activity:this.spending?'spending':this.delay?'waiting':this.current<100?'refilling':'ready',
      sprinting:this.spending,breath,F:0,practiceMetres:0,R:30,D:20})
  }
  subscribe(fn:Listener){
    if(!this.stopped)this.listeners.add(fn)
    return ()=>{this.listeners.delete(fn)}
  }
  get observers(){return this.listeners.size}
  stop(){this.stopped=true;this.listeners.clear()}
  commit(interval:Interval){
    const {generation,tick,duration,drive,metres}=interval
    if(this.stopped||this.notifying||![generation,tick].every(n=>Number.isSafeInteger(n)&&n>=0)||
      generation<this.generation||generation===this.generation&&tick<=this.tick||
      ![duration,drive,metres].every(Number.isFinite)||duration<=0||drive<0||drive>duration+epsilon||metres<0)return false
    this.generation=generation;this.tick=tick;this.time+=duration;this.sequence++
    const before=this.current,closed=this.gate
    this.spending=!closed&&drive>0&&metres>0
    if(this.spending){
      this.current=Math.max(0,before-20*Math.min(duration,drive))
      this.delay=2.5
    }
    // A partial contact leaves the rest of this solve available for waiting.
    const rest=this.spending?Math.max(0,duration-drive):duration
    const refill=Math.max(0,rest-this.delay)
    this.delay=Math.max(0,this.delay-rest)
    if(this.delay<epsilon)this.delay=0
    this.current=Math.min(100,this.current+30*refill)
    for(const mark of [0,15,25,100])if(Math.abs(this.current-mark)<epsilon)this.current=mark
    this.gate=this.current===0||closed&&this.current<15
    const snapshot=this.read(),delta=this.current-before
    const listeners=[...this.listeners],cause=this.spending?'sprint':'rest'
    const emit=(kind:EventKind)=>{
      const event=Object.freeze({kind,cause,delta,interval:Object.freeze({...interval}),snapshot})
      for(const fn of listeners)try{fn(event)}catch{}
    }
    this.notifying=true
    try{
      if(this.spending)emit('effort')
      if(closed!==this.gate)emit(closed?'recovered':'empty')
      emit('changed')
    }finally{this.notifying=false}
    return true
  }
}
