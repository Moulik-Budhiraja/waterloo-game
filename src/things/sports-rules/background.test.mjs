import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {basketball} from '../../park-plan.ts'
import {random} from '../../geo.ts'
import {accepts,createRules} from './index.ts'
import {newShifts} from './bench.ts'
import {divide,modelled,playOn} from './model.ts'
import {gather,initial} from './families.ts'
import {rulesets} from './rulesets.ts'
import {createWatch,judgesFor,range} from './watch.ts'

const start=Date.parse('2027-01-22T20:00:00-05:00'),byId=id=>rulesets.find(r=>r.id===id)
const c=Math.cos(basketball.yaw),s=Math.sin(basketball.yaw)
const at=(u,v)=>({x:basketball.x+u*c+v*s,z:basketball.z-u*s+v*c})
const place={world:'waterloo',x:basketball.x,y:0,z:basketball.z,yaw:basketball.yaw,length:basketball.length,width:basketball.width}
const guests=(team,n)=>Array.from({length:n},(_,i)=>`guest/${team}/mens-basketball/${i+1}`)
const def=(extra={})=>({id:'warriors-9472/2027-01-22',rules:'basketball-varsity',start,place,background:'a',
  sides:{a:{name:'Waterloo Warriors',players:guests('waterloo-warriors',9)},b:{name:'Ontario Tech Ridgebacks',players:guests('ontario-tech-ridgebacks',9)}},...extra})
/** An engine, its clock and a match, with nobody near. */
function unseen(options={}){
  const w={now:options.now??start-3600000,saves:0},{skill}=options
  const engine=createRules({now:()=>w.now,saved:options.saved,skill,checkpoint:()=>w.saves++})
  if(!options.saved)assert.equal(engine.service.open('t',def(options.def)).status,'committed')
  const id=options.def?.id??def().id,match=engine.service.match(id)
  return Object.assign(w,{engine,match,id,snap:()=>match.snapshot(),to(ms,dt=.05){w.now=start+ms;engine.update(dt);return match.snapshot()}})
}
/** The same match drawn on flat ground, with the player wherever a test puts them. */
function seen(options={}){
  const w=unseen(options),player={x:0,y:0,z:0,heading:0},said=[],state={travelling:false,down:false}
  const residents={get:()=>undefined,alias(){},loadIdentity:async()=>null}
  const ctx={player,scene:new T.Scene(),signal:{aborted:false},ground:{at:()=>0},avatar:{body:{controlled:true}},city:{},
    physics:{move:(x,z,y,dx,dz)=>[x+dx,z+dz],blocked:()=>false,vehicles:{blocked:()=>false}},
    people:{uniforms:new Map(),guidance:new Map(),encounters:{active:new Map()},outfit:()=>({}),appearance:()=>({scale:1}),hold:null}}
  const view={open:true,visit:undefined},watch=createWatch(ctx,w.engine,residents,{now:()=>w.now,say:e=>said.push(e),storm:()=>false,status:()=>state,sees:()=>view.open,visit:v=>{view.visit=v}})
  return Object.assign(w,{ctx,watch,view,said,state,go(u,v){Object.assign(player,at(u,v))},game:()=>watch.games.get(w.id),
    step(seconds,each){for(let i=0;i<Math.round(seconds*20);i++){w.now+=50;w.engine.update(.05);watch.update(.05);if(each?.())return (i+1)*.05}return seconds}})
}
const facts=({score,fouls,phase,period,clock,line,team})=>({score,fouls,phase,period,clock,line,team})

test('a scripted game records new participants even when the same lineup is edited in place',()=>{
  const w=unseen({def:{id:'replacement',rules:'baseball-varsity'}})
  w.to(0)
  const script=w.engine.script(w.id)
  w.to(script.at(3).at)
  const {active}=script.at(0).state.line.a
  active[0]='p0001'
  w.to(script.at(2).at)
  active[0]='p0002'
  w.to(24*3600000)
  const [row]=w.engine.owed()
  assert.deepEqual(row.a,['p0001','p0002'])
  assert.deepEqual(row.full,[])
  assert.equal(w.engine.save().due[0],row)
  assert.throws(()=>row.a.pop(),TypeError)
  w.engine.stop()
})

