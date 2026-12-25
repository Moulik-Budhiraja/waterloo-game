import {local,random} from '../../geo.ts'
import {warrior} from '../../grounds.ts'
import {turf,seagramGrade} from '../../park-plan.ts'
import {wmrcBase,wmrcWorld,wmrcYaw} from '../../city-wmrc-plan.ts'
import {boundary} from '../game-clock/calendar.ts'
import {onWeekday} from '../events-calendar/programmes.ts'
import {varsity} from '../events-calendar/varsity.ts'
import {seed} from '../resident-model/index.ts'
import type {LeagueInput,MatchDef,Place} from './index.ts'
import {quick,strength} from './model.ts'
import type {Points,Result} from './league.ts'
import {rulesets} from './rulesets.ts'
import {varsityRosters} from './rosters.ts'
import {grounds,leftOut} from './grounds.ts'
import {placeFor,sizes,surface} from './surfaces.ts'
import type {SkillKey} from './skills.ts'
import {inTable,sports,teamId,teamName,varsityRules} from './teams.ts'

/** A home game of one of the two schools, from a row of their calendars. */
export type Fixture=Readonly<{id:string,row:string
  /** The ID of the other school's row for the same game. */
  aliases:readonly string[]
  sport:string,rules:string,date:string,start:number,estimated:boolean,home:string,away:string,venue:string
  /** Whether it counts for the Ontario table. Early games and visitors from elsewhere do not. */
  counts:boolean}>
export type Marked=Readonly<{id:string,sport:string|undefined,date:string,opponent:string,why:'awaiting ruleset'|'no opponent'}>
export type Audit=Readonly<{rows:number,schools:Readonly<Record<'warriors'|'laurier',number>>,matches:readonly Fixture[],waiting:readonly Marked[],
  rejected:readonly Marked[],merged:number}>
/** Chosen so that football on 29 August counts. */
export const opening='2026-08-28'
const schools={'waterloo-warriors':'warriors','laurier-golden-hawks':'laurier'} as const
type School=keyof typeof schools
/** Whose ground it is. Other venues belong to whoever lists them. */
const owners:readonly (readonly [RegExp,School])[]=[
  [/Carl Totzke|CIF|Warrior Field|PAC Pool|Columbia Icefield/,'waterloo-warriors'],
  [/Athletic Complex|University Stadium|Ansley|Sun Life|Bechtel|Hillside|Waterloo Park Diamond/,'laurier-golden-hawks']
]
type Entry=Fixture & {school:School,opponent:string}
/** Turn a year of calendar rows into matches, and say what becomes of every other row. */
export function convert(rows:readonly (readonly string[])[],year:number):Audit{
  const matches:Entry[]=[],waiting:Marked[]=[],rejected:Marked[]=[],count={warriors:0,laurier:0}
  for(const [host,code,number,stamp,venue,opponent] of rows){
    const school:School=host.startsWith('laurier')?'laurier-golden-hawks':'waterloo-warriors',sport=sports[school][code]
    const original=stamp.slice(0,10),date=onWeekday(original,year),row=schools[school]+'-'+number,id=row+'/'+date,away=teamId(opponent)
    count[schools[school]]++
    if(!away||!sport){rejected.push({id,sport,date,opponent,why:'no opponent'});continue}
    const rules=varsityRules[sport]
    if(!rules){waiting.push({id,sport,date,opponent,why:'awaiting ruleset'});continue}
    const minute=Number(stamp.slice(11,13))*60+Number(stamp.slice(14,16))
    // The calendars write midnight where no time is known yet, which is noon in the game.
    matches.push({id,row,aliases:[],sport,rules,date,start:boundary(date,minute||720),estimated:!minute||date!==original,home:school,away,venue,
      counts:original>=opening&&inTable(away),school,opponent})
  }
  // Both schools may list the game between them. The row of whoever owns the ground stays.
  let merged=0
  const pairs=new Map<string,Entry[]>()
  for(const m of matches){
    const k=[m.sport,m.date,...[m.home,m.away].sort()].join('|')
    pairs.set(k,[...pairs.get(k)??[],m])
  }
  const gone=new Set<Entry>(),alias=new Map<Entry,string>()
  for(const all of pairs.values()){
    const [w,l]=(['waterloo-warriors','laurier-golden-hawks'] as const).map(s=>all.filter(m=>m.school===s).sort((a,b)=>a.start-b.start||(a.id<b.id?-1:1)))
    for(let i=0;i<Math.min(w.length,l.length);i++){
      const owner=[w[i],l[i]].map(m=>owners.find(([r])=>r.test(m.venue))?.[1]).find(Boolean)??'waterloo-warriors'
      const [kept,dropped]=owner==='waterloo-warriors'?[w[i],l[i]]:[l[i],w[i]]
      alias.set(kept,dropped.id);gone.add(dropped);merged++
    }
  }
  return {rows:rows.length,schools:count,waiting,rejected,merged,matches:matches.filter(m=>!gone.has(m)).map(m=>{
    const {id,row,sport,rules,date,start,estimated,home,away,venue,counts}=m,other=alias.get(m)
    return Object.freeze({id,row,aliases:other?[other]:[],sport,rules,date,start,estimated,home,away,venue,counts})
  }).sort(first)}
}
const first=(a:{start:number,id:string},b:{start:number,id:string})=>a.start-b.start||(a.id<b.id?-1:1)

