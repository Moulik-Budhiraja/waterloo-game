import {random} from '../../geo.ts'
import {boundary,iso,key} from '../game-clock/calendar.ts'
import {seed} from '../resident-model/index.ts'
import type {Side} from './families.ts'

/** What a game is worth in the table. `overtime` replaces a win and a loss that needed more than the normal time. */
export type Points=Readonly<{win:number,draw:number,loss:number,default:number,overtime?:readonly [number,number]
  /** What a win and a loss by a single set are worth. */
  close?:readonly [number,number]}>
export const campusPoints:Points={win:2,draw:1,loss:0,default:-1}
/** One finished game of a league, kept once. `a` is at home. */
export type Result=Readonly<{id:string,a:string,b:string,score:readonly [number,number],winner:Side|'draw'|null,at:number
  overtime?:true
  /** Sides that were too few, and those of them with nobody at all. */
  short?:readonly Side[],absent?:readonly Side[]
  spirit?:readonly [number,number]
  /** Worked out for the table alone. Nobody played it. */
  estimated?:true
  /** Rally points, where the score counts sets. */
  totals?:readonly [number,number]}>
export type Row=Readonly<{rank:number,team:string,name:string,played:number,won:number,lost:number,drawn:number
  /** Games decided after the normal time. They count under won and lost too. */
  overtime:number,for:number,against:number,points:number
  /** The mean of the spirit ratings, where a league has them. */
  spirit:number|null
  /** A coin put this team where it is. */
  toss?:true
  /** A result of this team is not in the save yet. */
  pending?:true
  champion?:true}>
type Tally={team:string,played:number,won:number,lost:number,drawn:number,overtime:number,for:number,against:number,points:number,
  spirits:number[],defaults:number,forfeits:number,mine:number,theirs:number}

export function tally(teams:readonly string[],results:readonly Result[],worth:Points){
  const all=new Map(teams.map(team=>[team,{team,played:0,won:0,lost:0,drawn:0,overtime:0,for:0,against:0,points:0,spirits:[],defaults:0,forfeits:0,mine:0,theirs:0} as Tally]))
  for(const r of results){
    if(!all.has(r.a)||!all.has(r.b))continue
    for(const [side,i] of [['a',0],['b',1]] as const){
      const t=all.get(r[side])!,won=r.winner===side,short=r.short?.includes(side)
      const near=worth.close&&!r.short?.length&&Math.abs(r.score[0]-r.score[1])===1?worth.close:undefined
      if(r.totals){t.mine+=r.totals[i];t.theirs+=r.totals[1-i]}
      t.played++;t.for+=r.score[i];t.against+=r.score[1-i]
      if(r.spirit)t.spirits.push(r.spirit[i])
      if(r.overtime)t.overtime++
      if(short)r.absent?.includes(side)?t.forfeits++:t.defaults++
      if(r.winner==='draw'){t.drawn++;t.points+=worth.draw}
      else if(won){t.won++;t.points+=near?near[0]:r.overtime&&worth.overtime?worth.overtime[0]:worth.win}
      else{t.lost++;t.points+=short?worth.default:near?near[1]:r.overtime&&worth.overtime?worth.overtime[1]:worth.loss}
    }
  }
  return all
}
const mean=(n:readonly number[])=>n.length?n.reduce((a,b)=>a+b,0)/n.length:null
/** Points for each against. Nothing against is the best there is, and nothing at all is level. */
export const ratio=(f:number,a:number)=>a?f/a:f?Infinity:1
/** The steps that part teams level on points. Each gives a number for every team, higher first, or nothing when it says nothing. */
type Step=(group:readonly Tally[])=>Map<string,number>|null
/** Rank level teams. As soon as one step parts some from the rest, both groups start again from the first step. */
function part(group:readonly Tally[],steps:readonly Step[],tossed:Set<string>,last:(t:Tally)=>number):Tally[]{
  if(group.length<2)return [...group]
  for(const step of steps){
    const values=step(group)
    if(!values)continue
    const best=Math.max(...values.values()),worst=Math.min(...values.values())
    if(best===worst||best-worst<1e-9)continue
    const top=group.filter(t=>best-values.get(t.team)!<1e-9||values.get(t.team)===best)
    return [...part(top,steps,tossed,last),...part(group.filter(t=>!top.includes(t)),steps,tossed,last)]
  }
  for(const t of group)tossed.add(t.team)
  return [...group].sort((a,b)=>last(b)-last(a)||(a.team<b.team?-1:1))
}
/** The order of play between level teams counts only once every one of them has met every other. */
function met(group:readonly Tally[],results:readonly Result[]){
  const ids=group.map(t=>t.team),among=results.filter(r=>ids.includes(r.a)&&ids.includes(r.b))
  return ids.every((a,i)=>ids.slice(i+1).every(b=>among.some(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)))?among:null
}
const by=(group:readonly Tally[],value:(t:Tally)=>number)=>new Map(group.map(t=>[t.team,value(t)] as const))
const wins=(team:string,among:readonly Result[])=>among.reduce((n,r)=>n+(r.winner==='draw'&&(r.a===team||r.b===team)?.5:
  r.winner&&r.winner!=='draw'&&r[r.winner]===team?1:0),0)
const margin=(team:string,among:readonly Result[])=>among.reduce((n,r)=>n+(r.a===team?r.score[0]-r.score[1]:r.b===team?r.score[1]-r.score[0]:0),0)
export type Order=Readonly<{id:string,worth:Points,names:(team:string)=>string
  /** Waterloo's order for campus games, or the Ontario one. */
  ties:'campus'|'oua'
  /** Rank by the share of games won in place of points, as Ontario basketball does. */
  share?:boolean
  /** Rank by wins, then match points, sets and rally points, as Ontario volleyball does. */
  sets?:boolean,pending?:ReadonlySet<string>,champion?:string|null}>