test('a forecast preserves every pitch, play, substitution, clock and draw of the dice',()=>{
  const baseball=byId('baseball-varsity'),fixed={...baseball,id:'cbl-varsity',innings:{count:9,runner:false}}
  for(const r of [baseball,fixed,byId('slo-pitch'),byId('softball-varsity'),byId('cricket'),byId('basketball-varsity')]){
    const side=k=>({active:Array.from({length:r.players[1]},(_,i)=>k+i),bench:[k+'-reserve']})
    const from=gather(r,initial({a:side('a'),b:side('b')},r),0,0)
    const shifts={since:{a:12500,b:4000},on:{a1:97}}
    const rate=p=>p.endsWith('reserve')?p[0]==='a'?1:99:p[0]==='a'?63:50
    const compare=(seed,state=from,options={})=>{
      function play(forecast){
        const steps=[],rolls=[],next=random(seed),rng=()=>{const v=next();rolls.push(v);return v}
        const end=playOn(r,state,shifts,{rng,until:Infinity,rate,home:'a',steps,forecast,...options})
        return {end,steps,rolls}
      }
      const expected=play(false)
      assert.deepEqual(play(true),expected,r.id+' '+seed)
      assert.deepEqual(shifts,{since:{a:12500,b:4000},on:{a1:97}})
      return expected
    }
    // A home win, an away win, extra innings and mercy rules all occur among these scripts.
    for(const seed of [0,1,3,9,10,15,28])compare(seed)
    const {steps}=compare(2)
    const stopped=steps.find(x=>x.state.phase==='dead'&&x.state.begun)
    if(stopped)compare(3,stopped.state)
    compare(3,from,{until:500000})
    compare(3,from,{before:'a-reserve'})
    if(r===baseball){
      compare(3,{...from,extra:{...from.extra,bases:[]}})
      compare(3,{...from,line:{a:from.line.a,b:from.line.a}})
    }
  }
})

test('a match validates both rosters together and owns its copy of the sides and place',()=>{
  const w=createRules({now:()=>start})
  const open=d=>w.service.open('t',d).status
  for(const bad of [d=>d.sides.a.players.push(d.sides.a.players[0]),d=>d.sides.a.players.push(d.sides.b.players[0]),
    d=>d.sides.b.players.push(' '),d=>d.sides.a.players=guests('team',52)]){
    const d=def()
    bad(d)
    assert.equal(open(d),'invalid')
  }
  const d=structuredClone(def())
  assert.equal(open(d),'committed')
  d.place.x++;d.sides.a.name='Changed';d.sides.b.players[0]='replacement'
  assert.equal(open(def()),'duplicate')
  const snap=w.service.match(d.id).snapshot()
  assert.equal(snap.place.x,place.x)
  assert.equal(snap.names.a,def().sides.a.name)
  assert.equal(snap.line.b.active[0],def().sides.b.players[0])
  w.stop()
})

