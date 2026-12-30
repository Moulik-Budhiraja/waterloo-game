import test from 'node:test'
import assert from 'node:assert/strict'
import {createRules,accepts,distance} from './index.ts'
import {rulesets,valid,dated} from './rulesets.ts'
import {advance,initial,suspend,resume,gather} from './families.ts'
import {figures,part,reading} from './line.ts'
import {formats} from '../localized-text-system/formats.ts'
import {ref,resolve} from '../localized-text-system/index.ts'

const start=Date.parse('2026-06-16T16:00:00Z')
const place={world:'waterloo',x:0,y:10,z:0,yaw:0,length:28,width:15}
const team=(k,n)=>Array.from({length:n},(_,i)=>k+(i+1))
function world(rules='basketball-pickup',n=5,options={}){
  const w={now:start,checkpoints:0,notices:[]}
  w.engine=createRules({now:()=>w.now,saved:options.saved,checkpoint:()=>w.checkpoints++})
  w.service=w.engine.service
  w.service.subscribe('test',e=>w.notices.push(e.type))
  w.def={id:'m',rules,start,place,sides:{a:{name:'Home',players:team('a',n)},b:{name:'Away',players:team('b',options.b??n)}}}
  if(!options.saved)assert.equal(w.service.open('test',w.def).status,'committed')
  w.match=w.service.match('m')
  w.serial=w.match?.snapshot().serials.s??0
  w.feed=(kind,actor,data,instant=w.match.snapshot().instant,target)=>{
    const answer=w.match.event({source:'s',serial:w.serial+1,instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    if(['committed','late','invalid'].includes(answer))w.serial++
    return answer
  }
  w.run=ms=>{for(let left=ms;left>0;left-=20)w.engine.update(Math.min(20,left)/1000)}
  w.s=()=>w.match.snapshot()
  /** Restart, score, and wait until the next restart is allowed. */
  w.point=(side,points)=>{
    if(w.s().phase!=='live')assert.equal(w.feed('restart',(w.s().ball??side)+'1'),'committed')
    assert.equal(w.feed('score',side+'1',{points}),'committed')
    if(w.s().phase!=='final')w.run(2000)
  }
  return w
}
/** Put a league game at a clock and score by playing it there. */
function league(clock,a,b,period=2){
  const w=world('basketball-league')
  w.point('a',2)
  const saved=w.engine.save(),s=saved.matches[0].state
  Object.assign(s,{period,clock,score:{a,b},ball:'a',team:{a:0,b:0}})
  return world('basketball-league',5,{saved})
}

test('every rule row is well formed and every value is confirmed',()=>{
  assert.equal(new Set(rulesets.map(r=>r.id)).size,rulesets.length)
  for(const r of rulesets){
    assert(valid(r),r.id)
    assert(Object.isFrozen(r)&&Object.isFrozen(r.scoring))
  }
  // Every ID in the spec's table.
  assert.deepEqual(rulesets.map(r=>r.id).sort(),('basketball-pickup basketball-3x3 basketball-league basketball-varsity soccer-small soccer-sevens soccer-league '+
    'soccer-varsity hockey-shinny hockey-league hockey-varsity ball-hockey broomball flag-football football-varsity ultimate tube-polo volleyball-league '+
    'volleyball-varsity volleyball-beach volleyball-beach-league tennis pickleball badminton badminton-2027 squash table-tennis roundnet slo-pitch cricket '+
    'curling bowls horseshoes cornhole dodgeball rugby-varsity lacrosse-varsity field-hockey-varsity baseball-varsity softball-varsity '+
    'soccer-youth tennis-varsity squash-varsity footrace swimming-varsity golf bowling routine boxing').split(' ').sort())
  assert.deepEqual(rulesets.filter(r=>r.unconfirmed).map(r=>r.id),[])
  const {service}=createRules({now:()=>start})
  const def={id:'x',rules:'baseball-varsity',start,place,sides:{a:{name:'A',players:[]},b:{name:'B',players:[]}}}
  for(const id of ['nothing'])assert.equal(service.open('t',{...def,rules:id}).status,'invalid')
  assert.equal(dated('badminton',Date.parse('2027-01-03T23:59:59-05:00')),'badminton')
  assert.equal(dated('badminton',Date.parse('2027-01-04T00:00:00-05:00')),'badminton-2027')
})

test('pickup ends at 11 by two, or at 15',()=>{
  const w=world()
  for(let i=0;i<10;i++){w.point('a',1);w.point('b',1)}
  w.point('a',1)
  assert.deepEqual([w.s().score,w.s().phase],[{a:11,b:10},'dead'])
  w.feed('restart','b1');assert.equal(w.s().phase,'live')
  w.point('a',1)
  assert.deepEqual([w.s().score,w.s().phase,w.s().winner],[{a:12,b:10},'final','a'])
  assert.deepEqual(w.service.finals()[0].score,[12,10])
  const v=world()
  for(let i=0;i<14;i++){v.point('a',1);v.point('b',1)}
  assert.deepEqual([v.s().score,v.s().phase],[{a:14,b:14},'dead'])
  v.point('b',1)
  assert.deepEqual([v.s().score,v.s().phase,v.s().winner],[{a:14,b:15},'final','b'])
})

test('a league clock runs through a whistle, except in the last two minutes of a close game',()=>{
  for(const [lead,period,clock,runs] of [[10,2,120000,false],[11,2,120000,true],[10,1,120000,true],[10,2,300000,true],[0,2,30000,false]]){
    const w=league(clock,30+lead,30,period)
    assert.equal(w.feed('restart','a1'),'committed')
    assert.equal(w.feed('out','a1'),'committed')
    w.run(1000)
    assert.equal(w.s().clock,runs?clock-1000:clock,[lead,period,clock].join())
  }
  // It stops by itself on reaching two minutes with the ball dead.
  const w=league(121000,40,30)
  w.feed('restart','a1');w.feed('out','a1');w.run(5000)
  assert.equal(w.s().clock,120000)
  assert.equal(w.feed('restart','b1'),'committed')
  w.run(1000);assert.equal(w.s().clock,119000)
})

test('a foul and a basket at one instant give the points and one free throw in either order',()=>{
  const ends=[['contact','score'],['score','contact']].map(kinds=>{
    const w=league(300000,24,19)
    w.feed('restart','a1');w.run(500)
    for(const k of kinds)assert.equal(k==='score'?w.feed(k,'a1',{points:2}):w.feed(k,'b1',{foul:'common',shooting:true,points:2},undefined,'a1'),'committed')
    const s=w.s()
    assert.deepEqual([s.score,s.throws,s.phase,s.team,s.fouls],[{a:26,b:19},{side:'a',left:1},'dead',{a:0,b:1},{b1:1}])
    assert.equal(w.feed('restart','a1'),'invalid','the throw comes first')
    assert.equal(w.feed('shot','a1',{free:true}),'committed')
    assert.deepEqual([w.s().score.a,w.s().throws],[26,null])
    assert.deepEqual(w.notices.filter(n=>n==='score'||n==='foul').sort(),['foul','score'])
    return {...s,revision:0}
  })
  assert.deepEqual(ends[0],ends[1])
})

test('fouls give the attempt, the bonus from the eleventh, and the ball otherwise',()=>{
  const w=league(600000,10,10,1)
  for(let i=1;i<=11;i++){
    w.feed('restart',w.s().ball+'2');w.feed('touch','a1')
    assert.equal(w.feed('contact','b'+(i%5+1),{foul:'common'},undefined,'a1'),'committed')
    assert.equal(w.feed('restart','a1'),'invalid','ready after three seconds')
    w.run(3000)
    assert.equal(w.s().throws?.left,i>10?2:undefined)
  }
  assert.equal(w.feed('score','a1',{free:true}),'committed')
  assert.equal(w.feed('score','a1',{free:true}),'committed')
  assert.deepEqual([w.s().score.a,w.s().throws,w.s().ball],[12,null,'b'])
  w.run(2000);w.feed('restart','b1')
  w.feed('contact','a1',{foul:'common',shooting:true,points:3},undefined,'b1')
  assert.equal(w.s().throws.left,3)
  const v=league(60000,40,30)
  v.feed('restart','a1');v.feed('contact','b1',{foul:'common'},undefined,'a1')
  assert.equal(v.s().throws.left,2,'last two minutes, ten points apart')
})

test('a shot in the air at the buzzer counts for three seconds, and nothing else does',()=>{
  const at=()=>{const w=league(5000,24,24);w.feed('restart','a1');w.run(4900);return w}
  const w=at()
  w.feed('shot','a1');w.run(200)
  assert.deepEqual([w.s().phase,w.s().clock],['dead',0])
  const revision=w.s().revision
  assert.equal(w.feed('score','b1',{points:2}),'late')
  assert.equal(w.feed('contact','b1',{foul:'common'}),'late')
  assert.equal(w.s().revision,revision)
  w.run(1000)
  assert.equal(w.feed('score','a1',{points:3}),'committed')
  assert.deepEqual([w.s().phase,w.s().score,w.s().winner],['final',{a:27,b:24},'a'])
  const v=at()
  v.feed('shot','a1');v.run(3200)
  assert.deepEqual([v.s().phase,v.s().period,v.s().clock,v.s().begun],['dead',3,120000,false],'a tie goes to two minutes of overtime')
  v.run(9000);assert.equal(v.s().clock,120000,'its clock waits for the restart')
  v.feed('restart','b1');v.run(1000)
  assert.equal(v.feed('score','b1',{points:2}),'committed');v.run(2000)
  assert.equal(v.s().clock,119000,'and stops with the ball')
  v.feed('restart','a1');v.run(119200)
  assert.deepEqual([v.s().phase,v.s().winner],['final','b'])
  // An event dated inside the closed period, or after the final.
  assert.equal(v.feed('score','a1',{points:2}),'late')
})

test('free throws given at the buzzer are still taken',()=>{
  const w=league(1000,24,24)
  w.feed('restart','a1');w.run(1000)
  assert.equal(w.s().clock,0)
  assert.equal(w.feed('contact','b1',{foul:'common',shooting:true,points:2}),'committed','a foul comes before the period end')
  w.run(5000)
  assert.deepEqual([w.s().phase,w.s().throws.left],['dead',2])
  w.feed('shot','a1',{free:true});w.feed('score','a1',{free:true});w.run(40)
  assert.deepEqual([w.s().phase,w.s().score],['final',{a:25,b:24}])
})

test('periods, half time and the shot clock',()=>{
  const w=world('basketball-varsity',7)
  assert.equal(w.s().line.a.bench.length,2)
  w.feed('restart','a1');w.run(23900);assert.equal(w.s().shot,100)
  w.run(200)
  assert.deepEqual([w.s().phase,w.s().ball,w.s().clock],['dead','b',576000],'a violation at 24 seconds')
  w.run(5000);assert.equal(w.s().clock,576000)
  const ball=()=>{for(let i=0;w.s().phase!=='break'&&i<200;i++){
    if(w.s().phase==='dead'){w.run(3000);assert.equal(w.feed('restart',(w.s().ball??'a')+'1'),'committed')}
    w.run(10000);if(w.s().phase==='live')w.feed('touch',(w.s().ball==='a'?'b':'a')+'1')
  }}
  ball()
  assert.deepEqual([w.s().phase,w.s().period],['break',1])
  assert.equal(w.feed('score','a1',{points:2}),'late')
  assert.equal(w.match.substitute('a1','a6'),'committed')
  while(w.s().phase==='break')w.run(1000)
  assert.deepEqual([w.s().period,w.s().clock,w.s().phase],[2,600000,'dead'])
  assert(w.notices.includes('period')&&w.notices.includes('substitution'))
  assert.equal(w.feed('restart','a1'),'invalid','on the bench')
})

test('serials, malformed events and events after the final',()=>{
  const w=world(),e={source:'x',serial:1,instant:0,kind:'restart',actor:'a1'}
  assert.equal(w.match.event({...e,serial:2}),'stale')
  assert.equal(w.match.event(e),'committed')
  assert.equal(w.match.event(e),'duplicate')
  for(const bad of [{...e,serial:2,kind:'dance'},{...e,serial:2,instant:.5},{...e,serial:2,instant:9},{...e,serial:0},null,{...e,serial:2,data:3}])
    assert.equal(w.match.event(bad),'invalid')
  assert.equal(w.match.event({...e,serial:2,kind:'score',data:{points:7}}),'invalid')
  assert.equal(w.match.event({...e,serial:3,kind:'score',actor:'nobody',data:{points:1}}),'invalid')
  assert.deepEqual(w.s().score,{a:0,b:0})
  w.serial=0
  while(w.s().phase!=='final')w.point('a',2)
  const {revision}=w.s()
  w.run(1000)
  assert.equal(w.feed('score','a1',{points:2}),'late')
  assert.equal(w.match.join('z'),'late')
  assert.equal(w.s().revision,revision)
  assert.equal(w.service.open('t',w.def).status,'duplicate')
  assert.equal(w.engine.save().finals.length,1)
  w.engine.stop()
  assert.equal(w.match.event(e),'disposed')
  assert.equal(w.service.open('t',w.def).status,'disposed')
})

test('a live match loses at most ten seconds and comes back dead',()=>{
  const w=league(221000,24,19)
  w.feed('restart','a1')
  const before=w.checkpoints
  w.run(10000);assert.equal(w.checkpoints,before+1)
  w.run(7000)
  const now=w.s(),saved=JSON.parse(JSON.stringify(w.engine.save()))
  assert(accepts(saved))
  const v=world('basketball-league',5,{saved}),s=v.s()
  assert.deepEqual([s.phase,s.score,s.period],['dead',now.score,2])
  assert.equal(s.clock-now.clock,7000)
  v.run(20000);assert.equal(v.s().clock,s.clock,'the clock waits for the restart')
  assert.equal(v.feed('restart','a1'),'committed')
  // A basket is a mark of its own.
  v.run(3000);v.feed('score','a1',{points:3})
  assert.deepEqual(world('basketball-league',5,{saved:v.engine.save()}).s().score,{a:27,b:19})
})

test('a save with an unknown ruleset is kept, taken up by its owner, or settled',()=>{
  const mine={...rulesets.find(r=>r.id==='basketball-league'),id:'youth-basketball',players:[4,4],minimum:3}
  const w=world(undefined,0,{saved:{matches:[],finals:[]}})
  const off=w.service.define('youth',mine)
  assert.throws(()=>w.service.define('youth',mine));assert.throws(()=>w.service.define('x',{id:'bad'}))
  const def={...w.def,rules:mine.id,sides:{a:{name:'A',players:team('a',4)},b:{name:'B',players:team('b',4)}}}
  assert.equal(w.service.open('youth',def).status,'committed')
  w.match=w.service.match('m');w.point('a',2);off()
  const saved=w.engine.save()
  assert(accepts(saved))
  const v=world(undefined,0,{saved})
  assert.equal(v.match,null);assert.deepEqual(v.engine.save(),saved,'nothing is lost while features start')
  v.service.define('youth',mine);assert.equal(v.service.match('m').snapshot().score.a,2)
  const u=world(undefined,0,{saved});u.run(20)
  assert.deepEqual([u.service.finals().length,u.engine.save().matches.length],[0,0],'played again')
  const late=structuredClone(saved);late.matches[0].half=true
  const t=world(undefined,0,{saved:late});t.run(20)
  assert.deepEqual([t.service.finals()[0].score,t.service.finals()[0].phase],[[2,0],'final'])
  for(const bad of [null,{},{matches:[{}],finals:[]},{matches:[],finals:[{id:'x'}]}])assert(!accepts(bad))
})

test('gathering, defaults, leaving and suspension',()=>{
  const make=(b,at,rules='basketball-league')=>{
    const w={now:at},engine=createRules({now:()=>w.now}),def={id:'m',rules,start,place,
      sides:{a:{name:'A',players:team('a',5)},b:{name:'B',players:team('b',b)}}}
    engine.service.open('t',def)
    return Object.assign(w,{engine,match:engine.service.match('m'),to(t){w.now=t;engine.update(.02);return w.match.snapshot()}})
  }
  const w=make(3,start-31*60000)
  assert.equal(w.match.snapshot().phase,'planned')
  assert.equal(w.to(start-30*60000).phase,'gathering')
  assert.equal(w.to(start+599999).phase,'gathering')
  const s=w.to(start+600000)
  assert.deepEqual([s.phase,s.score,s.winner,s.short],['defaulted',{a:1,b:0},'a',['b']])
  const v=make(3,start)
  assert.equal(v.match.join('b9','b'),'committed');assert.equal(v.to(start).phase,'dead')
  assert.equal(v.match.join('b9'),'duplicate')
  assert.equal(v.match.leave('b9','home'),'committed')
  assert.deepEqual([v.match.snapshot().phase,v.match.snapshot().winner],['defaulted','a'])
  // Both short: nobody wins.
  const r=rulesets.find(r=>r.id==='basketball-league'),none=initial({a:{active:[],bench:[]},b:{active:[],bench:[]}})
  const both=gather(r,none,start+600000,start)
  assert.deepEqual([both.phase,both.score,both.winner,both.short],['defaulted',{a:0,b:0},null,['a','b']])
  // A pickup game that falls below two a side has no result.
  const p=world('basketball-pickup',3)
  p.match.leave('a1','x');p.match.leave('a2','x');assert.equal(p.s().phase,'abandoned')

  const l=league(1000,24,19,1);l.feed('restart','a1');l.run(500)
  assert.equal(l.match.suspend('storm'),'committed');l.run(60000)
  assert.deepEqual([l.s().phase,l.s().clock],['suspended',500]);assert.equal(l.match.resume(),'committed')
  assert.deepEqual([l.s().phase,l.s().clock],['dead',500])
  l.match.suspend('storm');l.run(15*60000+20);assert.equal(l.s().phase,'abandoned','the first half is played again')
  const h=league(100,24,19,1);h.feed('restart','a1');h.run(140);assert.equal(h.s().phase,'break')
  h.match.suspend('storm');h.run(15*60000+20)
  assert.deepEqual([h.s().phase,h.s().score,h.s().winner],['final',{a:24,b:19},'a'],'half time stands')
})

test('a tied small game goes to a shootout',()=>{
  const w=world('ball-hockey',4)
  let s={...w.s()};const r=w.service.rules('ball-hockey')
  const {matches:[m]}=w.engine.save();void s
  m.state={...m.state,phase:'dead',clock:20,period:2}
  m.state.begun=false
  const v=world('ball-hockey',4,{saved:{matches:[m],finals:[]}})
  v.feed('restart','a1');v.run(100);assert.equal(v.s().overtime&&v.s().clock,r.overtime.ms)
  v.feed('restart','a1');v.run(r.overtime.ms+40);assert(v.s().shootout)
  for(const [side,made] of [['a',true],['b',false],['a',true]])assert.equal(v.feed('shot',side+'1',{free:true,made}),'committed')
  assert.equal(v.s().phase,'dead');assert.equal(v.feed('shot','a1',{free:true,made:true}),'invalid')
  v.feed('shot','b1',{free:true,made:false})
  assert.deepEqual([v.s().phase,v.s().winner],['final','a'])
})

test('the largest step gives the same match as many small ones',()=>{
  const r=rulesets.find(r=>r.id==='basketball-varsity'),line={active:team('a',5),bench:[]}
  const s={...initial({a:line,b:{active:team('b',5),bench:[]}}),phase:'live',clock:600000,begun:true,shot:24000,ball:'a'}
  let small=s
  for(let t=100;t<=40000;t+=100)small=advance(r,small,t).state
  assert.deepEqual(advance(r,s,40000).state,small)
  assert.equal(suspend({...s,phase:'final'}),'late');assert.equal(resume(s),'invalid')
})

test('places, nearness and saved size',()=>{
  const court={...place,x:727.26,z:444.91,yaw:.526}
  assert.equal(distance(court,727.26,444.91),0)
  assert(Math.abs(distance(court,731.528,452.261)-1)<.001,'the sideline view is a metre outside')
  const w=world()
  assert.equal(w.service.near('waterloo',0,10,32,25).length,1);assert.equal(w.service.near('waterloo',0,10,32.6,25).length,0)
  assert.equal(w.service.near('moon',0,10,0,25).length,0)
  const finals=Array.from({length:3000},(_,i)=>({id:'warriors-'+i+'-2026-11-20',rules:'basketball-varsity',start,at:start+i,phase:'final',
    score:[70,68],names:['Waterloo Warriors','Laurier Golden Hawks'],winner:'a'}))
  const v=world(undefined,0,{saved:{matches:[],finals}}),kept=v.engine.save()
  assert(JSON.stringify({version:1,data:kept}).length<=256000);assert(kept.finals.length>=1000)
  assert.equal(kept.finals.at(-1).id,'warriors-2999-2026-11-20')
})

test('the score line names the period in both languages',()=>{
  assert.deepEqual([221000,220001,1,0].map(figures),['3:41','3:41','0:01','0:00'])
  const w=league(221000,24,19),say=(s,lang)=>{
    const r=reading({ref},w.service.rules(s.rules),s)
    return [resolve(r.name,lang).text,resolve(r.value,lang).text]
  }
  assert.deepEqual(say(w.s(),'en-CA'),['2nd half · 3:41','24–19'])
  assert.deepEqual(say(w.s(),'fr-CA'),['MT2 · 3:41','24–19'])
  assert.deepEqual(say({...w.s(),overtime:{a:0,b:0},clock:59000},'fr-CA'),['Prol. · 0:59','24–19'])
  const p=world()
  assert.deepEqual([say(p.s(),'en-CA'),say(p.s(),'fr-CA')],[['To 11','0–0'],['Jusqu’à 11','0–0']])
  assert.equal(part(w.service.rules('basketball-varsity'),{...w.s(),period:3}),'quarter3')
  assert(formats('fr-CA'))
})

test('sports notices keep delivery order when listeners change during a callback',()=>{
  const {service,def,engine}=world(),seen=[]
  const record=name=>e=>seen.push(e.match+'/'+name)
  const second=record('second'),later=record('later')
  service.subscribe('first',e=>{
    seen.push(e.match+'/first')
    if(e.match!=='outer')return
    remove()
    service.subscribe('first',record('next'))
    service.subscribe('other',later)
    service.subscribe('other',later)
    replace()
    service.subscribe('last',record('replacement'))
    service.open('test',{...def,id:'nested'})
  })
  const remove=service.subscribe('first',record('removed'))
  service.subscribe('first',second)
  service.subscribe('other',record('other'))
  const replace=service.subscribe('last',record('old'))
  assert.equal(service.open('test',{...def,id:'outer'}).status,'committed')
  assert.deepEqual(seen,[
    'outer/first','outer/second','outer/other','outer/later',
    'nested/first','nested/second','nested/next','nested/other','nested/later','nested/replacement'
  ])
  engine.stop()
})

test('varsity hockey keeps three skaters and a goalie through overtime joins, shifts and reload',()=>{
  const w=world('hockey-varsity',7)
  for(let period=1;period<=3;period++){
    assert.equal(w.s().period,period)
    assert.equal(w.s().line.a.active.length,6)
    assert.equal(w.feed('restart','a1'),'committed')
    w.run(1200020)
  }
  assert.equal(w.s().period,4)
  assert.equal(w.s().clock,420000)
  for(const k of ['a','b'])assert.deepEqual(w.s().line[k],{active:team(k,4),bench:[k+'5',k+'6',k+'7']})
  assert.equal(w.match.join('player','a'),'committed')
  assert(w.s().line.a.bench.includes('player'))
  const v=world('hockey-varsity',7,{saved:w.engine.save()})
  v.engine.officials('m',()=>[],{here:()=>true,energy:()=>1,beside:()=>true})
  assert.equal(v.feed('restart','a1'),'committed')
  v.run(200)
  assert.equal(v.match.substitute('a1','player'),'committed')
  v.run(200)
  assert(v.s().line.a.active.includes('player'))
  for(const k of ['a','b'])assert.equal(v.s().line[k].active.length,4)
})

for(const [rules,n,touchdown,other,worth] of [
  ['flag-football',5,6,2,1],['football-varsity',12,6,3,2],['rugby-varsity',15,5,3,2]
])test(rules+' permits one conversion after a touchdown or try and none after another score',()=>{
  const w=world(rules,n)
  const convert=(side='a')=>w.feed('score',side+'1',{points:worth,convert:true})
  assert.equal(w.feed('restart','a1'),'committed')
  assert.equal(w.feed('score','a1',{points:touchdown}),'committed')
  assert.equal(convert('b'),'invalid')
  assert.equal(convert(),'committed')
  assert.equal(convert(),'invalid')
  assert.equal(w.s().score.a,touchdown+worth)
  w.run(2000)
  assert.equal(w.feed('restart','b1'),'committed')
  assert.equal(w.feed('score','a1',{points:other}),'committed')
  assert.equal(convert(),'invalid')
  assert.equal(w.s().score.a,touchdown+worth+other)
})

test('a saved flag football conversion survives once, and a restart gives it up',()=>{
  const w=world('flag-football')
  assert.equal(w.feed('restart','a1'),'committed')
  assert.equal(w.feed('score','a1',{points:1}),'invalid')
  assert.equal(w.feed('score','a1',{points:6}),'committed')
  const saved=w.engine.save()
  assert(accepts(saved))
  const v=world('flag-football',5,{saved})
  assert.equal(v.feed('score','a2',{points:2,convert:true}),'committed')
  assert.equal(v.s().score.a,8)
  const again=world('flag-football',5,{saved:v.engine.save()})
  assert.equal(again.feed('score','a1',{points:1,convert:true}),'invalid')
  w.run(2000)
  assert.equal(w.feed('restart','b1'),'committed')
  assert.equal(w.feed('out','a1'),'committed')
  assert.equal(w.feed('score','a1',{points:2,convert:true}),'invalid')
})

test('restoring six-a-side varsity overtime benches the extra skaters without replaying regulation',()=>{
  const saved=world('hockey-varsity',7).engine.save(),row=saved.matches[0]
  row.state={...row.state,phase:'dead',period:4,clock:287310,score:{a:4,b:4},overtime:{a:4,b:4}}
  const w=world('hockey-varsity',7,{saved})
  for(const k of ['a','b'])assert.deepEqual(w.s().line[k],{active:team(k,4),bench:[k+'5',k+'6',k+'7']})
  assert.deepEqual([w.s().clock,w.s().period,w.s().score],[287310,4,{a:4,b:4}])
  const again=w.engine.save()
  assert.deepEqual(again.matches[0].def.sides,row.def.sides)
  assert.deepEqual(world('hockey-varsity',7,{saved:again}).s().line,w.s().line)
  assert.equal(w.feed('restart','a1'),'committed')
  assert.equal(w.feed('score','a6',{points:1}),'invalid')
})