const flat=(world:string,[x,z]:readonly [number,number],y:number,yaw:number,length:number,width:number):Place=>Object.freeze({world,x,y,z,yaw,length,width})
const carpet=[100.584,59.436] as const
/** The varsity court in the PAC, both rinks and both fields. */
export const surfaces={
  pac:flat('waterloo',[-339.113,-250.775],1.485,1.2796,28.108,15.075),
  // A volleyball court in the middle of it.
  net:flat('waterloo',[-339.113,-250.775],1.485,1.2796,18,9),
  icefield:surface('icefield').place,
  recreation:flat('waterloo',wmrcWorld(79.679,136.904),wmrcBase,wmrcYaw-Math.PI/2,60.39,30.108),
  warrior:flat('waterloo',warrior.world(0,0),warrior.y,warrior.angle,...carpet),
  stadium:flat('waterloo',[turf.x,turf.z],seagramGrade,turf.yaw,...carpet)
} as const
/** A ground the game has no surface for. Nobody can come near it, so its games are only played out. */
export const elsewhere=(sport:string)=>flat('elsewhere',[0,0],0,0,...sizes[sport]??carpet)
/** The grounds of the calendars that are on the map, by their rows. The rest are elsewhere. */
const venues:readonly (readonly [RegExp,keyof typeof surfaces|{surface:string}])[]=[[/^Carl Totzke/,'pac'],[/^CIF Arena/,'icefield'],[/^Sun Life/,'recreation'],
  [/^Warrior Field/,'warrior'],[/University Stadium/,'stadium'],[/^PAC Pool/,{surface:'pac-pool'}],[/^Ansley Alumni Field/,{surface:'alumni-field'}],
  [/^Waterloo Tennis Club/,{surface:'tennis-club-1'}],[/^KW Granite Club/,{surface:'granite-1'}],[/^Waterloo Park/,{surface:'park-diamond-1'}],
  // The Columbia fields have one pitch with rugby posts.
  [/^Waterloo$/,{surface:'playing-field-1'}]]
const sportOf=(rules:string)=>rulesets.find(r=>r.id===rules)!.sport
export function placeOf(venue:string,rules:string){
  const at=venues.find(([r])=>r.test(venue))?.[1],sport=sportOf(rules)
  return !at?elsewhere(sport):typeof at==='object'?placeFor(surface(at.surface),sport):surfaces[at==='pac'&&sport==='volleyball'?'net':at]
}
/** The home of each campus sport (chosen where the university names no place). */
const homes:Readonly<Record<string,string>>={badminton:'pac-badminton-1',pickleball:'cif-gym-1','beach-volleyball':'campus-sand-3',squash:'pac-squash-1',swimming:'pac-pool','water-polo':'pac-pool',
  'slo-pitch':'playing-field-3',baseball:'playing-field-3',softball:'playing-field-3',rugby:'playing-field-1',cricket:'park-cricket',tennis:'park-tennis-1',curling:'granite-1','lawn-bowling':'luther-bocce-1',
  roundnet:'field-house',running:'waterloo-collegiate-track','table-tennis':'e7-table-tennis',esports:'pac-esports'}