test('possessions fill a period exactly and stay between 9.34 and 24 seconds',()=>{
  for(let i=0;i<300;i++){
    const all=divide(600000,random(i))
    assert.equal(all.length,36);assert.equal(all.reduce((a,b)=>a+b),600000);assert(all.every(n=>Number.isInteger(n)&&n>=9340&&n<=24000))
  }
  for(const ms of [1,900,9000,24000,24001,30000,47000])assert.equal(divide(ms,random(ms)).reduce((a,b)=>a+b),ms)
})
test('a varsity game takes 95 minutes of the world, with 72 possessions a side and breaks of 2, 15 and 2 minutes',()=>{
  const r=byId('basketball-varsity'),line=k=>({active:[1,2,3,4,5].map(n=>k+n),bench:[6,7,8].map(n=>k+n)})
  let games=0
  for(let i=0;i<40;i++){
    const steps=[],end=playOn(r,gather(r,initial({a:line('a'),b:line('b')}),0,0),newShifts(),{rng:random(i),until:Infinity,rate:()=>60,home:'a',steps})
    assert.equal(end.state.phase,'final')
    const rests=steps.filter(x=>x.state.phase==='break'&&!x.event).map(x=>x.at)
    assert.deepEqual(rests.map(t=>Math.abs(t-[1140000,2400000,4440000][rests.indexOf(t)])<12000),[true,true,true],JSON.stringify(rests))
    const starts={a:0,b:0};for(const x of steps)if(x.event?.kind==='restart'&&!x.state.overtime)starts[x.event.actor[0]]++
    assert.deepEqual(starts,{a:72,b:72})
    if(!end.state.overtime){games++;assert(Math.abs(end.state.at-5700000)<12000,String(end.state.at))}
    // Every step follows from the one before it, and nobody plays who is not on the court.
    steps.reduce((t,x)=>{assert(x.at>=t);return x.at},0)
    for(const x of steps)if(x.event&&x.event.kind!=='contact')assert([...x.state.line.a.active,...x.state.line.b.active].includes(x.event.actor))
  }
  assert(games>30)
})
test('acceptance 16: whoever arrives late finds the same score, fouls and scorers',()=>{
  const late=3642000,all=[]
  const first=unseen(),kept=[]
  first.engine.service.subscribe('t',e=>kept.push(e.type))
  for(let ms=-600000;ms<=late;ms+=50)first.to(ms)
  const one=first.snap(),two=unseen().to(late),three=unseen({now:start+late-1}).to(late)
  assert.deepEqual(facts(two),facts(one));assert.deepEqual(facts(three),facts(one))
  // 7:00 is left in the third period, give or take the possession under way.
  assert.equal(one.period,3);assert(Math.abs(one.clock-420000)<14000,String(one.clock))
  assert(one.score.a+one.score.b>60);assert(kept.includes('score')&&kept.includes('foul')&&kept.includes('period'))
  assert.equal(one.instant,late)
  const end=first.to(6600000),other=unseen().to(6600000)
  assert.equal(end.phase,'final');assert.deepEqual(facts(end),facts(other))
  const [f]=first.engine.service.finals();assert.equal(f.at-start,end.instant);all.push(f)
  assert.equal(first.engine.service.finals().length,1)
  assert.notDeepEqual(unseen({def:{id:'warriors-9473/2027-01-23'}}).to(6600000).score,end.score)
})
test('a saved match comes back as it was, without its list of events',()=>{
  const w=unseen();w.to(3000000);const now=w.snap(),saved=structuredClone(w.engine.save())
  assert(accepts(saved));assert.equal(saved.matches.length,1);assert(JSON.stringify(saved).length<2600,String(JSON.stringify(saved).length))
  const back=unseen({saved,now:start+3000000});back.engine.update(.05)
  assert.deepEqual(facts(back.snap()),facts(now));assert.deepEqual(facts(back.to(6600000)),facts(w.to(6600000)))
  for(const list of [{},{from:-1,world:start,rates:saved.matches[0].list.rates},{...saved.matches[0].list,rates:{a:[1],b:[]}},7])
    assert.equal(accepts({...saved,matches:[{...saved.matches[0],list}]}),false)
  assert.equal(accepts({...saved,matches:[{...saved.matches[0],def:{...def(),background:'c'}}]}),false)
})
test('after a skip over several games the results are in the order in which they ended',()=>{
  const w=unseen(),open=(id,later)=>assert.equal(w.engine.service.open('t',def({id,start:start+later})).status,'committed')
  open('z',-1800000);open('b',0);open('a',0);w.to(20*3600000)
  const f=w.engine.service.finals();assert.equal(f.length,4)
  assert.deepEqual(f.map(x=>x.at),[...f.map(x=>x.at)].sort((a,b)=>a-b));assert.equal(f[0].id,'z');assert(f.every(x=>x.phase==='final'))
  w.to(21*3600000);assert.equal(w.engine.service.finals().length,4)
})
test('only an organised game of a sport with a model can go on by itself, and it takes nobody else\'s word',()=>{
  const w=unseen(),open=rules=>w.engine.service.open('t',def({id:rules,rules})).status
  assert.deepEqual(['basketball-pickup','hockey-shinny','ultimate','tennis','soccer-league','hockey-league'].map(open),['invalid','invalid','committed','committed','committed','committed'])
  assert(rulesets.every(r=>!r.organised||modelled(r)))
  w.to(60000)
  assert.equal(w.match.event({source:'page',serial:1,instant:w.snap().instant,kind:'score',actor:w.snap().line.a.active[0],data:{points:2}}),'invalid')
  assert.equal(w.match.event({source:'page',serial:1,instant:w.snap().instant,kind:'touch',actor:w.snap().line.a.active[0]}),'invalid','the serial is still free')
})
test('home sides win about as often as they do in the sources',()=>{
  const n=6000,share=(id,home,rate=()=>50)=>{
    const r=byId(id),line=k=>({active:Array.from({length:r.players[1]},(_,i)=>k+i),bench:[]});let won=0,drawn=0,points=0
    for(let i=0;i<n;i++){const {state}=playOn(r,gather(r,initial({a:line('a'),b:line('b')}),0,0),newShifts(),{rng:random(i*7+1),until:Infinity,rate,home});if(state.winner==='a')won++;if(state.winner==='draw')drawn++;points+=state.score.a+state.score.b}
    return {won:won/(n-drawn),points:points/n/2}
  }
  const b=share('basketball-varsity','a'),none=share('basketball-varsity',null),h=share('hockey-varsity','a'),f=share('soccer-varsity','a')
  assert(Math.abs(b.won-.64)<.03&&Math.abs(none.won-.5)<.03&&Math.abs(none.points-68.4)<.6,JSON.stringify([b,none]))
  assert(Math.abs(h.won-.595)<.03&&Math.abs(f.won-.683)<.03,JSON.stringify([h,f]))
  assert(share('basketball-varsity',null,p=>p[0]==='a'?60:50).won>.68,'the better side wins more')
})
test('a listed game is drawn when the player comes within sight, and the ball drops when the list says',()=>{
  const w=seen();w.go(0,200);w.step(1);w.now=start+3642000-100;w.step(.2);assert.equal(w.game(),undefined)
  w.go(0,range.near+20);w.step(.5);assert.equal(w.game(),undefined)
  w.view.open=false;w.go(0,40);w.step(.5);assert.equal(w.game(),undefined,'behind a wall')
  w.view.open=true;w.step(.3);assert(w.game())
  const {field}=w.game().court,{line}=w.snap()
  assert.equal(field.officials.length,3);assert.equal(field.bodies.length,18)
  assert(field.bodies.filter(b=>!b.waits).every(b=>[...line.a.active,...line.b.active].includes(b.id)))
  // They stand where the game has them, and not on top of each other.
  const all=[...field.bodies,...field.officials]
  for(const a of all)for(const b of all)assert(a===b||Math.hypot(a.u-b.u,a.v-b.v)>.6)
  const alone=unseen();let least=9,rims=[],scores=0,off=w.engine.service.subscribe('t',e=>{if(e.type==='score')scores++})
  w.step(700,()=>{
    for(const [i,a] of field.bodies.entries())for(const b of field.bodies.slice(i+1))least=Math.min(least,Math.hypot(a.u-b.u,a.v-b.v))
  })
  off();rims=field.marks.filter(m=>m.kind==='rim')
  const good=rims.filter(m=>Math.abs(m.off)<=250),cast=rims.filter(m=>m.cast===m.actor),made=rims.filter(m=>m.made)
  if(process.env.SHOW)console.log({least,rims:rims.length,good:good.length,cast:cast.length,made:made.length,scores,worst:Math.max(...rims.map(m=>Math.abs(m.off)))})
  assert(least>=.449);assert(rims.length>15)
  assert.equal(good.length,rims.length);assert.equal(made.length,scores,'every basket on the score line is seen')
  assert(cast.length/rims.length>.9,cast.length+' of '+rims.length)
  assert.deepEqual(facts(alone.to(w.now-start)),facts(w.snap()),'being watched changes nothing')
})
test('acceptance 18: the player joins half way, plays by hand and leaves, and the rest is made from there',()=>{
  const sides={a:{name:'A',players:guests('a',7)},b:{name:'B',players:['player',...guests('b',7)]}}
  const options={def:{id:'park',rules:'basketball-league',background:'neutral',sides}}
  const w=seen(options),same=seen(options),half=1500000
  for(const x of [w,same]){x.go(0,200);x.step(.1);x.now=start+half;x.step(.1);assert(!x.snap().line.b.active.includes('player')&&!x.snap().line.b.bench.includes('player'))}
  const before=w.snap();assert.deepEqual(facts(before),facts(same.snap()));assert(before.score.a+before.score.b>30)
  assert(w.engine.script('park'))
  w.go(6,8.5);w.step(.6);assert(w.game());assert.equal(w.engine.script('park'),null,'people decide now');assert(w.snap().line.b.bench.includes('player'))
  assert.deepEqual(w.snap().score,before.score)
  // Somebody makes room at the next whistle, and the player scores.
  w.step(200,()=>w.snap().phase==='dead');assert.equal(w.match.substitute(w.snap().line.b.active[0],'player'),'committed')
  w.step(60,()=>w.snap().phase==='live');const mine=w.snap(),serial=(mine.serials.page??0)+1
  assert.equal(w.match.event({source:'page',serial,instant:mine.instant,kind:'score',actor:'player',data:{points:2}}),'committed')
  assert.equal(w.snap().score.b,mine.score.b+2)
  const kept=w.snap().score
  w.go(0,40);w.step(12,()=>!!w.engine.script('park'));assert(w.engine.script('park'));assert(!w.snap().line.b.bench.includes('player'))
  const left=w.snap();assert(left.score.a>=kept.a&&left.score.b>=kept.b)
  const saved=structuredClone(w.engine.save()),again=unseen({...options,saved,now:w.now})
  w.go(0,400);w.step(1);assert.equal(w.game(),undefined)
  w.now=start+3*3600000;w.step(.1);again.to(3*3600000)
  assert.equal(w.snap().phase,'final');assert(w.snap().score.a>=left.score.a&&w.snap().score.b>=left.score.b)
  assert.deepEqual(w.snap().score,again.snap().score,'the same after a reload')
  assert.equal(w.engine.service.finals().filter(f=>f.id==='park').length,1);assert.equal(w.ctx.people.guidance.size,0);assert.equal(w.ctx.people.uniforms.size,0)
})
test('a player on the court at the start plays from the first restart',()=>{
  const sides={a:{name:'A',players:guests('a',7)},b:{name:'B',players:['player',...guests('b',7)]}}
  const w=seen({now:start-1000,def:{id:'park',rules:'basketball-league',background:'neutral',sides}});w.go(0,3);w.step(3)
  assert.equal(w.engine.script('park'),null);assert(w.snap().line.b.active.includes('player'));assert.equal(w.snap().phase,'dead')
})
test('a storm stops a listed game, and the rest is made again once it is over',()=>{
  const w=unseen();w.to(1000000);const {score}=w.snap()
  assert.equal(w.match.suspend('storm'),'committed');assert.equal(w.engine.script(w.id),null)
  for(let i=0;i<100;i++)w.to(1000000+i*50)
  assert.equal(w.snap().phase,'suspended');assert.equal(w.match.resume(),'committed');w.to(1010000);assert(w.engine.script(w.id));assert.deepEqual(w.snap().score,score)
  assert.equal(w.to(8000000).phase,'final')
})
test('a listed game is not drawn over a game that is still going on there',()=>{
  const w=seen(),off=w.engine.officials('other',()=>[]);w.go(0,20)
  assert.equal(w.engine.service.open('t',{...def({id:'other',rules:'basketball-pickup',sides:{a:{name:'a',players:['x','y']},b:{name:'b',players:['z','q']}},start:start-1}),background:undefined}).status,'invalid')
  const {background,...plain}=def({id:'other',rules:'basketball-pickup',sides:{a:{name:'a',players:['x','y']},b:{name:'b',players:['z','q']}},start:start-1})
  assert.equal(w.engine.service.open('t',plain).status,'committed');w.now=start;w.step(1);assert.equal(w.game(),undefined)
  for(const p of ['x','y'])w.engine.service.match('other').leave(p,'left')
  off();w.step(1);assert(w.game())
})
test('officials of a varsity game are three, and of a league game two',()=>{
  assert.deepEqual(['basketball-varsity','basketball-league','basketball-3x3'].map(rules=>judgesFor({id:'x',rules}).length),[3,2,1])
})
test('whoever is listed for a shot seconds after the player arrives already has the ball',()=>{
  let shots=0
  for(const k of [14,19,26,28,44]){
    const w=seen();w.go(0,20);w.now=start+(600+k*61.7)*1000-50;w.step(5)
    const one=w.game().court.field.marks.find(m=>m.kind==='rim')
    assert.equal(one?.actor,one?.cast,'arriving at '+k);shots+=!!one
  }
  assert(shots>=4)
})

