import {worlds,importSeat,classify} from './city.ts'
import {Vector3} from 'three'
import {owns} from '../character-animation/layers.ts'
import {unload} from './pads.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {SmartActions} from '../smart-object-actions/index.ts'
import {boards,supports} from '../sit-anywhere/bench.ts'
import {createRest} from './index.ts'
import {tracks} from './tracks.ts'
import {fit} from './solve.ts'
import {court} from './court.ts'

const bindings=new WeakMap<object,()=>void>()
export function finishBench(actor:object){bindings.get(actor)?.()}
function bind(ctx:Context){
  const {avatar,city:{life},player,plan}=ctx
  const surfaces=new WeakMap<object,()=>Vector3>()
  const site=ctx.physics.streetActivity
  for(const collection of [site?.furniture,site?.southTables])
    for(const piece of collection?.items??[])for(const slot of piece.seats)
      surfaces.set(slot,()=>new Vector3(0,1,0).transformDirection(piece.matrix))
  const track=tracks.find(t=>t.number===2&&!t.variant)!
  // The owner has already committed and checked the slot. Defer to its
  // posture transitions, devices, row shifts and any independent gestures.
  return ()=>{
    unload(avatar)
    if(!life.seat||!avatar.body||avatar.body.controlled||life.motion||life.reading||life.product)return
    const state=life.bench?.read()
    if(life.seat.shift||life.bench?.key&&(state?.phase!=='seated'||state.pose!=='neutral'||state.device))return
    const point=life.seat.point,owner=supports.get(point)
    if(owner&&(!owner.valid()||owner.offset||owner.profile==='ground'))return
    const board=boards.get(life.seat.point)?.()
    if(!board){
      if(boards.has(point))return
      const {profile}=classify(point)
      if(!owner)return importSeat(avatar,profile,player.elapsed)
      if(!owns(avatar.body,'Hips')&&!owns(avatar.body,'Spine')&&!owns(avatar.body,'ThighL')&&!owns(avatar.body,'ThighR'))
        fit(avatar,tracks.find(t=>t.number===profile&&!t.variant)!,{height:owner.hip.y,floor:()=>owner.footHeight??player.y},450,player.elapsed*1000,3)
      return
    }
    if(board.timber===false||owns(avatar.body,'Hips')||owns(avatar.body,'ThighL')||owns(avatar.body,'ThighR'))return
    fit(avatar,track,{height:board.hip.y,depth:board.lip,normal:surfaces.get(life.seat.point)?.(),floor:(x,z)=>board.timber||board.street?plan.floor(x,z):player.y},450,player.elapsed*1000,3)
  }
}
export default {
  id:'sitting-leaning-lying-poses',requires:['character-animation','smart-object-actions'],
  setup(ctx){
    const service=createRest(),smart=ctx.get<SmartActions>('smart-object-actions')
    worlds.add(ctx.scene)
    bindings.set(ctx.avatar,bind(ctx))
    ctx.onCleanup(()=>{worlds.delete(ctx.scene);unload(ctx.avatar);bindings.delete(ctx.avatar);service.dispose()})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      ctx.onCleanup(court(ctx,smart))
    return {service}
  }
} satisfies Thing
