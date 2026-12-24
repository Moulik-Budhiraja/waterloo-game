import type {Pattern,Row} from '../localized-text-system/messages.ts'

/** Which part of a game it is. `three` to `five` exist only where a sport has that many. */
export const parts=['half1','half2','quarter1','quarter2','quarter3','quarter4','period1','period2','period3','overtime','shootout','only','rest','stopped'] as const
export type Part=typeof parts[number]
const by=(names:Record<Part,string>,tail=''):Pattern=>({select:'part',branches:Object.fromEntries(parts.map(p=>[p,names[p]+tail]))})
// The strip has room for about twelve characters beside the score. A longer name shrinks to a chevron.
const en=by({half1:'1st half',half2:'2nd half',quarter1:'Q1',quarter2:'Q2',quarter3:'Q3',quarter4:'Q4',
  period1:'P1',period2:'P2',period3:'P3',overtime:'OT',shootout:'Shootout',only:'Time',rest:'Break',stopped:'Stopped'})
const fr=by({half1:'MT1',half2:'MT2',quarter1:'1er quart',quarter2:'2e quart',quarter3:'3e quart',quarter4:'4e quart',
  period1:'P1',period2:'P2',period3:'P3',overtime:'Prol.',shootout:'Tirs',only:'Temps',rest:'Pause',stopped:'Arrêt'})
const timed=(p:Pattern):Pattern=>typeof p==='string'?p:{select:p.select,branches:Object.fromEntries(
  Object.entries(p.branches).map(([k,v])=>[k,v+' · {clock}']))}
function line<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`sports-rules.line.${key}` as const,owner:'sports-rules',context,channel:'interface',params,
    'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
export const sportsMessages=[
  line('clock','Part of a game and the time left in it',{part:parts,clock:'literal'},timed(en),timed(fr)),
  line('part','Part of a game without a clock',{part:parts},en,fr),
  line('target','A game played to a number of points',{points:'count'},'To {points}','Jusqu’à {points}'),
  line('final','A game that has just ended',{},'Final','Final'),
  line('score','The two sides’ points',{a:'count',b:'count'},'{a}–{b}','{a}–{b}')
] as const
