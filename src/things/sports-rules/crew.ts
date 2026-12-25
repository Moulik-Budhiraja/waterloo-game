import {exact} from '../localized-text-system/catalogue.ts'
import {names,over,type Pair,type Side,type State} from './families.ts'

/** Seconds that somebody has looked at the ball, and when and at what score they last did. */
type Look=readonly [seconds:number,at:number,a:number,b:number]
/** Everybody who has been on the playing area, and those who were there from the start. Guests from elsewhere have no memory here. */
export type People=Readonly<{a:readonly string[],b:readonly string[],from:readonly string[],saw:Readonly<Record<string,Look>>}>
/** Five minutes make a spectator (chosen). Whoever looked away longer than half a minute before the end does not know it. */
export const spectator={seconds:300,late:30000,most:200} as const
/** A result that its people do not remember yet. `full` are those who gain from a whole game. */
export type Due=Readonly<{id:string,at:number,place:string,sport:string,a:readonly string[],b:readonly string[],full:readonly string[]
  saw:readonly Readonly<{id:string,score?:readonly [number,number]}>[]
  /** The player was in it. */
  player?:true
  /** A title game, or one that somebody was sent off from. */
  big?:true}>
/** Something to talk about. `score` and `winner` are those of the whole game, except for `left`, when somebody did not see the end. */
export type Topic=Readonly<{kind:'played'|'watched'|'left'|'heard',game:string,at:number,sport:string,names:readonly [string,string]
  score:readonly [number,number],winner:Side|'draw'|null,side?:Side}|
  {kind:'table',league:string,at:number,team:string,name:string,rank:number,of:number}>

const own=(p:string)=>!p.startsWith('guest/')
const begun=(s:State)=>s.phase==='live'||s.begun||s.period>1||s.score.a+s.score.b>0
/** Who plays now, added to those who have. Nothing before the first restart. */
export function note(p:People|null,s:State):People|null{
  const {line}=s
  if(!p){
    if(over(s.phase)||!begun(s))return null
    p={a:[],b:[],from:names.flatMap(k=>[...line[k].active,...line[k].bench]).filter(own),saw:{}}
  }
  const next={a:p.a,b:p.b}
  for(const k of names)for(const id of line[k].active)if(own(id)&&!next[k].includes(id)){
    next[k]=[...next[k],id]
    // Whoever changes sides belongs to the last one.
    const o=k==='a'?'b':'a'
    if(next[o].includes(id))next[o]=next[o].filter(x=>x!==id)
  }
  return next.a===p.a&&next.b===p.b?p:{...p,...next}
}
export function sight(p:People,ids:readonly string[],seconds:number,at:number,score:Pair<number>):People{
  const saw:Record<string,Look>={...p.saw}
  for(const id of ids)if(own(id)&&id!=='player'&&(saw[id]||Object.keys(saw).length<spectator.most))saw[id]=[Math.round(((saw[id]?.[0]??0)+seconds)*100)/100,at,score.a,score.b]
  return {...p,saw}
}
/** What a finished game leaves for its people, or nothing when it never began or has no result. */
export function receipt(p:People|null,s:State,g:{id:string,at:number,place:{world:string,x:number,z:number},sport:string,now:number,big:boolean}):Due|null{
  if(!p||s.phase==='abandoned')return null
  const here=names.flatMap(k=>[...s.line[k].active,...s.line[k].bench]),is=(id:string)=>id!=='player'
  const player=[...p.a,...p.b].includes('player')
  return {id:g.id,at:g.at,place:`${g.place.world}/${Math.round(g.place.x)},${Math.round(g.place.z)}`,sport:g.sport,a:p.a.filter(is),b:p.b.filter(is),
    full:p.from.filter(id=>is(id)&&here.includes(id)&&[...p.a,...p.b].includes(id)),
    saw:Object.entries(p.saw).filter(([id,[seconds]])=>seconds>=spectator.seconds&&![...p.a,...p.b].includes(id))
      .map(([id,[,at,a,b]])=>g.now-at<=spectator.late?{id}:{id,score:[a,b] as const}),
    ...(player?{player:true as const}:{}),...(g.big?{big:true as const}:{})}
}

const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const text=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=160
const list=(v:unknown)=>Array.isArray(v)&&v.every(text)
const count=(v:unknown)=>Number.isSafeInteger(v)&&(v as number)>=0
export const validPeople=(p:unknown):p is People=>object(p)&&exact(p,['a','b','from','saw'])&&list(p.a)&&list(p.b)&&list(p.from)&&object(p.saw)&&
  Object.values(p.saw).every(l=>Array.isArray(l)&&l.length===4&&Number.isFinite(l[0])&&l[0]>=0&&l.slice(1).every(count))
export const validDue=(d:unknown):d is Due=>object(d)&&
  exact(d,['id','at','place','sport','a','b','full','saw',...['player','big'].filter(k=>d[k]!==undefined)])&&[d.id,d.place,d.sport].every(text)&&
  Number.isFinite(d.at)&&list(d.a)&&list(d.b)&&list(d.full)&&(d.player===undefined||d.player===true)&&(d.big===undefined||d.big===true)&&
  Array.isArray(d.saw)&&d.saw.every(w=>object(w)&&exact(w,['id',...(w.score===undefined?[]:['score'])])&&text(w.id)&&
    (w.score===undefined||Array.isArray(w.score)&&w.score.length===2&&w.score.every(count)))