/** Where a campus league plays when it does not say. */
export const campusPlace=(sport:string)=>sport==='basketball'?surfaces.pac:['volleyball','dodgeball'].includes(sport)?surfaces.net:['hockey','ball-hockey','broomball'].includes(sport)?surfaces.icefield:
  homes[sport]?placeFor(surface(homes[sport]),sport):surfaces.warrior

type Intramural=Readonly<{name:string,rules:string,surfaces:readonly string[]
  /** The sports of the weeks, one after another, where a league has several. */
  rotation?:readonly string[]
  /** A smaller field than its surface is (chosen). */
  size?:readonly [number,number]}>
/** The 17 intramurals of the autumn, as the university's page listed them on 24 December 2026. Where each plays is chosen. */
export const intramurals:readonly Intramural[]=[
  {name:'7v7 Soccer (Outdoor)',rules:'soccer-sevens',surfaces:['playing-field-2','playing-field-4','playing-field-7'],size:[55,37]},
  {name:'Badminton',rules:'badminton',surfaces:['pac-badminton-1','pac-badminton-2','pac-badminton-3','pac-badminton-4']},
  {name:'Basketball',rules:'basketball-league',surfaces:['pac-main']},
  {name:'Beach Volleyball',rules:'volleyball-beach-league',surfaces:['campus-sand-3','campus-sand-4','campus-sand-5']},
  {name:'Dodgeball',rules:'dodgeball',surfaces:['cif-gym-3']},
  {name:'Flag Football (Indoor)',rules:'flag-football',surfaces:['field-house'],size:[64,27.4]},
  {name:'Flag Football (Outdoor)',rules:'flag-football',surfaces:['playing-field-2','playing-field-7'],size:[64,27.4]},
  {name:'Ice Hockey',rules:'hockey-league',surfaces:['icefield']},
  {name:'Innertube Water Polo',rules:'tube-polo',surfaces:['pac-pool']},
  {name:'Multi-Sport',rules:'dodgeball',surfaces:['cif-gym-2'],rotation:['dodgeball','volleyball-league','basketball-league']},
  {name:'Pickleball',rules:'pickleball',surfaces:['cif-gym-1']},
  {name:'Slo Pitch',rules:'slo-pitch',surfaces:['playing-field-3']},
  {name:'Spikeball',rules:'roundnet',surfaces:['field-house']},
  {name:'Squash',rules:'squash',surfaces:['pac-squash-1','pac-squash-2','pac-squash-3']},
  {name:'Ultimate (Indoor)',rules:'ultimate',surfaces:['field-house'],size:[64,30]},
  {name:'Ultimate (Outdoor)',rules:'ultimate',surfaces:['playing-field-4','playing-field-7'],size:[91,37]},
  {name:'Volleyball',rules:'volleyball-league',surfaces:['pac-small']}
]
/** What `league` needs for one of them. */
export function intramural(name:string,id:string,first:string):LeagueInput{
  const {rules,surfaces:at,rotation,size}=intramurals.find(i=>i.name===name)!
  return {id,rules,first,places:at.map(s=>placeFor(surface(s),sportOf(rules),size)),...(rotation?{rotation}:{})}
}
export type SurfaceAudit=Readonly<{surfaces:number,sports:Readonly<Record<string,number>>
  /** Pitches of the map without a row, and why. */
  left:readonly Readonly<{pitch:string,why:string}>[]
  /** Grounds of the calendars that are not on the map, with the games that nobody can watch. */
  venues:readonly Readonly<{venue:string,games:number}>[]}>
