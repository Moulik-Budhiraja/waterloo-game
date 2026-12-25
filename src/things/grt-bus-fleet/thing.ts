import type {VehicleAudio} from '../vehicle-audio/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {vehicleId} from '../vehicle-framework/carrier.ts'
import {parts} from '../reach-and-press/fit.ts'
import {route13,fittedCoaches,type Layover} from '../../terminal-plan.ts'
import {stands} from './stand.ts'
import {stage,type Coach} from './coach.ts'
import {carrier,variants,type Variant,type Assignment} from './index.ts'

type Command={duplicate?:boolean,destination?:Assignment,broken?:string,delta?:number,buffer?:boolean,restart?:boolean,speed?:number,lights?:boolean,circuit?:boolean}
type Game={freeze():void,go(x:number,z:number,a:number,p:number):Promise<boolean>,clockQA:{pin(t:number,s:string):void},update(dt:number,snap?:boolean):void,render():void}
export const labs=new WeakMap<object,unknown>()
export default {
  id:'grt-bus-fleet',requires:['vehicle-framework','asset-pipeline','vehicle-audio'],
  async setup(ctx){
    const service=ctx.get<VehicleService>('vehicle-framework')
    const host=hosts.get(ctx.city)
    if(!host)return {}
    let audio:VehicleAudio|undefined
    try{audio=ctx.get<VehicleAudio>('vehicle-audio')}catch{/* Legacy audio comparison mode. */}
    const id=vehicleId('terminal',route13.code)
    ctx.onCleanup(()=>audio?.remove(id))
    const rows=stands(host.site.coachGroup),live=new Map<Layover,Coach>()
    const generations=new Map<Layover,number>()
    let closed=false,elapsed=0,lab=false,time=0,speed=0,lights=true
    const events:unknown[]=[]
    function lift(t:Layover,d:number){
      for(const q of rows.get(t)!.points){
        q.y+=d
        const part=parts.get(q)
        if(part){
          if(q.route13){
            // Preserve the approach trigger. Move contact to the aisle face
            // of the exported head, 1.31 above datum at v=.7045-.113.
            const dir=Math.sign(d)
            part.center.x-=dir*.113*Math.sin(t.angle)
            part.center.z-=dir*.113*Math.cos(t.angle)
            part.center.y+=dir*(1.31-.259-1.107)
          }else part.center.y+=d
          part.face?.setPosition(part.center)
        }
      }
    }
    function drop(t:Layover){
      const binding=live.get(t)
      if(!binding)return
      live.delete(t)
      binding.release()
      fittedCoaches.delete(t)
      lift(t,-.097)
      rows.get(t)!.fallback.visible=true
    }
    function stop(){
      closed=true
      labs.delete(ctx.city)
      for(const t of live.keys())drop(t)
    }
    ctx.onCleanup(stop)
    async function swap(t:Layover,model:Variant,last=false){
      if(closed||!variants.includes(model)||!rows.has(t))throw Error('Unavailable coach')
      const generation=(generations.get(t)??0)+1
      generations.set(t,generation)
      const stand=rows.get(t)!
      const fresh=await stage(ctx.gfx,t,stand,model,ctx.signal,last)
      if(closed||ctx.signal.aborted||generation!==generations.get(t)){fresh.release();return false}
      const old=live.get(t)
      if(!old)lift(t,.097)
      stand.parent.add(fresh.body)
      fittedCoaches.add(t)
      stand.fallback.visible=false
      live.set(t,fresh)
      old?.release()
      return true
    }
    await Promise.all([...rows.keys()].map(async t=>{
      try{
        if(service.passages(vehicleId('terminal',t.code)).length!==2)throw Error('Missing terminal carrier')
        await swap(t,t.stop===1260?'lfs-express':t.stop===1078?'xd40':'lfs')
      }catch(e){if(!ctx.signal.aborted)console.warn('GRT legacy fallback',t.stop,e)}
    }))
    const active=()=>{
      const c=live.get(route13)
      if(!c)throw Error('Missing Route 13')
      return c
    }
    function snapshot(){
      const c=active(),a=c.asset
      return {time,model:a.model,number:a.number,bodies:rows.get(route13)!.parent.children.filter(o=>o.name.startsWith('GRT ')).length,
        drivers:c.unit.read().occupants.length,sign:c.sign.read(time),power:c.motor.read(speed),cost:c.cost,lights,
        wheels:c.row.wheels,places:c.row.places.length,doors:c.row.passages,dimensions:a.levels[0].bounds}
    }
    const draw=()=>active().syncCoach(time,ctx.clock.current().up<0,true,lights)
    function cue(){
      const c=active(),power=c.motor.read(speed)
      events.push({time,...power})
      feed(route13,c,speed,time)
    }
    function fixture(cmd:Command){
      if(!lab)throw Error('Reset the coach first')
      const c=active()
      if(cmd.duplicate!==undefined){
        try{carrier(c.asset,cmd.duplicate)}catch(e){events.push({time,error:String(e)});return false}
      }
      if(cmd.destination&&!c.sign.set(cmd.destination,time))return false
      if(cmd.circuit!==undefined)c.sign.circuit(cmd.circuit)
      if(cmd.broken)c.sign.lens(cmd.broken,false)
      if(cmd.lights!==undefined)lights=cmd.lights
      if(cmd.speed!==undefined){if(!Number.isFinite(cmd.speed))return false;speed=cmd.speed}
      if(cmd.delta!==undefined&&c.motor.meter(cmd.delta,cmd.buffer)==null)return false
      if(cmd.restart&&!c.motor.restart())return false
      if(cmd.speed!==undefined||cmd.delta!==undefined||cmd.restart)cue()
      draw()
      return true
    }
    function at(to:number,cmd?:Command){
      if(!Number.isFinite(to)||to<time)throw Error('Invalid coach time')
      if(to-time>3600)throw Error('Use clockQA for schedule jumps')
      while(time+.05<to){time+=.05;draw()}
      time=to
      draw()
      return cmd?fixture(cmd):snapshot()
    }
    const game=()=>(window as unknown as {walk:Game}).walk
    const qa={
      variants,record:snapshot,fixture,at,trace:()=>structuredClone(events),wait:(seconds:number)=>at(time+seconds),
      async reset(model:Variant='lfs',last=false){
        const w=game()
        w.freeze()
        ctx.controls.clear()
        w.clockQA.pin(Date.parse('2026-12-17T13:16:27Z'),'Clear')
        w.update(0,true)
        if(!await w.go(87.29,-447.01,-2.653,.13))throw Error('Missing stand')
        if(!await swap(route13,model,last))throw Error('Stale coach')
        lab=true;time=speed=0;lights=true;events.length=0
        w.update(0,true)
        draw();cue();w.render()
        return snapshot()
      },
      async dispose(){
        if(lab&&await swap(route13,'lfs')){lab=false;active().syncCoach(elapsed,ctx.clock.current().up<0)}
      }
    }
    if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))labs.set(ctx.city,qa)
    let previous=0,serial=0
    function feed(t:Layover,c:Coach,speed:number,time:number){
      const drive=c.motor.read(speed)
      if(Math.hypot(ctx.player.x-t.x,ctx.player.z-t.z)>=64){
        audio?.remove(id)
        return
      }
      audio?.feed({id,generation:generations.get(t)!,serial:++serial,time,
        point:{x:t.x,y:t.y,z:t.z},yaw:t.angle-Math.PI/2,halfLength:t.w,speed,
        profile:drive.traction==='diesel'?'diesel':undefined,electric:drive.traction==='motor',
        rpm:drive.hz*20,load:speed?.6:0,gear:'drive',ready:!!drive.hz,wheels:[],
        occupied:!!host?.transit.shift?.aboard})
    }
    return {service:{profile:(t:Layover)=>live.get(t)?.row,setDestination:(t:Layover,a:Assignment)=>live.get(t)?.sign.set(a,elapsed)},
      update({dt,local}){
        elapsed+=dt
        for(const [t,c] of live){
          if(t===route13&&lab){draw();continue}
          c.syncCoach(elapsed,local.up<0)
          if(t===route13&&dt>0){
            const distance=host.site.coachGroup.position.length()
            const speed=(distance-previous)/dt
            previous=distance
            feed(t,c,speed,ctx.player.elapsed)
          }
        }
      },teardown:stop}
  }
} satisfies Thing
