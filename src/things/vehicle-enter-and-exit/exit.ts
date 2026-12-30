import {smooth,local} from '../../geo.ts'
import type {Car} from '../../stalls.ts'
import type {Physics} from '../../physics.ts'
import {widths} from '../../road-contact.ts'

export function exitClock(across:boolean,device:string,locked=false,steps=0){
  const extra=.24*steps
  const delay=across?.4:0,duration=delay+(locked?.54:1.30+extra)
  let time=0,fast=false,returning=false
  const markers:[number,string][]=locked?[[.2,'grip'],[.26,'rattle'],[.38,'rattle'],[.54,'miss']]:
    [[0,'grip'],[0,'open'],[.26,'rise'],[.34,'wide'],[.92+extra,'plant'],[1.3+extra,'closed']]
  if(!locked)for(let i=0;i<steps;i++)markers.splice(4+i,0,[.92+.24*i,'tread'])
  return {
    get time(){return time},get phase(){return time-delay},
    get returning(){return returning},get fast(){return fast},
    get available(){return !locked&&!fast&&!returning&&time<=.30+1e-9},
    get fraction(){return locked?0:smooth(0,.34,this.phase)*smooth(1.30+extra,.92+extra,this.phase)},
    get tug(){return locked&&this.phase>.2&&this.phase<.44?.012*Math.sin((this.phase-.2)*Math.PI/.12)**2:0},
    hurry(source:string){return this.available&&device===source&&(fast=true)},
    reverse(){returning=true},
    advance(dt:number,emit:(name:string,time:number)=>void){
      if(returning){time=Math.max(0,time-dt);return time<1e-9}
      const end=time+dt*(fast?1.6:1)
      while(markers.length&&markers[0][0]+delay<=end+1e-9){
        const [at,name]=markers.shift()!
        time=at+delay
        emit(name,time)
        if(returning)return false
      }
      if(end>=duration-1e-9){time=duration;return true}
      time=end
      return false
    }
  }
}

// Sweep the entire external leaf before starting and again as obstacles move.
// A 1.1 m arc at 16 subdivisions deviates <0.7 mm from its chords.
// Overlapping probes include half a chord and the thickness of the trim.
export function clearSweep(physics:Physics,c:Car,sign:number,v:number,rear=false,slide=false){
  const half=widths[c.body]
  const clear=(u:number,z:number,r:number,h:number)=>{
    const [x,y]=local(c.x,c.z,c.a,sign*u,z)
    return !physics.blocked(x,c.y+.22,y,r,h)
  }
  for(let i=0;i<=16;i++){
    const a=slide?0:1.14*i/16
    for(let j=1;j<=11;j++){
      const u=half+(slide?.14:0)+.1*j*Math.sin(a)+.07*Math.cos(a)
      if(u>half+.14&&!clear(u,(rear?.18:-.92)+(slide?i/16:0)+.1*j*Math.cos(a)-.07*Math.sin(a),.122,1.27))return false
    }
  }
  for(let i=0;i<=6;i++)if(!clear(half+.31+(1.30-half)*i/6,(rear?.86:0)+v*i/6,.29,1.52))return false
  return true
}
