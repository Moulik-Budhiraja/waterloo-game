import {lerp,smooth} from '../../geo.ts'

class Blend {
  elapsed=.2
  target:number
  private from:number
  constructor(target:number){this.target=this.from=target}
  get value(){return lerp(this.from,this.target,smooth(0,.2,this.elapsed))}
  select(value:number){
    if(value===this.target)return false
    this.from=this.value
    this.target=value
    this.elapsed=0
    return true
  }
}

export class Framing {
  zoom=new Blend(4.85)
  side=new Blend(.42)
  credit=0
  private last=-Infinity
  advance(dt:number,snap:boolean){
    for(const b of [this.zoom,this.side])b.elapsed=snap?.2:Math.min(.2,b.elapsed+dt)
  }
  step(direction:number){
    const d=this.zoom.target
    return direction===0?this.side.select(-this.side.target):
      this.zoom.select(direction<0?(d>4.85?4.85:2.7):(d<4.85?4.85:7.2))
  }
  wheel(px:number,time:number){
    if(!px||!Number.isFinite(px+time))return false
    if(time-this.last>=.15-1e-10||px*this.credit<0)this.credit=0
    this.last=time
    this.credit+=px
    const count=Math.min(2,Math.floor(Math.abs(this.credit)/80))
    let changed=false
    for(let i=0;i<count;i++)changed=this.step(px)||changed
    this.credit%=80
    if(this.zoom.target===(px<0?2.7:7.2))this.credit=0
    return changed
  }
}

// Start counting clearance at the beginning of the first clear interval.
export class Recovery {
  private start=0
  private time=0
  private blocked=false
  arm=4.85
  update(dt:number,want:number,limit:number,snap:boolean){
    if(snap||!this.blocked||limit<this.arm-1e-7||want<=this.arm){
      this.time=0
      this.blocked=limit<want-1e-7
      return this.arm=this.start=Math.min(want,limit)
    }
    if(!this.time&&limit-this.arm<.08-1e-8&&limit<want-1e-7)return this.arm
    this.time+=dt
    const duration=Math.max(.3,(want-this.start)*.3)
    const next=lerp(this.start,want,smooth(.1,.1+duration,this.time))
    this.arm=Math.min(limit,Math.max(this.arm,next))
    if(next>limit+1e-7){this.start=this.arm;this.time=0}
    if(this.arm>=want-1e-7)this.blocked=false
    return this.arm
  }
}
