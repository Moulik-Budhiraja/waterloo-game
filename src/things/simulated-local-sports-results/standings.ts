import type {Result,Row as Basic} from '../sports-rules/league.ts'
import type {Side} from '../sports-rules/families.ts'
import {conferenceOf,divisionOf,type Breaker,type Format} from './formats.ts'

export type Decision='regulation'|'overtime'|'shootout'|'default'
/** One counted final as the tables read it. `a` is at home. */
export type Played=Omit<Result,'estimated'>&Readonly<{decision:Decision}>
export type Letter='W'|'L'|'D'
export type Row=Omit<Basic,'rank'>&Readonly<{
  /** Nobody has a place before the first final of the table. */
  rank:number|null
  regulationWins:number,overtimeWins:number,shootoutWins:number,overtimeLosses:number,shootoutLosses:number
  /** Wins for each game, to three places, or a dash before the first game. */
  share:string
  division?:string,conference?:string,divisionRank?:number
  /** A rule that the league has not published decides this place. */
  inferred?:true}>
type Sum={team:string,played:number,won:number,lost:number,drawn:number,overtime:number,for:number,against:number,points:number,
  regulationWins:number,overtimeWins:number,shootoutWins:number,overtimeLosses:number,shootoutLosses:number}

/** Exact fractions. Something for nothing is the best there is, and nothing for nothing counts as one. */
type Fraction=readonly [number,number]
export function compare([a,b]:Fraction,[c,d]:Fraction){
  if(!b&&!a)[a,b]=[1,1]
  if(!d&&!c)[c,d]=[1,1]
  return !b||!d?Number(!b)-Number(!d):a*d-c*b
}
export function share(won:number,drawn:number,played:number){
  if(!played)return '–'
  const thousandths=Math.round((2*won+drawn)*500/played)
  return thousandths===1000?'1.000':'.'+String(thousandths).padStart(3,'0')
}
function sums(teams:readonly string[],results:readonly Played[],{points}:Format){
  const all=new Map(teams.map(team=>[team,{team,played:0,won:0,lost:0,drawn:0,overtime:0,for:0,against:0,points:0,
    regulationWins:0,overtimeWins:0,shootoutWins:0,overtimeLosses:0,shootoutLosses:0} as Sum]))
  for(const r of results)for(const [side,i] of [['a',0],['b',1]] as const){
    // A guest from another league leaves its host the game and keeps nothing itself.
    const t=all.get(r[side])
    if(!t)continue
    const late=r.decision==='overtime'||r.decision==='shootout'
    t.played++;t.for+=r.score[i];t.against+=r.score[1-i]
    if(late)t.overtime++
    if(r.winner==='draw'){t.drawn++;t.points+=points.draw}
    else if(r.winner===side){
      t.won++;t.points+=late&&points.overtime?points.overtime[0]:points.win
      t[r.decision==='overtime'?'overtimeWins':r.decision==='shootout'?'shootoutWins':'regulationWins']++
    }else{
      t.lost++;t.points+=r.short?.includes(side)?points.default:late&&points.overtime?points.overtime[1]:points.loss
      if(late)t[r.decision==='overtime'?'overtimeLosses':'shootoutLosses']++
    }
  }
  return all
}
/** The games between level teams count only once every one of them has met every other. */
function together(group:readonly Sum[],results:readonly Played[]){
  const ids=group.map(t=>t.team),among=results.filter(r=>ids.includes(r.a)&&ids.includes(r.b))
  if(!ids.every((a,i)=>ids.slice(i+1).every(b=>among.some(r=>r.a===a&&r.b===b||r.a===b&&r.b===a))))return
  return new Map(ids.map(id=>{
    const own=among.filter(r=>r.a===id||r.b===id)
    return [id,[own.reduce((n,r)=>n+(r.winner==='draw'?1:r.winner&&r[r.winner as Side]===id?2:0),0),2*own.length] as Fraction]
  }))
}
function values(step:Breaker,group:readonly Sum[],results:readonly Played[]):Map<string,Fraction>|undefined{
  if(step==='together')return together(group,results)
  return new Map(group.map(t=>[t.team,[step==='row'?t.regulationWins+t.overtimeWins:step==='regulation'?t.regulationWins:
    step==='difference'?t.for-t.against:t.for,1] as Fraction]))
}
/** As soon as one step parts some from the rest, both groups start again from the first step. */
function part(group:readonly Sum[],format:Format,results:readonly Played[],guessed:Set<string>):Sum[]{
  if(group.length<2)return [...group]
  for(const [i,step] of format.breakers.entries()){
    const v=values(step,group,results)
    if(!v)continue
    const best=group.reduce((b,t)=>compare(v.get(t.team)!,b)>0?v.get(t.team)!:b,v.get(group[0].team)!)
    const top=group.filter(t=>compare(v.get(t.team)!,best)===0)
    if(top.length===group.length)continue
    if(i>=format.published)for(const t of group)guessed.add(t.team)
    return [...part(top,format,results,guessed),...part(group.filter(t=>!top.includes(t)),format,results,guessed)]
  }
  for(const t of group)guessed.add(t.team)
  return [...group].sort((a,b)=>a.team<b.team?-1:1)
}
export function rank(teams:readonly string[],results:readonly Played[],format:Format,name:(team:string)=>string):Row[]{
  const all=sums(teams,results,format),guessed=new Set<string>()
  const primary=(t:Sum):Fraction=>format.ladder==='share'?[2*t.won+t.drawn,2*t.played]:[t.points,1]
  // At an equal zero a team that has played is ahead of one that has not.
  const order=(a:Sum,b:Sum)=>format.ladder!=='share'?b.points-a.points:
    a.played&&b.played?compare(primary(b),primary(a)):Number(!!b.played)-Number(!!a.played)
  const ranked=[...all.values()].sort((a,b)=>order(a,b)||(a.team<b.team?-1:1)),sorted:Sum[]=[]
  for(let i=0;i<ranked.length;){
    let j=i+1
    while(j<ranked.length&&order(ranked[i],ranked[j])===0)j++
    const group=ranked.slice(i,j)
    sorted.push(...group.some(t=>t.played)?part(group,format,results,guessed):group)
    i=j
  }
  const seen=new Map<string,number>()
  return sorted.map((t,i)=>{
    const division=divisionOf(format,t.team),conference=conferenceOf(format,t.team)
    if(division)seen.set(division,(seen.get(division)??0)+1)
    const {team,...rest}=t
    return {...rest,rank:results.length?i+1:null,team,name:name(team),spirit:null,share:share(t.won,t.drawn,t.played),
      ...(division?{division,conference,...(results.length?{divisionRank:seen.get(division)}:{})}:{}),...(guessed.has(team)?{inferred:true as const}:{})}
  })
}
/** Wins, losses and draws of one team by the order in which its games ended, an extra time loss being a loss. */
export function letters(team:string,results:readonly Played[]):Letter[]{
  return results.filter(r=>r.a===team||r.b===team).sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1))
    .map(r=>r.winner==='draw'||!r.winner?'D':r[r.winner]===team?'W':'L')
}
export function form(team:string,results:readonly Played[]){
  const all=letters(team,results),last=all.at(-1)
  let run=0
  while(run<all.length&&all[all.length-1-run]===last)run++
  return {streak:last?{kind:last,count:run}:null,lastTen:all.slice(-10)}
}
