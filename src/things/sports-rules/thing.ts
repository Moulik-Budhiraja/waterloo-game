import type {Context,Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {HudReadouts} from '../hud-core-readouts/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import {accepts,createRules,type Snapshot} from './index.ts'
import {scoreLine} from './line.ts'
import {numberOf,open,parkGame,shortName,type Choice,type Say} from './court.ts'
import {createWatch} from './watch.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {limits} from './queue.ts'
import {bounds} from './officials.ts'
import {character} from '../../encounters.ts'
import type {Personalities} from '../personality-traits/index.ts'
import {caption} from '../localized-text-system/controls.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import type {InteractionArbitration,Offer} from '../interaction-arbitration/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {skillOf} from './skills.ts'
import {createCalendar} from './fixtures.ts'
import {campusPlayers} from './rosters.ts'
import {grounds} from './grounds.ts'
import type {SaveState} from '../save-state/thing.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SkillKey} from './skills.ts'
import type {Moods} from '../moods-and-emotions/index.ts'
import type {Perception} from '../perception/index.ts'
import {over} from './families.ts'
import {createMemories,hold,lineOf,type News} from './memories.ts'

/** Whether walls leave any of the court's centre and corners open to the player's eyes. */
function sees(ctx:Context,{place}:Snapshot){
  const {player:p}=ctx,eye={x:p.x,y:p.y+1.6,z:p.z},c=Math.cos(place.yaw),s=Math.sin(place.yaw)
  return [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]].some(([i,j])=>{
    const u=i*place.length*.45,v=j*place.width*.45
    const to={x:place.x+u*c+v*s,y:place.y+1.2,z:place.z-u*s+v*c}
    return open(ctx,eye,to)
  })
}
type Park=ReturnType<typeof parkGame>
/** Every prompt of a match comes from here. */
function prompts(ctx:Context,park:Park,name:(id:string)=>string){
  const words=(c:Choice)=>caption(c.verb==='pass'?ref('sports-rules.court.pass',{name:literal(name(c.target!),'en-CA')}):
    c.verb==='rate'?ref('sports-rules.court.rate',{points:{literal:c.points===undefined?'':`(${c.points})`}}):ref(`sports-rules.court.${c.verb}`))
  ctx.onCleanup(ctx.get<PlayerActivity>('player-activity-state').register('sports-rules',{use:0}))
  ctx.onCleanup(ctx.get<InteractionArbitration>('interaction-arbitration').register({id:'sports-rules',
    query(view){
      if(view.actor!=='player'||ctx.controls.arbitration?.qa?.isolated)return []
      const {feet,lens,ray}=view,flat=Math.hypot(ray.x,ray.z)||1,facing={x:ray.x/flat,z:ray.z/flat}
      return park.choices(facing).map((c):Offer=>{
        // On the court the prompt is for whatever is ahead. At the sideline it gives way to a person the player looks straight at.
        const far=Math.hypot(feet.x-lens.x,feet.z-lens.z)+1,court=!['call','quit','off','stay','skip'].includes(c.verb)
        // A foul or an official is somewhere particular, and the prompt stays there.
        if(c.verb==='foul'||c.verb==='argue'||c.verb==='rate')return {id:'court',generation:1,verb:c.verb,revision:c.target!+(c.points??''),slot:'interact',intent:'use',context:{owner:'sports-rules',target:c.target!},
          priority:172,kind:'use',...words(c),space:{base:feet,aim:c.at!,reach:1,allowance:1,radius:1},metadata:{choice:c}}
        const y=Math.max(feet.y+.6,Math.min(feet.y+2.2,lens.y+ray.y*far/flat-(court?0:.3)))
        return {id:'court',generation:1,verb:c.verb,revision:c.target??c.verb,slot:'interact',intent:'use',context:{owner:'sports-rules',target:'court'},
          priority:170,kind:'use',...words(c),space:{base:feet,aim:{x:lens.x+facing.x*far,y,z:lens.z+facing.z*far},reach:1,allowance:1,radius:court?.6:.01},
          metadata:{choice:c}}
      })
    },
    begin:handle=>park.act((handle.metadata as {choice:Choice}).choice)
  }))
}
/** For the test page, which plays its own scenes on the same court. */
export const parks=new WeakMap<object,ReturnType<typeof parkGame>>(),watches=new WeakMap<object,ReturnType<typeof createWatch>>(),memories=new WeakMap<object,ReturnType<typeof createMemories>>()
export default {
  id:'sports-rules',version:1,scope:'world',accepts,
  requires:['save-state','game-clock','hud-core-readouts','localized-text-system','resident-model','environment-state',
    'interaction-arbitration','player-activity-state','personality-traits','moods-and-emotions','perception','reputation-and-gossip'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock')
    const residents=ctx.get<Residents>('resident-model'),air=ctx.get<EnvironmentState>('environment-state')
    const store=ctx.get<SaveState>('save-state'),skill=(person:string,key:SkillKey)=>skillOf(residents,person,key)
    const calendar=createCalendar({skill,fit:p=>(residents.get(p) as {death?:unknown}|undefined)?.death===undefined})
    const engine=createRules({now:()=>clock.now().instant,saved:ctx.saved,skill,calendar,pool:campusPlayers,surfaces:grounds,
      checkpoint(){ctx.checkpoint();return store.snapshot('sports-rules','status').status==='durable'},
      week:start=>{const d=clock.at(start);return clock.nextOccurrence(new Date((d.dayKey+7)*86400000).toISOString().slice(0,10),d.minuteOfDay,start)??start+7*86400000},
      person:id=>({resolve:traits.temper(id)??character(numberOf(id)).resolve,age:residents.get(id)?.age??20})})
    const traits=ctx.get<Personalities>('personality-traits')
    const line=scoreLine(ctx.get<HudReadouts>('hud-core-readouts'),ctx.get<TextService>('localized-text-system'),engine.service,
      ()=>({world:'waterloo',x:ctx.player.x,y:ctx.player.y,z:ctx.player.z}),s=>sees(ctx,s))
    const activity=ctx.get<PlayerActivity>('player-activity-state')
    const say:Say=({kind,name='',count=0})=>{
      const who={name:literal(name,'en-CA')}
      ctx.city.notify(kind==='rated'?ref('sports-rules.court.rated',{count}):kind==='waiting'||kind==='staying'||kind==='onto'||kind==='seat'||kind==='skipped'||kind==='period'||kind==='unskipped'?ref(`sports-rules.court.${kind}`):
        kind==='ahead'?ref('sports-rules.court.ahead',{...who,count}):kind==='picked'?ref('sports-rules.court.picked',{...who,seconds:count||limits.call}):
        kind==='ejected'?ref('sports-rules.court.ejected',{seconds:bounds.leave/1000}):
        kind==='missed'||kind==='dropped'||kind==='out'||kind==='night'||kind==='early'||kind==='weather'||kind==='home'||kind==='flagrant'||kind==='captains'||kind==='heard'||kind==='technical'?ref(`sports-rules.court.${kind}`):ref(`sports-rules.court.${kind}`,who))
    }
    const status=()=>{const s=activity.read();return {travelling:!!s.support,down:!!s.status.down||s.restraint!=='free'}}
    const park=parkGame(ctx,engine,residents,()=>clock.now().instant,()=>{const e=air.current();return e.precipitation==='none'&&!e.storm},say,
      status,()=>!!air.current().storm)
    const watch=createWatch(ctx,engine,residents,{now:()=>clock.now().instant,say,status,storm:()=>!!air.current().storm,
      sees:s=>sees(ctx,s),visit:v=>park.visit(v)})
    watches.set(engine.service,watch)
    prompts(ctx,park,id=>shortName(residents,id))
    parks.set(engine.service,park)
    ctx.onCleanup(park.stop)
    const {news}=ctx.get<{news:News}>('reputation-and-gossip')
    const shown=()=>[...(park.court?[park.court]:[]),...[...watch.games.values()].map(g=>g.court)]
    const memory=createMemories({engine,residents,calendar,news,moods:ctx.get<Moods>('moods-and-emotions'),perception:ctx.get<Perception>('perception'),
      now:()=>clock.now().instant,signal:ctx.signal,
      games:()=>shown().filter(c=>!over(c.state.phase)).map(({match,ball:{position:{x,z}}})=>({match,x,z}))})
    memories.set(engine.service,memory)
    // What somebody says about a game, one topic after another.
    const said=new Map<string,string>(),games:typeof ctx.city.games={
      known:n=>!!memory.talk(residents.resolve('city',n)??'').length,
      next(n){
        const id=residents.resolve('city',n)??'',all=memory.talk(id).map(t=>({t,key:hold(t)}))
        if(!all.length)return
        const {t,key}=all[(all.findIndex(o=>o.key===said.get(id))+1)%all.length],text=lineOf(t)
        said.set(id,key)
        return {text,speech:text}
      }
    }
    ctx.city.games=games
    ctx.onCleanup(()=>{if(ctx.city.games===games)ctx.city.games=undefined;memory.stop()})
    return {service:engine.service,save:engine.save,
      update({dt,local}){engine.update(dt);park.update(dt,local.minute/60);watch.update(dt);memory.update(dt);line.update(dt)},
      teardown(){memory.stop();watch.stop();park.stop();line.stop();engine.stop()}}
  }
} satisfies Thing
