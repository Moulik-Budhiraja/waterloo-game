import type {Thing} from '../feature-modules/index.ts'
import type {Walker} from '../../physics.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {JumpFlight} from './flight.ts'
import {fixture} from './qa.ts'
import {readers} from '../environment-state/thing.ts'
import {reception} from './reception.ts'
import {producer} from './landing.ts'
import {ref} from '../localized-text-system/index.ts'

export const jumpTests=new WeakMap<Walker,ReturnType<typeof fixture>>()
export default {
  id:'jump-and-landing',scope:'world',requires:['player-controller','damage-model'],
  setup(ctx){
    const controller=ctx.get<PlayerController>('player-controller')
    const damage=ctx.get<DamageModel>('damage-model')
    if(!damage||ctx.city.damage!==damage||!controller)throw Error('Unavailable jump dependencies')
    const activity=ctx.controls.activity!
    ctx.onCleanup(damage.bindOwner(producer))
    ctx.onCleanup(activity.register(producer,{use:0}))
    const service=new JumpFlight(controller,ctx.player,ctx.physics,ctx.avatar.body,{
      damage,activity,
      notify:(leg,loss,hp)=>ctx.city.notify(ref('jump-and-landing.notice.injury',{leg,loss,hp})),
      // Getting up is not another airborne shoe strike.
      returned:()=>{ctx.sound.grounded=true;ctx.sound.lastStep=Math.floor(ctx.player.phase/Math.PI)},
      shoe:weight=>ctx.sound.landing(ctx.player,weight,ctx.ground,ctx.rooms.active,readers.get(ctx.city))
    })
    ctx.onCleanup(()=>service.stop())
    const track=reception(ctx.avatar,service,controller)
    ctx.avatar.reception=track
    ctx.onCleanup(()=>{if(ctx.avatar.reception===track)ctx.avatar.reception=undefined})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const test=fixture(ctx,controller,service)
      ctx.onCleanup(()=>{if(jumpTests.get(ctx.player)===test)jumpTests.delete(ctx.player)})
      jumpTests.set(ctx.player,test)
    }
    return {service}
  }
} satisfies Thing
