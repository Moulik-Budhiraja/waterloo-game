// One worked example for each of the 63 items that depend on this one. None of them is built, so a few lines here stand in for each.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {accepts,createRules} from './index.ts'
import {rulesets} from './rulesets.ts'
import {createCalendar} from './fixtures.ts'
import {grounds} from './grounds.ts'
import {placeFor} from './surfaces.ts'
import {createQueue,fresh} from './queue.ts'
import {skillOf} from './skills.ts'
import {campusPlayers} from './rosters.ts'
import {varsity} from '../events-calendar/varsity.ts'

const min=60000,hour=60*min,noon=Date.parse('2026-09-17T12:00:00-04:00'),over=s=>['final','defaulted','abandoned'].includes(s.phase),other=k=>k==='a'?'b':'a'
const people=(k,n)=>Array.from({length:n},(_,i)=>k+(i+1)),row=id=>rulesets.find(r=>r.id===id)
const skill=(p,k)=>skillOf({get:()=>undefined},p,k),calendar=createCalendar({skill,rows:varsity})
/** The rules as the game has them, with the map's own surfaces. */
function world(now=noon,saved){
  const w={now,notices:[],moves:[],count:0},engine=createRules({now:()=>w.now,saved,skill,calendar,pool:campusPlayers,surfaces:grounds}),{service}=engine
  service.subscribe('t',e=>w.notices.push({...e,phase:service.match(e.match)?.snapshot().phase}))
  Object.assign(w,{engine,service,
    /** The world goes on, or skips to an instant. */
    to(at,frames=200){w.now=at;for(let i=0;i<frames;i++)engine.update(.02)},
    place(id,sport){const s=service.surfaces().find(s=>s.id===id);assert(s,'a surface '+id);return placeFor(s,sport)},
    /** A sport's own bodies and ball, which only write down what they are told. */
    draws(owner,sport){
      const log=w.moves=[]
      return service.drive(owner,sport,{start:s=>log.push(['start',s.match.snapshot().id]),restart:m=>log.push(['restart',m.snapshot().id]),
        perform:t=>log.push(['perform',t.person,t.act]),stop:id=>log.push(['stop',id]),clear:()=>log.push(['clear'])})
    },
    open(owner,rules,at,o={}){
      const r=service.rules(rules),id=owner+'/'+ ++w.count,n=o.n??r.players[1]
      const def={id,rules,start:o.start??w.now,place:typeof at==='string'?w.place(at,r.sport):at,sides:o.sides??{a:{name:'Home',players:people('a',n)},b:{name:'Away',players:people('b',n)}},...(o.background?{background:o.background}:{})}
      const {status}=service.open(owner,def)
      if(o.refused){assert.equal(status,'invalid');return}
      assert.equal(status,'committed',rules+' at '+(at.id??at));return hand(w,id)
    },
    /** A match that goes on by itself, drawn by its sport from the start and over in the end. */
    alone(owner,rules,at,o={}){
      const {sport}=service.rules(rules),off=w.draws(owner,sport),m=w.open(owner,rules,at,{background:'neutral',...o}),{drivers}=engine
      w.to(m.s().start+500,30);assert(drivers.start(engine.stage(m.id),m.s()))
      for(let i=0;i<140&&!over(m.s());i++){w.to(w.now+(i<20?1000:2*min),1);drivers.update()}
      const s=m.s(),f=service.finals().find(f=>f.id===m.id);assert.equal(s.phase,'final',rules);assert.deepEqual([f.score,f.winner],[[s.score.a,s.score.b],s.winner])
      assert(w.moves.some(l=>l[0]==='perform'),'the driver hears where people go');off();assert.deepEqual(w.moves.slice(-2).map(l=>l[0]),['stop','clear'])
      return m
    }
  })
  return w
}
/** A match that somebody else's scene feeds. */
function hand(w,id){
  const match=w.service.match(id),h={id,match,s:()=>match.snapshot(),serial:0,over:()=>over(match.snapshot())}
  h.feed=(kind,actor,data,target)=>{
    const answer=match.event({source:'item',serial:h.serial+1,instant:h.s().instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    if(['committed','late','invalid'].includes(answer))h.serial++
    return answer
  }
  h.do=(...e)=>assert.equal(h.feed(...e),'committed',JSON.stringify(e)+h.s().phase)
  h.run=ms=>{for(let left=ms;left>0;left-=20){w.now+=20;w.engine.update(Math.min(20,left)/1000)}}
  h.start=(by,data)=>{
    if(h.s().phase==='break')h.run(h.s().clock+20)
    if(h.s().phase!=='dead')return
    if(h.s().ready>h.s().instant)h.run(h.s().ready-h.s().instant)
    h.do('restart',typeof by==='function'?by():by??(h.s().ball??'a')+'1',data)
  }
  h.point=(side,times=1,data)=>{for(let i=0;i<times&&!h.over();i++){h.start();h.do('score',side+'1',data)}}
  h.end=(side,points)=>{h.start();h.do('finish',side+'1',{points})}
  return h
}
/** A place that only exists once its item has built it: before and afterwards no match opens there. */
function built(w,owner,id,name,sport,rules,length,width,play,room){
  const place={world:'waterloo',x:9000,y:0,z:9000,yaw:.3,length,width},far=()=>w.open(owner,rules,place,{refused:true})
  assert.equal(w.service.near('waterloo',9000,0,9000,5).length,0);far()
  const off=w.service.ground(owner,{id,name,owner:'City of Waterloo',sports:[sport],fittings:'lines',...(room?{room}:{}),place})
  assert.throws(()=>w.service.ground(owner,{id,name,owner:'City',sports:[sport],fittings:'lines',place}))
  assert.equal(w.service.surfaces({sport}).filter(s=>s.id===id).length,1);const result=play(id);off();far()
  assert.equal(w.service.surfaces().some(s=>s.id===id),false)
  return result
}
/** Rules of its own for as long as its item lives. */
function rules(w,owner,id,like,change,play){
  const {id:_,...base}=row(like),off=w.service.define(owner,{...base,id,...change});assert.throws(()=>w.service.define('somebody else',{...base,id,...change}))
  const result=play(id);off();assert.equal(w.service.rules(id),null)
  return result
}
/** A race of heats, with a false start, somebody put out, and places by time. */
function race(owner,sport,par,name,o={}){
  const w=world();return built(w,owner,o.at??'course',name,sport,'footrace',400,60,at=>rules(w,owner,sport+'-race','footrace',{sport,players:[1,8],race:{events:o.heats??2,points:[3,2,1],par}},id=>{
    const m=w.open(owner,id,at,{n:3}),field=['a1','a2','a3','b1','b2','b3']
    m.start('a1',{field:['a1','a2','b1','b2']});m.do('out','b2',{early:true});assert.equal(m.s().extra.gone.b2,'early');m.start('a1',{field:['a1','a2','b1']})
    if(o.flag){m.do('out','a2');assert(m.s().extra.gone.a2)}else m.do('finish','a2',{ms:par+300})
    m.do('finish','a1',{ms:par});m.do('finish','b1',{ms:par+100})
    for(let i=1;i<(o.heats??2);i++){m.start('a1',{field:i%2?['a3','b3']:field});for(const [n,p] of (i%2?['a3','b3']:field).entries())m.do('finish',p,{ms:par+n*50})}
    assert(m.over());assert.equal(m.s().winner,'a');return m
  }))
}
/** Turns that are scored one by one, for whoever has the most or the fewest. */
function cards(owner,sport,at,turns,low,o={}){
  const w=world(),go=at=>rules(w,owner,sport+'-round','golf',{sport,turns,low,players:[1,4]},id=>{
    const m=w.open(owner,id,at,{n:o.n??1});m.start()
    for(let i=0;i<turns;i++)for(const k of ['a','b'])for(let p=1;p<=(o.n??1);p++)m.do('card',k+p,{points:k==='a'?low?3:9:low?4:7})
    assert(m.over());assert.equal(m.s().winner,'a');return m
  })
  return o.name?built(w,owner,at,o.name,sport,'golf',o.length??120,o.width??40,go,o.room):go(at)
}
/** A league that somebody else's games fill, week after week. */
const teams=(n,size=0)=>Array.from({length:n},(_,i)=>({id:'t'+(i+1),name:'Team '+(i+1),players:Array.from({length:size},(_,p)=>`guest/t${i+1}/x/${p+1}`)}))
/** A home game of a school from its calendar, watched from its start to its end. */
function watched(sport,home,surface){
  const f=calendar.year(2026).matches.find(m=>m.sport===sport&&m.home===home&&m.counts&&m.date>'2026-09-20'),w=world(f.start-30*min)
  w.to(f.start-30*min);const m=hand(w,f.id),s=m.s(),land=w.service.surfaces().find(s=>s.id===surface)
  assert(w.engine.service.near('waterloo',land.place.x,land.place.y,land.place.z,5).some(m=>m.snapshot().id===f.id));assert.equal(s.phase==='planned'||s.phase==='gathering',true)
  for(let i=0;i<200&&!m.over();i++)w.to(w.now+min,1)
  const all=w.notices.filter(n=>n.match===f.id),scores=all.filter(n=>n.type==='score'),breaks=all.filter(n=>n.type==='period')
  assert(m.over());assert(scores.length>0,'play-by-play');assert(breaks.length>0,'time for a half-time show');assert.equal(all.at(-1).type==='final'||all.some(n=>n.type==='final'),true)
  const table=w.service.table(`oua/${sport}/2026`),mine=table.find(r=>r.team===home);assert(mine.played>0);assert.equal(w.service.results(f.start,w.now,{team:home,sport}).some(r=>r.id===f.id),true)
  return {w,m,f}
}
/** A home of its own with a scoreboard and a league. */
function club(owner,id,name,sport,ruleset,o={}){
  const w=world(Date.parse((o.first??'2026-09-24')+'T00:00:00-04:00')-24*hour)
  built(w,owner,id,name,sport,ruleset,o.length??61,o.width??26,at=>{
    const place=w.place(at,sport),list=teams(o.teams??4,row(ruleset).players[1]),first=o.first??'2026-09-24'
    assert.equal(w.service.league(owner,{id:'club',rules:ruleset,first,teams:list,places:[place],minutes:o.minutes??[1140,1150],...(o.league??{})}).status,'committed')
    const g=w.service.schedule('club');w.to(g[0].start+20*min);const m=hand(w,g[0].id);assert.equal(m.s().names.a,list.find(t=>t.id===g[0].a).name);assert.equal(m.s().phase!=='planned',true)
    w.to(g.at(-1).start+60*24*hour,1500);assert.equal(w.service.table('club').filter(r=>r.champion).length,1);
    const saved=JSON.parse(JSON.stringify(w.engine.save()));assert(accepts(saved));assert.deepEqual(world(w.now,saved).service.table('club'),w.service.table('club'));o.then?.(w,list)
  },o.room)
}

const hooks={
  'sport-pickup-basketball'(){
    // The next group waits, somebody who comes is queued, the fouled person calls it, and the winners stay.
    const w=world(),off=w.draws('b','basketball'),queue=createQueue(fresh(),()=>50);for(const p of ['c1','c2','c3'])queue.join(p)
    w.engine.host({join:(m,p)=>queue.join(p),leave:(m,p)=>queue.leave(p),next:()=>queue.next()})
    const m=w.open('b','basketball-pickup','park-basketball',{n:3});m.start();assert.equal(m.match.join('late'),'queued');assert.equal(queue.ahead('late'),3)
    m.do('contact','b1',{speed:4,shooting:true,points:2},'a1');assert(['committed','disputed'].includes(m.match.call('a1','b1','foul')))
    m.start();m.point('a',11,{points:1});assert(m.over());assert.equal(m.s().score.a,11);assert(queue.finish({a:people('a',3),b:people('b',3)},'a').stays);const next=queue.pick();assert(next.b.includes('a1'));off()
  },
  'sport-soccer'(){
    const w=world(),m=w.alone('s','soccer-small','park-soccer-2');assert.equal(m.s().sport,'soccer')
    // Pickup by its own rules, on the Village Green.
    rules(w,'s','soccer-pickup','soccer-small',{organised:false,players:[3,7],minimum:2,periods:undefined,shootout:undefined,target:5},id=>{const p=w.open('s',id,'village-green',{n:4});p.point('b',5);assert.equal(p.s().winner,'b')})
  },
  'sport-shinny-hockey'(){
    // Sticks at centre ice: whoever is there is dealt into two sides, and a small group changes while play goes on.
    const w=world(),sticks=people('p',12).map((p,i)=>[(i*7)%12,p]).sort((a,b)=>a[0]-b[0]).map(([,p])=>p)
    const m=w.open('h','hockey-shinny','icefield',{sides:{a:{name:'Light',players:sticks.slice(0,6)},b:{name:'Dark',players:sticks.slice(6)}}});m.start(sticks[0])
    for(let i=0;i<7;i++){m.start(m.s().line[m.s().ball??'a'].active[0]);m.do('score',sticks[0])}assert.equal(m.s().winner,'a');w.alone('h','hockey-league','icefield')
  },
  'sport-ball-hockey'(){
    const w=world();built(w,'bh','a-street','A street','ball-hockey','ball-hockey',30,8,at=>rules(w,'bh','ball-hockey-street','ball-hockey',{organised:false,players:[2,4],minimum:2,periods:undefined,overtime:undefined,shootout:undefined,fouls:undefined,target:5},id=>{
      // "Car!" It takes as long as it takes, and the score is the same afterwards.
      const m=w.open('bh',id,at,{n:3});m.point('a',2);m.start();assert.equal(m.match.suspend('car'),'committed');m.run(20*min);assert.equal(m.s().phase,'suspended');assert.equal(m.match.resume(),'committed');assert.deepEqual(m.s().score,{a:2,b:0});m.point('a',3);assert(m.over())
    }));w.alone('bh','ball-hockey','wmrc-arena')
  },
  'sport-broomball'(){const w=world();w.alone('br','broomball','icefield')},
  'sport-ultimate-frisbee'(){
    const w=world(),m=w.alone('u','ultimate','playing-field-4'),{captains}=m.s();assert(captains.a&&captains.b)
    const before=m.s().spirit.b;assert.equal(m.match.rate(captains.a,0),'committed');assert(m.s().spirit.b<before);assert.equal(m.match.rate(captains.a,2),'committed');assert(m.s().spirit.b>before-1e-9)
  },
  'sport-beach-volleyball'(){
    const w=world(),m=w.open('v','volleyball-beach','campus-sand-3');m.point('a',42);assert.deepEqual([m.s().phase,m.s().score],['final',{a:2,b:0}]);w.alone('v','volleyball-league','pac-main')
  },
  'sport-tennis'(){
    const w=world(),m=w.open('t','tennis','park-tennis-3',{n:1});for(let i=0;i<48;i++)m.point('a');assert.deepEqual([m.s().phase,m.s().score],['final',{a:2,b:0}])
    // A ladder moves a winner up from the results.
    const ladder=['b1','a1'];for(const f of w.service.finals())if(f.winner==='a')ladder.reverse();assert.deepEqual(ladder,['a1','b1']);w.alone('t','tennis','tennis-club-2',{n:2})
  },
  'sport-pickleball'(){
    // Paddles are stacked, and the next four take the court.
    const w=world(),stack=people('p',8);for(let game=0;game<2;game++){
      const on=stack.splice(0,4),m=w.open('p','pickleball','wmrc-badminton-1',{sides:{a:{name:'One',players:on.slice(0,2)},b:{name:'Two',players:on.slice(2)}}})
      m.start(on[0]);while(!m.over()){const k=m.s().ball;m.do('score',m.s().line.a.active[0]);if(!m.over())m.start(m.s().line[m.s().ball].active[0])}
      assert.equal(m.s().score.a,11);stack.push(...on)
    }assert.deepEqual(stack,people('p',8))
  },
  'sport-badminton-squash'(){
    const w=world(),m=w.open('b','badminton','pac-badminton-2',{n:1});m.point('a',42);assert.equal(m.s().score.a,2);const q=w.open('b','squash','pac-squash-1');q.point('b',33);assert.equal(q.s().score.b,3);w.alone('b','squash','pac-squash-2')
  },
  'sport-roundnet-cornhole'(){
    const w=world(),r=w.open('l','roundnet','village-green');r.point('a',21);assert.equal(r.s().score.a,21)
    const c=w.open('l','cornhole','village-green',{n:1});c.start();c.do('finish','a1',{pieces:[['a',3],['a',1],['b',3]]});assert.deepEqual(c.s().score,{a:1,b:0});for(let i=0;i<5;i++)c.end('a',4);assert(c.over());w.alone('l','bowls','luther-bocce-1',{n:1})
  },
  'sport-esports'(){
    // Eight players in a bracket: each round takes the winners of the last.
    const w=world();rules(w,'e','esports-match','squash',{sport:'esports',sets:{best:3,to:1,margin:1}},id=>{
      let left=people('p',8);while(left.length>1){const on=[];for(let i=0;i<left.length;i+=2){
        const m=w.open('e',id,'pac-esports',{sides:{a:{name:left[i],players:[left[i]]},b:{name:left[i+1],players:[left[i+1]]}}});while(!m.over()){m.start(()=>m.s().line[m.s().ball??'a'].active[0]);m.do('score',left[i+1])}on.push(m.s().names[m.s().winner])}left=on}
      assert.deepEqual(left,['p8']);assert.equal(w.service.finals().length,7)
    })
  },
  'sport-slow-pitch'(){const w=world(),m=w.alone('sp','slo-pitch','park-diamond-3');assert(m.s().extra.kind==='innings')},
  'sport-cricket'(){const w=world(),m=w.alone('c','cricket','park-cricket');assert(m.s().score.a+m.s().score.b>50)},
  'sport-curling'(){const w=world(),m=w.open('cu','curling','granite-3');m.start('b1');m.do('piece','b1');m.start();m.do('finish','a1',{pieces:[['a',.2],['a',.9],['b',1.1]]});assert.deepEqual(m.s().score,{a:2,b:0});w.alone('cu','curling','granite-4')},
  'sport-horseshoes-lawn-bowling'(){
    const w=world(),m=w.open('hl','bowls','luther-bocce-2',{n:1});for(let i=0;i<6;i++)m.end('a',4);assert(m.over());built(w,'hl','pits','Horseshoe pits','horseshoes','horseshoes',15,3,at=>{const h=w.open('hl','horseshoes',at,{n:1});for(let i=0;i<4;i++)h.end('b',6);assert.equal(h.s().winner,'b')})
  },
  'sport-dodgeball'(){
    // An argument about a hit goes to the official, who does not change it.
    const w=world(),m=w.open('d','dodgeball','cif-gym-3');m.start();m.do('out','b1');m.do('caught','b2',undefined,'a1');assert.deepEqual([m.s().extra.in.a.includes('a1'),m.s().extra.in.b.includes('b1')],[false,true])
    const said=m.match.argue('a1');assert(['heard','technical','out','ignored'].includes(said));assert.equal(m.s().extra.in.a.includes('a1'),false);w.alone('d','dodgeball','cif-gym-2')
  },
  'sport-golf'(){const m=cards('g','golf','grey-silo',18,true,{name:'Grey Silo',length:300,width:200,n:2});assert.equal(m.s().score.a<m.s().score.b||m.s().winner==='a',true)},
  'sport-disc-golf'(){cards('dg','disc-golf','north-campus-discs',18,true,{name:'North campus disc golf',length:300,width:200})},
  'sport-mini-golf'(){cards('mg','mini-golf','mini-golf',18,true,{name:'Mini golf'})},
  'sport-bowling'(){cards('bo','five-pin','lanes',10,false,{name:'Bowling lanes',room:['BOWL',1],n:4})},
  'sport-axe-throwing'(){cards('ax','axe-throwing','axe-lanes',5,false,{name:'Axe lanes',room:['AXE',1]})},
  'sport-ice-fishing'(){cards('if','ice-fishing','the-ice',1,false,{name:'Safe ice'})},
  'sport-rock-climbing'(){cards('cl','climbing','climbing-wall',4,false,{name:'Climbing wall',room:['WALL',1]})},
  'sport-yoga'(){
    // A class opens no match. Only a contest does.
    const w=world(),lawn=w.place('village-green','yoga');assert.equal(w.service.near('waterloo',lawn.x,lawn.y,lawn.z,20).length,0);cards('y','yoga','village-green',1,false)
  },
  'sport-gym-workouts'(){cards('gw','weightlifting','cif-gym-1',3,false)},
  'sport-public-skating'(){const w=world();assert.equal(w.service.surfaces({sport:'skating'}).length,2);cards('ps','skating','icefield',1,false)},
  'sport-skateboarding'(){cards('sk','skateboarding','w-skatepark',2,false)},
  'sport-parkour'(){race('pk','parkour',45000,'A line over the walls')},
  'sport-running'(){const w=world(),m=w.alone('r','footrace','waterloo-collegiate-track',{n:4});assert(Object.keys(m.s().extra.times).length>0);race('r','running',900000,'Columbia Lake loop',{heats:1})},
  'sport-cycling'(){race('cy','cycling',600000,'Iron Horse Trail segment',{heats:1})},
  'sport-bmx-pump-track'(){race('bmx','bmx',30000,'Pump track',{heats:4})},
  'sport-swimming-lanes'(){
    const w=world(),m=w.open('sw','swimming-varsity','pac-pool',{n:8}),field=['a1','a2','b1','b2'];for(let i=0;i<17;i++){m.start('a1',{field});for(const [n,p] of field.entries())m.do('finish',p,{ms:60000+n})}
    assert.deepEqual(m.s().score,{a:17*13,b:17*5});w.alone('sw','swimming-varsity','pac-pool')
  },
  'sport-open-water-swimming'(){race('ow','open-water',300000,'Out to the buoys',{heats:1})},
  'sport-paddling'(){race('pa','paddling',240000,'Reservoir course')},
  'sport-dragon-boat'(){race('db','dragon-boat',130000,'Festival course',{heats:3})},
  'sport-triathlon'(){race('tr','triathlon',3600000,'Laurel Creek triathlon',{heats:1})},
  'sport-cross-country-skiing'(){race('xc','skiing',900000,'Groomed trail',{heats:1})},
  'sport-tobogganing'(){race('to','tobogganing',20000,'Sledding hill',{heats:3})},
  'sport-kart-racing'(){race('ka','karting',62000,'Kartway',{flag:true})},
  'sport-martial-arts-boxing'(){
    const w=world();built(w,'ma','ring','Boxing ring','boxing','boxing',6.1,6.1,at=>{const m=w.open('ma','boxing',at);for(let i=0;i<3;i++){m.start();m.run(180020);m.do('card','a1',{marks:[[10,9],[10,9],[10,9],[9,10],[10,9]]})}assert.deepEqual([m.s().phase,m.s().winner],['final','a'])})
  },
  'sport-intramurals'(){
    // The champions get a shirt when the final has its mark.
    const w=world(),{service}=w;assert.equal(service.league('im',{id:'autumn',rules:'soccer-small',first:'2026-09-24'}).status,'committed');const shirts=[]
    service.subscribe('im',e=>{if(e.type==='final'){const f=service.finals().find(f=>f.id===e.match);if(f?.title)shirts.push(f.names[f.winner==='a'?0:1])}})
    w.to(service.schedule('autumn')[0].start+10*min);const first=hand(w,service.schedule('autumn')[0].id);w.to(first.s().start+80*min);const {captains}=first.s();assert.equal(first.match.rate(captains.b,1),'committed')
    w.to(Date.parse('2026-11-22T00:00:00-05:00'),800);assert.equal(shirts.length,1);assert.equal(service.table('autumn').find(r=>r.champion).name,shirts[0])
  },
  'sport-rec-leagues'(){club('rl','budd-park','Budd Park field','soccer','soccer-league',{length:100,width:60,teams:6,minutes:[1080,1140,1200],then:(w,list)=>assert(list.some(t=>t.id===w.service.table('club')[0].team))})},
  'job-sports-referee'(){
    const w=world(),m=w.open('league','basketball-league','pac-main',{n:7}),u=w.service.officiate('job',m.id);assert(u);m.start();m.do('contact','b2',{speed:3,shooting:true,points:2},'a1')
    const {status,call}=u.call('b2','foul');assert.equal(status,'committed');assert.equal(u.truth(call),null);assert.equal(u.caution('b3'),'committed');assert.equal(u.file().status,'invalid');for(const p of people('b',4))m.match.leave(p,'tired');assert(m.over())
    assert.equal(u.truth(call),true);assert.deepEqual(u.file(),{status:'committed',right:1,wrong:0,missed:0})
  },
  'sport-watch-warriors-football'(){const {m}=watched('football','waterloo-warriors','warrior-field');assert.equal(m.s().sport,'football')},
  'sport-watch-warriors-hockey'(){watched('mens-ice-hockey','waterloo-warriors','icefield')},
  'sport-watch-warriors-basketball'(){watched('womens-basketball','waterloo-warriors','pac-main');watched('mens-volleyball','waterloo-warriors','pac-main')},
  'sport-watch-laurier-football'(){watched('football','laurier-golden-hawks','university-stadium')},
  'sport-watch-kitchener-rangers'(){club('ra','dom-cardillo-arena','Dom Cardillo Arena','hockey','hockey-varsity',{room:['AUD',1],league:{cycles:2,every:3}})},
  'sport-watch-junior-hockey'(){
    const w=world(),place=w.place('wmrc-arena','hockey');assert.equal(w.service.league('jr',{id:'junior',rules:'hockey-varsity',first:'2026-09-24',teams:teams(4,8),places:[place],minutes:[1140,1290]}).status,'committed')
    const [g]=w.service.schedule('junior');w.to(g.start+hour);assert(w.service.near('waterloo',place.x,place.y,place.z,1).some(m=>m.snapshot().id===g.id))
  },
  'sport-watch-kids-games'(){const w=world();rules(w,'k','soccer-kids','soccer-youth',{players:[7,7],minimum:5,periods:{count:2,ms:20*min,clock:'running'}},id=>{const m=w.alone('k',id,'park-soccer-3');assert.equal(m.s().line.a.active.length,7)})},
  'sport-watch-kitchener-panthers'(){
    // Nine teams that each play 48 games, and five of them in the playoffs. How many teams there are is chosen.
    club('pa','jack-couch-park','Jack Couch Park','baseball','baseball-varsity',{first:'2026-05-14',length:110,width:110,teams:9,minutes:[840,870,900,930],league:{cycles:6,every:2,playoffs:'five'},then(w){
      const all=w.service.schedule('club'),table=w.service.table('club'),stage=s=>all.filter(g=>g.stage===s);assert.equal(all.length,216+4);assert(table.every(r=>r.played===48))
      const [first]=stage('first'),semi=stage('semi');assert.deepEqual([first.a,first.b],[table[3].team,table[4].team]);assert.equal(semi.length,2);assert.equal(semi[0].a,table[0].team);assert([first.a,first.b].includes(semi[0].b));assert.deepEqual([semi[1].a,semi[1].b],[table[1].team,table[2].team])
    }})
  },
  'sport-watch-kw-titans'(){club('ti','aud-floor','The Aud floor','basketball','basketball-varsity',{length:28.65,width:15.24,room:['AUD',1],league:{every:4}})},
  'laurier-athletic-complex'(){const w=world();w.alone('lac','lacrosse-varsity','alumni-field');club('lac','laurier-gym','Laurier Athletic Complex gym','basketball','basketball-varsity',{room:['AC',1]})},
  'university-stadium-laurier'(){const w=world(),m=w.alone('us','football-varsity','university-stadium');assert.equal(typeof m.s().period,'number')},
  'waterloo-memorial-recreation-complex'(){const w=world();for(const [r,s] of [['hockey-varsity','wmrc-arena'],['basketball-league','wmrc-gym']]){const m=w.alone('rc',r,s);assert(m.s().score.a+m.s().score.b>=0)}},
  'waterloo-park-sports-fields'(){const w=world();for(const [r,s] of [['softball-varsity','park-diamond-1'],['cricket','park-cricket'],['soccer-league','park-soccer-1']])w.alone('wp',r,s)},
  'albert-mccormick-community-centre'(){club('am','mccormick-arena','Albert McCormick arena','hockey','hockey-league',{room:['AMCC',1]})},
  'rim-park-manulife-sportsplex'(){club('rp','rim-pad-1','RIM Park ice pad 1','hockey','hockey-league',{room:['RIM',1]});club('rp','rim-field-house','RIM Park field house','soccer','soccer-small',{length:60,width:35,room:['RIM',1]})},
  'rim-park-grounds'(){club('rg','rim-diamond-1','RIM Park diamond 1','slo-pitch','slo-pitch',{length:90,width:90,minutes:[1080,1170]})},
  'bechtel-park'(){club('bp','bechtel-diamond','Bechtel Park diamond','baseball','baseball-varsity',{length:110,width:110,minutes:[840,1080]});club('bp','soccer-dome','Soccer dome','soccer','soccer-league',{length:100,width:60,room:['DOME',1]})},
  'waterloo-collegiate-institute'(){const w=world();w.alone('wci','footrace','waterloo-collegiate-track',{n:4});w.alone('wci','tennis','waterloo-collegiate-tennis-court-1',{n:1});club('wci','wci-gym','Waterloo Collegiate gym','volleyball','volleyball-league',{length:18,width:9,room:['WCI',1]})},
  'kitchener-memorial-auditorium'(){club('aud','kinsmen-pad','Kinsmen pad','hockey','hockey-league',{room:['AUD',1]})}
}
test('26: the 63 examples are for exactly those items of the wishlist that depend on this one',()=>{
  const wanted=['activities-and-quests','city-landmarks'].flatMap(f=>JSON.parse(fs.readFileSync(new URL(`../../../design/wishlist/${f}.json`,import.meta.url))).filter(i=>i.deps?.includes('sports-rules')).map(i=>i.id))
  assert.equal(wanted.length,63);assert.deepEqual(Object.keys(hooks).sort(),wanted.sort())
})
for(const [id,example] of Object.entries(hooks))test('26: '+id,example)
