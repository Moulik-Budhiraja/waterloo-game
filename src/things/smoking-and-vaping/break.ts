export type Setup={shared?:boolean,willingness?:number,strikes?:number[],glass?:number,pod?:boolean,direct?:boolean,discard?:number,barrier?:string,short?:boolean,gap?:number,pulls?:number}
export const pairedReady=1.933333
export const threshold=(speed:number)=>speed<4?50:speed<8?350:speed<12?800:1000
export const lifetime=(c:number)=>c<0?4.8:c<=5?3.6:1.8
export type Air={speed:number,rain:boolean}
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
  strike=0
  peak=0
  flame=false
  sparkUntil=0
  start=0
  lower=1.08
  resetAt=0
  failed=false
  setup:Setup
  constructor(setup:Setup){
    this.setup=setup
    const {pod,direct,short,pulls=3}=setup
    this.remaining=pod?pulls:4
    this.length=pod?99.2:short?72:84
    this.lit=!!direct&&!pod
    this.start=setup.shared?pairedReady:0
    this.firstDraw=direct?0:pod?2:this.start+3.48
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
      if(setup.shared){
        at(0,'asked')
        if((setup.willingness??0)>=750){at(1.2,'declined');at(1.6,'closed');return}
        at(1.2,'accepted');at(1.6,'approach');at(this.start,'pairedReady')
        at(this.start+.6,'offered')
      }
      at(this.start+.6,'contact');at(this.start+.9,'click');at(this.start+.9,'spark')
      at(this.start+1.08,'lit');at(this.start+1.48,'ready')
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
    if(us(t)<us(this.start))return {time:t,action:'ask',local:t,first:false,hold:false}
    const light=!this.setup.direct&&!this.setup.pod&&us(t-this.start)<us(this.lower+.4)
    const elapsed=us(t-this.firstDraw),local=light?us(t-this.start)/1e6:t>=this.end-1e-8?us(t-this.end)/1e6:(elapsed%us(this.gap))/1e6
    const action=light?'light':us(t)>=us(this.end)?this.flick?'flick-filter':'stow-break':
      elapsed<0||local>(this.setup.pod?2.74:2.2)?'rest':this.setup.pod?'draw-pod':'draw-paper'
    const first=local===(light?.6:.54)
    return {time:t,action,local,first,hold:(light||action.startsWith('draw'))&&local>=(light?.6:.54)&&local<=(light?this.lower:this.setup.pod?2.34:1.8)}
  }
  log(marker:string){
    const e=Object.freeze({time:this.time/1e6,marker,remaining:this.remaining,length:this.length,sequence:this.events.length+1})
    this.events.push(e)
    return e
  }
  advance(seconds:number,fit:(f:Frame)=>boolean,commit:(e:Receipt)=>void,cancel=false,
    air:()=>Air=()=>({speed:0,rain:false}),tick?:(t:number)=>void){
    const goal=us(seconds)
    if(goal<this.time||!Number.isSafeInteger(goal))throw Error('invalid time')
    // A snuff can add new markers inside this same hitch.
    while(this.time<goal){
      const next=Math.round((Math.floor((this.time+.5)*60/1e6)+1)*1e6/60)
      let k=Math.min(goal,next)
      if(this.time<0)k=0
      for(const key of this.queue.keys())if(key>this.time&&key<k)k=key
      this.time=k
      tick?.(k/1e6)
      if(this.closed)continue
      const revoke=cancel&&k===goal&&!this.released
      const f=this.pose(k/1e6)
      if(revoke||!this.remaining&&!k||!this.released&&!fit(f)){
        this.flame=false
        if(!revoke)this.log('miss')
        commit(this.log('interrupted'))
        if(this.lit){this.lit=false;this.waste=this.remaining;commit(this.log('extinguished'))}
        this.closed=true;commit(this.log('closed'));continue
      }
      const markers=this.queue.get(k)??[]
      this.queue.delete(k)
      if(f.action==='light'&&!this.failed&&k>=this.resetAt&&!this.lit){
        const {speed,rain}=air()
        if(rain){
          this.closed=true;this.flame=false;commit(this.log('weather'));commit(this.log('closed'));continue
        }
        if(f.local>=.6)this.peak=Math.max(this.peak,speed)
        if(markers.includes('spark')){
          this.sparkUntil=k+50000
          commit(this.log('click'));commit(this.log('spark'));this.flame=true
        }
        if(this.flame&&(this.setup.strikes?.[this.strike]??999)<threshold(this.peak)){
          this.flame=false
          commit(this.log(markers.includes('spark')?'failed':'snuffed'))
          this.resetAt=k+300000
          this.peak=0
          if(++this.strike===2){
            this.failed=true;this.queue.clear();this.lower=us(k/1e6-this.start+.3)/1e6
            this.queue.set(k+700000,['weather','closed'])
          }else{
            const delay=k+780000-us(this.start+this.lower)
            this.queue=new Map([...this.queue].map(([key,value])=>[key+delay,value]))
            this.lower+=delay/1e6;this.firstDraw+=delay/1e6;this.end+=delay/1e6
            this.queue.set(k+600000,['click','spark'])
            this.queue.set(k+780000,['lit'])
          }
          this.queue.set(this.resetAt,['reset'])
          continue
        }
      }
      for(const m of markers){
        if(m==='click'||m==='spark')continue
        if(m==='lit')this.flame=false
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

export type Companion={id:string,age:number,distance:number,level:number,onBreak:boolean,free:boolean,
  charges:number,eyesClear:boolean,handsClear:boolean,willingness:number}
// Ask one eligible person. A spoken refusal ends the request, with no
// automatic fall-through to a second person.
export function nearest(candidates:Companion[],level:number){
  return candidates.filter(c=>c.age>=19&&c.distance>=0&&c.distance<=2&&c.level===level&&
    c.onBreak&&c.free&&c.charges>0&&c.eyesClear&&c.handsClear)
    .sort((a,b)=>a.distance-b.distance||(a.id<b.id?-1:a.id>b.id?1:0))[0]
}