test('overlapping contests follow a changed timeline and break ties by match ID',()=>{
  let now=start+3
  const w=createRules({now:()=>now}),seen=[],times={}
  const games=['b','a','b'].map(id=>({id,start}))
  w.service.bindCompetition('league',{
    owns:()=>true,canonical:id=>id,due:()=>games.splice(0),definition:id=>def({id}),
    recorded:()=>undefined,archive:()=>[],inputs(){},receipt(){},
    profile:id=>({timeline:(_,steps)=>times[id]=steps.map((_,i)=>i+1)}),
    reached(id,at){
      seen.push(id+(at-start))
      if(id==='a'&&at===start+1)for(let i=0;i<times.b.length;i++)times.b[i]+=2
    }
  })
  w.update(.05)
  assert.deepEqual(seen,['a0','b0','a1','a2','a3','b3'])
  now++
  w.update(.05)
  assert.deepEqual(seen.slice(6),['a4','b4'])
  w.stop()
})

test('the flag football schedule counts the conversion on each simulated touchdown',()=>{
  const w=unseen({def:{id:'flag-at-warrior-field',rules:'flag-football'}})
  w.to(0)
  const script=w.engine.script(w.id)
  let touchdowns=0
  for(let i=0;script.at(i);i++){
    const step=script.at(i)
    if(step.event?.kind!=='score'||step.event.data.points!==6)continue
    touchdowns++
    const next=script.at(i+1)
    assert.equal(next.event.actor,step.event.actor)
    assert.deepEqual(next.event.data,{convert:true,points:1})
  }
  assert(touchdowns>0)
  const final=w.to(3*3600000)
  assert.equal(final.phase,'final')
  assert.equal(final.score.a+final.score.b,7*touchdowns)
})
