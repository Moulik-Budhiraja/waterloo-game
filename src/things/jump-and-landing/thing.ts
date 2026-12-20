import type {Thing} from '../feature-modules/index.ts'
import type {Walker} from '../../physics.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {JumpFlight} from './flight.ts'
import {fixture} from './qa.ts'

export const jumpTests=new WeakMap<Walker,ReturnType<typeof fixture>>()
export default {
  id:'jump-and-landing',scope:'world',requires:['player-controller','damage-model'],
  setup(ctx){
    const controller=ctx.get<PlayerController>('player-controller')
    const damage=ctx.get<DamageModel>('damage-model')
    if(!damage||ctx.city.damage!==damage||!controller)throw Error('Unavailable jump dependencies')
    const service=new JumpFlight(controller,ctx.player,ctx.physics,ctx.avatar.body)
    ctx.onCleanup(()=>service.stop())
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const test=fixture(ctx,controller,service)
      ctx.onCleanup(()=>{if(jumpTests.get(ctx.player)===test)jumpTests.delete(ctx.player)})
      jumpTests.set(ctx.player,test)
    }
    return {service}
  }
} satisfies Thing
