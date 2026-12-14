import {clamp} from './geo.ts'
import type {V} from './mesh.ts'

// Ball centre. A serve bounces on both sides. A stroke bounces only on
// the far side. Horizontal speed drops a little on every table impact.
export const contact=.251
const top=.785,release=.951,v=1.559,gravity=9.81
const initial=Math.sqrt(v*v+2*gravity*(release-top))
const first=(initial-v)/gravity
const bounce=initial*.874
const second=first+2*bounce/gravity
const speed=4.712,loss=.936,hit=1.528

export function serveAt(t:number,aim:number):V{
  const u=t-contact
  if(u<0)return [hit,release-u*(1.163+gravity*u*.5),.412]
  const flight=Math.min(u,first)+loss*Math.min(Math.max(0,u-first),second-first)+loss*loss*Math.max(0,u-second)
  const x=hit-speed*Math.cos(aim)*flight,z=.412-speed*Math.sin(aim)*flight
  if(u<first)return [x,release-u*(v+gravity*u*.5),z]
  const s=u-(u<second?first:second),up=u<second?bounce:bounce*.874
  return [x,top+s*(up-gravity*s*.5),z]
}
export function service(aim:number){
  const turn=clamp(aim,-.037,.345)
  const duration=contact+second+(2*hit/(speed*Math.cos(turn))-first-(second-first)*loss)/(loss*loss)
  return {at:(t:number)=>serveAt(t,turn),duration,end:serveAt(duration,turn),bounces:[contact+first,contact+second]}
}

export function drive([x,y,z]:V,across:number,hits:number){
  // Shorter, lower drives as a rally develops. Solve height at the
  // bounce first, then the ascending intersection with the other paddle.
  const b=.617-.069*Math.min(1,hits/11)
  const down=(y-top)/b+gravity*b*.5
  const out=.867*down
  const target=1.009
  const duration=b+(out-Math.sqrt(out*out-2*gravity*(target-top)))/gravity
  const d=b+loss*(duration-b)
  const at=(t:number):V=>{
    const q=t-b,f=(Math.min(t,b)+loss*Math.max(0,q))/d
    return [x*(1-2*f),top+q*((q>0?out:-down)-q*gravity*.5),z+f*(across-z)]
  }
  return {at,duration,end:at(duration),bounces:[b]}
}
export type Event='bat'|'bounce'|'return'|'miss'

export class Rally {
  hits=0
  age=0
  leg=service(0)
  incoming=false
  queued?:number
  missed=false
  done=false
  best=0
  last=0
  get remaining(){return this.leg.duration-this.age}
  get playable(){return this.incoming&&this.queued===undefined&&!this.missed&&this.remaining<=Math.max(.345,.562-.015*this.hits)}
  get ball(){return this.leg.at(this.age)}
  begin(turn:number){
    this.missed=this.done=this.incoming=false
    this.age=this.hits=0;this.queued=undefined;this.leg=service(turn)
  }
  returnBall(aim:number){
    if(!this.playable)return false
    this.queued=clamp(aim,-.653,.619)
    return true
  }
  advance(dt:number,tap?:(s:Event)=>void){
    if(this.done)return
    let elapsed=this.age+dt
    // Consume each crossed event once, even across a long frame.
    for(;;){
      if(this.missed){
        this.age=elapsed
        if(this.ball[1]<.033||Math.abs(this.ball[0])>3.63)this.done=true
        return
      }
      if(!this.incoming&&!this.hits&&this.age<contact&&elapsed>=contact)tap?.('bat')
      for(const t of this.leg.bounces)if(this.age<t&&elapsed>=t)tap?.('bounce')
      if(elapsed<this.leg.duration){this.age=elapsed;return}
      if(this.incoming&&this.queued===undefined){
        this.missed=true
        this.last=this.hits;this.best=Math.max(this.hits,this.best)
        tap?.('miss')
        continue
      }
      elapsed-=this.leg.duration
      this.age=0
      const target=this.incoming?this.queued!:.412
      if(this.incoming){this.hits++;this.best=Math.max(this.hits,this.best)}
      tap?.(this.incoming?'bat':'return')
      this.incoming=!this.incoming
      this.leg=drive(this.leg.end,target,this.hits)
      this.queued=undefined
    }
  }
}
