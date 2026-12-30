import {smooth} from '../../geo.ts'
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

type Probe={u:number,z:number,r:number,h:number}
type Band={u:number,z:number,probes:Probe[]}
const sweeps=new Map<string,Band[]>()
// Bounds stores barriers with a 0.65 m margin. Group probes in smaller
// discs just clear of the car itself. Only a hit needs the detailed arc.
const radius=.64
function samples(body:number,v:number,rear:boolean,slide:boolean){
  const key=body+'/'+v+'/'+rear+'/'+slide
  const cached=sweeps.get(key)
  if(cached)return cached
  const half=widths[body],bands:Band[]=[]
  function add(u:number,z:number,r:number,h:number){
    let band=bands.find(b=>Math.hypot(b.u-u,b.z-z)+r<=radius)
    if(!band){
      const center=half+radius+.015
      band={u:Math.abs(center-u)+r<=radius?center:u,z,probes:[]}
      bands.push(band)
    }
    band.probes.push({u,z,r,h})
  }
  // A 1.1 m arc at 16 subdivisions deviates <0.7 mm from its chords.
  // Overlapping probes include half a chord and the thickness of the trim.
  for(let i=0;i<=16;i++){
    const a=slide?0:1.14*i/16
    for(let j=1;j<=11;j++){
      const u=half+(slide?.14:0)+.1*j*Math.sin(a)+.07*Math.cos(a)
      if(u>half+.14)add(u,(rear?.18:-.92)+(slide?i/16:0)+.1*j*Math.cos(a)-.07*Math.sin(a),.122,1.27)
    }
  }
  for(let i=0;i<=6;i++)add(half+.31+(1.30-half)*i/6,(rear?.86:0)+v*i/6,.29,1.52)
  sweeps.set(key,bands)
  return bands
}

export function clearSweep(physics:Physics,c:Car,sign:number,v:number,rear=false,slide=false){
  const cos=Math.cos(c.a),sin=Math.sin(c.a)
  const hit=(u:number,z:number,r:number,h:number)=>
    physics.blocked(c.x+cos*sign*u+sin*z,c.y+.22,c.z-sin*sign*u+cos*z,r,h)
  for(const band of samples(c.body,v,rear,slide)){
    if(!hit(band.u,band.z,radius,1.52))continue
    for(const p of band.probes)if(hit(p.u,p.z,p.r,p.h))return false
  }
  return true
}
