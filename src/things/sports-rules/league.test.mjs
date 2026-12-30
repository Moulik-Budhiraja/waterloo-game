import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {accepts,createRules} from './index.ts'
import {rounds,ratio,table} from './league.ts'
import {convert,createCalendar,squad,surfaces} from './fixtures.ts'
import {athleteOf,skillOf} from './skills.ts'
import {campusPlayers,varsityRosters} from './rosters.ts'
import {modelled,playOn,quick} from './model.ts'
import {rulesets} from './rulesets.ts'
import {gather,initial} from './families.ts'
import {newShifts} from './bench.ts'
import {random} from '../../geo.ts'
import {varsity} from '../events-calendar/varsity.ts'
import {programmes} from '../events-calendar/programmes.ts'
import {rosters} from '../../../tools/things/sports-rules/rosters.mjs'

const at=s=>Date.parse(s),noon=at('2026-09-17T12:00:00-04:00'),nobody={get:()=>undefined},skill=(p,k)=>skillOf(nobody,p,k),day=86400000
const guests=(n,team,key='mens-basketball',from=1)=>Array.from({length:n},(_,i)=>`guest/${team}/${key}/${i+from}`)
function world(now=noon,extra={}){
  const w={now,saves:0,good:true,notices:[]},calendar=createCalendar({skill,rows:extra.rows??[]})
  const make=saved=>createRules({now:()=>w.now,saved,skill,calendar,pool:campusPlayers,checkpoint:()=>{w.saves++;return w.good},...extra.options})
  Object.assign(w,{calendar,make,engine:make(extra.saved),
    /** Frames at one instant, until nothing is waiting any more. */
    to(when,frames=400){w.now=when;for(let i=0;i<frames;i++)w.engine.update(.05)}})
  w.engine.service.subscribe('t',e=>w.notices.push(e))
  return w
}
const three={id:'three',rules:'basketball-league',first:'2026-10-01',teams:['A','B','C'].map(id=>({id,name:'Team '+id,players:[]}))}
/** Enter a result by the names of the two teams, whichever of them the schedule has at home. */
function enter(w,league,a,b,x,y,spirit){
  const g=w.engine.service.schedule(league).find(g=>[g.a,g.b].sort().join()===[a,b].sort().join()),turn=g.a!==a
  const flip=p=>p&&(turn?[p[1],p[0]]:p)
  return w.engine.service.report('t',league,{game:g.id,score:flip([x,y]),...(spirit?{spirit:flip(spirit)}:{})})
}

