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
    const reserve=new Reserve(controller.session)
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
    onCleanup(gaits.subscribeResolved(r=>{
      if(r.session!==controller.session)return
      const sprint=r.sprint&&r.uncapped>5.8&&(r.limit>5.8||r.limitOwner==='stairs'&&player.pace>5.8)
      commit({generation:r.generation,tick:r.tick,duration:1/120,drive:sprint?r.driveSeconds:0,metres:r.driveMetres})
    }))
    // The same physics clock keeps running for passengers and other non-gait owners.
    // The controller commits first. A resolved gait already owns its tick.
    let physics=controller.ridingPhysics
    const idle=(tick:number)=>{
      if(physics!==controller.ridingPhysics||latest?.tick===tick&&latest.generation===controller.generation)return
      commit({generation:controller.generation,tick,duration:1/120,drive:0,metres:0})
    }
    let off=physics.afterStep(idle)
    onCleanup(()=>off())
    if(qa){
      const game=()=> (window as unknown as {walk:{activityTest:{isolate(on:boolean):void},bodyLab:{advance(s:number,hz:number):void}}}).walk
      const read=()=>({...reserve.read(),weight:weight(),requests,starts,revision,observers:reserve.observers,hud:hud.read()})
      staminaTests.set(player,{ready:true,read,trace:()=>trace.slice(),
        reset(current=100,reject=false){
          voice?.stop();requests=starts=trace.length=0;deny=reject;latest=undefined
          reserve.reset(current);publish();return read()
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
    return {service:{read:()=>reserve.read(),subscribe:reserve.subscribe.bind(reserve)},update(){
      if(retry){retry=false;present()}
      if(player.dive>0)voice?.stop()
      if(physics!==controller.ridingPhysics){off();physics=controller.ridingPhysics;off=physics.afterStep(idle)}
    }}
  }
} satisfies Thing
