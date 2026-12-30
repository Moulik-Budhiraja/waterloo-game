import type {Pair} from './families.ts'

/** What a side did in one game that its rating loses points for. Plain JSON, because it is saved with the match. */
export type Cards={technical:number,flagrant:number,out:number,late:boolean}
export const clean=():Pair<Cards>=>({a:{technical:0,flagrant:0,out:0,late:false},b:{technical:0,flagrant:0,out:0,late:false}})
const lost=(c:Cards)=>c.technical+2*c.flagrant+3*c.out+Number(c.late)
export const officialsPart=(c:Cards)=>Math.max(0,6-lost(c))
/** What a resident captain thinks of the other side. */
export const captainPart=(c:Cards):0|1|2=>lost(c)?lost(c)===1?1:0:2
/** From 0 to 8. `given` is what the captain of the other side said, if they said anything. */
export const rating=(c:Cards,given:0|1|2|null=null)=>officialsPart(c)+(given??captainPart(c))
/** Milliseconds after the final in which a captain can still change a rating. */
export const window=60000
/** Whether a season's ratings are good enough for the playoffs. */
export const playoffs=(ratings:readonly number[])=>ratings.length>0&&ratings.reduce((n,r)=>n+r,0)>=5*ratings.length-1e-9
export function validCards(v:unknown){
  const o=v as Pair<Cards>,whole=(n:unknown)=>Number.isSafeInteger(n)&&(n as number)>=0
  return !!o&&typeof o==='object'&&Object.keys(o).sort().join()==='a,b'&&[o.a,o.b].every(c=>!!c&&typeof c==='object'&&
    Object.keys(c).sort().join()==='flagrant,late,out,technical'&&whole(c.technical)&&whole(c.flagrant)&&whole(c.out)&&typeof c.late==='boolean')
}
