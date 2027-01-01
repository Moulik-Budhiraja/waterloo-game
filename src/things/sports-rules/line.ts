import type {HudReadouts,Reading} from '../hud-core-readouts/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import type {Match,Snapshot,Ruleset,SportsRules} from './index.ts'
import {over} from './families.ts'
import type {Part} from './messages.ts'
import {bounds} from './officials.ts'

export const reach=25
/** Minutes and seconds left, so that a period shows 0:00 only once it is over. */
export function figures(ms:number){
  const s=Math.ceil(ms/1000)
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
export function part(r:Ruleset,s:Snapshot):Part{
  if(s.phase==='break')return 'rest'
  if(s.phase==='suspended')return 'stopped'
  if(s.shootout)return 'shootout'
  if(s.overtime)return 'overtime'
  const count=r.family==='possession'?r.periods?.count:undefined
  return count===2?`half${s.period as 1|2}`:count===3?`period${s.period as 1|2|3}`:count===4?`quarter${s.period as 1|2|3|4}`:'only'
}
type Ref=ReturnType<TextService['ref']>
/** What the strip says in place of a clock: the set, inning, end, game, race, turn or round in play. */
function stage(text:Pick<TextService,'ref'>,r:Ruleset,s:Snapshot):Ref|undefined{
  const x=s.extra,n=s.period
  if(!x||s.phase==='break'||s.phase==='suspended')return
  switch(x.kind){
    case 'rally':
      return r.sets!.best===1?text.ref('sports-rules.line.target',{points:r.sets!.to}):
        text.ref('sports-rules.line.set',{set:n,...(r.games&&x.games.a+x.games.b<2*r.sets!.to?x.games:x.points)})
    case 'tie':return text.ref('sports-rules.line.stage',{stage:'match',n})
    case 'innings':return r.overs?text.ref('sports-rules.line.stage',{stage:'over',n:Math.max(1,Math.ceil(x.balls/6))}):
      text.ref('sports-rules.line.inning',{half:s.ball==='a'?'bottom':'top',n})
    case 'ends':return r.ends===undefined?text.ref('sports-rules.line.target',{points:r.target!}):text.ref('sports-rules.line.stage',{stage:r.sport==='curling'?'end':'lawn',n})
    case 'elimination':return x.sudden?text.ref('sports-rules.line.sudden'):s.clock===null?undefined:text.ref('sports-rules.line.game',{n,clock:{literal:figures(s.clock)}})
    case 'race':return r.race!.events===1?text.ref('sports-rules.line.race'):text.ref('sports-rules.line.stage',{stage:'event',n})
    case 'card':return r.turns===1?text.ref('sports-rules.line.part',{part:'only'}):text.ref('sports-rules.line.stage',{stage:r.sport==='golf'?'hole':r.sport==='bowling'?'frame':'turn',n})
    case 'bout':return s.clock===null?undefined:text.ref('sports-rules.line.round',{n,clock:{literal:figures(s.clock)}})
  }
}
export function reading(text:Pick<TextService,'ref'>,r:Ruleset,s:Snapshot):Reading|undefined{
  if(s.phase==='planned'||s.phase==='gathering')return
  const ended=over(s.phase),since=s.foul?s.instant-s.foul.at:-1,name=ended?text.ref('sports-rules.line.final'):
    // The foul takes the place of the clock until play can start again.
    s.foul&&since>=bounds.shown&&since<bounds.restart?text.ref('sports-rules.line.foul',{kind:s.foul.kind}):
    stage(text,r,s)??(s.clock!==null?text.ref('sports-rules.line.clock',{part:part(r,s),clock:{literal:figures(s.clock)}}):
    r.target!==undefined&&s.phase!=='suspended'&&!s.overtime?text.ref('sports-rules.line.target',{points:r.target}):
    text.ref('sports-rules.line.part',{part:part(r,s)}))
  return {name,value:text.ref('sports-rules.line.score',s.score),urgency:'ordinary',lifetime:ended?'change':'active'}
}

type Viewer={x:number,y:number,z:number,world:string}
/** The one row beside the money: the player's own match first, else the nearest one in sight. */
export function scoreLine(hud:HudReadouts,text:TextService,rules:SportsRules,viewer:()=>Viewer|undefined,sees:(m:Snapshot)=>boolean,
  /** Hears which match is in sight, whenever that changes. */
  sighted:(id:string|null)=>void=()=>{}){
  const row=hud.attach('sports-rules','match','balance')
  let revision=0,shown:string|undefined,last='',due=0,sight=0,clear:string|undefined,seen:string|null=null
  const mine=(s:Snapshot)=>[s.line.a,s.line.b].some(l=>l.active.includes('player')||l.bench.includes('player'))
  const playing=(m:Match)=>{const {phase}=m.snapshot();return !over(phase)&&phase!=='planned'&&phase!=='gathering'}
  function hide(){
    if(shown===undefined)return
    shown=undefined;last=''
    row.clear(revision++)
  }
  function put(s:Snapshot){
    const next=reading(text,rules.rules(s.rules)!,s)
    if(!next){hide();return}
    shown=s.id
    const key=JSON.stringify(next)
    if(key===last)return
    last=key
    if(row.publish(revision,next))revision++
  }
  function pick(){
    const at=viewer()
    if(!at){sight=0;clear=undefined;return}
    const near=rules.near(at.world,at.x,at.y,at.z,reach).filter(playing).map(m=>m.snapshot())
    const own=near.find(mine)
    if(own)return own
    // A line of sight costs more than a distance, so it is tested four times a second.
    if(sight<=0||!near.some(s=>s.id===clear)){
      sight=.25
      clear=near.find(sees)?.id
    }
    return near.find(s=>s.id===clear)
  }
  const off=rules.subscribe('sports-rules',e=>{
    if(e.type==='final'&&e.match===shown){
      put(rules.match(e.match)!.snapshot())
      // The strip drops a result by itself after 3.2 seconds.
      shown=undefined;last='';due=3.3
    }else if(e.match===shown)due=e.type==='foul'?Math.min(due,(bounds.shown-bounds.whistle)/1000):0
  })
  return {
    update(dt:number){
      due-=dt;sight-=dt
      if(due>0)return
      due=.1
      const s=pick(),id=s?.id??null
      if(id!==seen)sighted(seen=id)
      if(s)put(s);else hide()
    },
    stop(){off();row.remove()}
  }
}