export function table(teams:readonly string[],results:readonly Result[],order:Order):Row[]{
  const all=tally(teams,results,order.worth),lot=(t:Tally)=>random(seed(order.id+'/'+t.team))()
  const primary=(t:Tally)=>order.share?t.played?t.won/t.played:0:order.sets?t.won:t.points
  const tossed=new Set<string>()
  const ranked=[...all.values()].sort((a,b)=>primary(b)-primary(a)||(a.team<b.team?-1:1))
  const together:Step=g=>{const among=met(g,results);return among&&by(g,t=>wins(t.team,among))}
  const campus:Step[]=[
    g=>by(g,t=>mean(t.spirits)??0),
    g=>by(g,t=>-t.defaults-t.forfeits),
    g=>by(g,t=>-t.defaults),
    together,
    g=>by(g,t=>ratio(t.for,t.against)),
    g=>by(g,t=>t.for-t.against)
  ]
  /** The difference against each team outside the tie, from the highest in the table down. */
  const outside:Step=g=>{
    for(const o of ranked){
      if(g.includes(o))continue
      const values=by(g,t=>margin(t.team,results.filter(r=>r.a===o.team||r.b===o.team)))
      if(new Set(values.values()).size>1)return values
    }
    return null
  }
  const oua:Step[]=[...(order.sets?[(g:readonly Tally[])=>by(g,t=>t.points),(g:readonly Tally[])=>by(g,t=>ratio(t.for,t.against)),(g:readonly Tally[])=>by(g,t=>ratio(t.mine,t.theirs))]:[]),together,g=>{const among=met(g,results);return among&&by(g,t=>margin(t.team,among))},outside]
  const rows:Tally[]=[]
  for(let i=0;i<ranked.length;){
    let j=i
    while(j<ranked.length&&Math.abs(primary(ranked[j])-primary(ranked[i]))<1e-9)j++
    rows.push(...part(ranked.slice(i,j),order.ties==='campus'?campus:oua,tossed,lot))
    i=j
  }
  return rows.map((t,i)=>{
    const spirit=mean(t.spirits)
    return {rank:i+1,team:t.team,name:order.names(t.team),played:t.played,won:t.won,lost:t.lost,drawn:t.drawn,overtime:t.overtime,for:t.for,against:t.against,
      points:t.points,spirit:spirit===null?null:Math.round(spirit*100)/100,...(tossed.has(t.team)?{toss:true as const}:{}),
      ...(order.pending?.has(t.team)?{pending:true as const}:{}),...(order.champion===t.team?{champion:true as const}:{})}
  })
}

export type Game=Readonly<{id:string,stage:'round'|'first'|'semi'|'final',round:number,date:string,start:number,a:string,b:string,court:number}>
/** Rounds in which nobody plays twice: one team stays and the others go round it. With an odd number one team rests each week. */
export function rounds(teams:readonly string[]):(readonly [string,string])[][]{
  const ring:(string|null)[]=[...teams,...(teams.length%2?[null]:[])],n=ring.length
  return Array.from({length:n-1},(_,r)=>{
    const seat=(i:number)=>i===n-1?ring[n-1]:ring[(i+r)%(n-1)]
    return Array.from({length:n/2},(_,i)=>[seat(i),seat(n-1-i)] as const)
      .filter((p):p is readonly [string,string]=>p[0]!==null&&p[1]!==null)
      // Whoever stays put would otherwise always be the visitor.
      .map(([a,b],i):readonly [string,string]=>(i?i:r)%2?[b,a]:[a,b])
  })
}
type Plan=Readonly<{id:string,first:string,teams:readonly string[],minutes:readonly number[],courts:number
  /** How often each pair meets, and the days from one round to the next: once and seven unless a league says otherwise. */
  cycles?:number,every?:number}>
/** Games of one evening fill every court at one time before the next time. */
function evening(p:Plan,date:string,pairs:readonly (readonly [string,string])[],row:(i:number)=>Pick<Game,'id'|'stage'|'round'>):Game[]{
  return pairs.map(([a,b],i)=>({...row(i),date,start:boundary(date,p.minutes[Math.floor(i/p.courts)]),a,b,court:i%p.courts}))
}
const later=({first,every=7}:Plan,rounds:number)=>iso(key(first)+every*rounds)
export function schedule(p:Plan):Game[]{
  const once=rounds(p.teams),all=Array.from({length:p.cycles??1},(_,c)=>c%2?once.map(r=>r.map(([a,b])=>[b,a] as const)):once).flat()
  return all.flatMap((pairs,r)=>evening(p,later(p,r),pairs,i=>({id:`${p.id}/r${r+1}/${i+1}`,stage:'round',round:r+1})))
}
/** The first against the fourth and the second against the third, or the first two alone when fewer may play. */
export function semis(p:Plan,week:number,seeds:readonly string[]){
  return seeds.length<4?[]:evening(p,later(p,week),[[seeds[0],seeds[3]],[seeds[1],seeds[2]]],i=>({id:`${p.id}/semi/${i+1}`,stage:'semi',round:week+1}))
}
export const last=(p:Plan,week:number,a:string,b:string)=>evening(p,later(p,week),[[a,b]],()=>({id:p.id+'/final',stage:'final',round:week+1}))
/** With five in the playoffs the last two play for the fourth place. */
export const opener=(p:Plan,week:number,a:string,b:string)=>evening(p,later(p,week),[[a,b]],()=>({id:p.id+'/first',stage:'first',round:week+1}))
