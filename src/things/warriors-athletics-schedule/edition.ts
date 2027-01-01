import {boundary,freeze,iso,key} from '../game-clock/calendar.ts'
import {edition} from '../events-calendar/catalogue.ts'
import type {Calendar} from '../events-calendar/index.ts'
import {onWeekday} from '../events-calendar/programmes.ts'
import {varsity} from '../events-calendar/varsity.ts'
import {grounds} from '../sports-rules/grounds.ts'
import {convert,seasonOf,squad} from '../sports-rules/fixtures.ts'
import type {SportsRules} from '../sports-rules/index.ts'
import {teamName} from '../sports-rules/teams.ts'
import {scores} from './scores.ts'

export const owner='warriors-athletics-schedule',minute=60000
export const keys=freeze(grounds.map(g=>g.id).filter(id=>/^(pac-|cif-|playing-field-|warrior-field$|icefield$|field-house$|campus-sand-[345]$)/.test(id)))
export const amenities=['pac-fitness','cif-fitness','pac-studio','cif-studio','pac-climbing','pac-golf']
export const outdoor=(g:string)=>/^(playing-field|campus-sand|warrior-field|cif-grounds)/.test(g)
export const site=(g:string)=>g.startsWith('pac-')?'pac':g==='warrior-field'||g==='field-house'?g:outdoor(g)&&g!=='cif-grounds'?'north-fields':'cif'
export const resources=(g:string)=>g==='pac-small'?[1,2,3,4].map(i=>'pac-badminton-'+i):g==='cif-pair'?['cif-gym-1','cif-gym-2']:g==='field-house'?['field-house-a','field-house-b','field-house-c']:[g]
export const order=(a:Slot,b:Slot)=>a.start-b.start|| (a.id<b.id?-1:a.id>b.id?1:0)
export const touches=(a:Slot,b:Slot)=>a.start<b.end&&b.start<a.end&&a.resources.some(g=>b.resources.includes(g))
export const local=(date:string,m:number)=>boundary(iso(key(date)+Math.floor(m/1440)),m%1440)
export const closedPool='2026-11-16'
const pool='https://athletics.uwaterloo.ca/sports/2026/11/16/pac-pool-closed-due-to-mechanical-issues.aspx'
export const turf='https://athletics.uwaterloo.ca/news/2026/11/19/general-feridun-hamdullahpur-field-house-closed-for-artificial-turf-replacement.aspx'
// The turf notice runs through January. The facility calendar keeps the hall shut through 9 January.
export const closure=(g:string,date:string)=>g==='pac-pool'&&date>=closedPool?{sport:'mechanical',source:pool}:
 g==='field-house'&&date>='2026-11-23'&&date<='2027-01-09'?{sport:'turf replacement',source:turf}:undefined
export type Kind='closure'|'academic'|'varsity'|'league'|'practice'|'service'|'drop-in'|'external'|'gathering'
export type Slot={id:string,date:string,ground:string,resources:string[],sport:string,kind:Kind,start:number,end:number,capacity:number,
 estimated:boolean,source:string,restriction?:string,winner?:string,reason?:string,scheduled?:number,actual?:number,finish?:number,
 fixtureId?:string,aliases?:string[],peak?:number,attendance?:number,roster?:string[][],setup?:number,release?:number,
 season?:string,round?:number,division?:string,cutoff?:number,size?:readonly number[],rules?:string,delay?:number,
 original?:string,box?:string,venue?:string,teams?:string[],revision?:number,minimum?:number,mixed?:boolean,block?:boolean,listed?:string}
export function slot(id:string,date:string,ground:string,sport:string,kind:Kind,start:number,end:number,capacity:number,source='estimated'){
 return {id,date,ground,sport,kind,start,end,capacity,resources:resources(ground),estimated:source==='estimated',source} as Slot
}
const venues:Record<string,string>={'Carl Totzke Court (PAC)':'pac-main','PAC Pool':'pac-pool','CIF Arena':'icefield',
 'Columbia Icefield (CIF)':'cif-grounds','Warrior Field':'warrior-field',Waterloo:'playing-field-1'}
export function home(year:number,events?:Calendar,sports?:SportsRules){
 const games=convert(varsity,year).matches
 const publicRows=edition(year)
 const rows:Slot[]=[]
 for(const [host,code,n,stamp,venue] of varsity){
  if(host!=='athletics.uwaterloo.ca')continue
  const fixtureId='warriors-'+n,game=games.find(g=>g.row===fixtureId||g.aliases.some(a=>a.startsWith(fixtureId+'/')))
  const base=publicRows.find(e=>e.fixtureId===fixtureId),listing=base&&events?.get(base.id)||base
  const exact=stamp.startsWith(year+'-'),box=exact?scores[n]:undefined
  const changed=listing&&base&&listing.open!==base.open
  const date=changed?listing.date:box?.date??game?.date??onWeekday(stamp.slice(0,10),year)
  const ground=venues[venue]??venue,kind=!venues[venue]?'external':ground==='cif-grounds'?'gathering':'varsity'
  const scheduled=changed?listing.open:boundary(date,(+stamp.slice(11,13)*60 + +stamp.slice(14,16))||720)
  const actual=box?.start&&!changed?boundary(date,box.start):undefined
  const start=Math.min(scheduled,actual??scheduled),duration=code==='football'||ground==='pac-pool'||kind==='gathering'?180:ground==='icefield'?135:120
  const id=game?.id??fixtureId+'/'+date,live=sports?.match(id)?.snapshot()
  const finish=live&&['final','defaulted','abandoned'].includes(live.phase)?live.start+live.instant:
    box?.duration&&!changed?(actual??start)+box.duration*minute:undefined
  const roster=live?[live.line.a,live.line.b].map(l=>[...l.active,...l.bench]):game?[squad(game.home,game.sport,true),squad(game.away,game.sport,false)]:[]
  const row=slot(id,date,ground,code,kind,start,finish??start+duration*minute,roster.flat().length||24,'https://'+host+'/sports/'+code+'/schedule/')
  const cancellation=listing&&events?.operations(listing.id,start)?.cancellation
  Object.assign(row,{fixtureId,aliases:[fixtureId,...game?.aliases??[],...base?[base.id]:[]],venue,scheduled,actual,finish,roster,
   season:String(seasonOf(date)),rules:game?.rules,teams:game?[teamName(game.home),teamName(game.away)]:undefined,original:stamp,estimated:!exact||!!game?.estimated||!game||venue==='Waterloo',
   setup:listing?.setup,release:listing?.release,revision:listing?.revision,box:box?'https://'+host+box.path:undefined,
   attendance:box?.attendance,peak:box?.attendance??listing?.observedPeak??(ground==='icefield'?200:listing?.peak??600)})
  if(cancellation)row.reason=cancellation
  if(kind!=='varsity')row.resources=[]
  rows.push(row)
 }
 return rows.sort(order)
}
export function resolveGames(rows:Slot[],ends:Record<string,number>={}){
 const last=new Map<string,Slot>()
 for(const r of rows.sort(order)){
  if(r.kind!=='varsity'||r.reason)continue
  const prior=last.get(r.ground)
  if(prior&&prior.end>r.start){
   if(!prior.finish)prior.end=r.start
   else {r.delay=prior.end-r.start;r.start+=r.delay;if(!r.finish)r.end+=r.delay}
  }
  const finish=ends[r.id]??ends[r.fixtureId!]
  if(finish!==undefined&&finish>r.start)r.finish=r.end=finish
  last.set(r.ground,r)
 }
 return rows
}
