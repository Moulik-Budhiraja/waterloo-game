import type {Context} from '../feature-modules/index.ts'
import type {GRT} from './index.ts'
import {advance,stage,forecast,queue,withdraw,confirm,handoff,progress,type Rider,type Block} from './block.ts'
import {clearance} from './terminal.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {stands} from '../grt-bus-fleet/stand.ts'
import {route13 as t,reader13,boardingFloor} from '../../terminal-plan.ts'
import {local} from '../../geo.ts'

type Actor=Rider&{x:number,z:number}
export function replay(ctx:Context,get:()=>GRT|undefined,display:(b?:Block)=>void){
  let b:Block,zero=0
  const host=hosts.get(ctx.city)!
  const actors=new Map<Actor,ReturnType<typeof ctx.people.createBody>>()
  function clear(){
    for(const person of actors.values())person.group.removeFromParent()
    actors.clear()
  }
  ctx.onCleanup(clear)
  function draw(){
    const shift=host.transit.shift!
    display(b)
    shift.network!.open=b.phase==='opened'
    host.site.route13!(shift,ctx.player)
    for(const [r,p] of actors){
      const aboard=b.aboard.indexOf(r.id),step=b.active?.id===r.id?1-b.remaining/2000:0
      const [u,v]=local(0,0,-t.angle,r.x-t.x,r.z-t.z)
      const a=aboard>=0?3.5-aboard*.85:step?u+(t.doors[0]-u)*Math.min(1,step*3):u
      const side=aboard>=0?0:v+(.36-v)*step
      const [x,z]=local(t.x,t.z,t.angle,a,side)
      const y=boardingFloor(x,z)??ctx.physics.height(x,z)
      p.pose({x,y,z,heading:t.angle,phase:step*8,moving:Number(step>0),running:0,
        grounded:true,elapsed:(b.at-zero)/1000,land:0,vy:0},()=>y)
    }
  }
  function read(){
    const row=stands(host.site.coachGroup).get(t)!
    const [x,z]=local(t.x,t.z,t.angle,t.doors[0],1.274)
    return {b:structuredClone(b),prediction:forecast(b),pose:[t.x,t.y,t.z,t.angle],closed:t.closed,
      bodies:Number(row.fallback.visible)+row.parent.children.filter(c=>c.visible&&c.name.startsWith('GRT ')).length,
      floor:boardingFloor(t.x,t.z),reader:reader13(),points:row.points.map(p=>[p.x,p.y,p.z]),
      blocked:ctx.physics.blocked(x,t.y+.42,z,.24,1.5),actors:[...actors.values()].map(p=>p.group.position.toArray())}
  }
  return {seedActors(at:number,date:string,from:string,trip:string,riders:Actor[],aboard:string[]=[]){
    clear();zero=at
    const g=get()!
    b=stage(g.trip(trip,date),t.code,at,g.trip(from,date).at(-1),0,40,aboard)
    b.clearance=clearance(0,[])
    for(const r of riders){
      if(!queue(b,{...r,ready:at+r.ready}))throw Error('Rejected rider')
      actors.set(r,ctx.people.createBody(0,actors.size+1))
    }
    draw();return read()
  },step(ms:number,change?:{blocked?:boolean,merge?:boolean,cancel?:string,reload?:boolean,duplicate?:string,transfer?:boolean}){
    const at=zero+ms
    while(b.at<at){
      const d=b.distance
      advance(b,Math.min(at,zero+Math.round((Math.round((b.at-zero)*.06)+1)*1000/60)))
      if(b.distance<d||b.distance-d>.069||b.speed&&b.phase!=='departed')throw Error('Invalid coach step')
    }
    if(change){
      if(change.cancel)withdraw(b,change.cancel)
      if(change.blocked!==undefined)b.blocked=change.blocked
      if(change.merge!==undefined)b.merge=change.merge
      if(change.reload)b=JSON.parse(JSON.stringify(b))
      if(change.duplicate&&confirm(b,change.duplicate,b.generation))throw Error('Duplicate completion')
      if(change.transfer&&!handoff(b,b.generation,true))throw Error('Handoff failed')
      advance(b,at)
    }
    draw();return read()
  },leg(ms:number){
    const copy=structuredClone(b),call=copy.calls[1].call
    if(!handoff(copy,copy.generation,true))throw Error('Unavailable transfer')
    if(!progress(copy,copy.generation,call,copy.at,0,ms))throw Error('Rejected leg')
    if(progress(copy,copy.generation-1,call,copy.at,0,ms))throw Error('Stale owner')
    const predicted=forecast(copy)
    if(!progress(copy,copy.generation,call,copy.at+ms,1,0))throw Error('Rejected arrival')
    return {predicted,copy}
  },batch(at:number,date:string,trip:string,riders:Rider[],aboard:string[]){
    const s=stage(get()!.trip(trip,date),t.code,at,undefined,0,40,aboard)
    for(const r of riders)queue(s,{...r,ready:at})
    s.clearance=26
    advance(s,at+30000)
    return s
  }}
}
