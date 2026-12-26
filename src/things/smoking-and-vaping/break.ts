export type Setup={pod?:boolean,direct?:boolean,discard?:number,barrier?:string,short?:boolean,gap?:number,pulls?:number}
export type Receipt={marker:string,time:number,remaining:number,length:number,sequence:number}
export type Frame={time:number,action:string,local:number,hold:boolean,first:boolean}
export const us=(n:number)=>Math.round(n*1e6)
export const peaks=[.35,.55,.8,1,.65,.3]
export function plume(age:number,pod:boolean,i:number,life=1.8){
  const u=Math.max(0,Math.min(1,age/life)),f=Math.min(1,u*life/.6)
  return {radius:.025+(pod?.295:.195)*u,forward:.36*f*f*(3-2*f),rise:.12*age,
    alpha:(pod?.24:.16)*peaks[i]*Math.min(u*10,(1-u)/.9)}
}

// All times in the queue are integer microseconds. Substeps include the exact
// marker even when the caller jumps across the entire action in one update.
export class Break {
  events:Receipt[]=[]
  time=-1
  lit=false
  closed=false
  released=false
  remaining:number
  length:number
  waste=0
  charges=100
  firstDraw:number
  gap:number
  end:number
  flick:boolean
  queue=new Map<number,string[]>()
  setup:Setup
  constructor(setup:Setup){
    this.setup=setup
    const {pod,direct,short,pulls=3}=setup
    this.remaining=pod?pulls:4
    this.length=pod?99.2:short?72:84
    this.lit=!!direct&&!pod
    this.firstDraw=direct?0:pod?2:3.48
    this.gap=(setup.gap??333)<333?10:(setup.gap??333)<666?12:14
    const count=pod?Math.min(3,pulls):4
    this.end=this.firstDraw+(count-1)*this.gap+(pod?4.54:2.92)
    this.flick=!pod&&(setup.discard??0)<150
    const at=(t:number,m:string)=>{
      const k=us(t)
      this.queue.set(k,[...this.queue.get(k)??[],m])
    }
    at(0,'reserved');at(0,'attached')
    if(!direct&&!pod){
      at(.6,'contact');at(.9,'click');at(.9,'spark');at(1.08,'lit');at(1.48,'ready')
    }
    for(let i=0;i<count;i++){
      const t=this.firstDraw+i*this.gap,down=t+(pod?2.74:2.2)
      at(t,'start');at(t+.54,'mouth');at(t+(pod?2.34:1.8),'consumed')
      at(down,'breathStart')
      for(let j=0;j<6;j++)at(down+j*(pod?.30:.12),'birth')
      at(t+(pod?4.54:2.92),'breathEnd')
    }
    if(!pod)at(this.end+.4,'extinguished')
    if(this.flick){at(this.end+.4,'released');at(this.end+.8,'landed')}
    else at(this.end+(pod?.4:.8),'stored')
    at(this.end+(this.flick?1:pod?.4:.8),'closed')
  }
  pose(t:number):Frame{
    const light=!this.setup.direct&&!this.setup.pod&&t<1.48
    const elapsed=us(t-this.firstDraw),local=light?t:t>=this.end-1e-8?us(t-this.end)/1e6:(elapsed%us(this.gap))/1e6
    const action=light?'light':us(t)>=us(this.end)?this.flick?'flick-filter':'stow-break':
      elapsed<0||local>(this.setup.pod?2.74:2.2)?'rest':this.setup.pod?'draw-pod':'draw-paper'
    const first=local===(light?.6:.54)
    return {time:t,action,local,first,hold:(light||action.startsWith('draw'))&&local>=(light?.6:.54)&&local<=(light?1.08:this.setup.pod?2.34:1.8)}
  }
  log(marker:string){
    const e=Object.freeze({time:this.time/1e6,marker,remaining:this.remaining,length:this.length,sequence:this.events.length+1})
    this.events.push(e)
    return e
  }
  advance(seconds:number,fit:(f:Frame)=>boolean,commit:(e:Receipt)=>void,cancel=false){
    const goal=us(seconds)
    if(goal<this.time||!Number.isSafeInteger(goal))throw Error('invalid time')
    const samples=new Set([goal,...this.queue.keys()])
    for(let i=Math.max(0,Math.floor(this.time*60/1e6));i<goal*60/1e6;i++)samples.add(Math.round(i*1e6/60))
    for(const k of [...samples].filter(k=>k>this.time&&k<=goal).sort((a,b)=>a-b)){
      this.time=k
      if(this.closed)continue
      const revoke=cancel&&k===goal&&!this.released
      if(revoke||!this.remaining&&!k||!this.released&&!fit(this.pose(k/1e6))){
        if(!revoke)this.log('miss')
        commit(this.log('interrupted'))
        if(this.lit){this.lit=false;this.waste=this.remaining;commit(this.log('extinguished'))}
        this.closed=true;commit(this.log('closed'));continue
      }
      for(const m of this.queue.get(k)??[]){
        if(m==='lit'){this.lit=true;this.charges--}
        if(m==='consumed'){
          this.remaining--
          if(!this.setup.pod)this.length=28+this.remaining*(this.setup.short?11:14)
        }
        if(m==='released'&&!this.flick)continue
        if(m==='landed'&&!this.released){commit(this.log('stored'));continue}
        if(m==='released')this.released=true
        if(m==='extinguished')this.lit=false
        if(m==='closed')this.closed=true
        commit(this.log(m))
      }
    }
  }
}
