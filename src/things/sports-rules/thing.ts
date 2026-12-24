import type {Context,Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {HudReadouts} from '../hud-core-readouts/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import {crosses} from '../perception/scene.ts'
import {accepts,createRules,type Snapshot} from './index.ts'
import {scoreLine} from './line.ts'
import {parkGame} from './court.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {skillOf} from './skills.ts'
import type {Residents} from '../resident-model/index.ts'

/** Whether walls leave any of the court's centre and corners open to the player's eyes. */
function sees(ctx:Context,{place}:Snapshot){
  const {player:p,physics}=ctx,eye={x:p.x,y:p.y+1.6,z:p.z},c=Math.cos(place.yaw),s=Math.sin(place.yaw)
  return [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]].some(([i,j])=>{
    const u=i*place.length*.45,v=j*place.width*.45
    const to={x:place.x+u*c+v*s,y:place.y+1.2,z:place.z-u*s+v*c}
    return (['walls','closure','sight'] as const).every(name=>{
      const grid=physics[name]?.grid
      return !grid||![...grid.around((eye.x+to.x)/2,(eye.z+to.z)/2,Math.max(Math.abs(eye.x-to.x),Math.abs(eye.z-to.z))/2)].some(w=>crosses(eye,to,w))
    })
  })
}
/** For the test page, which plays its own scenes on the same court. */
export const parks=new WeakMap<object,ReturnType<typeof parkGame>>()
export default {
  id:'sports-rules',version:1,scope:'world',accepts,
  requires:['save-state','game-clock','hud-core-readouts','localized-text-system','resident-model','environment-state'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock')
    const residents=ctx.get<Residents>('resident-model'),air=ctx.get<EnvironmentState>('environment-state')
    const engine=createRules({now:()=>clock.now().instant,saved:ctx.saved,checkpoint:()=>ctx.checkpoint(),
      skill:(person,key)=>skillOf(residents,person,key)})
    const line=scoreLine(ctx.get<HudReadouts>('hud-core-readouts'),ctx.get<TextService>('localized-text-system'),engine.service,
      ()=>({world:'waterloo',x:ctx.player.x,y:ctx.player.y,z:ctx.player.z}),s=>sees(ctx,s))
    const park=parkGame(ctx,engine.service,residents,()=>clock.now().instant,()=>{const e=air.current();return e.precipitation==='none'&&!e.storm})
    parks.set(engine.service,park)
    ctx.onCleanup(park.stop)
    return {service:engine.service,save:engine.save,
      update({dt,local}){engine.update(dt);park.update(dt,local.minute/60);line.update(dt)},
      teardown(){park.stop();line.stop();engine.stop()}}
  }
} satisfies Thing
