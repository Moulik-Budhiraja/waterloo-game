import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {accepts,createRules} from './index.ts'
import {auditSurfaces,campusPlace,createCalendar,intramural,intramurals,placeOf,surfaces as varsityPlaces} from './fixtures.ts'
import {grounds,leftOut} from './grounds.ts'
import {createSurfaces,on,placeFor,surface,validSurface} from './surfaces.ts'
import {rulesets} from './rulesets.ts'
import {skillOf} from './skills.ts'
import {campusPlayers} from './rosters.ts'
import {varsity} from '../events-calendar/varsity.ts'
import {surfaces as derive,print} from '../../../tools/things/sports-rules/surfaces.mjs'

const areas=JSON.parse(fs.readFileSync(new URL('../../../public/assets/campus.json',import.meta.url))).areas
const noon=Date.parse('2026-09-17T12:00:00-04:00'),day=86400000,skill=(p,k)=>skillOf({get:()=>undefined},p,k)
const calendar=createCalendar({skill,rows:varsity}),quiet=createCalendar({skill,rows:[]})
function world(o={}){
  const w={now:o.now??noon,saves:0},make=saved=>createRules({now:()=>w.now,skill,calendar:o.calendar??quiet,pool:campusPlayers,surfaces:grounds,saved,checkpoint:()=>{w.saves++;return true}})
  return Object.assign(w,{make,engine:make(o.saved),to(at,frames=700){w.now=at;for(let i=0;i<frames;i++)w.engine.update(.05)}})
}
const sides={a:{name:'A',players:['a1','a2','a3','a4','a5']},b:{name:'B',players:['b1','b2','b3','b4','b5']}}