/** Every surface by its sports, and every place for sport that has none. */
export function auditSurfaces(rows:readonly (readonly string[])[]=varsity,year=2026):SurfaceAudit{
  const count:Record<string,number>={},venues=new Map<string,number>()
  for(const g of grounds)for(const s of g.sports)count[s]=(count[s]??0)+1
  for(const m of convert(rows,year).matches)if(placeOf(m.venue,m.rules).world==='elsewhere')venues.set(m.venue,(venues.get(m.venue)??0)+1)
  return {surfaces:grounds.length,sports:count,left:leftOut,venues:[...venues].map(([venue,games])=>({venue,games})).sort((a,b)=>a.venue<b.venue?-1:1)}
}

/** People on a team sheet (chosen). */
const squads:Readonly<Record<string,number>>={basketball:10,hockey:16,soccer:16,football:22,rugby:20,lacrosse:16,'field-hockey':16,volleyball:12,
  baseball:18,softball:15,tennis:8,squash:6,swimming:20}
/** The team sheet of a school. Only at home does it have residents, who come first. Visitors are always guests. */
export function squad(team:string,sport:string,home:boolean,fit:(person:string)=>boolean=()=>true){
  const size=squads[sportOf(varsityRules[sport])]??16,own=home?(varsityRosters[team+'/'+sport]??[]).filter(fit):[]
  return [...own,...Array.from({length:size-own.length},(_,i)=>`guest/${team}/${sport}/${i+1+own.length}`)]
}

/** A sports year runs from July to June and is named after the year it starts in. */
export const seasonOf=(date:string)=>Number(date.slice(0,4))-(date.slice(5)<'07'?1:0)
const points:Points={win:2,draw:1,loss:0,default:0}
/** Three match points for a win in three or four sets, two for one in five and one for losing in five (FIVB's rule, which Ontario
 *  uses after wins). */
