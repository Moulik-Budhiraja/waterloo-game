import {iso,key} from '../game-clock/calendar.ts'
import type {Format} from './formats.ts'
import type {Row} from './standings.ts'

/** One pairing of a playoff round. `slot` numbers it for good, and the higher seed is at home first. */
export type Pairing=Readonly<{slot:number,round:number,best:1|7,high:string,low:string
  /** The slots it follows from, or none where it follows from the season's table. */
  after:readonly number[]}>
/** A pairing with the day of its first game and the instant at which it was decided. */
export type Series=Pairing&Readonly<{first:string,known:number}>
/** Who is at home in a best of seven. The single game belongs to the higher seed. */
export const hosts='hhllhlh'
type Winner=(slot:number)=>string|null

/** The first two are the leaders of their divisions and the others follow by points. */
export function seeds(rows:readonly Row[],conference:string){
  const own=rows.filter(r=>r.conference===conference),first=own.filter(r=>r.divisionRank===1)
  return [...first,...own.filter(r=>r.divisionRank!==1)].slice(0,8).map(r=>r.team)
}
/** Every pairing that the table and the rounds so far decide. Nothing for a table too small to have playoffs. */
export function pairings(format:Format,rows:readonly Row[],winner:Winner):Pairing[]{
  if(format.playoffs==='cbl'){
    if(rows.length<5)return []
    const [one,two,three,four,five]=rows.map(r=>r.team),out:Pairing[]=[{slot:1,round:1,best:1,high:four,low:five,after:[]},{slot:3,round:2,best:7,high:two,low:three,after:[]}]
    const w=winner(1)
    if(w)out.push({slot:2,round:2,best:7,high:one,low:w,after:[1]})
    const a=w&&winner(2),b=winner(3)
    if(a&&b){
      const [high,low]=rows.map(r=>r.team).filter(t=>t===a||t===b)
      out.push({slot:4,round:3,best:7,high,low,after:[2,3]})
    }
    return out
  }
  if(format.playoffs!=='ohl')return []
  const sides=Object.keys(format.conferences!).map(c=>seeds(rows,c))
  if(sides.some(s=>s.length<8))return []
  const out:Pairing[]=[],champions:(string|null)[]=[]
  for(const [side,all] of sides.entries()){
    // Each round the best that is left meets the worst.
    let left:string[]|null=all,slots:number[]=[],base=0
    for(const [n,count] of [4,2,1].entries()){
      if(!left)break
      const now=Array.from({length:count},(_,i)=>base+side*count+i+1),teams:string[]=left
      now.forEach((slot,i)=>out.push({slot,round:n+1,best:7,high:teams[i],low:teams[teams.length-1-i],after:slots}))
      const won=now.map(winner)
      left=won.every(w=>w)?all.filter(t=>won.includes(t)):null
      slots=now;base+=2*count
    }
    champions.push(left?.[0]??null)
  }
  if(champions.every(c=>c)){
    const [high,low]=rows.map(r=>r.team).filter(t=>champions.includes(t))
    out.push({slot:15,round:4,best:7,high,low,after:[13,14]})
  }
  return out
}
/** The days of a pairing: after one whole day of rest, and with another between games, where the host's ground is free. */
export function days({best,first}:{best:number,first:string},free:(date:string,game:number)=>boolean){
  const out:string[]=[]
  for(let day=key(first),n=0;n<best;n++,day+=2){
    while(!free(iso(day),n))day++
    out.push(iso(day))
  }
  return out
}
export const rested=(finish:string)=>iso(key(finish)+2)
