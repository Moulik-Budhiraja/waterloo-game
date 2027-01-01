import {bindLines,choice,label,original,type Choice,type Line} from '../localized-text-system/city.ts'
import {ref,literal} from '../localized-text-system/index.ts'
import type {Connections} from '../../connections.ts'
import type {Fixture} from './edition.ts'
import type {createResults} from './index.ts'
import {runs,sports} from './messages.ts'
import {ahead,line,minuteOf,why} from './report.ts'
import {dateOf} from './sky.ts'

export type Results=ReturnType<typeof createResults>['service']
const owner='simulated-local-sports-results',day=86400000
/** The teams that the phone follows, by the name people use. Only the two schools play more than one sport. */
export const locals=[
  {team:'kitchener',name:'Kitchener Rangers',page:'ohl/mens-ice-hockey/kitchener'},
  {team:'kitchener-panthers',name:'Kitchener Panthers',page:'cbl/baseball/kitchener-panthers'},
  {team:'waterloo-warriors',name:'Waterloo Warriors'},
  {team:'laurier-golden-hawks',name:'Laurier Golden Hawks'}
] as const
type School=Extract<typeof locals[number]['team'],'waterloo-warriors'|'laurier-golden-hawks'>
const followed=new Set<string>(locals.map(l=>l.team))
/** What a page says: the line with its time, and a paragraph for each game. */
type Board={at:number,parts:readonly (readonly Line[])[],sports?:readonly string[]}
const sportOf=(sport:string)=>ref('simulated-local-sports-results.phone.sport',
  {sport:sport.replace(/-./g,s=>s[1].toUpperCase()) as typeof sports[number]})

/** One game as the lists show it. */
function game(results:Results,f:Fixture):Line[]{
  const s=results.snapshot(f.id)!,r=results.report(f.id,'phone')!
  const held=s.phase==='suspended'||s.phase==='delayed'
  return [...f.competition==='oua'?[sportOf(f.sport)]:[],...r.text,...held?[why(s.reason)]:[]]
}
/** Games in play, then what ended today from the latest, then what is to come this week. */
export function today(results:Results):Board{
  const now=results.now(),date=dateOf(now),coming:Line[][]=[],live:Line[][]=[],ended:{at:number,id:string,part:Line[]}[]=[]
  for(const f of results.schedule(now-3*day,now+7*day)){
    if(!followed.has(f.home)&&!followed.has(f.away))continue
    const s=results.snapshot(f.id)!
    if(s.winner||s.decision==='abandoned'){if(dateOf(s.instant)===date)ended.push({at:s.instant,id:f.id,part:game(results,f)})}
    else if(s.score||s.phase==='delayed')live.push(game(results,f))
    else if((f.start>now||f.date===date)&&coming.length<6)coming.push(game(results,f))
  }
  ended.sort((a,b)=>b.at-a.at||(a.id<b.id?-1:1))
  const parts=[...live,...ended.map(e=>e.part),...coming]
  return {at:now,parts:parts.length?[[ref('simulated-local-sports-results.phone.order')],...parts]:[[ref('simulated-local-sports-results.phone.none')]]}
}
/** The sports that a school plays around now. */
function offered(results:Results,school:School):Board{
  const now=results.now(),all=new Set(results.schedule(now-60*day,now+120*day,{team:school}).map(f=>f.sport))
  return {at:now,parts:[[ref('simulated-local-sports-results.phone.pick')]],sports:[...all].sort()}
}
/** Where a team stands, how it has been doing, and its games on either side of now. */
export function about(results:Results,page:string):Board|null{
  const t=results.team(page)
  if(!t)return null
  const {row}=t,facts:Line[]=[]
  if(t.competition==='oua')facts.push(sportOf(t.sport))
  if(row?.rank)facts.push(ref('simulated-local-sports-results.phone.rank',{rank:row.rank,of:t.of}))
  else if(!t.partial)facts.push(ref('simulated-local-sports-results.phone.unranked'))
  if(row?.rank&&t.division&&t.divisionRank)
    facts.push(ref('simulated-local-sports-results.phone.division',{division:t.division as 'east',rank:t.divisionRank,of:t.divisionOf}))
  if(row){
    const {won,drawn,points}=row,late=row.overtimeLosses+row.shootoutLosses
    facts.push(t.competition==='cbl'?ref('simulated-local-sports-results.phone.share',{won,lost:row.lost,share:literal(row.share)}):
      t.sport.endsWith('hockey')&&t.sport!=='field-hockey'?ref('simulated-local-sports-results.phone.hockey',{won,lost:row.lost-late,late,points}):
      ref('simulated-local-sports-results.phone.record',{won,lost:row.lost,drawn,points}),
    ref('simulated-local-sports-results.phone.totals',{scored:row.for,allowed:row.against}))
  }
  if(t.stage==='playoffs')facts.push(ref('simulated-local-sports-results.phone.playoffs'))
  if(t.streak){
    const count=(l:string)=>t.lastTen.filter(x=>x===l).length
    facts.push(ref('simulated-local-sports-results.phone.streak',{kind:runs['WLD'.indexOf(t.streak.kind)],n:t.streak.count}),
      ref('simulated-local-sports-results.phone.ten',{won:count('W'),lost:count('L'),drawn:count('D')}))
  }
  if(t.provisional)facts.push(ref('simulated-local-sports-results.phone.provisional'))
  if(t.inferred)facts.push(ref('simulated-local-sports-results.phone.inferred'))
  const parts=[facts]
  if(t.live)parts.push(game(results,results.fixture(t.live)!).slice(-3))
  if(t.previous)parts.push([ref('simulated-local-sports-results.phone.latest',{date:t.previous.instant}),
    line(t.previous,t.previous.corrected?'corrected':'final')])
  if(t.next)parts.push([ref('simulated-local-sports-results.phone.coming'),ahead(t.next)])
  return {at:t.instant,parts}
}