const volleyball:Points={win:3,draw:0,loss:0,default:0,close:[2,1]}
/** Three points for a win in the normal time, two for a later one and one for losing it, from an old source. */
const hockey:Points={win:3,draw:1,loss:0,default:0,overtime:[2,1]}
export const tableOf=(f:Pick<Fixture,'sport'|'date'|'counts'>)=>f.counts?`oua/${f.sport}/${seasonOf(f.date)}`:undefined
/** A game longer than this is over, whoever was watching. */
export const longest=4*3600000
/** The two schools' home games as matches, and the Ontario tables around them. */
export function createCalendar(options:{rows?:readonly (readonly string[])[],skill:(person:string,key:SkillKey)=>number,fit?:(person:string)=>boolean}){
  const rows=options.rows??varsity,years=new Map<number,Audit>(),made=new Map<string,readonly Result[]>(),strengths=new Map<string,number>()
  function year(y:number){
    let a=years.get(y)
    if(!a)years.set(y,a=convert(rows,y))
    return a
  }
  /** The mean strength of a team sheet, as the background model adds it up. */
  function rate(team:string,sport:string,home:boolean){
    const k=[team,sport,home].join('/')
    let n=strengths.get(k)
    if(n===undefined){
      const all=squad(team,sport,home),key=`sport/${sportOf(varsityRules[sport])}` as SkillKey
      strengths.set(k,n=all.reduce((s,p)=>s+strength(options.skill(p,key),options.skill(p,'sport/pace')),0)/all.length)
    }
    return n
  }
  /** A score for a game that only the table needs. The same game always gives the same one. */
  function estimate(f:Pick<Fixture,'id'|'sport'|'rules'|'start'|'home'|'away'>):Result{
    const r=rulesets.find(r=>r.id===f.rules)!
    return Object.freeze({id:f.id,a:f.home,b:f.away,at:f.start+longest/2,estimated:true as const,
      ...quick(r,rate(f.home,f.sport,true),rate(f.away,f.sport,false),random(seed('sports-rules/'+f.id)))})
  }
  const parse=(id:string)=>{const m=/^oua\/([a-z-]+)\/(\d{4})$/.exec(id);return m&&varsityRules[m[1]]?{sport:m[1],season:Number(m[2])}:null}
  function games(id:string){
    const t=parse(id)
    if(!t)return []
    return [...year(t.season).matches,...year(t.season+1).matches].filter(f=>f.sport===t.sport&&f.counts&&seasonOf(f.date)===t.season)
  }
  const teams=(id:string)=>[...new Set(games(id).flatMap(f=>[f.home,f.away]))].sort()
  /** Away games and those between other schools, on the days of the calendar's own, once each way at most. */
  function others(id:string){
    let all=made.get(id)
    if(all)return all
    const mine=games(id),list=teams(id),out:Result[]=[],{sport=''}=parse(id)??{},used=new Set(mine.map(f=>f.home+'|'+f.away)),hosted=new Map<string,number>()
    for(const date of [...new Set(mine.map(f=>f.date))].sort()){
      const day=mine.filter(f=>f.date===date),rng=random(seed(id+'/'+date))
      const free=list.filter(t=>!day.some(f=>f.home===t||f.away===t)).map(t=>[rng(),t] as const).sort((a,b)=>a[0]-b[0]).map(([,t])=>t)
      while(free.length>1){
        const a=free.shift()!,i=free.findIndex(b=>!used.has(a+'|'+b)||!used.has(b+'|'+a))
        if(i<0)continue
        const [b]=free.splice(i,1),turn=(hosted.get(a)??0)<=(hosted.get(b)??0)?[a,b]:[b,a]
        const [home,away]=used.has(turn.join('|'))?[turn[1],turn[0]]:turn
        used.add(home+'|'+away);hosted.set(home,(hosted.get(home)??0)+1)
        out.push(estimate({id:`${id}/${date}/${home}/${away}`,sport,rules:varsityRules[sport],start:day[0].start,home,away}))
      }
    }
    made.set(id,all=Object.freeze(out))
    return all
  }
  function find(id:string){
    const date=id.split('/')[1]
    if(!/^\d{4}-\d\d-\d\d$/.test(date??''))return
    return year(Number(date.slice(0,4))).matches.find(f=>f.id===id||f.aliases.includes(id))
  }
  return {
    year,find,games,teams,others,estimate,parse,
    /** The one ID of a game, whichever school's row it was opened from. */
    canonical:(id:string)=>find(id)?.id??id,
    order:(id:string)=>{const t=parse(id)!;return {id,ties:'oua' as const,worth:t.sport.endsWith('ice-hockey')?hockey:t.sport.endsWith('volleyball')?volleyball:points,sets:t.sport.endsWith('volleyball'),share:t.sport.endsWith('basketball'),names:teamName}},
    /** Games that start after one instant and not after another. */
    between(from:number,until:number){
      const out:Fixture[]=[]
      for(let y=new Date(from).getUTCFullYear()-1;y<=new Date(until).getUTCFullYear();y++)
        if(y>=2000)out.push(...year(y).matches.filter(f=>f.start>from&&f.start<=until))
      return out
    },
    def:(f:Fixture):MatchDef=>({id:f.id,rules:f.rules,start:f.start,place:placeOf(f.venue,f.rules),background:'a',sides:{
      a:{name:teamName(f.home),players:squad(f.home,f.sport,true,options.fit)},b:{name:teamName(f.away),players:squad(f.away,f.sport,false)}}}),
    /** Whether a school's season in a sport, from its first calendar game to its last, touches these days. */
    inSeason(team:string,sport:string,from:string,until:string){
      for(let s=seasonOf(from);s<=seasonOf(until);s++){
        const days=[...year(s).matches,...year(s+1).matches].filter(f=>f.sport===sport&&seasonOf(f.date)===s&&(f.home===team||f.away===team)).map(f=>f.date).sort()
        if(days.length&&days[0]<=until&&days.at(-1)!>=from)return true
      }
      return false
    }
  }
}
export type Calendar=ReturnType<typeof createCalendar>
