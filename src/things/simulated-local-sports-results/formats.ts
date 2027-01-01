import {freeze} from '../game-clock/calendar.ts'
import type {Points} from '../sports-rules/league.ts'

/** What parts teams that are level: wins before a shootout, wins in normal time, the games between them, and goals. */
export type Breaker='row'|'regulation'|'together'|'difference'|'for'
export type Format=Readonly<{
  points:Points
  /** Rank by points, or by the share of games won. */
  ladder:'points'|'share'
  /** The first `published` of these come from the league. The others are chosen, and a place they decide is marked inferred. */
  breakers:readonly Breaker[],published:number
  /** Who belongs to the league, by division. Anybody else it plays is a guest and has no place in the table. */
  divisions?:Readonly<Record<string,readonly string[]>>
  conferences?:Readonly<Record<string,readonly string[]>>
  playoffs?:'ohl'|'cbl',rules?:string
  /** Minutes after midnight of a playoff game whose host has no usual start. */
  evening:number,sources:readonly string[]
}>
const guide='https://media.chl.ca/wp-content/uploads/sites/5/2026/11/05092840/2026-27_Media_Guide_Digital_V3.pdf'
const book='https://media.chl.ca/wp-content/uploads/sites/5/2026/12/10135543/2026-2027-OHL-Rule-Book-v1.3.pdf'
const chosen:readonly Breaker[]=['regulation','together','difference','for']
export const formats:Readonly<Record<string,Format>>=freeze({
  ohl:{points:{win:2,draw:1,loss:0,default:0,overtime:[2,1]},ladder:'points',breakers:['row',...chosen],published:1,
    divisions:{
      east:['brantford','ottawa','peterborough','kingston','oshawa'],
      central:['barrie','north-bay','niagara','sudbury','brampton'],
      midwest:['kitchener','london','owen-sound','guelph','erie'],
      west:['windsor','flint','soo','saginaw','sarnia']
    },
    conferences:{eastern:['east','central'],western:['midwest','west']},
    playoffs:'ohl',rules:'ohl-playoff-varsity',evening:1140,
    sources:[guide+'#page=89',book+'#page=119','https://chl.ca/ohl/article/2026-ohl-playoff-tracker/']},
  cbl:{points:{win:2,draw:1,loss:0,default:0},ladder:'share',breakers:chosen,published:0,playoffs:'cbl',rules:'cbl-varsity',evening:1140,
    sources:['https://www.kitchenerpanthers.com/news/ibl-marks-new-era-of-pro-baseball-rebrands-into-th']}
} satisfies Record<string,Format>)
export const divisionOf=(f:Format|undefined,team:string)=>f?.divisions&&Object.keys(f.divisions).find(d=>f.divisions![d].includes(team))
export const conferenceOf=(f:Format|undefined,team:string)=>{
  const d=divisionOf(f,team)
  return d&&f!.conferences&&Object.keys(f!.conferences).find(c=>f!.conferences![c].includes(d))
}
