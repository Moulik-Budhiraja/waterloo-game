import {fleet,accepts,capture,resume,type Saved} from './ledger.ts'
import {bindRack,rackBarrier} from './rack-controls.ts'
import type {Cycle,RackCommand} from './rack.ts'
import {bindCabin} from './controls.ts'
import type {Operation,CallEvent} from './cabin.ts'
import type {VehicleAudio} from '../vehicle-audio/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {vehicleId} from '../vehicle-framework/carrier.ts'
import {validator} from './validator.ts'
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

type Command={rack?:RackCommand,motion?:number,cabin?:Operation,action?:Control,side?:"left"|"right",device?:{width:number,length:number,kg:number},cube?:boolean,occupied?:boolean,duplicate?:boolean,destination?:Assignment,broken?:string,delta?:number,buffer?:boolean,restart?:boolean,speed?:number,lights?:boolean,circuit?:boolean}
type Game={freeze():void,go(x:number,z:number,a:number,p:number):Promise<boolean>,clockQA:{pin(t:number,s:string):void},update(dt:number,snap?:boolean):void,render():void}
export const labs=new WeakMap<object,unknown>()
export default {
  id:'grt-bus-fleet',version:1,accepts,requires:['vehicle-framework','asset-pipeline','vehicle-audio','interaction-arbitration','reach-and-press','inventory-and-ownership'],
  async setup(ctx){
    const service=ctx.get<VehicleService>('vehicle-framework')
    const host=hosts.get(ctx.city)
    if(!host)return {}
    let audio:VehicleAudio|undefined
    try{audio=ctx.get<VehicleAudio>('vehicle-audio')}catch{/* Legacy audio comparison mode. */}
    const id=vehicleId('terminal',route13.code)
    ctx.onCleanup(()=>audio?.remove(id))
    const rows=stands(host.site.coachGroup),live=new Map<Layover,Coach>()
    const pool=fleet(ctx.saved as Saved|undefined)
    const serials=new Map<Layover,number>()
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
            // The upright pad faces the boarding stream across the entrance.
            const dir=Math.sign(d)
            part.yaw=t.angle+(dir>0?Math.PI/2:Math.PI)
            part.center.x+=dir*.095*Math.cos(t.angle)
            part.center.z-=dir*.095*Math.sin(t.angle)
            part.center.y+=dir*(1.526-.259-1.107)
            part.face?.makeRotationY(part.yaw)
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
    async function swap(t:Layover,model:Variant,last=false,serial?:number){
      if(closed||!variants.includes(model)||!rows.has(t))throw Error('Unavailable coach')
      const generation=(generations.get(t)??0)+1
      generations.set(t,generation)
      const stand=rows.get(t)!
      const fresh=await stage(ctx.gfx,t,stand,model,ctx.signal,last,serial)
      if(closed||ctx.signal.aborted||generation!==generations.get(t)){fresh.release();return false}
      if(serial){
        const sample=pool.sample(serial)
        if(sample)try{
          resume(fresh,sample,elapsed)
          fresh.syncCoach(elapsed,ctx.clock.current().up<0)
        }catch(error){fresh.release();throw error}
      }
      const old=live.get(t)
      if(!old)lift(t,.097)
      stand.parent.add(fresh.body)
      fittedCoaches.add(t)
      stand.fallback.visible=false
      adjust(t,0)
      accessDecks.set(t,fresh.equipment)
      if(t!==route13&&(!serial||!pool.sample(serial))){fresh.equipment.operate('open');fresh.equipment.tick(1.5)}
      live.set(t,fresh)
      if(t===route13)rider?.detach()
      old?.release()
      return true
    }
    await Promise.all([...rows.keys()].map(async t=>{
      try{
        if(service.passages(vehicleId('terminal',t.code)).length!==2)throw Error('Missing terminal carrier')
        const assignment=pool.bind(t.stop,t.head.trim().split(/ +/)[0])
        if(!assignment)throw Error('Unavailable stand')
        serials.set(t,assignment.handle.serial)
        await swap(t,assignment.model,false,assignment.handle.serial)
      }catch(e){if(!ctx.signal.aborted)console.warn('GRT legacy fallback',t.stop,e)}
    }))
    const reader=rows.get(route13)?.points.find(q=>q.route13)
    const barrier=rackBarrier(ctx)
    const rackControls=bindRack(ctx,()=>lab?undefined:live.get(route13))
    const tickCabin=bindCabin(ctx,()=>lab?undefined:live.get(route13))
    const checkTap=validator(ctx,reader,()=>!lab&&live.has(route13))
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
      return {time,rack:c.rack.read(),travel:c.unit.read().x,cycles:c.cyclePositions(),cabin:c.passengers.read(),signals:c.passengers.events,access:c.equipment.read(),model:a.model,number:a.number,bodies:rows.get(route13)!.parent.children.filter(o=>o.name.startsWith('GRT ')).length,
        drivers:c.unit.read().occupants.length,sign:c.sign.read(time),power:c.motor.read(speed),cost:c.cost,lights,
        wheels:c.row.wheels,places:c.row.places.length,doors:c.row.passages,dimensions:a.levels[0].bounds}
    }
    function draw(){
      adjust(route13,active().equipment.read().knee)
      rider?.project(active().body,active().equipment,time,active())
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
      if(cmd.rack&&!c.rack.operate(cmd.rack))return false
      if(cmd.motion!==undefined){
        if(!eq.read().ready||!c.unit.advance(1,time,cmd.motion))return false
        eq.site.speed=cmd.motion
        eq.site.brake=!cmd.motion
      }
      if(cmd.cabin&&!c.passengers.operate(cmd.cabin))return false
      if(cmd.cube!==undefined){
        eq.boxes.length=0
        if(cmd.cube)eq.boxes.push({u:5.278,...eq.tip(.5),du:.1,dv:.1,dh:.1})
      }
      if(cmd.occupied!==undefined)eq.banks[cmd.side??'left'].occupied=cmd.occupied
      if(cmd.action&&!eq.operate(cmd.action,cmd.side,cmd.device))return false
      if(cmd.duplicate!==undefined){
        try{carrier(c.asset,cmd.duplicate)}catch(e){events.push({time,error:String(e)});return false}
      }
      if(cmd.destination){
        if(!c.sign.set(cmd.destination,time))return false
        c.passengers.announce(cmd.destination.run,c.sign.read(time).next)
      }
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
      function step(d:number){
        const c=active()
        c.rack.tick(d)
        c.equipment.tick(d)
        c.passengers.tick(d)
        time+=d
        c.unit.advance(1,time,c.equipment.site.speed)
        const dist=c.unit.read().x,stand=rows.get(route13)!
        const [x,z]=coords(stand.x,stand.z,route13.angle,dist,0)
        c.body.position.set(x,stand.y,z)
        draw()
      }
      while(time+.05<to)step(.05)
      step(to-time)
      return cmd?fixture(cmd):snapshot()
    }
    const game=()=>(window as unknown as {walk:Game}).walk
    // In the absence of an ordinary bicycle hand owner, the local replay
    // supplies the held cycle only. It still has to win the normal E resolver.
    let fixtureBike:Cycle|undefined,unbind:(()=>void)|undefined
    ctx.onCleanup(()=>unbind?.())
    function save(){
      for(const [t,c] of live)if(t!==route13||!lab)pool.park(serials.get(t)!,capture(c,elapsed))
      return pool.save()
    }
    const comparisons:Coach[]=[]
    function clearLevels(){
      for(const c of comparisons.splice(0))c.release()
      const c=live.get(route13)
      if(c)c.body.visible=true
    }
    ctx.onCleanup(clearLevels)
    const qa={
      clearLevels,
      async prepareLevels(model:Variant,glass=true){
        clearLevels()
        const original=active(),stand=rows.get(route13)!
        for(const level of [1,2]){
          const c=await stage(ctx.gfx,route13,stand,model,ctx.signal,false,undefined,level)
          if(closed||original!==live.get(route13)){c.release();return false}
          comparisons.push(c)
          resume(c,structuredClone(capture(original,time)),time)
          c.equipment.site.automatic=false
          c.syncCoach(time,ctx.clock.current().up<0)
          c.body.visible=false
          if(!glass)c.windshield(false)
          stand.parent.add(c.body)
        }
        return true
      },
      level(i:number){
        active().body.visible=i===0
        comparisons.forEach((c,j)=>c.body.visible=i===j+1)
      },
      inventory:()=>pool.audit(ctx.clock.current().year),
      visible(on:boolean){for(const c of live.values())c.body.visible=on},
      glass(on:boolean){if(lab)active().windshield(on)},
      checkpoint(){
        if(!lab||active().asset.number!==serials.get(route13))throw Error('Wrong stand')
        pool.park(serials.get(route13)!,capture(active(),time))
        ctx.checkpoint()
      },
      detach(){
        if(!lab)throw Error('Lab only')
        const sample=JSON.parse(JSON.stringify(capture(active(),time)))
        generations.set(route13,generations.get(route13)!+1)
        drop(route13)
        return sample
      },
      async restore(sample:ReturnType<typeof capture>){
        if(!lab||!await swap(route13,'lfs'))return false
        resume(active(),sample,time)
        active().equipment.site.automatic=false
        draw()
        return snapshot()
      },
      abort(){if(lab)generations.set(route13,generations.get(route13)!+1)},
      bikeHand(bike?:Cycle){
        unbind?.()
        fixtureBike=bike
        unbind=bike?rackControls.bind({read:()=>fixtureBike,clear:()=>true,
          transfer:(b,aboard)=>{fixtureBike=aboard?undefined:b}}):undefined
      },
      held:()=>fixtureBike,
      variants,record:snapshot,fixture,at,trace:()=>structuredClone(events),wait:(seconds:number)=>at(time+seconds),
      async reset(model:Variant='lfs',last=false,sky='Clear',setup:'high'|'open'|'bank'|'low'|'rack'='high'){
        const w=game()
        if(!lab)save()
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
        if(setup==='rack'){
          active().rack.operate({action:'signal',actor:'R'})
          active().rack.operate({action:'handle',actor:'R'})
          active().rack.tick(1.25)
        }else if(setup!=='high'){eq.operate(setup==='open'?'open':setup==='low'?'lower':'fold');eq.tick(1.5)}
        draw();cue();w.render()
        return snapshot()
      },
      async dispose(){
        unbind?.();unbind=undefined;fixtureBike=undefined
        rider?.release()
        rider=undefined
        if(lab&&await swap(route13,'lfs',false,serials.get(route13))){lab=false;active().syncCoach(elapsed,ctx.clock.current().up<0)}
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
    return {save,service:{
      acquire:(b:Parameters<typeof pool.acquire>[0])=>pool.acquire(b,ctx.clock.current().year),
      dispatch:(b:Parameters<typeof pool.dispatch>[0])=>pool.dispatch(b,ctx.clock.current().year),
      release:pool.release,available:pool.available,
      inventory:()=>pool.audit(ctx.clock.current().year),
      bindBikeHand:rackControls.bind,
      rack:(t:Layover)=>structuredClone(live.get(t)?.rack.read()),
      operateRack:(t:Layover,q:RackCommand)=>live.get(t)?.rack.operate(q)??false,
      doorState:(t:Layover)=>live.get(t)?.equipment.read(),
      operate:(t:Layover,cmd:Control,side?:'left'|'right')=>live.get(t)?.equipment.operate(cmd,side)??false,
      subscribe:(t:Layover,fn:(event:CallEvent)=>void)=>live.get(t)?.passengers.subscribe(fn),
      occupancy:(t:Layover)=>{
        const c=live.get(t)
        if(!c)return
        const {slots,inside,kg}=c.rack.read()
        return {...c.passengers.read(),slots:structuredClone(slots),inside:structuredClone(inside),kg}
      },
      passenger:(t:Layover,op:Operation)=>live.get(t)?.passengers.operate(op),
      profile:(t:Layover)=>{
        const c=live.get(t)
        if(!c)return
        const {front,kg,broken}=c.rack.read()
        return {...c.row,loadedKg:c.row.kg+kg-(broken?c.row.assemblies.rack:0),sweep:{...c.row.sweep,front}}
      },setDestination:(t:Layover,a:Assignment)=>{
        const c=live.get(t)
        if(!c?.sign.set(a,elapsed))return false
        c.passengers.announce(a.run,c.sign.read(elapsed).next)
        return true
      }},
      update({dt,local}){
        checkTap()
        elapsed+=dt
        for(const [t,c] of live){
          if(t===route13&&lab){barrier();signal.radius=-1;draw();continue}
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
            const shift=host.transit.shift
            if(a.deploy&&!shift?.boarding()&&clear&&!a.blocked&&
              !(shift?.network?.distance===0&&!shift.aboard&&shift.inside(p)))eq.operate('stow')
          }
          if(t===route13){rackControls.tick(c,dt);barrier(c)}
          else c.rack.tick(dt)
          eq.tick(dt)
          if(t===route13){
            const shift=host.transit.shift,seat=ctx.city.life.seat?.point
            const i=rows.get(t)!.points.filter(q=>q.seat!==undefined).findIndex(q=>q===seat)
            c.passengers.place('player',shift?.aboard?(i<0?'stand-8':'seat-'+i):'')
            for(const side of ['left','right'] as const)eq.banks[side].occupied=side==='left'&&!!c.rack.read().inside||!!seat&&flipParts.get(seat)===side
            const arrived=host.site.coachGroup.position.length()>=23
            const a=eq.read()
            if(arrived&&shift?.aboard&&a.knee===1&&!a.rearDoor&&!a.released)
              c.passengers.operate({green:true})
            if(!arrived)c.passengers.operate({green:false})
            tickCabin(c,dt)
          }
          else c.passengers.tick(dt)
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
