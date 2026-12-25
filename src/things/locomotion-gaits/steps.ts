import {span,smooth,type Arc} from './steering.ts'
import type {Side} from '../character-animation/rig.ts'
import type {StepPlan} from '../character-animation/feet.ts'
import type {library} from './clips.ts'
const ease=(n:number)=>{const x=Math.min(1,Math.max(0,n));return x*x*(3-2*x)}
const rest=():StepPlan=>({planted:true,u:.5,travel:0,roll:0,lift:0})
export class Steps {
  stair?:number
  private since=0
  private paved=false
  tread(d:number,sign:number,double:boolean,load:boolean,going:number,approach:number){
    this.stair=sign<0?9:double?8:7
    this.state='stairs'
    this.age++
    this.rate=double?2.5:1.25
    this.weight=Math.min(1,this.weight+.05)
    this.since+=d
    // Insert ordinary transfers on paving, leaving the final half metre
    // clear for the first rise. Never count these as tread crossings.
    const paving=approach>.46&&this.since>=(this.distance===0 ? .23 : .48)
    if(paving){load=true;this.distance+=this.since}
    const lead=this.next,trail=lead==='R'?'L':'R'
    const length=Math.min(1.1,going*(double?2:1))
    const u=Math.min(1,this.since/length)
    this.phase=(lead==='R'?0:.5)+u*.5
    // Centre the sole (ankle to centre is 65 mm) on the new top.
    const backward=this.direction[2]>.5
    const reach=paving?.015:Math.min(sign<0?.155:.185,going*.5-.065)+(backward?.13:0)
    this.feet[lead]={...rest(),planted:load,u,travel:(this.age===1?0:Math.min(0,this.feet[lead].travel))*(1-ease(u))+reach*ease(u),
      lift:load?0:.025+(double?.25:.145)*Math.sin(Math.PI*u)}
    if(this.since>(this.paved?.14:approach<=-1?.21:Math.min(.43,going*.89))||!this.feet[trail].planted)
      this.feet[trail]={...rest(),planted:false,travel:-.23,lift:.09}
    if(load){
      // The lower landing can still slope away below the toes.
      // Load the uphill end first, including a toe-first backpedal.
      if(sign<0&&!paving)this.feet[lead].pivot=backward?1:0
      this.feet[lead].travel=reach
      this.paved=paving
      this.next=trail
      this.since=0
      return lead
    }
  }
  leave(){
    if(this.stair){
      this.paved=false
      this.stair=undefined;this.since=this.age=this.distance=0;this.first=true
      this.stance={L:0,R:0}
    }
  }
  feet={L:rest(),R:rest()}
  state='idle'
  next:Side='R'
  direction=[1,0,0,0]
  arc?:Arc
  look=0
  pivot?:{side:Side,tick:number,from:number,angle:number,lag:number,transfer?:number}
  private start=0
  private distance=0
  private first=true
  private mark=0
  private stance={L:0,R:0}
  private released={L:0,R:0}
  private at={L:0,R:0}
  private age=0
  private brake=0
  private phase=0
  private rate=0
  private weight=0
  private clips:ReturnType<typeof library>
  constructor(clips:ReturnType<typeof library>){this.clips=clips}
  advance(speed:number,phase:number,d:number,goal:number){
    this.leave()
    const cycle=phase/(2*Math.PI)
    if(!speed){
      this.weight=Math.max(0,this.weight-1/(.18*120))
      this.state=goal?'blocked':this.weight?'settle':'idle'
      this.feet={L:rest(),R:rest()}
      this.age=this.brake=this.distance=0
      this.first=true
      this.stance={L:0,R:0}
      return
    }
    if(!d)return
    const row=this.clips.profile(speed)
    const [,right,back,left]=this.direction
    row.span=span(speed,this.direction[0],row.span)
    const lateral=right+left
    const sideways=lateral*(row.i===0?1-row.t:0)
    if(!this.age){
      if(lateral>=.5-1e-9)this.next=right>left?'R':'L'
      this.start=cycle-d/row.span
      this.released[this.next]=this.start
    }
    this.age++
    this.distance+=d
    if(goal){this.brake=0;this.rate=speed;this.weight=Math.min(1,speed/1.4)}
    else this.brake++
    const entry=Math.min(1,Math.max(this.age/36,(cycle-this.start)*2))
    let plant:Side|undefined
    if(!this.brake&&(this.first?entry>=1:cycle>=this.mark+.5-1e-9)){
      plant=this.next
      this.mark=this.first?cycle:this.mark+.5
      this.first=false
      this.at[plant]=this.mark
      // A closing shoe starts below the hip, leaving less reach behind it.
      const closing=plant==='R'?left:right
      const reach=closing>.2?.35:lateral>.8?.49:1
      this.stance[plant]=Math.min(row.stance,reach,lateral>.2?.78/row.span:1)
      this.next=plant==='R'?'L':'R'
    }
    this.state=this.brake?'brake':this.first?'start':'travel'
    this.phase=this.first?entry:(cycle-this.mark+(this.next==='L'?.5:0))%1
    for(const s of ['L','R'] as const){
      const foot=this.feet[s]
      const initial=this.first?s!==this.next:!this.stance[s]
      const age=cycle-this.at[s]
      const planted=s===plant||foot.planted&&(initial?this.distance<.33:age<this.stance[s])
      const outward=s==='R'?right:left
      const travel=Math.min(.405,row.span*row.stance*.46,speed*.31)*(1-sideways)
        +Math.min(1,speed/1.4)*(row.i===0?1-row.t:0)*(.39*outward-.075*(lateral-outward))
      const reverse=back>=.5-1e-9
      if(planted){
        const u=initial?.5:age/this.stance[s]
        this.feet[s]={planted,u,travel:initial?0:travel-age*row.span,lift:0,
          pivot:reverse?(u<.22?1:0):undefined,
          roll:(reverse?-1:1)*(.175*(1-ease(u/.22))-.43*ease((u-.74)/.26))}
      }else{
        if(foot.planted)this.released[s]=cycle
        const opening=this.first&&s===this.next
        const end=this.mark+(s===this.next?.5:1)
        const u=opening?entry:this.first?0:Math.min(1,(cycle-this.released[s])/Math.max(.001,end-this.released[s]))
        const wave=Math.sin(Math.PI*u),gain=1-ease(this.brake/24)
        this.feet[s]={planted,u,travel:(opening?travel*ease(u):
            (-Math.abs(travel)*(1-sideways)-.33*sideways)*(1-ease(u))+travel*ease(u))*gain,
          lift:wave*row.lift*(opening?.5:1)*gain,roll:opening?0:(reverse?-1:1)*(-.43-.24*wave+.605*ease((u-.49)/.51))*gain}
      }
    }
    return plant
  }
  redirect(heading:number,speed:number){
    const p=this.pivot!
    const s=p.side
    this.state='pivot'
    // Load the opening shoe at the zero crossing, then bring the
    // previous support around it instead of winding up both legs.
    if(!p.transfer){
      if(!speed){p.transfer=p.tick;this.next=s==='R'?'L':'R'}
      const u=smooth(p.transfer?1:Math.min(.98,p.tick/24))
      this.feet[s]={...rest(),planted:!!p.transfer,lift:.09*Math.sin(Math.PI*u),
        yaw:p.from+p.angle*.54*u}
    }
    const u=p.transfer===undefined?Math.min(1,p.tick/24):1+(p.tick-p.transfer)/36
    const displayed=p.from+p.angle*(u<=1?.5*smooth(u):.5+.5*smooth(u-1))
    p.lag=displayed-heading
    this.look=-p.lag*.4
  }
  stationary(arc:Arc){
    this.state='turn'
    this.arc=arc
    const u=arc.tick/arc.ticks
    for(const s of ['L','R'] as const){
      const v=Math.min(1,Math.max(0,2*u-(s===arc.side?0:1)))
      this.feet[s]={...rest(),planted:v===0||v===1,u:v,lift:.075*Math.sin(Math.PI*v),
        yaw:arc.from+(arc.to-arc.from)*smooth(v)}
    }
    this.look=(arc.to-arc.from)*(smooth(3*u)-smooth(u))*.55
  }
  pose(){
    if(!this.age&&this.weight){
      this.clips.pose(this.rate,2,1,this.weight)
    }else if(this.weight)this.clips.pose(this.rate,this.brake?2:this.first&&this.age?1:0,
      this.brake?Math.min(1,this.brake/24):this.phase,this.weight)
    const a=this.arc
    if(this.stair)this.clips.layer(this.stair,this.phase,this.weight)
    else if(a)this.clips.layer(a.side==='R'?3:4,a.tick/a.ticks,.75)
    else if(this.pivot)this.clips.layer(this.pivot.side==='R'?5:6,this.pivot.tick/60,.8)
    else if(this.age){
      const row=this.clips.profile(this.rate)
      const walk=this.weight*(row.i?0:1-row.t)
      let remaining=1
      for(let i=3;i>0;i--){
        const w=this.direction[i]*walk
        if(w)this.clips.layer(i-1,this.phase,w/remaining)
        remaining-=w
      }
    }
    if(this.pivot)this.clips.hips(this.pivot.lag)
    if(this.look)this.clips.look(this.look)
    return this.feet
  }
}
