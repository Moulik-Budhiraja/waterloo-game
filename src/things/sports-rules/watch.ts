import type {Context} from '../feature-modules/index.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {random} from '../../geo.ts'
import {over} from './families.ts'
import type {Judge,Say,Visit} from './court.ts'
import {leagueGame,type LeagueGame} from './game.ts'
import {distance,type createRules,type Match,type Snapshot} from './index.ts'
import {rulesets} from './rulesets.ts'

/** Metres from the lines: a game in sight is drawn from `near`, one this `close` is drawn before a door opens on it, and
 *  one beyond `far` is not drawn any more. */
export const range={near:75,close:28,far:90,
  /** Residents on a team sheet are looked up this early, because the town loads one person at a time. */
  ask:250} as const
/** One official up to eight players on the court, two above that and three for a varsity game. They come from elsewhere. */
export function judgesFor(s:Pick<Snapshot,'id'|'rules'>):Judge[]{
  const full=rulesets.find(r=>r.id===s.rules)?.players[1]??5,n=s.rules.includes('varsity')?3:full*2>8?2:1
  const rng=random(seed('officials/'+s.id))
  return Array.from({length:n},(_,i)=>({id:'guest/official/'+s.id+'/'+(i+1),skill:Math.round(50+45*rng())}))
}
/** Draws the matches that go on by themselves while the player is near enough to see them, and lets the player into them. */
export function createWatch(ctx:Context,engine:ReturnType<typeof createRules>,residents:Residents,options:{now:()=>number,say:Say
  storm:()=>boolean,status:()=>{travelling:boolean,down:boolean},sees:(s:Snapshot)=>boolean,visit:(v:Visit|undefined)=>void}){
  const games=new Map<string,LeagueGame>(),world='waterloo',{drivers}=engine
  /** Matches that a sport's own driver draws. */
  const driven=new Map<string,Match>()
  let look=0,visiting:LeagueGame|undefined
  const asked=new Set<string>()
  let asking=false
  /** Whether everybody on the team sheets is known by name. Whoever cannot be found is drawn without one. */
  function known(id:string){
    const {a,b}=engine.roster(id)!,missing=[...a,...b].filter(p=>p!=='player'&&!p.startsWith('guest/')&&!residents.get(p)&&!asked.has(p))
    if(missing.length&&!asking){
      asking=true
      void (async()=>{
        for(const p of missing){
          try{await residents.loadIdentity(p)}catch{/* A town that cannot be read leaves the number alone. */}
          asked.add(p)
          if(ctx.signal.aborted)return
        }
        asking=false
      })()
    }
    return !missing.length
  }
  const away=(s:Snapshot)=>Math.abs(ctx.player.y-s.place.y)<15?distance(s.place,ctx.player.x,ctx.player.z):Infinity
  function drop(id:string){
    const g=games.get(id)
    if(!g)return
    if(visiting===g){visiting=undefined;options.visit(undefined)}
    g.stop();games.delete(id)
  }
  function survey(){
    for(const [id,g] of [...games]){
      const s=g.match.snapshot(),d=away(s)
      // A game the player is still part of stays until they have left it.
      if(over(s.phase)?d>range.far||engine.desk(id)!.after>=60000&&!options.sees(s):!g.part&&d>range.far)drop(id)
    }
    for(const [id,m] of [...driven]){
      const s=m.snapshot(),d=away(s)
      if(over(s.phase)?d>range.far||!options.sees(s):d>range.far){driven.delete(id);drivers.stop(id)}
      else if(!drivers.drives(id))driven.delete(id)
    }
    for(const m of engine.background(world)){
      const s=m.snapshot(),d=away(s)
      // A sport with a driver of its own needs no stand-in, unless the player is in the game already.
      if(drivers.has(s.sport)){
        if(games.has(s.id)&&!games.get(s.id)!.part)drop(s.id)
        if(!games.has(s.id)){
          if(!driven.has(s.id)&&s.phase!=='planned'&&d<=range.near&&(d<=range.close||options.sees(s))&&drivers.start(engine.stage(s.id)!,s))driven.set(s.id,m)
          continue
        }
      }
      if(s.sport==='basketball'&&!games.has(s.id)&&d<=range.ask&&!known(s.id))continue
      if(s.phase==='planned'||games.has(s.id)||d>range.near||d>range.close&&!options.sees(s))continue
      // Without a driver only basketball has bodies.
      if(s.sport!=='basketball')continue
      // Whoever is still playing there finishes first. This game is not drawn before that.
      const {x,y,z}=s.place
      if(engine.service.near(world,x,y,z,1).some(o=>{const {id,phase}=o.snapshot();return id!==s.id&&!over(phase)&&engine.drawn(id)}))continue
      const indoors=Math.abs(ctx.ground.at(s.place.x,s.place.z)-s.place.y)>.05
      games.set(s.id,leagueGame(ctx,engine,residents,m,{now:options.now,say:options.say,status:options.status,judges:judgesFor(s),
        storm:indoors?()=>false:options.storm}))
    }
    const mine=[...games.values()].find(g=>g.part)??[...games.values()].sort((a,b)=>away(a.match.snapshot())-away(b.match.snapshot()))[0]
    if(mine!==visiting){visiting=mine;options.visit(mine?.visit)}
  }
  return {
    get games():ReadonlyMap<string,LeagueGame>{return games},
    update(dt:number){
      if((look-=dt)<=0){look=.25;survey()}
      for(const g of games.values())g.update(dt)
      drivers.update()
    },
    stop(){for(const id of [...games.keys()])drop(id);for(const id of driven.keys())drivers.stop(id);driven.clear()}
  }
}
