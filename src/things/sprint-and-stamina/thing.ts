import type {Thing} from '../feature-modules/index.ts'
import type {Walker} from '../../physics.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import type {HudReadouts} from '../hud-core-readouts/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type gaitThing from '../locomotion-gaits/thing.ts'
import {chestEffort} from '../character-animation/base.ts'
import {reduced} from '../../motion.ts'
import {Reserve,type Interval} from './account.ts'
import {winded} from './voice.ts'

type Gaits=ReturnType<typeof gaitThing.setup>['service']
export const staminaTests=new WeakMap<Walker,unknown>()
const id='sprint-and-stamina'
export default {
  id:'sprint-and-stamina',requires:['player-controller','locomotion-gaits','player-activity-state','character-animation','hud-core-readouts','localized-text-system','audio-system'],
  setup(ctx){
    const controller=ctx.get<PlayerController>('player-controller'),gaits=ctx.get<Gaits>('locomotion-gaits')
    const hud=ctx.get<HudReadouts>('hud-core-readouts'),audio=ctx.get<AudioService>('audio-system')
    const {player,avatar,signal,onCleanup}=ctx
    const reserve=new Reserve(controller.session,()=>controller.generation)
    onCleanup(()=>reserve.stop())
    onCleanup(gaits.registerSpeedLimit(id,()=>reserve.read().gate?3:null))
    const qa=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const trace:unknown[]=[]
    let revision=0,last=-1,requests=0,starts=0,deny=false,latest:Interval|undefined
    const weight=()=>reduced()||avatar.body?.controlled||player.dive>0?0:reserve.read().breath
    chestEffort.set(avatar,weight)
    onCleanup(()=>{if(chestEffort.get(avatar)===weight)chestEffort.delete(avatar)})
    const attach=()=>hud.attach(id,'reserve','stamina')
    const register=()=>audio.register(id,'winded',{asset:{instrument:winded},bus:'effects',send:0,gain:.18,mix:{role:'player'}})
    let meter:ReturnType<typeof attach>|undefined,voice:ReturnType<typeof register>|undefined
    onCleanup(()=>meter?.remove())
    onCleanup(()=>voice?.dispose())
    function publish(){
      const {current,maximum}=reserve.read()
      if(current===last||!meter)return
      if(revision===Number.MAX_SAFE_INTEGER){meter.remove();meter=attach();revision=0}
      if(meter.publish(revision,{current,maximum})){last=current;revision++}
    }
    function present(){
      try{meter??=attach();publish()}catch{}
      try{voice??=register()}catch{}
    }
    present()
    let retry=!meter||!voice
    reserve.subscribe(({kind,snapshot,interval,delta})=>{
      if(kind==='empty'){
        requests++
        if(!deny&&player.dive<=0&&voice?.start({valid:()=>!signal.aborted&&reserve.read().gate&&player.dive<=0}))starts++
      }
      if(kind==='recovered')voice?.stop()
      if(kind==='changed')publish()
      if(qa&&trace.length<5000)trace.push({kind,snapshot,interval,delta,revision,requests,starts,weight:weight()})
    })
    function commit(sample:Interval){
      if(signal.aborted||sample.generation!==controller.generation)return false
      if(!reserve.commit(sample))return false
      latest=sample
      return true
    }
    const bind=reserve.channels.bind.bind(reserve.channels)
    let combat=bind('melee-punching','combat'),serial=0,lastToken:string|undefined
    const receipt=()=>({player:'player' as const,generation:controller.generation,session:controller.session,sequence:++serial})
    function swing(token?:string){
      if(token&&lastToken===token)return
      lastToken=token
      combat.spend('punch',receipt())
    }
    function notice(e:{event:string,token?:string}){
      if(e.event==='swing')swing(e.token)
    }
    const city=ctx.city
    city.swingStarted=swing
    let melee:typeof city.melee,unsubscribe:(()=>void)|undefined
    function observe(){
      if(melee===city.melee)return
      unsubscribe?.();melee=city.melee
      unsubscribe=melee?.subscribe(notice)
    }
    observe()
    onCleanup(()=>{unsubscribe?.();if(city.swingStarted===swing)delete city.swingStarted})
    // Walker resolves variable-length slices before the fixed physics clock runs.
    const pending:Interval[]=[]
    const effort:NonNullable<Walker['effort']>={
      gated:()=>reserve.read().gate,
      resolve(mode,duration,drive,metres,dive){
        if(duration<=0)return
        pending.push({generation:controller.generation,tick:0,mode,duration,drive,metres})
        if(qa&&trace.length<5000)trace.push({kind:'walker',mode,duration,drive,metres,dive})
      }
    }
    player.effort=effort
    onCleanup(()=>{if(player.effort===effort)delete player.effort})
    let stroke:number|undefined
    onCleanup(controller.onRetire(()=>{pending.length=0;stroke=undefined;lastToken=undefined}))
    function solve(generation:number,tick:number,drive=0,metres=0){
      const duration=1/120
      const start=player.mantle?.stroke?player.mantle.start:stroke
      stroke=player.mantle?.stroke?start:undefined
      if(start!==undefined){
        const covered=Math.min(player.elapsed,start+.52)-Math.max(start,player.elapsed-duration)
        if(covered>0)return commit({generation,tick,duration,drive:covered,metres:0,mode:'mantle'})
      }
      while(pending.length&&pending[0].generation!==generation)pending.shift()
      if(pending.length){
        const mode=pending[0].mode
        let left=duration,paid=0,distance=0
        while(left>1e-10&&pending.length){
          const slice=pending[0],part=Math.min(left,slice.duration),d=slice.metres*part/slice.duration
          const active=Math.min(part,slice.drive)
          distance+=d;paid+=active;left-=part
          slice.duration-=part;slice.drive-=active;slice.metres-=d
          if(slice.duration<1e-10)pending.shift()
        }
        return commit({generation,tick,duration,drive:paid,metres:distance,mode})
      }
      return commit({generation,tick,duration,drive,metres})
    }
    onCleanup(gaits.subscribeResolved(r=>{
      if(r.session!==controller.session)return
      const sprint=r.sprint&&r.uncapped>5.8&&(r.limit>5.8||r.limitOwner==='stairs'&&player.pace>5.8)
      solve(r.generation,r.tick,sprint?r.driveSeconds:0,r.driveMetres)
    }))
    let physics=controller.ridingPhysics
    const idle=(tick:number)=>{
      if(physics!==controller.ridingPhysics||latest?.tick===tick&&latest.generation===controller.generation)return
      solve(controller.generation,tick)
    }
    let off=physics.afterStep(idle)
    function syncPhysics(){
      if(physics!==controller.ridingPhysics){off();physics=controller.ridingPhysics;off=physics.afterStep(idle)}
    }
    onCleanup(()=>off())
    if(qa){
      const game=()=> (window as unknown as {walk:{activityTest:{isolate(on:boolean):void},bodyLab:{advance(s:number,hz:number):void}}}).walk
      const read=()=>({...reserve.read(),weight:weight(),requests,starts,revision,observers:reserve.observers,hud:hud.read()})
      staminaTests.set(player,{ready:true,read,bind,receipt,
        action(result:string){
          if(trace.length<5000)trace.push({kind:'injected',result})
          notice({event:result==='start'?'swing':result,token:'injected'})
        },trace:()=>trace.slice(),
        reset(current=100,reject=false){
          syncPhysics();observe()
          voice?.stop();requests=starts=trace.length=0;deny=reject;latest=undefined
          reserve.reset(current);pending.length=0;stroke=undefined;lastToken=undefined
          combat=bind('melee-punching','combat');publish();return read()
        },
        isolate:(on:boolean)=>game().activityTest.isolate(on),
        faults:()=>latest&&[commit(latest),commit({...latest,generation:latest.generation-1}),commit({...latest,drive:-1})],
        clock(seconds:number,hz=60,suspended=false){
          if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(hz)||hz<=0)throw Error('Invalid clock')
          if(!suspended){
            const capture=(window as unknown as {__take?:{presentation?:(tick:number)=>void}}).__take
            while(seconds>1e-12){
              const dt=Math.min(1/hz,seconds)
              capture?.presentation?.((performance.now()+dt*1000)*.06)
              game().bodyLab.advance(dt,hz)
              seconds-=dt
            }
          }
          return read()
        }})
      onCleanup(()=>staminaTests.delete(player))
    }
    return {service:{bind,read:()=>reserve.read(),subscribe:reserve.subscribe.bind(reserve)},update(){
      observe()
      if(retry){retry=false;present()}
      if(player.dive>0)voice?.stop()
      syncPhysics()
    }}
  }
} satisfies Thing
