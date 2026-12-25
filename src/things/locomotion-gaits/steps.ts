import type {Side} from '../character-animation/rig.ts'
import type {StepPlan} from '../character-animation/feet.ts'
import type {library} from './clips.ts'
const ease=(n:number)=>{const x=Math.min(1,Math.max(0,n));return x*x*(3-2*x)}
const rest=():StepPlan=>({planted:true,u:.5,travel:0,roll:0,lift:0})
export class Steps {
  feet={L:rest(),R:rest()}
  state='idle'
  next:Side='R'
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
    if(!this.age){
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
      this.stance[plant]=row.stance
      this.next=plant==='R'?'L':'R'
    }
    this.state=this.brake?'brake':this.first?'start':'travel'
    this.phase=this.first?entry:(cycle-this.mark+(this.next==='L'?.5:0))%1
    for(const s of ['L','R'] as const){
      const foot=this.feet[s]
      const initial=this.first?s!==this.next:!this.stance[s]
      const age=cycle-this.at[s]
      const planted=s===plant||foot.planted&&(initial?this.distance<.33:age<this.stance[s])
      const travel=Math.min(.405,row.span*row.stance*.46,speed*.31)
      if(planted){
        const u=initial?.5:age/this.stance[s]
        this.feet[s]={planted,u,travel:initial?0:travel-age*row.span,lift:0,
          roll:.175*(1-ease(u/.22))-.43*ease((u-.74)/.26)}
      }else{
        if(foot.planted)this.released[s]=cycle
        const opening=this.first&&s===this.next
        const end=this.mark+(s===this.next?.5:1)
        const u=opening?entry:this.first?0:Math.min(1,(cycle-this.released[s])/Math.max(.001,end-this.released[s]))
        const wave=Math.sin(Math.PI*u),gain=1-ease(this.brake/24)
        this.feet[s]={planted,u,travel:travel*((opening?0:-1)+(opening?1:2)*ease(u))*gain,
          lift:wave*row.lift*(opening?.5:1)*gain,roll:opening?0:(-.43-.24*wave+.605*ease((u-.49)/.51))*gain}
      }
    }
    return plant
  }
  pose(){
    if(!this.age&&this.weight){
      this.clips.pose(this.rate,2,1,this.weight)
    }else if(this.weight)this.clips.pose(this.rate,this.brake?2:this.first&&this.age?1:0,
      this.brake?Math.min(1,this.brake/24):this.phase,this.weight)
    return this.feet
  }
}
