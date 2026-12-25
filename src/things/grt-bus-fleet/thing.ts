import type {VehicleAudio} from '../vehicle-audio/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {vehicleId} from '../vehicle-framework/carrier.ts'
import {parts} from '../reach-and-press/fit.ts'
import {caption} from '../localized-text-system/controls.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {assisted} from './assisted.ts'
import {local as coords} from '../../geo.ts'
import type {Control} from './access.ts'
import {accessDecks,route13,fittedCoaches,type Layover} from '../../terminal-plan.ts'
import {stands,flipParts} from './stand.ts'
import {stage,type Coach} from './coach.ts'
import {carrier,variants,type Variant,type Assignment} from './index.ts'

type Command={action?:Control,side?:"left"|"right",device?:{width:number,length:number,kg:number},cube?:boolean,occupied?:boolean,duplicate?:boolean,destination?:Assignment,broken?:string,delta?:number,buffer?:boolean,restart?:boolean,speed?:number,lights?:boolean,circuit?:boolean}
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
    let rider:Awaited<ReturnType<typeof assisted>>|undefined
    ctx.onCleanup(()=>rider?.release())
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
    const dips=new Map<Layover,number>()
    function adjust(t:Layover,k:number){
      const diff=(dips.get(t)??0)-k
      if(!diff)return
      dips.set(t,k)
      for(const q of rows.get(t)!.points){
        const [u]=coords(0,0,-t.angle,q.x-t.x,q.z-t.z)
        const d=diff*(.051+.051*(u+1.551)/6.829)
        q.y+=d
        const part=parts.get(q)
        if(part){part.center.y+=d;part.face?.setPosition(part.center)}
      }
    }
    function drop(t:Layover){
      const binding=live.get(t)
      if(!binding)return
      live.delete(t)
      adjust(t,0)
      for(const q of rows.get(t)!.points)if(flipParts.has(q))q.radius=1.122
      accessDecks.delete(t)
      if(t===route13&&host?.transit.shift)host.transit.shift.capacity=40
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
      adjust(t,0)
      accessDecks.set(t,fresh.equipment)
      if(t!==route13){fresh.equipment.operate('open');fresh.equipment.tick(1.5)}
      live.set(t,fresh)
      if(t===route13)rider?.detach()
      old?.release()
      return true
    }
    await Promise.all([...rows.keys()].map(async t=>{
      try{
        if(service.passages(vehicleId('terminal',t.code)).length!==2)throw Error('Missing terminal carrier')
        await swap(t,t.stop===1260?'lfs-express':t.stop===1078?'xd40':'lfs')
      }catch(e){if(!ctx.signal.aborted)console.warn('GRT legacy fallback',t.stop,e)}
    }))
    // A rider can signal from beside the swept space before boarding.
    // Keep the existing shift operator bindings separate from this stand.
    const [sx,sz]=coords(route13.x,route13.z,route13.angle,5.278,1.48)
    const signal=host.site.interact(sx,route13.y+.118,sz,fixed('bus.action.deploy'),note=>{
      const eq=live.get(route13)?.equipment
      if(!eq||lab||signal.radius<0)return
      const a=eq.read()
      if(eq.operate(a.blocked?'retry':a.deploy?'stow':'deploy')){
        for(let i=0;i<6;i++)note(876,.04,.105,.5*i)
      }
    },2.3,'wave')
    signal.radius=-1
    ctx.onCleanup(()=>{
      for(const cell of host.site.points.cells.values()){
        const index=cell.indexOf(signal)
        if(index>=0)cell.splice(index,1)
      }
    })
    const active=()=>{
      const c=live.get(route13)
      if(!c)throw Error('Missing Route 13')
      return c
    }
    function snapshot(){
      const c=active(),a=c.asset
      return {time,access:c.equipment.read(),model:a.model,number:a.number,bodies:rows.get(route13)!.parent.children.filter(o=>o.name.startsWith('GRT ')).length,
        drivers:c.unit.read().occupants.length,sign:c.sign.read(time),power:c.motor.read(speed),cost:c.cost,lights,
        wheels:c.row.wheels,places:c.row.places.length,doors:c.row.passages,dimensions:a.levels[0].bounds}
    }
    function draw(){
      adjust(route13,active().equipment.read().knee)
      rider?.project(active().body,active().equipment,time)
      active().syncCoach(time,ctx.clock.current().up<0,lights)
    }
    function cue(){
      const c=active(),power=c.motor.read(speed)
      events.push({time,...power})
      feed(route13,c,speed,time)
    }
    function fixture(cmd:Command){
      if(!lab)throw Error('Reset the coach first')
      const c=active()
      const eq=c.equipment
      if(cmd.cube!==undefined){
        eq.boxes.length=0
        if(cmd.cube)eq.boxes.push({u:5.278,...eq.tip(.5),du:.1,dv:.1,dh:.1})
      }
      if(cmd.occupied!==undefined)eq.banks[cmd.side??'left'].occupied=cmd.occupied
      if(cmd.action&&!eq.operate(cmd.action,cmd.side,cmd.device))return false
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
      while(time+.05<to){active().equipment.tick(.05);time+=.05;draw()}
      active().equipment.tick(to-time)
      time=to
      draw()
      return cmd?fixture(cmd):snapshot()
    }
    const game=()=>(window as unknown as {walk:Game}).walk
    const qa={
      variants,record:snapshot,fixture,at,trace:()=>structuredClone(events),wait:(seconds:number)=>at(time+seconds),
      async reset(model:Variant='lfs',last=false,sky='Clear',setup:'high'|'open'|'bank'='high'){
        const w=game()
        w.freeze()
        ctx.controls.clear()
        w.clockQA.pin(Date.parse('2026-12-17T13:16:27Z'),sky)
        w.update(0,true)
        if(!await w.go(87.29,-447.01,-2.653,.13))throw Error('Missing stand')
        if(!await swap(route13,model,last))throw Error('Stale coach')
        active().equipment.site.automatic=false
        rider??=await assisted(ctx.people.models[0])
        lab=true;time=speed=0;lights=true;events.length=0
        w.update(0,true)
        const eq=active().equipment
        if(setup!=='high'){eq.operate(setup==='open'?'open':'fold');eq.tick(1.5)}
        draw();cue();w.render()
        return snapshot()
      },
      async dispose(){
        rider?.release()
        rider=undefined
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
    return {service:{
      doorState:(t:Layover)=>live.get(t)?.equipment.read(),
      operate:(t:Layover,cmd:Control,side?:'left'|'right')=>live.get(t)?.equipment.operate(cmd,side)??false,
      profile:(t:Layover)=>live.get(t)?.row,setDestination:(t:Layover,a:Assignment)=>live.get(t)?.sign.set(a,elapsed)},
      update({dt,local}){
        elapsed+=dt
        for(const [t,c] of live){
          if(t===route13&&lab){signal.radius=-1;draw();continue}
          const eq=c.equipment,p=ctx.player
          const [u,v]=coords(0,0,-t.angle,p.x-t.x,p.z-t.z)
          eq.boxes.length=0
          if(Math.abs(u)<7&&Math.abs(v)<3)eq.boxes.push({u,v,h:p.y-t.y+.88,du:.56,dv:.42,dh:1.76})
          if(t===route13){
            for(const q of rows.get(t)!.points){
              const bank=flipParts.get(q)
              if(bank)q.radius=eq.banks[bank].fraction||eq.banks[bank].target?-1:1.122
            }
            const a=eq.read()
            // Keep the folding arc and the blade clear. Remain under the
            // departure hold until the last foot is off the transition.
            const clear=Math.abs(u-5.278)>.68||v>2.8
            const near=host.site.coachGroup.position.length()<.01&&v>1.5&&clear
            signal.radius=near&&(a.passage||a.blocked)&&host.transit.shift?.boarding()?2.3:-1
            const label=fixed(a.deploy&&!a.blocked?'bus.action.stow':'bus.action.deploy')
            if(signal.text!==label)Object.assign(signal,caption(label))
            if(a.deploy&&a.passage&&v<.94&&host.transit.shift?.aboard)eq.operate('stow')
            if(a.deploy&&!host.transit.shift?.boarding()&&clear&&!a.blocked)eq.operate('stow')
          }
          eq.tick(dt)
          adjust(t,eq.read().knee)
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