test('19: seven teams play 21 games in seven Thursday rounds, then semi-finals, a final and one champion',()=>{
  const w=world(),{service}=w.engine
  assert.deepEqual(service.league('t',{id:'autumn',rules:'basketball-league',first:'2026-09-17'}),{status:'committed',id:'autumn'})
  assert.equal(service.league('t',{id:'autumn',rules:'basketball-league',first:'2026-09-17'}).status,'duplicate')
  const games=service.schedule('autumn'),teams=[...new Set(games.flatMap(g=>[g.a,g.b]))]
  assert.equal(games.length,21);assert.equal(teams.length,7)
  for(const t of teams)assert.equal(games.filter(g=>g.a===t||g.b===t).length,6)
  const dates=[...new Set(games.map(g=>g.date))]
  assert.deepEqual([dates.length,dates[0],dates.at(-1)],[7,'2026-09-17','2026-10-29'])
  for(const d of dates){const on=games.filter(g=>g.date===d);assert.equal(on.length,3);assert.equal(new Set(on.flatMap(g=>[g.a,g.b])).size,6)}
  // Each pair meets once, and nobody is at home all the time.
  assert.equal(new Set(games.map(g=>[g.a,g.b].sort().join())).size,21)
  for(const t of teams){const home=games.filter(g=>g.a===t).length;assert(home>=2&&home<=4,t+home)}
  w.to(at('2026-11-13T00:00:00-05:00'))
  const all=service.schedule('autumn'),semi=all.filter(g=>g.stage==='semi'),last=all.filter(g=>g.stage==='final')
  assert.deepEqual([semi.length,semi[0].date,last.length,last[0].date],[2,'2026-11-05',1,'2026-11-12'])
  const rows=service.table('autumn'),champion=rows.filter(r=>r.champion),finals=service.finals().filter(f=>f.id.startsWith('autumn/'))
  assert.equal(champion.length,1);assert.equal(finals.length,24);assert.equal(finals.filter(f=>f.title).length,1)
  assert.deepEqual(rows.map(r=>r.rank),[1,2,3,4,5,6,7]);assert(rows.every(r=>r.played===6&&r.won+r.lost===6&&r.points===2*r.won&&r.spirit===8))
  assert.deepEqual([semi[0].a,semi[0].b,semi[1].a,semi[1].b],[rows[0],rows[3],rows[1],rows[2]].map(r=>r.team))
  const end=finals.find(f=>f.id==='autumn/final');assert.equal(end.names[end.winner==='a'?0:1],champion[0].name)
  // Results arrive in the order in which the games ended, and each changes the table once.
  assert.deepEqual(finals.map(f=>f.at),finals.map(f=>f.at).sort((a,b)=>a-b))
  assert.equal(w.notices.filter(e=>e.type==='table').length,24)
  assert.equal(service.results(noon,w.now,{sport:'basketball'}).length,24)
  assert.equal(service.results(noon,w.now,{team:champion[0].team}).length,8)
  // The save brings all of it back, and a repeated final changes nothing.
  const saved=w.engine.save();assert(accepts(saved))
  const again=w.make(JSON.parse(JSON.stringify(saved)));assert.deepEqual(again.service.table('autumn'),rows)
  assert.equal(again.service.report('t','autumn',{game:'autumn/final',score:[1,2]}),'duplicate')
  again.update(.05);assert.deepEqual(again.service.table('autumn'),rows)
})
test('19: one varsity athlete of the sport may play in season and two outside it, in the highest division only',()=>{
  const w=world(noon,{rows:varsity}),{service}=w.engine
  const enter=(id,first,n,extra={})=>service.league('t',{...three,id,first,division:'highest',
    teams:three.teams.map((t,i)=>i?t:{...t,players:[...guests(n,'waterloo-warriors'),'p0001']}),...extra}).status
  assert(w.calendar.inSeason('waterloo-warriors','mens-basketball','2026-10-15','2026-11-05'))
  assert.equal(enter('one','2026-10-15',1),'committed');assert.equal(enter('two','2026-10-15',2),'invalid')
  assert.equal(enter('spring-two','2027-05-06',2),'committed');assert.equal(enter('spring-three','2027-05-06',3),'invalid')
  assert.equal(enter('open','2026-10-15',1,{division:'open'}),'invalid')
  // Somebody from another varsity sport is an ordinary player here.
  assert.equal(service.league('t',{...three,id:'hockey',teams:three.teams.map((t,i)=>i?t:{...t,players:guests(4,'waterloo-warriors','mens-ice-hockey')})}).status,'committed')
  // Residents on a varsity team count as well.
  const [one,two]=varsityRosters['waterloo-warriors/mens-basketball']
  assert.equal(service.league('t',{...three,id:'residents',division:'highest',teams:three.teams.map((t,i)=>i?t:{...t,players:[one,two]})}).status,'invalid')
})
test('20: a circle of three is parted by the ratio, or by spirit before it, and a final counts once',()=>{
  const w=world(),{service}=w.engine
  assert.equal(service.league('t',three).status,'committed')
  for(const [a,b,x,y] of [['A','B',66,54],['B','C',66,54],['C','A',66,60]])assert.equal(enter(w,'three',a,b,x,y,[7,7]),'committed')
  const rows=service.table('three')
  assert.deepEqual(rows.map(r=>[r.team,r.points,r.for,r.against]),[['A',2,126,120],['B',2,120,120],['C',2,120,126]])
  assert.deepEqual(rows.map(r=>ratio(r.for,r.against).toFixed(3)),['1.050','1.000','0.952'])
  assert(!rows.some(r=>r.toss))
  const before=JSON.stringify([rows,w.engine.save()])
  assert.equal(enter(w,'three','A','B',66,54,[7,7]),'duplicate');assert.equal(enter(w,'three','A','B',10,90),'duplicate')
  assert.equal(JSON.stringify([service.table('three'),w.engine.save()]),before)
  const kind=world();kind.engine.service.league('t',three)
  enter(kind,'three','A','B',66,54,[7,7]);enter(kind,'three','B','C',66,54,[7,8]);enter(kind,'three','C','A',66,60,[8,7])
  assert.deepEqual(kind.engine.service.table('three').map(r=>[r.team,r.spirit]),[['C',8],['A',7],['B',7]])
})
test('defaults cost a point, forfeits count with them, and a coin settles what nothing else does',()=>{
  const w=world(),{service}=w.engine
  service.league('t',{...three,playoffs:false})
  const g=service.schedule('three'),send=(i,r)=>service.report('t','three',{game:g[i].id,...r})
  assert.equal(send(0,{score:[0,0],short:['a','b']}),'committed')
  assert.deepEqual(service.table('three').map(r=>[r.points,r.played,r.lost,r.won]).sort(),[[-1,1,1,0],[-1,1,1,0],[0,0,0,0]].sort())
  assert.equal(send(1,{score:[1,0],short:['b'],absent:['a']}),'invalid');assert.equal(send(1,{score:[1]}),'invalid');assert.equal(send(1,{score:[1,0],spirit:[9,1]}),'invalid')
  assert.equal(service.report('t','three',{game:'three/r9/1',score:[1,0]}),'invalid')
  const even=world();even.engine.service.league('t',{...three,playoffs:false})
  for(const x of even.engine.service.schedule('three'))even.engine.service.report('t','three',{game:x.id,score:[5,5]})
  const rows=even.engine.service.table('three');assert(rows.every(r=>r.toss&&r.points===2&&r.drawn===2));assert.equal(rows.filter(r=>r.champion).length,1)
  assert.deepEqual(rows,even.engine.service.table('three'))
})
test('a team with too little spirit stays out of the playoffs, and too few teams go straight to a final',()=>{
  const w=world(),{service}=w.engine;service.league('t',three)
  enter(w,'three','A','B',66,54,[4,7]);enter(w,'three','B','C',66,54,[7,8]);enter(w,'three','C','A',50,60,[8,5])
  const after=service.schedule('three').filter(g=>g.stage!=='round')
  assert.equal(service.table('three').find(r=>r.team==='A').spirit,4.5)
  assert.deepEqual(after.map(g=>[g.stage,[g.a,g.b].sort().join()]),[['final','B,C']])
})
test('a result stays pending until the save has worked',()=>{
  const w=world(),{service}=w.engine;service.league('t',three);w.good=false
  enter(w,'three','A','B',66,54);w.engine.update(.05)
  const pending=()=>service.table('three').filter(r=>r.pending).map(r=>r.team).sort()
  assert.deepEqual(pending(),['A','B']);w.engine.update(.5);const {saves}=w
  w.good=true;for(let i=0;i<30;i++)w.engine.update(.05)
  assert(w.saves>saves);assert.deepEqual(pending(),[])
})
test('what a captain says within a minute of the final counts in the table as well',()=>{
  const w=world(),{service}=w.engine;service.league('t',{...three,teams:three.teams.map(t=>({...t,players:guests(6,'team-'+t.id.toLowerCase(),'campus')}))})
  const [g]=service.schedule('three');w.to(g.start+3*3600000,3)
  const {captains,phase}=service.match(g.id).snapshot();assert.equal(phase,'final')
  assert.equal(service.table('three').find(r=>r.team===g.b).spirit,8);assert.equal(service.match(g.id).rate(captains.a,0),'committed')
  assert.equal(service.table('three').find(r=>r.team===g.b).spirit,6);assert.deepEqual(w.engine.save().leagues[0].results[0].spirit,[8,6])
  // Its match goes once that minute is over, and the result stays.
  w.to(w.now,1300);assert.equal(service.match(g.id),null);assert.equal(service.report('t','three',{game:g.id,score:[1,0]}),'duplicate')
})
test('a league game gives way to the calendar on the same court, and a game stopped for good is played a week later',()=>{
  const row=['athletics.uwaterloo.ca','mens-basketball','5','2026-10-01T20:00:00','Carl Totzke Court (PAC)','York Lions']
  const w=world(noon,{rows:[row]}),{service}=w.engine;service.league('t',{...three,teams:three.teams.map(t=>({...t,players:guests(6,'team-'+t.id.toLowerCase(),'campus')}))})
  const g=service.schedule('three');w.to(g[0].start+600000,2)
  assert.equal(service.match(g[0].id).snapshot().place.world,'elsewhere');assert.equal(service.match('warriors-5/2026-10-01').snapshot().place.world,'waterloo')
  assert.equal(service.match(g[0].id).suspend('storm'),'committed');w.to(w.now,20*60*20)
  assert.equal(service.finals().find(f=>f.id===g[0].id).phase,'abandoned');assert.equal(service.table('three').reduce((n,r)=>n+r.played,0),0)
  w.to(g[2].start+3*3600000,20)
  assert.equal(service.table('three').reduce((n,r)=>n+r.played,0),6);assert(service.finals().some(f=>f.id===g[0].id+'/replay'&&f.phase==='final'))
})
test('a league needs a sound definition, a future start and rules that can play by themselves',()=>{
  const {service}=world().engine,ask=x=>service.league('t',{...three,...x}).status
  assert.equal(ask({id:'a/b'}),'invalid');assert.equal(ask({first:'2026-02-30'}),'invalid');assert.equal(ask({rules:'roller-derby'}),'invalid')
  assert.equal(ask({rules:'basketball-pickup'}),'invalid');assert.equal(ask({teams:[three.teams[0]]}),'invalid')
  assert.equal(ask({teams:[{...three.teams[0],players:['x']},{...three.teams[1],players:['x']}]}),'invalid')
  assert.equal(ask({first:'2026-09-10'}),'late');assert.equal(ask({places:[]}),'invalid');assert.equal(ask({minutes:[1200,1100]}),'invalid')
  assert.equal(service.table('nothing').length,0);assert.equal(service.report('t','nothing',{game:'x',score:[1,0]}),'invalid')
  for(const n of [2,3,6,8,15,16]){
    const list=Array.from({length:n},(_,i)=>'t'+i),all=rounds(list)
    assert.equal(all.flat().length,n*(n-1)/2);for(const r of all)assert.equal(new Set(r.flat()).size,r.length*2)
  }
})
test('21 and 24: the calendar becomes 246 matches, no row waits and 3 have no opponent',()=>{
  const a=convert(varsity,2026)
  // Rows keep their month, so a year of rows is a calendar year.
  assert.deepEqual([a.rows,a.schools,a.matches.length,a.waiting.length,a.rejected.length,a.merged],[249,{warriors:132,laurier:117},246,0,3,0])
  assert.deepEqual(a.rejected.map(r=>r.id.split('/')[0]).sort(),['laurier-10874','laurier-10923','warriors-9666'])
  assert(a.rejected.every(r=>r.why==='no opponent')&&a.waiting.every(r=>r.why==='awaiting ruleset'))
  for(const row of ['warriors-9407','laurier-10589'])assert.equal(a.matches.find(m=>m.row===row).rules,'football-varsity')
  // A doubleheader is two rows of one school with the same teams on one day.
  const twice=new Map();for(const r of [...a.matches.map(m=>[m.row,m.sport,m.date,m.away]),...a.waiting.map(m=>[m.id.split('/')[0],m.sport,m.date,m.opponent])]){
    const k=[r[0].split('-')[0],...r.slice(1)].join('|');twice.set(k,(twice.get(k)??0)+1)}
  // The two squash pairs of 2023 share a start as well, and are not counted as doubleheaders.
  const doubled=[...twice].filter(([,n])=>n>1);assert(doubled.every(([,n])=>n===2))
  assert.equal(doubled.filter(([k])=>!k.includes('|squash|')).length,13);assert.equal(doubled.length,15)
  assert(a.matches.every(m=>rulesets.find(r=>r.id===m.rules)&&!rulesets.find(r=>r.id===m.rules).unconfirmed&&modelled(rulesets.find(r=>r.id===m.rules))))
  // The same dates as the calendar's own sessions, with noon where no time is known.
  for(const year of [2026,2027,2031]){
    const sessions=new Map(programmes(year).filter(s=>s.fixtureId).map(s=>[s.fixtureId,s]))
    for(const m of convert(varsity,year).matches){
      const s=sessions.get(m.row);assert.equal(s.date,m.date,m.id);if(s.series!=='event-homecoming')assert.equal(s.open,m.start,m.id)
      assert.equal(m.estimated,s.status==='estimated'||m.estimated&&s.series==='event-homecoming',m.id)
    }
  }
})
test('21: a derby that both schools list is one match, from the row of whoever owns the ground',()=>{
  const w=['athletics.uwaterloo.ca','mens-soccer','1','2026-10-02T18:00:00','Warrior Field','Laurier Golden Hawks'],l=['laurierathletics.com','mens-soccer','2','2026-10-02T18:00:00','Warrior Field','Waterloo']
  for(const rows of [[w,l],[l,w]]){
    const a=convert(rows,2026);assert.equal(a.matches.length,1);assert.equal(a.merged,1)
    const [m]=a.matches;assert.deepEqual([m.id,m.aliases,m.home,m.away],['warriors-1/2026-10-02',['laurier-2/2026-10-02'],'waterloo-warriors','laurier-golden-hawks'])
  }
  const there=convert([[...w.slice(0,4),'University Stadium, Waterloo',w[5]],[...l.slice(0,4),'University Stadium, Waterloo',l[5]]],2026)
  assert.deepEqual([there.matches.length,there.matches[0].home],[1,'laurier-golden-hawks'])
  // Two rows of one school both stay.
  assert.equal(convert([w,[...w.slice(0,2),'3',...w.slice(3)]],2026).matches.length,2)
  // An old save with both keeps the owner's score, and the other ID leads to it.
  const now=at('2026-10-05T12:00:00-04:00'),row=(id,x,y)=>({id,rules:'soccer-varsity',start:0,at:now-day,phase:'final',score:[x,y],names:['P','Q'],winner:'a'})
  const saved={matches:[],finals:[row('laurier-2/2026-10-02',3,0),row('warriors-1/2026-10-02',2,1)]}
  const v=world(now,{rows:[w,l],saved});assert.deepEqual(v.engine.service.finals().map(f=>[f.id,f.score]),[['warriors-1/2026-10-02',[2,1]]])
  assert.equal(v.engine.service.open('t',{...v.calendar.def(v.calendar.year(2026).matches[0]),id:'laurier-2/2026-10-02'}).status,'duplicate')
})
test('a season of the calendar is played as its days come, each game once, and its tables hold every team',()=>{
  const w=world(at('2026-08-20T12:00:00-04:00'),{rows:varsity});w.engine.update(.05)
  const t=performance.now();w.to(at('2027-04-01T12:00:00-04:00'),1200)
  const ms=performance.now()-t,finals=w.engine.service.finals(),mine=[...w.calendar.year(2026).matches,...w.calendar.year(2027).matches].filter(f=>f.start>at('2026-08-20T12:00:00-04:00')&&f.start<w.now)
  assert.equal(new Set(finals.map(f=>f.id)).size,finals.length);assert.equal(finals.length,mine.length)
  assert.deepEqual(finals.map(f=>f.at),finals.map(f=>f.at).sort((a,b)=>a-b));assert(finals.every(f=>f.phase==='final'))
  const rows=w.engine.service.table('oua/mens-basketball/2026');assert(rows.some(r=>r.team==='waterloo-warriors'&&r.played>=12))
  assert(!rows.some(r=>r.team==='unb-reds'));assert.equal(rows.filter(r=>r.champion).length,1);assert(rows[0].champion)
  assert.equal(rows.reduce((n,r)=>n+r.won-r.lost,0),0);assert.equal(rows.reduce((n,r)=>n+r.for-r.against,0),0)
  const share=rows.map(r=>r.won/r.played);assert.deepEqual(share,[...share].sort((a,b)=>b-a))
  const hockey=w.engine.service.table('oua/womens-ice-hockey/2026');assert(hockey.every(r=>r.points<=3*r.won+r.lost&&r.points>=2*r.won))
  // Nobody plays twice on a day the others were made up for, and no pair meets twice in one place.
  const made=w.calendar.others('oua/mens-basketball/2026'),all=[...made.map(r=>[r.id.split('/')[3],r.a,r.b]),...w.calendar.games('oua/mens-basketball/2026').map(f=>[f.date,f.home,f.away])]
  const pairs=made.map(r=>r.a+'|'+r.b);assert.equal(new Set(pairs).size,pairs.length)
  for(const f of w.calendar.games('oua/mens-basketball/2026'))assert(!pairs.includes(f.home+'|'+f.away))
  assert.equal(new Set(all.flatMap(([d,a,b])=>[d+a,d+b])).size,all.length*2)
  assert(made.every(r=>r.estimated))
  const saved=w.engine.save(),size=JSON.stringify(saved).length;assert(accepts(saved));assert(size<256000,String(size))
  console.log('season',finals.length+' games',Math.round(ms)+' ms',size+' bytes')
  // A world that begins later has the same tables, with scores worked out for what it never saw.
  const late=world(w.now,{rows:varsity});late.to(w.now,5)
  assert.equal(late.engine.service.finals().length,0)
  assert.deepEqual(late.engine.service.table('oua/mens-basketball/2026').map(r=>r.played).sort(),rows.map(r=>r.played).sort())
  const near=late.engine.service.results(at('2027-01-20T00:00:00-05:00'),at('2027-01-25T00:00:00-05:00'),{team:'waterloo-warriors',sport:'mens-basketball'})
  assert(near.length>0&&near.every(o=>o.estimated&&o.names.includes('Waterloo Warriors')))
})
test('24: the Ontario volleyball table goes by wins, then match points, sets and rally points',()=>{
  const worth={win:3,draw:0,loss:0,default:0,close:[2,1]},order={id:'v',ties:'oua',sets:true,worth,names:t=>t},r=(id,a,b,x,y,totals)=>({id,a,b,score:[x,y],winner:x>y?'a':'b',at:0,...(totals?{totals}:{})})
  const all=[r('1','A','B',3,2),r('2','C','D',3,0),r('3','E','F',3,1,[100,80]),r('4','G','H',3,1,[100,90]),r('5','B','D',3,2),r('6','D','C',3,2)]
  const rows=table('ABCDEFGH'.split(''),all,order),of=t=>rows.find(r=>r.team===t)
  assert.deepEqual(['A','B','C','D'].map(t=>[of(t).won,of(t).points]),[[1,2],[1,3],[1,4],[1,3]])
  // One win each: C has four points, then those with three by sets and rally points.
  assert.deepEqual(rows.map(r=>r.team).slice(0,4),['C','E','G','B'])
  const w=world(at('2026-10-20T12:00:00-04:00'),{rows:varsity}),id='oua/mens-volleyball/2026';w.engine.update(.05);w.to(at('2027-04-01T12:00:00-04:00'),1200)
  const own=w.engine.service.table(id);assert(own.length>5&&own.every((r,i)=>!i||own[i-1].won>=r.won)&&own.every(r=>r.points<=3*r.won+r.lost&&r.points>=2*r.won))
  const kept=w.engine.save().leagues.find(l=>l.id===id).results;assert(kept.length>=8&&kept.every(r=>r.totals&&Math.max(...r.score)===3));assert(accepts(w.engine.save()))
})
test('leagues more than a season old keep a champion and a final table',()=>{
  const w=world(noon,{rows:varsity}),{service}=w.engine;service.league('t',{id:'autumn',rules:'basketball-league',first:'2026-09-17'})
  w.to(at('2027-06-01T12:00:00-04:00'),1200)
  const own=service.table('autumn'),oua=service.table('oua/football/2026');assert(own.some(r=>r.champion)&&oua[0].champion)
  w.to(at('2028-09-20T12:00:00-04:00'),1500);w.engine.update(.05)
  const saved=w.engine.save(),row=saved.leagues.find(l=>l.id==='autumn');assert(accepts(saved))
  assert(!row.def&&!row.results.length&&row.champion);assert.deepEqual(service.table('autumn'),own);assert.deepEqual(service.table('oua/football/2026'),oua)
  assert(!service.finals().some(f=>f.id.startsWith('autumn/')));assert.equal(service.report('t','autumn',{game:'autumn/final',score:[1,0]}),'late')
  const again=w.make(structuredClone(saved));assert.deepEqual(again.service.table('autumn'),own)
  assert(JSON.stringify(saved).length<256000)
})
test('a varsity roster has at most two residents, on one team only, and visitors are guests',()=>{
  const {people}=JSON.parse(fs.readFileSync('public/assets/population.json')),r=rosters(people),ids=Object.values(varsityRosters).flat()
  assert.deepEqual(r.varsity,varsityRosters);assert.deepEqual(r.campus,campusPlayers);assert.equal(r.students,39)
  assert.equal(new Set(ids).size,ids.length);assert(Object.values(varsityRosters).every(l=>l.length<=2))
  for(const id of ids){const p=people.find(p=>p.id===id);assert(p.duty==='student'&&p.age>=18&&p.age<=25)}
  assert(campusPlayers.every(id=>people.find(p=>p.id===id).age>=18&&!ids.includes(id)))
  const home=squad('waterloo-warriors','mens-basketball',true),away=squad('laurier-golden-hawks','mens-basketball',false)
  assert.deepEqual([home.length,home.filter(p=>!p.startsWith('guest/')).length,new Set(home).size],[10,2,10]);assert(away.every(p=>/^guest\/laurier-golden-hawks\/mens-basketball\/\d+$/.test(p)))
  assert.deepEqual(athleteOf(home[0]),{team:'waterloo-warriors',key:'mens-basketball',sport:'basketball'});assert.equal(athleteOf('player'),null)
  for(const p of [...home,...away])for(const k of ['sport/basketball','sport/pace'])assert(skill(p,k)>=75&&skill(p,k)<=95)
  assert(squad('waterloo-warriors','mens-basketball',true,()=>false).every(p=>p.startsWith('guest/')))
  assert(Math.hypot(surfaces.pac.x+339.113,surfaces.pac.z+250.775)<.01)
})
test('every match of the calendar opens and ends, and the quick scores agree with the played ones',()=>{
  const seenRules=new Set()
  for(const rules of ['football-varsity','rugby-varsity','lacrosse-varsity','field-hockey-varsity','hockey-varsity','soccer-varsity','basketball-varsity','volleyball-varsity','baseball-varsity','softball-varsity','tennis-varsity','squash-varsity','swimming-varsity']){
    const r=rulesets.find(r=>r.id===rules),line=k=>({active:Array.from({length:r.players[1]},(_,i)=>k+i),bench:[]}),n=rules==='swimming-varsity'?300:rules==='basketball-varsity'||rules==='volleyball-varsity'?1500:6000
    const begin=gather(r,initial({a:line('a'),b:line('b')},r),0,0);let played=0,fast=0,won=0,first=0
    for(let i=0;i<n;i++){
      const {state:s}=playOn(r,begin,newShifts(),{rng:random(i),until:Infinity,rate:()=>50,home:'a'});assert.equal(s.phase,'final')
      played+=s.score.a+s.score.b;won+=s.winner==='a'
      const q=quick(r,50,50,random(i+1e6));fast+=q.score[0]+q.score[1];first+=q.winner==='a'
      if(q.winner==='draw')assert.equal(q.score[0],q.score[1])
    }
    const expect={football:21.56,rugby:19.6,lacrosse:10,'field-hockey':1.5}[r.sport]
    if(expect){assert(Math.abs(played/n/2/expect-1)<.03,rules+played/n/2);assert(Math.abs(fast/n/2/expect-1)<.03,rules+fast/n/2)}
    assert(Math.abs(played/fast-1)<.03,rules+' '+played/fast);assert(Math.abs(won-first)/n<(n<1000?.12:.045),rules+' '+won/n+' '+first/n);seenRules.add(rules)
  }
  assert(convert(varsity,2026).matches.every(m=>seenRules.has(m.rules)))
})

test('Waterloo versus Toronto stops at the first overtime goal in the scheduled varsity hockey game',t=>{
  const calendar=createCalendar({skill})
  const f=calendar.year(2027).matches.find(m=>m.id==='warriors-9567/2027-01-28')
  assert.equal(f.rules,'hockey-varsity')
  const engine=createRules({now:()=>f.start,skill})
  t.after(()=>engine.stop())
  assert.equal(engine.service.open('test',calendar.def(f)).status,'committed')
  engine.update(.01)
  const script=engine.script(f.id),goals=[]
  for(let i=0;script.at(i);i++){
    const {state,event}=script.at(i)
    if(state.overtime&&event?.kind==='score')goals.push(state)
  }
  assert.equal(goals.length,1)
  const [goal]=goals
  assert.deepEqual(goal.overtime,{a:4,b:4})
  assert.deepEqual(goal.score,{a:4,b:5})
  assert.equal(goal.phase,'final')
  assert.equal(goal.winner,'b')
  assert(goal.clock>0)
})