/** Local scores on the phone. They go until a browser on the phone shows the same pages. */
export function createScores(city:Connections,{results,online,deliver=run=>run()}:{
  results():Results,online():boolean
  /** Brings an answer. It can come long after the page that asked for it has gone. */
  deliver?:(run:()=>void)=>void}){
  const home='scores',kept=new Map<string,Board>()
  /** Every request and every page that is closed makes the earlier requests void. */
  let request=0,stopped=false
  let shown:{page:string,device:string,sequence:number,stale:boolean,second:number}|undefined
  const identity=(page:string)=>owner+'/'+page
  const school=(page:string)=>locals.find(l=>l.team===page&&!('page' in l))
  const load=(page:string)=>page===home?today(results()):school(page)?offered(results(),page as School):about(results(),page)
  const open=()=>!!shown&&city.open&&city.panel.dataset.page===identity(shown.page)&&city.devices.client===shown.device
  const stamp=(board:Board|null,stale:boolean):Line[]=>board?[ref('simulated-local-sports-results.phone.time',{state:stale?'stale':'current',date:board.at,time:minuteOf(board.at)})]:
    [ref('simulated-local-sports-results.phone.unavailable')]
  const same=(a:Line,b:Line)=>JSON.stringify(a)===JSON.stringify(b)
  /** Change what the page says and leave its choices, its place and its focus alone. */
  function write(board:Board|null,stale:boolean){
    const body=city.panel.querySelector<HTMLElement>('p'),old=[...city.panel.querySelectorAll<HTMLElement>('p[data-game]')]
    if(!body)return
    bindLines(body,stamp(board,stale))
    const parts=board?.parts??[]
    let last=body
    for(const [i,lines] of parts.entries()){
      let p=old[i]
      if(!p){p=document.createElement('p');p.dataset.game='';last.after(p)}
      bindLines(p,lines)
      last=p
    }
    for(const p of old.slice(parts.length))p.remove()
  }
  function title(page:string):Line{
    const own=locals.find(l=>page===l.team||page.endsWith('/'+l.team))
    return own?original(own.name):label('simulated-local-sports-results.phone.title')
  }
  function put(page:string,board:Board|null,stale:boolean){
    const choices:Choice[]=page===home?locals.map(l=>choice(original(l.name),()=>ask('page' in l?l.page:l.team))):
      (board?.sports??[]).map(sport=>choice(sportOf(sport),()=>ask(['oua',sport,page].join('/'))))
    // To go back is to look at the same page again, and costs nothing.
    if(page!==home)choices.push(choice(label('simulated-local-sports-results.phone.title'),()=>again(home)))
    choices.push(choice(label('phone.home.back'),()=>{leave();city.phone()}))
    shown={page,device:city.devices.client,sequence:results().sequence(),stale,second:results().now()/1000|0}
    city.show(title(page),stamp(board,stale),choices,identity(page))
    if(open())write(board,stale);else shown=undefined
  }
  function again(page:string){
    request++
    if(!online())put(page,kept.get(page)??null,true)
    else{const board=load(page);if(board)kept.set(page,board);put(page,board,false)}
  }
  function ask(page:string){
    if(stopped)return
    const ticket=++request,device=city.devices.client,granted=city.remote(()=>{}),from=city.panel.dataset.page
    const wanted=()=>!stopped&&ticket===request&&city.open&&city.devices.client===device&&city.panel.dataset.page===from
    if(!granted){if(wanted())put(page,kept.get(page)??null,true);return}
    deliver(()=>{
      if(!wanted())return
      const board=load(page)
      if(board)kept.set(page,board)
      put(page,board,false)
    })
  }
  function leave(){request++;shown=undefined}
  return {
    options(choices:Choice[]){if(!stopped)choices.push(choice(label('simulated-local-sports-results.phone.title'),()=>ask(home)))},
    leave,
    /** A page that is open follows the games. It says so when it no longer can. */
    update(){
      if(!shown)return
      if(!open()){leave();return}
      if(shown.stale)return
      const r=results()
      if(!online()){shown.stale=true;write(kept.get(shown.page)??null,true);return}
      const second=r.now()/1000|0
      if(shown.sequence===r.sequence()&&shown.second===second)return
      shown.sequence=r.sequence();shown.second=second
      const board=load(shown.page)
      if(!board||same(board.parts as unknown as Line,kept.get(shown.page)?.parts as unknown as Line)&&minuteOf(board.at)===minuteOf(kept.get(shown.page)!.at))return
      kept.set(shown.page,board)
      write(board,false)
    },
    stop(){
      if(stopped)return
      const mine=open()
      leave();stopped=true;kept.clear()
      if(mine)city.close()
    }
  }
}