test('26: the rows are what the map gives now, and every pitch of the map has one or a reason why not',()=>{
  const all=derive(areas);assert.equal(fs.readFileSync(new URL('./grounds.ts',import.meta.url),'utf8'),print(all),'run node tools/things/sports-rules/surfaces.mjs')
  assert.equal(grounds.length,108);assert.equal(new Set(grounds.map(g=>g.id)).size,108);assert.equal(new Set(grounds.map(g=>g.name)).size,108)
  for(const g of grounds)assert(validSurface(g)&&g.place.length>=g.place.width*.9&&g.place.width>1||['diamond','pool'].some(k=>g.id.includes(k)),g.id)
  const pitches=areas.filter(a=>a.type==='pitch'&&a.sport),land=createSurfaces();let covered=0
  for(const a of pitches){
    const x=a.p.reduce((n,p)=>n+p[0],0)/a.p.length,z=a.p.reduce((n,p)=>n+p[1],0)/a.p.length
    if(grounds.some(g=>!g.room&&on(g,{world:'waterloo',x,y:g.place.y,z})))covered++
  }
  assert(covered+leftOut.length>=pitches.length,`${covered} and ${leftOut.length} of ${pitches.length}`)
  for(const g of grounds)assert(land.under(g.place).some(s=>s.id===g.id))
})
test('26: the audit has a row for every place that the coverage names, and lists the grounds that are not on the map',()=>{
  const has=(id,...sports)=>{const s=surface(id);for(const k of sports)assert(s.sports.includes(k),id+' '+k)}
  has('pac-main','basketball','volleyball');has('pac-small','basketball','badminton');has('park-basketball','basketball');for(const i of [1,2,3])has('park-soccer-'+i,'soccer');for(const i of [1,2,3,4])has('park-diamond-'+i,'slo-pitch','baseball')
  for(let i=1;i<7;i++)has('park-tennis-'+i,'tennis');has('park-cricket','cricket');has('icefield','hockey');has('warrior-field','football','soccer');has('wmrc-arena','hockey');has('wmrc-gym','basketball')
  for(const id of ['e7','mkv','rev','pavilion'])has(id+'-table-tennis','table-tennis');for(let i=1;i<6;i++)has('campus-sand-'+i,'beach-volleyball');for(const id of ['luther-bocce-1','luther-bocce-2'])has(id,'bocce');for(const id of ['luther-shuffle-1','luther-shuffle-2'])has(id,'shuffleboard')
  const a=auditSurfaces();assert.equal(a.surfaces,108);assert.equal(a.left.length,23);assert(a.sports.basketball===19&&a.sports.tennis===24,JSON.stringify(a.sports))
  assert.deepEqual(a.venues.map(v=>v.venue),['Athletic Complex Gym, Waterloo','Bechtel Park, Waterloo','Greystone Racquet Club - Waterloo','Hillside Park (Upper), Waterloo','Jack Couch Park'])
  // Every other home game of both schools is on a surface that has its sport, and so are the campus leagues.
  const land=createSurfaces()
  for(const m of calendar.year(2026).matches){const p=placeOf(m.venue,m.rules);if(p.world==='waterloo')assert(land.under(p).some(s=>s.sports.includes(rulesets.find(r=>r.id===m.rules).sport)),m.venue+' '+m.sport)}
  for(const sport of new Set(rulesets.filter(r=>r.organised).map(r=>r.sport)))assert(land.under(campusPlace(sport)).length,sport)
  for(const p of Object.values(varsityPlaces))assert(land.under(p).length)
})
test('26: a place without a row opens no match and no league, and one that an item adds does while it is there',()=>{
  const {service}=world().engine,at=(x,o={})=>service.open('t',{id:'m'+x,rules:'basketball-league',start:noon,sides,place:{world:'waterloo',x,y:0,z:5000,yaw:0,length:28,width:15,...o}}).status
  assert.equal(at(5000),'invalid');assert.equal(at(5001,{world:'elsewhere'}),'committed')
  const {place:p}=surface('park-basketball');assert.equal(at(1,{...p}),'committed');assert.equal(at(2,{...p,y:p.y+4}),'invalid','another floor');assert.equal(at(3,{...p,x:p.x+30}),'invalid')
  const row={id:'rim-park-1',name:'RIM Park field 1',owner:'City of Waterloo',sports:['soccer'],fittings:'goals',place:{world:'waterloo',x:5000,y:0,z:5000,yaw:0,length:100,width:60}}
  const off=service.ground('rim-park-grounds',row);assert.equal(at(5000),'committed');assert.equal(service.surfaces({sport:'soccer'}).some(s=>s.id==='rim-park-1'),true)
  for(const bad of [row,{...row,id:'Bad Id'},{...row,id:'x',place:{...row.place,length:0}},{...row,id:'x',extra:1},null])assert.throws(()=>service.ground('t',bad));assert.throws(()=>service.ground('',{...row,id:'y'}))
  const league={id:'l',rules:'soccer-league',first:'2026-09-24',places:[row.place]};assert.equal(service.league('t',league).status,'committed')
  off();off();assert.equal(at(5002),'invalid');assert.equal(service.league('t',{...league,id:'m'}).status,'invalid');assert.equal(service.surfaces().length,108)
})
test('26: a league whose ground is gone goes on somewhere nobody can see',()=>{
  const w=world(),{service}=w.engine,place={world:'waterloo',x:5000,y:0,z:5000,yaw:0,length:100,width:60}
  const off=service.ground('t',{id:'dome',name:'Dome',owner:'City',sports:['soccer'],fittings:'goals',place});service.league('t',{id:'l',rules:'soccer-league',first:'2026-09-24',places:[place]});off()
  const [g]=service.schedule('l');w.to(g.start+60000);assert.equal(service.match(g.id).snapshot().place.world,'elsewhere');w.to(noon+75*day);assert.equal(service.table('l').filter(r=>r.champion).length,1)
})
test('26: all 17 intramurals of the autumn run on their surfaces to a champion, and one of them changes its sport every week',()=>{
  assert.equal(intramurals.length,17);assert.equal(new Set(intramurals.map(i=>i.name)).size,17);let bytes=0
  for(const [i,{name}] of intramurals.entries()){
    const w=world(),{service}=w.engine,id='im-'+i,def=intramural(name,id,'2026-09-24');assert.deepEqual(service.league('intramurals',def),{status:'committed',id},name)
    const all=service.schedule(id);assert.equal(all.length,21,name);w.to(all[0].start+5*60000)
    const s=service.match(all[0].id).snapshot();assert.equal(s.place.world,'waterloo',name);assert(service.surfaces({sport:s.sport}).some(r=>on(r,s.place)),name+' is on a surface for '+s.sport)
    w.to(noon+75*day);const rows=service.table(id);assert.equal(rows.filter(r=>r.champion).length,1,name);assert(rows.every(r=>r.played===6),name)
    if(name==='Multi-Sport'){
      const played=new Map(service.finals().map(f=>[f.id,f.rules]));for(const g of all)assert.equal(played.get(g.id),['dodgeball','volleyball-league','basketball-league'][(g.round-1)%3]);assert.equal(played.get(id+'/final'),'dodgeball')
    }
    const saved=w.engine.save();assert(accepts(saved));bytes=Math.max(bytes,JSON.stringify(saved).length);assert.deepEqual(w.make(JSON.parse(JSON.stringify(saved))).service.table(id),rows)
  }
  // All of them together fit into the save.
  const w=world(),{service}=w.engine;for(const [i,{name}] of intramurals.entries())assert.equal(service.league('intramurals',intramural(name,'im-'+i,'2026-09-24')).status,'committed',name)
  w.to(noon+75*day,3000);for(const i of intramurals.keys())assert.equal(service.table('im-'+i).filter(r=>r.champion).length,1);const size=new TextEncoder().encode(JSON.stringify(w.engine.save())).length;assert(size<=256000,size+' bytes')
  assert.equal(service.league('t',{...intramural('Multi-Sport','x','2027-01-07'),rotation:['basketball-pickup']}).status,'invalid');assert.equal(service.league('t',{...intramural('Multi-Sport','x','2027-01-07'),rotation:[]}).status,'invalid')
})
test('26: a drawn final goes to the team that did better in the season',()=>{
  const w=world(),{service}=w.engine,teams=['A','B','C','D'].map(id=>({id,name:id,players:[]}));service.league('t',{id:'l',rules:'flag-football',first:'2026-09-24',teams})
  const enter=(stage,score)=>{for(const g of service.schedule('l').filter(g=>g.stage===stage))assert.equal(service.report('t','l',{game:g.id,score:score(g)}),'committed')},best=g=>g.a<g.b?[7,0]:[0,7]
  enter('round',best);assert.deepEqual(service.table('l').map(r=>r.team),['A','B','C','D']);enter('semi',g=>g.a==='A'||g.b==='A'?g.a==='A'?[0,7]:[7,0]:best(g));const final=service.schedule('l').at(-1);assert.deepEqual([final.a,final.b].sort(),['B','D'])
  enter('final',()=>[6,6]);assert.deepEqual(service.table('l').filter(r=>r.champion).map(r=>r.team),['B'])
})
test('26: a game smaller than its surface is in the middle of it, or at the home plate of a diamond',()=>{
  const gym=surface('pac-main').place,net=placeFor(surface('pac-main'),'volleyball');assert.deepEqual([net.x,net.z,net.length,net.width],[gym.x,gym.z,18,9]);assert.equal(placeFor(surface('park-half-court'),'basketball').length,9.438)
  const d=surface('park-diamond-3'),p=placeFor(d,'slo-pitch'),home=({x,z,yaw,length})=>[x-length/2*Math.cos(yaw),z+length/2*Math.sin(yaw)],[a,b]=[home(p),home(d.place)]
  assert(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9);assert(Math.hypot(b[0]-768.786,b[1]-193.8)<.1,JSON.stringify(b));assert.deepEqual([p.length,p.width],[45.7,45.7])
})
test('26: seven a side needs five, has no offside and settles a level game with penalties',()=>{
  const r=rulesets.find(r=>r.id==='soccer-sevens');assert.deepEqual([r.players,r.minimum,r.periods.count,r.periods.ms,r.offside,r.shootout],[[7,7],5,2,1200000,undefined,5])
})
test('27: a skipped day with 40 games, one background game and a save with 1,200 finals stay inside their limits',()=>{
  const low=(n,fn)=>{const all=Array.from({length:n},fn).sort((a,b)=>a-b);return all[Math.floor(n/4)]}
  const spent=low(5,()=>{
    const w=world();for(let i=0;i<40;i++)assert.equal(w.engine.service.open('t',{id:'g'+i,rules:['basketball-league','hockey-league','soccer-league','volleyball-league'][i%4],start:noon+hourly(i),background:'neutral',
      place:placeFor(surface('warrior-field'),'soccer'),sides:Object.fromEntries(['a','b'].map(k=>[k,{name:k,players:Array.from({length:12},(_,p)=>`${k}${i}-${p}`)}]))}).status,'committed')
    w.engine.update(.05);w.now=noon+day;const t=performance.now();w.engine.update(.05);const ms=performance.now()-t;assert.equal(w.engine.service.finals().length,40);return ms
  })
  if(process.env.SHOW)console.log('a skipped day with 40 games',spent.toFixed(1),'ms')
  assert(spent<=100,spent+' ms for a day')
  const finals=Array.from({length:1200},(_,i)=>({id:'league-'+i+'/2026-10-01',rules:'basketball-league',start:noon-i*1000,at:noon,phase:'final',score:[68,61],names:['Waterloo Warriors','Golden Hawks'],winner:'a',spirit:[8,8]}))
  const w=world({saved:{matches:[],finals}}),saved=w.engine.save(),size=new TextEncoder().encode(JSON.stringify(saved)).length;if(process.env.SHOW)console.log(saved.finals.length,'finals',size,'bytes');assert.equal(saved.finals.length,1200);assert(size<=256000,size+' bytes')
})
const hourly=i=>(i%20)*3600000
