import type {Context} from '../feature-modules/index.ts'
import type {Crowd,Resident} from '../../crowd.ts'
import type {Person} from '../../people.ts'
import {sample,type Stroll} from '../../paths.ts'
import {Balance,pose,type Foot,type Point} from './catch.ts'

export function brace(ctx:Context,npc:Person,b:Balance,p:Point,yaw:number){
  pose(npc,b,yaw,(side,angle)=>{
    const d=side*(.21+.56*Math.sin(angle))
    return !ctx.physics.blocked(p.x+d*Math.cos(yaw),p.y+1.15,p.z-d*Math.sin(yaw),.13)
  })
}

type Record={b:Balance,route:Stroll,time:number,x:number,z:number,phase:number,dt:number,speed:number,yaw:number}
export function walkers(ctx:Context,ice:(p:Point)=>number,make:(id:string)=>Balance,
  load:(actor:string,step:number,foot:Foot,p:Point,yaw:number,speed:number,b:Balance)=>void){
  const rows=new Map<number,Record>()
  let serial=0
  function cancel(id:number){
    rows.get(id)?.b.cancel('route unavailable')
    rows.delete(id)
  }
  function start(s:Resident,m:Stroll,time:number,incoming=0){
    const b=make(String(s.id))
    const row={b,route:m,time,x:m.x,z:m.z,phase:m.phase,dt:0,speed:incoming,yaw:m.a}
    b.enter(ice({x:m.x,z:m.z,y:ctx.plan.floor(m.x,m.z)})>=.5,incoming)
    if(b.icy&&!incoming)b.gait(true)
    rows.set(s.id,row)
    return row
  }
  function plant(s:Resident,r:Record,speed:number){
    const {b}=r,d=b.next==='left'?-.1:.1
    load(String(s.id),++serial,b.next,{x:s.x+d*Math.cos(s.a),z:s.z-d*Math.sin(s.a),y:s.y},s.a,speed,b)
  }
  const hook:NonNullable<Crowd['footing']>={
    begin(selected){
      const live=new Set(selected.map(s=>s.id))
      for(const id of rows.keys())if(!live.has(id))cancel(id)
    },
    cancel,
    pace(s,m,time,extra){
      let r=rows.get(s.id)
      if(r&&(r.route!==m||time<r.time||time-r.time>.25)){cancel(s.id);r=undefined}
      r??=start(s,m,time)
      const dt=r.dt=time-r.time,b=r.b
      r.time=time
      if(!dt||!m.speed)return extra
      // Crowd.find rebuilds residents with a provisional y of zero.
      // The last accepted route point remains on the actual support.
      const y0=ctx.plan.floor(r.x,r.z)
      b.enter(ice({x:r.x,y:y0,z:r.z})>=.5,r.speed)
      const pace=Math.max(0,m.speed*(dt+extra)/dt)
      if(!b.icy&&!Number.isFinite(b.age))return extra
      b.request(-r.speed*Math.sin(r.yaw),-r.speed*Math.cos(r.yaw),
        -pace*m.moving*Math.sin(m.a),-pace*m.moving*Math.cos(m.a))
      if(!pace||!m.moving)return extra
      const distance=b.distance(dt,pace)
      // Sample the route before committing its clock. Do not cross a
      // blocked or unsupported interval even when the end is clear.
      const probe={...m},steps=Math.max(1,Math.ceil(distance/.04))
      let safe=0,px=r.x,pz=r.z,py=y0
      for(let i=1;i<=steps;i++){
        const d=i*distance/steps
        probe.time=m.time-dt+d/m.speed
        sample(probe,time)
        const {x,z}=probe,y=ctx.plan.floor(x,z)
        if(!Number.isFinite(y)||Math.abs(y-py)>.3||ctx.physics.wet(x,z)||ctx.plan.at(x,z))break
        const [u,v]=ctx.physics.move(px,pz,py,x-px,z-pz)
        if(Math.hypot(u-x,v-z)>1e-5){
          // Keep the first blocked result. Project the allowed travel
          // onto the reserved segment without moving through its end.
          const dx=x-px,dz=z-pz
          const f=((u-px)*dx+(v-pz)*dz)/(dx*dx+dz*dz||1)
          const t=Math.max(0,Math.min(1,f))
          if(!ctx.physics.blocked(px+t*dx,y+.14,pz+t*dz,.299,1.56))safe+=(d-safe)*t
          break
        }
        safe=d;px=x;pz=z;py=y
      }
      return safe/m.speed-dt
    },
    accept(s,m){
      const r=rows.get(s.id)
      if(!r||!r.dt)return
      const {b,dt}=r
      r.dt=0
      const moved=Math.hypot(m.x-r.x,m.z-r.z),speed=moved/dt
      const walk=Math.max(0,dt-Math.max(0,.6-b.age))
      b.advance(dt,true)
      b.enter(ice(s)>=.5,speed)
      if(moved>1e-7&&moved<1){
        if(b.shuffle){
          b.phase+=walk
          if(b.phase>=.4-1e-9){b.phase=Math.max(0,b.phase-.4);plant(s,r,speed)}
        }else if(b.age>=.6){
          const stride=.81*(s.actor?.person.group.scale.y??1)
          if(Math.floor(m.phase/stride)!==Math.floor(r.phase/stride)){
            b.next=Math.floor(m.phase/stride)%2?'left':'right'
            plant(s,r,speed)
          }
        }
      }
      r.x=m.x;r.z=m.z;r.phase=m.phase;r.speed=speed;r.yaw=m.a
    },
    pose(s,npc){
      const row=rows.get(s.id)
      if(row)brace(ctx,npc,row.b,s,s.a)
    }
  }
  return {hook,start,plant,rows,clear(){for(const id of rows.keys())cancel(id)}}
}
