// Node 24. Supply an external download cache. Sources are never contacted by the game.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {resolve as path} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {resolve,boundary} from '../../../src/things/game-clock/calendar.ts'
import {programmes} from '../../../src/things/events-calendar/programmes.ts'
import {varsity} from '../../../src/things/events-calendar/varsity.ts'
import {seasonOf,convert,placeOf} from '../../../src/things/sports-rules/fixtures.ts'
import {sports,teamId,varsityRules,inTable,teamName} from '../../../src/things/sports-rules/teams.ts'
const cache=path(process.argv[2]),out='public/assets/things/simulated-local-sports-results/'
assert(!cache.startsWith(process.cwd()+'/'))
mkdirSync(cache,{recursive:true})
const sources={},audit=[],games=[],gaps=[],retrieved=new Date().toISOString().slice(0,10)
const sha=b=>createHash('sha256').update(b).digest('hex')
function load(key,url,effective=retrieved){
  const file=path(cache,key)
  if(!existsSync(file))execFileSync('curl',['-fsSL','--max-time','40',url,'-o',file])
  const data=readFileSync(file)
  sources[key]={url,retrieved,effective,zone:'America/Toronto',sha256:sha(data)}
  return data.toString()
}
const slug=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const sessions=[...programmes(2026),...programmes(2027)],legacy=convert(varsity,2026)
const time=(date,minute)=>({date,minute,start:boundary(date,minute),inferred:resolve(date,minute).length!==1})
const order=(a,b)=>a.start-b.start||a.row.localeCompare(b.row)
function add(g){
  const stage=g.counts?'regular':'exhibition'
  games.push({stage,neutral:false,aliases:[],leg:1,status:'scheduled',scheduled:g.start,...g})
}
const url='https://media.chl.ca/wp-content/uploads/sites/5/2026/06/16134158/2026-27-OHL-SCHEDULE.pdf'
load('ohl.pdf',url,'2026-06-16')
const pdf=execFileSync('pdftotext',['-layout',path(cache,'ohl.pdf'),'-'],{encoding:'utf8'})
const cols=pdf.split(/\r?\n/).flatMap(line=>line.split(/(?=\b\d+\.\s+)/).filter(c=>/^\d+\./.test(c))).sort((a,b)=>parseInt(a)-parseInt(b))
let date
for(const [i,col] of cols.entries()){
  const raw=col.split('SCHEDULE ENDS')[0].trim().replace(/\s+/g,' ')
  const neutral=raw.includes('(at Cnwl)')
  const normalized=raw.replace('vs. Brampton (at Cnwl)','at Brampton')
  const m=/^(\d+)\. (?:(?:\w+\. )?(\w{3}) (\d+) )?(.+?)\s*at (.+?) (\d+):(\d+)(?: (am|pm))?$/i.exec(normalized)
  assert(m,raw)
  const [,n,month,day,away,home,h,min,ampm]=m
  assert.equal(+n,i+1)
  if(month)date=new Date(month+' '+day+' '+(/Jan|Feb|Mar/.test(month)?2027:2026)+' UTC').toISOString().slice(0,10)
  const minute=(+h%12+(ampm==='am'||!ampm&&+h>=10&&+h<12?0:12))*60+(+min)
  const session=home==='Kitchener'&&sessions.find(s=>s.series==='kitchener-rangers-fans'&&s.date===date)
  const row='ohl-2026-'+n
  add({competition:'ohl',season:2026,number:+n,row,...time(date,minute),sport:'mens-ice-hockey',rules:'ohl-varsity',
    home:slug(home),away:slug(away),names:[home,away],neutral,venue:neutral?'Cornwall':session?'The Aud':home,counts:true,aliases:session?[session.id]:[],
    scheduled:session?session.open:boundary(date,minute)})
  audit.push({source:'ohl.pdf',row,raw,...(session&&session.open!==boundary(date,minute)?{prior:session.open,reason:'Numbered league draw supersedes calendar'}:{})})
}
assert.equal(cols.length,684)
const appearances=Object.groupBy(games.flatMap(g=>[g.home,g.away]),x=>x)
assert.equal(Object.values(appearances).filter(a=>a.length===68).length,20)
assert.equal(Object.values(appearances).filter(a=>a.length===2).length,4)
assert.equal(games.filter(g=>g.aliases.length).length,34)
load('guide.pdf','https://media.chl.ca/wp-content/uploads/sites/5/2026/11/05092840/2026-27_Media_Guide_Digital_V3.pdf','2026-11-05')
const guide=execFileSync('pdftotext',['-layout','-f','1','-l','85',path(cache,'guide.pdf'),'-'],{encoding:'utf8'}).split('\f')
const priors={}
for(let page=9;page<=85;page+=4){
  const text=guide[page-1],title=text.split('\n')[0].trim()
  const team=Object.keys(appearances).find(t=>slug(title).startsWith(t+'-'))
  const wins=Number(text.match(/2025-26\s+68\s+(\d+)/)[1])
  assert(team,title)
  priors['ohl/2026/'+team]=wins/68
  audit.push({source:'guide.pdf',row:page,raw:[team,68,wins],reason:'Previous regular season win share'})
}
assert.equal(Object.keys(priors).length,20)
load('city','https://www.kitchener.ca/news/posts/kitchener-panthers-announce-2027-home-game-schedule/','2026-12-17')
load('club','https://www.kitchenerpanthers.com/news/full-schedule-released-for-2027-cbl-season','2026-12-17')
const past=new Map()
function cbl(y){
  const feed=JSON.parse(load('cbl'+(y-2000),'https://www.cbl.ca/api/stats-api/feed/public-schedule?seasonYear='+y))
  if(y===2026)for(const g of feed.publicGames){
    if(!g.is_game_over||g.competition_phase!=='regular_season'||!g.schedule_game_number)continue
    const a=g.official_home_score??g.home_score,b=g.official_away_score??g.away_score
    if(Number.isInteger(a)&&Number.isInteger(b))past.set(g.schedule_game_number,{a,b,home:g.home_team,away:g.away_team,date:g.game_date})
  }
  return feed.overrides
}
const next=cbl(2027),clubs=new Map(next.filter(x=>x.event_type==='regular_game').map(x=>[x.home_team_override.split(/[ -]/)[0],x.home_team_override]))
for(const list of [cbl(2026),next]){
  assert.equal(list.filter(x=>x.event_type==='regular_game').length,216)
  for(const x of list){
    const {season_year:season,game_number:number,original_date:original,original_time:prior,game_date_override:date,game_time_override:start,venue_override:venue,status}=x
    const row='cbl-'+season+'-'+number,source='cbl'+(season-2000)
    if(x.event_type!=='regular_game'){audit.push({source,row,disposition:x.event_type});continue}
    const names=[x.home_team_override,x.away_team_override].map(n=>clubs.get(n)??n)
    const minute=t=>{const [,h,m,a]=t.match(/(\d+):(\d+) (AM|PM)/);return (+h%12+(a==='PM'?12:0))*60+(+m)}
    const completed=season===2026&&past.get(number)
    if(completed){
      assert.equal(completed.home,names[0])
      assert.equal(completed.away,names[1])
    }
    const resumed=completed&&status==='suspended'&&completed.date===date
    if(resumed)audit.push({source,row,reason:'Later official game sheet confirms resumption',prior:status})
    add({competition:'cbl',season,number,row,...time(date,minute(start)),scheduled:boundary(original,minute(prior)),sport:'baseball',rules:'cbl-varsity',
      home:slug(names[0]),away:slug(names[1]),names,venue,counts:true,status:resumed?'scheduled':status})
    audit.push({source,row,raw:[original,prior,date,start,venue,...names,status],effective:x.updated_at,
      ...(season===2027&&number===17?{prior:'club 19:00',reason:'city and league specify 19:05'}:{})})
  }
}
for(const team of clubs.values()){
  const games=[...past.values()].filter(g=>g.home===team||g.away===team)
  const wins=games.reduce((sum,g)=>sum+(g.a===g.b?.5:Number((g.a>g.b)===(g.home===team))),0)
  if(games.length===48)priors['cbl/2027/'+slug(team)]=wins/games.length
  audit.push({source:'cbl26',row:team,raw:[games.length,wins],reason:games.length===48?'Previous regular season win share':'Incomplete splits, neutral prior'})
}
// SIDEARM writes the publishing school in homeTeam even on the road. Use
// the card's side, after verifying its ID and local day against the feed.
const visitors=new Map(Object.entries({
  'McMaster University':'mcmaster-marauders','University of Ottawa':'ottawa-gee-gees','Victoria':'victoria-vikes',
  'Humber':'humber-hawks','Humber College':'humber-hawks','McGill University':'mcgill','Calgary':'calgary-dinos',
  'Lethbridge':'lethbridge-pronghorns','UBC Okanagan':'ubc-okanagan'
}))
const rows=[]
for(const [prefix,host,school,short] of [['uw','athletics.uwaterloo.ca','waterloo-warriors','warriors'],['wl','laurierathletics.com','laurier-golden-hawks','laurier']]){
  const site='https://'+host+'/sports/'
  const index=load(prefix,site+'football/schedule/')
  for(const code of [...new Set([...index.matchAll(/\/sports\/([a-z0-9-]+)\/schedule/g)].map(m=>m[1]))].sort()){
    const source=prefix+'_'+code,sport=sports[school][code]??code,rules=varsityRules[sport]
    const html=load(source,site+code+'/schedule/')
    const cards=[...html.matchAll(/<li class="sidearm-schedule-game sidearm-schedule-(\w+)-game [^>]*?data-game-id="(\d+)"/g)]
    const feed=JSON.parse(html.match(/application\/ld\+json">([[][^<]+)/)?.[1]??'[]').sort((a,b)=>a.startDate.localeCompare(b.startDate))
    if(!feed.length||cards.length!==feed.length){
      gaps.push({source,reason:'Unverified order or empty',cards:cards.length,events:feed.length})
      for(const [,side,id] of cards)audit.push({source,row:short+'-'+id,side,disposition:'Unverified card order'})
      continue
    }
    for(const [i,g] of feed.entries()){
      const card=cards[i],[,side,id]=card,row=short+'-'+id,stamp=g.startDate,date=stamp.slice(0,10)
      const raw=[side,stamp,g.location?.name??'',g.homeTeam?.name,g.awayTeam?.name??g.name]
      const label=html.slice(card.index,card.index+2300).match(/<span>([A-Z][a-z]{2}) (\d+) \(/),day=new Date(stamp+'Z')
      const entry={source,row,raw}
      if(/Kelowna|Yellowknife/.test(raw[2]))entry.zoneReason='Late Laurier times inferred Eastern'
      if(/Edmonton|Calgary/.test(raw[2]))entry.zone='America/Edmonton'
      audit.push(entry)
      const derby=row==='laurier-10873'&&date==='2026-10-31'&&raw[2]==='PAC Pool, Waterloo'&&raw[4]==='Battle of Waterloo'
      const opponent=derby?'waterloo-warriors':teamId(raw[4])??visitors.get(raw[4])??(/grand prix|battle of waterloo|championship|invitational|meet|tournament|open|cup|TBD/i.test(raw[4])?null:slug(raw[4]))
      if(!label||!day.toUTCString().includes(label[1])||day.getUTCDate()!==Number(label[2]))entry.disposition='Unverified date'
      else if(!rules)entry.disposition='Unsupported classification'
      else if(!opponent||opponent===school)entry.disposition=/grand prix|meet|championship|invitational|tournament|open|cup/i.test(raw[4])?'Meet or conditional round':'Unresolved opponent'
      if(entry.disposition){gaps.push({source,row,reason:entry.disposition});continue}
      const minute=+stamp.slice(11,13)*60+(+stamp.slice(14,16)),away=side==='away'?school:opponent,home=side==='away'?opponent:school
      const session=sessions.find(s=>s.fixtureId===row&&s.date===date)
      const counts=inTable(opponent)&&date>='2026-08-28'&&!(sport==='football'&&date>'2026-10-24')
      const aliases=[row,row+'/'+date,...(session?[session.id]:[])]
      const civil=time(date,minute||720)
      // These September Alberta fixtures have the same daylight transitions
      // as Toronto, two hours behind the school.
      if(entry.zone==='America/Edmonton')civil.start+=7200000
      rows.push({competition:'oua',season:seasonOf(date),sport,rules,...civil,inferred:!minute||civil.inferred||!!entry.zoneReason,row,away,home,names:[home,away].map(t=>t===opponent&&teamName(t)===t?raw[4]:teamName(t)),
        venue:raw[2]||g.location?.address?.streetAddress||teamName(home),neutral:side==='neutral',counts,aliases,school})
    }
  }
}
const key=g=>[g.sport,g.date,...[g.home,g.away].sort()].join('|')
for(const group of Object.values(Object.groupBy(rows.sort(order),key))){
  const [w,l]=['waterloo-warriors','laurier-golden-hawks'].map(id=>group.filter(g=>g.school===id))
  for(let i=0;i<Math.max(w.length,l.length);i++){
    const pair=[w[i],l[i]].filter(Boolean)
    const keep=pair.find(g=>g.home===g.school)??pair[0]
    const {school,...g}=keep
    add({...g,leg:i+1,aliases:[...new Set(pair.flatMap(x=>x.aliases))]})
    if(pair.length>1)audit.push({row:g.row,also:pair.find(x=>x!==keep).row,reason:'Home card, same date and ordered leg'})
  }
}
const football=load('football','https://theanalystdesks.ca/oua-football-2026-full-schedule/','2026-08-31')
  .replace(/<[^>]*>/g,' ').replace(/&#8217;/g,'’').replace(/&#8212;|&mdash;/g,'—').replace(/&nbsp;|\s+/g,' ')
let n=0
for(const m of football.matchAll(/(?:Saturday|Sunday|Friday|Monday|Thursday), (August|September|October) (\d+)|(\d+):(\d+) p\.m\. — ([A-Za-z’]+) (?:at|vs\.) ([A-Za-z’]+)/g)){
  if(m[1]){date=new Date(m[1]+' '+m[2]+' 2026 UTC').toISOString().slice(0,10);continue}
  const away=teamId(m[5]),home=teamId(m[6]),row='football-2026-'+(++n)
  assert(home&&away,m[0])
  const existing=games.find(g=>g.sport==='football'&&g.date===date&&g.home===home&&g.away===away)
  audit.push({source:'football',row,raw:[date,m[0]],...(existing?{also:existing.row,reason:'Prefer school card'}:{})})
  if(existing){existing.aliases.push(row);continue}
  add({competition:'oua',season:2026,sport:'football',rules:'football-varsity',...time(date,(+m[3]%12+12)*60+(+m[4])),row,away,home,
    names:[teamName(home),teamName(away)],venue:date==='2026-10-04'?'TD Place':teamName(home),neutral:date==='2026-10-04',counts:true})
}
assert.equal(n,44)
console.log('football',n,games.filter(g=>g.sport==='football'&&g.counts).length,'all',games.length,'gaps',gaps.length)
const file=out+'edition.json'
for(const pair of Object.values(Object.groupBy(games.filter(g=>g.competition==='cbl'),key))){
  pair.sort((a,b)=>a.number-b.number).forEach((g,i)=>g.leg=i+1)
}
const previous=existsSync(file)?JSON.parse(readFileSync(file)).crosswalk:{}
const crosswalk={...previous},last={}
for(const id of Object.values(previous)){const p=id.slice(0,id.lastIndexOf('/'));last[p]=Math.max(last[p]??0,+id.split('/').at(-1))}
const ids=new Set()
for(const g of games.sort(order)){
  const p=[g.competition,g.sport,g.season,g.stage].join('/')
  g.id=crosswalk[g.row]??p+'/'+(g.number??((last[p]??0)+1))
  last[p]=Math.max(last[p]??0,+g.id.split('/').at(-1))
  crosswalk[g.row]=g.id
  for(const k of [g.id,g.row,...g.aliases.filter(a=>a!==g.row)]){assert(!ids.has(k),k);ids.add(k)}
}
const counts=by=>Object.fromEntries(Object.entries(Object.groupBy(games,by)).map(([k,v])=>[k,v.length]))
const coverage={rows:legacy.rows,...legacy.schools,matches:legacy.matches.length,local:legacy.matches.filter(f=>placeOf(f.venue,f.rules).world==='waterloo').length,
  competitions:counts(g=>g.competition+'/'+g.season),sports:counts(g=>g.sport),status:counts(g=>g.status)}
console.log(coverage)
audit.push({row:'warriors-9409',reason:'Conflicting published scores excluded from simulation',raw:['Waterloo 40–31','Laurier 39–31'],
  url:'https://laurierathletics.com/news/2026/10/3/football-warriors-rally-late-to-beat-9-golden-hawks-39-31-in-battle-of-waterloo.aspx'})
for(const r of audit){
  const f=games.find(f=>f.row===r.row||f.aliases.includes(r.row))
  if(f)r.slot=f.id
  r.disposition??=f?'accepted':'reference'
}
writeFileSync(out+'audit.json',JSON.stringify({sources,audit,gaps,sites:counts(g=>g.venue),home:counts(g=>g.home),away:counts(g=>g.away)},null,1)+'\n')
writeFileSync(file,JSON.stringify({version:1,coverage,crosswalk,priors,games,fingerprint:sha(JSON.stringify({games,priors}))})+'\n')
