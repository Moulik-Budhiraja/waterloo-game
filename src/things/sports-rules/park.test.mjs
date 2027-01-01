import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {basketball} from '../../park-plan.ts'
import {accepts,createRules} from './index.ts'
import {parkGame} from './court.ts'
import {leagueGame} from './game.ts'
import {sportsMessages} from './messages.ts'

const c=Math.cos(basketball.yaw),s=Math.sin(basketball.yaw)
const at=(u,v)=>({x:basketball.x+u*c+v*s,z:basketball.z-u*s+v*c})
/** The park game on flat empty ground, with 60 townspeople and no drawing. */
async function world(saved,where=[0,95]){
  const people=Array.from({length:60},(_,i)=>({id:'p'+(1000+i),name:'Resident '+i,household:'h'+i,age:20+i%25,shift:null}))
  const player={x:0,y:0,z:0,heading:0},said=[],state={travelling:false,down:false}
  // The clock stands still until a test moves it, as it does when the time is pinned.
  const air={now:Date.parse('2026-06-16T12:00:00-04:00'),hour:12,dry:true}
  const residents={get:id=>people.find(p=>p.id===id),alias(){},loadIdentity:async id=>people.find(p=>p.id===id)}
  const ctx={player,scene:new T.Scene(),signal:{aborted:false},ground:{at:()=>0},avatar:{body:{controlled:true}},
    city:{workers:people},physics:{move:(x,z,y,dx,dz)=>[x+dx,z+dz],blocked:()=>false},
    people:{uniforms:new Map(),guidance:new Map(),encounters:{active:new Map()},outfit:()=>({}),appearance:()=>({scale:1}),hold:null}}
  const engine=createRules({now:()=>air.now,saved})
  const park=parkGame(ctx,engine,residents,()=>air.now,()=>air.dry,e=>said.push(e),()=>state)
  ctx.residents=residents
  const w={ctx,engine,park,said,state,player,air,
    skip(hours){air.now+=hours*3600000;air.hour=(air.hour+hours)%24},
    go(u,v){Object.assign(player,at(u,v))},
    step(seconds,each){for(let i=0;i<Math.round(seconds*20);i++){engine.update(.05);park.update(.05,air.hour);if(each?.())return i*.05}return seconds},
    snap:()=>park.court.match.snapshot(),
    /** Forward is towards the middle of the court. */
    choices(u=0,v=0){const to=at(u,v),dx=to.x-player.x,dz=to.z-player.z,d=Math.hypot(dx,dz)||1;return park.choices({x:dx/d,z:dz/d})},
    win(side){
      let serial=w.snap().serials.page??0
      w.step(900,()=>{
        const m=w.snap()
        if(m.phase==='live'&&park.court.match.event({source:'page',serial:serial+1,instant:m.instant,kind:'score',actor:m.line[side].active[0],data:{points:1}})!=='stale')serial++
        return w.snap().phase==='final'
      })
      return w.snap()
    }}
  w.go(...where)
  w.step(1);await new Promise(r=>setTimeout(r,20));w.step(6)
  if(where[1]!==95)return w
  assert(park.court,'a game is on');assert.equal(park.court.field.bodies.length,8)
  return w
}
test('acceptance 8: call next, be picked, take the check and score',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1)
  assert.deepEqual(w.choices(),[{verb:'call'}])
  assert(w.park.act({verb:'call'}));w.step(.5);assert.deepEqual(w.said,[])
  w.step(.15);assert.equal(w.said[0].kind,'next');assert(w.park.queue.has('player'));assert.deepEqual(w.choices(),[{verb:'quit'}])
  w.step(1500,()=>w.snap().phase==='final')
  const old=w.snap(),won=old.line[old.winner].active
  w.step(3.2)
  assert(w.said.some(e=>e.kind==='picked'));assert.deepEqual([...w.park.sides.b].sort(),[...won].sort())
  assert(w.park.sides.a.includes('player'));assert.deepEqual(w.choices(),[])
  w.go(3,0);w.player.heading=basketball.yaw-Math.PI/2
  const took=w.step(40,()=>w.park.court.state.phase==='live')
  assert(took<30&&w.park.playing());assert.equal(w.park.court.field.ball.by,'player')
  assert.equal(w.choices(12,0)[0].verb,'pass');w.go(8,0);w.step(.1);assert.equal(w.choices(12,0)[0].verb,'shoot')
  const {score}=w.snap()
  assert(w.park.act({verb:'shoot'}));w.step(200,()=>w.snap().score.a+w.snap().score.b>score.a+score.b)
  assert.equal(w.ctx.people.guidance.size,8,'the player is not drawn twice')
})
test('nobody who is called and stays away holds up the game',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);w.park.act({verb:'call'});w.win('b');w.step(3.2)
  assert(w.park.sides);const t=w.step(80,()=>w.said.at(-1).kind==='missed')
  assert(Math.abs(t-60)<.3,String(t));assert.equal(w.park.queue.ahead('player'),0)
  w.step(1);assert.equal(w.snap().phase,'dead');assert(!w.park.playing())
  assert.equal(Object.values(w.snap().line).flatMap(l=>l.active).length,6)
})
test('acceptance 9: a place in the queue lasts five minutes away, and one on the court ten seconds',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);w.park.act({verb:'call'});w.step(1)
  w.go(0,48.5);const t=w.step(320,()=>!w.park.queue.has('player')&&!w.park.sides)
  assert(Math.abs(t-300)<.2,String(t));assert.equal(w.said.at(-1).kind,'dropped')
  w.go(0,8.5);w.step(1);assert.deepEqual(w.choices(),[{verb:'call'}])
  for(const [how,cost] of [['walk',1],['car',1],['down',0]]){
    w.park.act({verb:'call'});w.step(1);w.win('a');w.step(3.2);w.go(3,0)
    w.step(40,()=>w.park.court.state.phase==='live');assert(w.park.playing(),how)
    const before=w.park.queue.book.respect,side=w.snap().line.a.active.includes('player')?'a':'b'
    if(how==='down')w.state.down=true
    else w.go(0,23.5)
    if(how==='car')w.state.travelling=true
    if(how==='walk'){w.step(9.9);assert(w.park.playing())}
    w.step(.2);assert(!w.park.playing(),how)
    assert.equal(w.snap().line[side].active.length,3);assert.equal(w.park.queue.book.respect,before-cost,how)
    assert.equal(w.park.court.field.bodies.filter(b=>!b.waits).length,6)
    Object.assign(w.state,{travelling:false,down:false});w.go(0,8.5);w.step(2)
  }
})
test('acceptance 10: the same side sits down after three wins only when two groups wait',async()=>{
  for(const groups of [2,1]){
    const w=await world(),names=[...w.snap().line.a.active].sort()
    let side='a'
    for(let game=0;game<3;game++){
      const line=w.snap().line,free=w.park.court.field.bodies.filter(b=>!line.a.active.includes(b.id)&&!line.b.active.includes(b.id)).map(b=>b.id)
      if(game===2)w.park.queue.book.groups=groups===2?free.map(p=>[p]):[free]
      const {id}=w.win(side);w.step(120,()=>w.snap().id!==id)
      side=['a','b'].find(k=>[...w.snap().line[k].active].sort().join()===names.join())
      assert.equal(!!side,game<2||groups===1,`game ${game} with ${groups} waiting`)
    }
  }
})
test('saving after a win keeps the live side together and restores one player turn',async()=>{
  const w=await world(),queue=w.park.queue
  w.go(0,8.5);w.step(1);assert(w.park.act({verb:'call'}));w.win('b');w.step(3.2)
  w.go(3,0);w.step(1);const winners=w.win('a').line.a.active;w.step(.25)
  assert(queue.retained('player'))
  const before=structuredClone(queue.book)
  const saved=JSON.parse(JSON.stringify(w.engine.save()))
  assert.deepEqual(queue.book,before)
  assert(winners.every(id=>queue.retained(id)))
  assert(!queue.has('player'))
  const again=await world(saved)
  assert.equal(again.park.queue.people().filter(id=>id==='player').length,1)
  assert.equal(again.park.queue.ahead('player'),0)
})
test('unloading after a win releases the old side and preserves one player turn',async()=>{
  const w=await world(),queue=w.park.queue
  w.go(0,8.5);w.step(1);assert(w.park.act({verb:'call'}));w.win('b');w.step(3.2)
  w.go(3,0);w.step(1);const winners=w.win('a').line.a.active;w.step(.25)
  assert(queue.retained('player'))
  w.go(0,180);w.step(1)
  assert.equal(w.park.court,undefined)
  assert(winners.every(id=>!queue.retained(id)))
  assert.equal(queue.ahead('player'),0)
  w.go(0,95);w.step(2);w.go(0,8.5);w.step(1)
  assert(!w.park.playing())
  assert.equal(queue.people().filter(id=>id==='player').length,1)
  assert.equal(queue.ahead('player'),0)
  assert.deepEqual(w.choices(),[{verb:'quit'}])
  assert(w.park.act({verb:'quit'}))
  assert.deepEqual(w.choices(),[{verb:'call'}])
  assert(w.park.act({verb:'call'}))
})
test('unloading during a pickup call keeps one place and counts time already away',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);assert(w.park.act({verb:'call'}));w.win('b');w.step(3.2)
  assert(w.park.call>0)
  w.go(0,95);w.step(10)
  const queue=w.park.queue
  assert(queue.book.away>9)
  w.go(0,180);w.step(1)
  assert.equal(w.park.court,undefined)
  assert.equal(queue.ahead('player'),0)
  w.go(0,95);w.step(2)
  assert(w.park.court)
  assert.equal(queue.people().filter(id=>id==='player').length,1)
  assert.equal(queue.ahead('player'),0)
  assert(Math.abs(queue.book.away-13)<.01)
})
test('closing time clears the pickup call but keeps the player queued through reopening',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);assert(w.park.act({verb:'call'}));w.win('b');w.step(3.2)
  assert(w.park.call>0)
  w.go(0,120);w.park.update(.05,21)
  assert.equal(w.park.court,undefined)
  assert.equal(w.park.call,0)
  assert.equal(w.park.sides,null)
  assert.equal(w.park.queue.ahead('player'),0)
  w.step(2);assert.equal(w.park.court,undefined)
  w.step(98);assert(w.park.court)
  assert.equal(w.park.queue.people().filter(id=>id==='player').length,1)
  assert.equal(w.park.queue.ahead('player'),0)
})
test('saving during a pickup call preserves one place without changing the live queue',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);assert(w.park.act({verb:'call'}));w.win('b');w.step(3.2)
  assert(w.park.call>0)
  assert([...w.park.sides.a,...w.park.sides.b].includes('player'))
  const before=structuredClone(w.park.queue.book)
  assert(!w.park.queue.has('player'))
  const saved=JSON.parse(JSON.stringify(w.engine.save()))
  assert.deepEqual(w.park.queue.book,before)
  const groups=saved.courts['park-court'].groups
  assert.deepEqual(groups,[['player'],...before.groups])
  const again=await world(saved)
  assert.equal(again.park.queue.people().filter(id=>id==='player').length,1)
  assert.equal(again.park.queue.ahead('player'),0)
})
test('a reload keeps the queue, and stopping leaves nothing behind',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);w.park.act({verb:'call'});w.park.queue.respect(2);w.step(1)
  const again=await world(JSON.parse(JSON.stringify(w.engine.save())))
  assert(again.park.queue.has('player'));assert.equal(again.park.queue.book.respect,7)
  assert.equal(again.snap().id,w.snap().id)
  again.park.stop();assert.equal(again.ctx.people.guidance.size,0);assert.equal(again.ctx.scene.children.length,0)
})
test('acceptance 13: in the park the player calls a foul with E for three seconds, and hitting somebody ends the game',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);w.park.act({verb:'call'});w.win('a');w.step(3.2);w.go(3,0)
  w.step(40,()=>w.park.court.state.phase==='live');assert(w.park.playing())
  const bump=()=>{
    w.step(60,()=>w.park.court.state.phase==='live');w.go(-3,-6);w.step(.5)
    const s=w.snap(),by=s.line[s.line.a.active.includes('player')?'b':'a'].active[0]
    assert.equal(w.park.court.match.event({source:'page',serial:(s.serials.page??0)+1,instant:s.instant,kind:'contact',actor:by,target:'player',data:{speed:4,set:true}}),'committed')
    return by
  }
  const prompt=by=>{const b=w.park.court.field.find(by);return w.choices(b.u,b.v)[0]}
  for(const [wait,shown] of [[2.9,true],[3.1,false]]){
    let by
    // Play must still be on, because a whistle in between is another story.
    for(let i=0;i<30;i++){by=bump();w.step(wait);if(w.park.court.state.phase==='live'&&w.park.court.offender()?.id!==undefined===shown)break}
    assert.equal(prompt(by)?.verb==='foul',shown,String(wait))
    if(shown){assert(w.park.act(prompt(by)));assert(['called','refused'].includes(w.said.at(-1).kind));assert.equal(w.snap().phase,'dead');assert.notEqual(prompt(by)?.verb,'foul')}
  }
  const before=w.park.queue.book.respect,mate=w.park.court.field.bodies.find(b=>!b.self&&!b.waits),n=w.park.court.numbers.get(mate.id),g=w.ctx.people.guidance.get(n)
  w.ctx.people.encounters.active.set(n,{x:g.x,z:g.z,hits:1,mode:'run'});w.step(.1)
  assert.deepEqual([w.snap().out,w.park.playing(),w.park.queue.book.respect,w.said.at(-1).kind],[['player'],false,before-2,'flagrant'])
  w.go(0,8.5);w.step(.1)
  assert.equal(w.snap().phase,'dead')
  assert.deepEqual(w.choices(),[],'no unusable Call next while excluded')
  w.ctx.people.encounters.active.delete(n)
  assert.equal(w.win('b').phase,'final');w.step(.1)
  assert.deepEqual(w.choices(),[{verb:'call'}])
  assert.ok(w.park.act(w.choices()[0]))
  assert.deepEqual(w.choices(),[{verb:'quit'}])
  assert.ok(w.park.act(w.choices()[0]))
  assert.equal(w.park.queue.has('player'),false)
})
/** The player calls next at the sideline, and the game before theirs ends. */
async function after(winner){
  const w=await world()
  w.go(0,8.5);w.step(1);assert(w.park.act({verb:'call'}));w.step(1);w.win(winner)
  return w
}
/** In a live game, on the court. */
async function inGame(){
  const w=await after('a')
  w.step(3.2);w.go(3,0);w.step(40,()=>w.park.court.state.phase==='live');assert(w.park.playing())
  return w
}
/** The player comes near, and the town's pages load. */
async function arrive(w,v){w.go(0,v);w.step(1);await new Promise(r=>setTimeout(r,20));w.step(6);return w}
const count=(w,kind)=>w.said.filter(e=>e.kind===kind).length
test('nobody is offered a game that cannot follow, and the court is open again after the rain or in the morning',async()=>{
  for(const [shut,open] of [[a=>{a.dry=false},a=>{a.dry=true}],[a=>{a.hour=21},a=>{a.hour=9}],[a=>{a.hour=3},a=>{a.hour=12}]])for(const ended of [false,true]){
    const w=await world();w.go(0,8.5);w.step(1)
    if(ended){w.win('a');w.step(.1)}
    assert.deepEqual(w.choices(),[{verb:'call'}]);const n=w.said.length
    shut(w.air);w.step(1);assert.deepEqual(w.choices(),[]);assert.equal(w.said.length,n,'somebody who asked for nothing hears nothing')
    open(w.air);w.step(.1);assert.deepEqual(w.choices(),[{verb:'call'}])
  }
})
test('a picked player hears why there is no game, may leave, and is called for a whole minute again after the rain',async()=>{
  for(const [why,shut] of [['weather',a=>{a.dry=false}],['night',a=>{a.hour=21}]]){
    const w=await after('b');w.step(3.2)
    assert.equal(w.said.at(-1).kind,'picked');w.step(40)
    shut(w.air);w.step(.1);assert.deepEqual(w.said.at(-1),{kind:why})
    const {id}=w.snap();w.go(3,0);w.step(120)
    assert.equal(w.snap().id,id,'no game starts');assert.equal(count(w,why),1,'told once');assert.equal(count(w,'missed'),0)
    w.go(0,8.5);w.step(.1);assert.deepEqual(w.choices(),[{verb:'quit'}])
    Object.assign(w.air,{dry:true,hour:12});w.step(3.2)
    assert.equal(count(w,'picked'),2);assert.deepEqual(w.choices(),[])
    w.step(50);assert.equal(count(w,'missed'),0,'the minute starts again')
    w.go(3,0);w.step(40,()=>w.park.playing());assert(w.park.playing());assert.notEqual(w.snap().id,id)
  }
  const w=await after('b');w.step(3.2);w.air.dry=false;w.step(.1)
  assert(w.park.act(w.choices()[0]));assert.equal(w.said.at(-1).kind,'out');assert(!w.park.queue.has('player')&&!w.park.sides?.a.concat(w.park.sides.b).includes('player'))
  w.step(1);assert.deepEqual(w.choices(),[])
  const {id}=w.snap();w.air.dry=true;w.step(100,()=>w.snap().id!==id);assert.equal(w.snap().phase,'dead','the others play without them');assert(!w.park.playing())
})
test('somebody waiting hears it when the last game of the day cannot be theirs, and after a game in rain',async()=>{
  const night=await world();night.go(0,8.5);night.step(1);night.park.act({verb:'call'});night.step(1)
  night.air.hour=21;night.step(.1);assert.equal(night.said.at(-1).kind,'night');assert(night.park.court.state.phase!=='final')
  assert.deepEqual(night.choices(),[{verb:'quit'}])
  const rain=await world();rain.go(0,8.5);rain.step(1);rain.park.act({verb:'call'});rain.step(1)
  rain.air.dry=false;rain.step(30);assert.equal(count(rain,'weather'),0,'the game goes on, and the rain may stop')
  rain.win('a');rain.step(.1);assert.equal(rain.said.at(-1).kind,'weather')
  // Shelter further off for an hour does not cost the turn.
  rain.go(0,95);rain.step(900);assert(rain.park.queue.has('player'));assert.equal(count(rain,'dropped'),0)
  rain.go(0,8.5);rain.air.dry=true;rain.step(3.2);assert.equal(rain.said.at(-1).kind,'picked')
  // The winners keep the court, and somebody of theirs may go home too.
  const won=await inGame();won.win(won.snap().line.a.active.includes('player')?'a':'b');won.air.dry=false;won.step(.1)
  assert(won.park.queue.retained('player'));assert.equal(won.said.at(-1).kind,'weather')
  won.go(0,8.5);assert.deepEqual(won.choices(),[{verb:'quit'}]);assert(won.park.act({verb:'quit'}))
  assert(!won.park.queue.retained('player')&&!won.park.queue.has('player'));won.step(1);assert.deepEqual(won.choices(),[])
})
test('a place can be given up beside an empty court, and waits there until the morning',async()=>{
  const w=await after('b');w.step(3.2);w.air.hour=21;w.step(.1);w.go(0,120);w.step(4);assert.equal(w.park.court,undefined)
  w.go(0,8.5);w.step(1);assert.deepEqual(w.choices(),[{verb:'quit'}])
  w.skip(12.5);w.step(1);await new Promise(r=>setTimeout(r,20));w.step(6)
  assert(w.park.court,'people are there again after a night of waiting');assert.equal(w.park.queue.ahead('player'),0)
  assert(w.park.act({verb:'quit'}));assert.deepEqual(w.choices(),[{verb:'call'}])
})
test('a reload during a game costs nothing, and the others wait two minutes for the player',async()=>{
  const w=await inGame(),{id,score}=w.snap(),{respect}=w.park.queue.book,saved=JSON.parse(JSON.stringify(w.engine.save()))
  const back=await world(saved,[0,600]);back.step(20);assert.equal(back.park.court,undefined);assert.deepEqual(back.said,[])
  await arrive(back,120);assert.equal(back.snap().id,id)
  assert.deepEqual([back.said.length,back.said[0].kind,back.said[0].count],[1,'picked',120])
  back.step(100);assert(back.park.playing());assert.equal(back.snap().phase,'dead');assert.deepEqual(back.snap().score,score)
  back.go(3,0);back.step(40,()=>back.park.court.state.phase==='live');assert(back.park.playing());assert.equal(back.park.court.state.phase,'live')
  assert.equal(back.park.queue.book.respect,respect);assert.equal(back.said.length,1)
  // The rule for walking out holds again from here.
  back.go(0,23.5);back.step(10.2);assert(!back.park.playing());assert.equal(back.park.queue.book.respect,respect-1)
  // Somebody who does not come is next, as after any call.
  const late=await world(saved,[0,600]);await arrive(late,100);const t=late.step(200,()=>!late.park.playing())
  assert(t>110&&t<120,String(t));assert.deepEqual(late.said.map(e=>e.kind),['picked','missed'])
  assert.equal(late.park.queue.ahead('player'),0);assert.equal(late.park.queue.book.respect,respect);assert.equal(late.snap().id,id)
  late.step(60,()=>late.park.court.state.phase==='live');assert.equal(late.park.court.state.phase,'live','play goes on')
  // Their own game is there in rain and after closing time too, and one from hours ago is over.
  const wet=await world(saved,[0,600]);wet.air.dry=false;await arrive(wet,120);assert.equal(wet.snap().id,id)
  const old=await world(saved,[0,600]);old.skip(4);await arrive(old,120)
  assert.deepEqual(old.said.map(e=>e.kind),['home']);assert.equal(old.park.queue.book.respect,respect);assert(!old.park.playing())
})
test('somebody who left a game and is in the queue has one place after a reload, and gets a game',async()=>{
  for(const how of ['walk','down']){
    const w=await inGame()
    if(how==='walk'){w.go(0,23.5);w.step(10.2)}else{w.state.down=true;w.step(.1);w.state.down=false}
    assert(!w.park.playing());w.go(0,8.5);w.step(.1);assert(w.park.act({verb:'call'}));w.step(.1)
    // The game is saved as it was a few seconds ago, and the queue as it is now.
    const saved=JSON.parse(JSON.stringify(w.engine.save())),{line}=saved.matches[0].state
    assert([...line.a.active,...line.b.active].includes('player')&&saved.courts['park-court'].groups.flat().includes('player'),how)
    const once=b=>{
      const line=b.snap().line,all=[...line.a.active,...line.b.active,...b.park.queue.people()]
      assert.equal(all.filter(id=>id==='player').length,1,how);assert.equal(new Set(all).size,all.length,how);assert(accepts(JSON.parse(JSON.stringify(b.engine.save()))),how)
    }
    const on=await world(saved,[3,0]);assert(on.park.playing(),how+', on the court');once(on)
    const late=await world(saved,[0,600]);await arrive(late,100);assert(late.park.playing());once(late)
    late.step(140);assert(!late.park.playing());once(late);assert.equal(late.park.queue.ahead('player'),0)
    late.go(0,8.5);late.win('a');late.step(3.2);assert.equal(late.said.at(-1).kind,'picked',how)
    late.go(3,0);late.step(40,()=>late.park.playing());assert(late.park.playing(),how+': a game at last');once(late)
  }
})
test('people are back after a closed spell that was waited out beside the court, and come while nobody looks',async()=>{
  const load=async w=>{w.step(.1);await new Promise(r=>setTimeout(r,20))}
  for(const [how,shut,hours,open] of [['rain',a=>{a.dry=false},1,a=>{a.dry=true}],['night',a=>{a.hour=21},11.7,a=>{a.hour=9}]])for(const look of ['away','at it','unknown']){
    const w=await after('b');w.step(3.2);shut(w.air);w.step(.1);w.go(0,14);w.skip(hours);await load(w)
    /** The camera is behind the player, who faces some way along the court's own axes. */
    const face=(u,v)=>{
      const c=w.ctx.camera=new T.PerspectiveCamera(55,1.6,.05,1250),from=at(-4*u,14-4*v),to=at(4*u,14+4*v)
      c.position.set(from.x,2.6,from.z);c.lookAt(to.x,1.4,to.z);c.updateMatrixWorld()
    }
    if(look!=='unknown')face(0,-1)
    w.step(20);assert.equal(w.park.court,undefined,how);open(w.air);await load(w)
    w.step(50);assert.equal(w.park.court,undefined,how+': nobody appears before the player’s eyes')
    if(look==='away'){face(0,1);w.step(.1);assert(w.park.court,how+': they are there when the player turns round')}
    else{w.step(12);assert(w.park.court,how+': they come in the end')}
    assert.equal(w.park.queue.ahead('player'),0);w.win('a');w.step(3.2);assert.equal(w.said.at(-1).kind,'picked')
  }
})
test('the lines about closing time can be read one way only, and speak of tonight in the evening only',()=>{
  const line=kind=>sportsMessages.find(m=>m.id==='sports-rules.court.'+kind)
  // “Plus de parties” is also “more games”.
  for(const m of sportsMessages)assert(typeof m['fr-CA']!=='string'||!/^Plus de /.test(m['fr-CA']),m.id)
  assert.match(line('night')['en-CA'],/tonight/);assert.match(line('night')['fr-CA'],/ce soir/)
  assert.doesNotMatch(line('early')['en-CA']+line('early')['fr-CA'],/tonight|evening|soir/)
})
test('a game that is short of players takes one on after closing time and in rain',async()=>{
  for(const shut of [a=>{a.dry=false},a=>{a.hour=21}]){
    const w=await world();w.go(0,8.5);shut(w.air);w.step(900,()=>w.snap().phase==='dead');w.park.queue.book.groups=[]
    w.step(.1);assert.deepEqual(w.choices(),[])
    assert.equal(w.park.court.match.leave(w.snap().line.a.active[0],'hurt'),'committed');w.step(.1)
    assert.deepEqual(w.choices(),[{verb:'call'}]);assert(w.park.act({verb:'call'}));w.step(.7)
    assert.equal(w.said.at(-1).kind,'straight');assert(w.park.playing());w.go(3,0);w.step(40,()=>w.park.court.state.phase==='live');assert(w.park.playing())
  }
})
test('a knocked down player hears who took the place',async()=>{
  const w=await inGame(),side=w.snap().line.a.active.includes('player')?'a':'b',i=w.snap().line[side].active.indexOf('player'),n=w.said.length
  w.state.down=true;w.step(3)
  const on=w.ctx.residents.get(w.snap().line[side].active[i]).name.split(' ')[0]
  assert.deepEqual(w.said.slice(n),[{kind:'hurt',name:on}])
  // Without anybody to go on, they are simply out.
  const alone=await inGame();alone.park.queue.book.groups=[];const m=alone.said.length
  alone.state.down=true;alone.step(.1);assert.deepEqual(alone.said.slice(m),[{kind:'out'}])
})
test('a game left standing for hours is over, whether the time was waited out, skipped or played through',async()=>{
  for(const [how,pass] of [['one wait',w=>w.skip(15)],['many waits',w=>{for(let i=0;i<15;i++){w.skip(1);w.step(.5)}}],
    ['a fast clock',w=>{for(let i=0;i<900;i++){w.skip(1/60);w.step(.05)}}]]){
    const w=await world(),{id}=w.snap(),{respect}=w.park.queue.book
    w.go(0,8.5);w.step(1);w.park.act({verb:'call'});w.step(1)
    pass(w);w.step(1);assert.equal(w.air.hour.toFixed(2)%24,3)
    assert.notEqual(w.engine.service.match(id)?.snapshot().phase,'live',how);assert.notEqual(w.engine.service.match(id)?.snapshot().phase,'dead',how)
    assert(!w.park.court||['final','abandoned'].includes(w.snap().phase),how)
    assert(w.park.queue.has('player')||w.park.sides?.a.concat(w.park.sides.b).includes('player'),how+': the place is still theirs')
    // Whoever was there at closing time has heard it then.
    assert.deepEqual(w.said.filter(e=>e.kind==='night'||e.kind==='early').map(e=>e.kind),[how==='one wait'?'early':'night'],how);assert.deepEqual(w.choices(),[{verb:'quit'}],how);assert.equal(w.park.queue.book.respect,respect,how)
  }
  const late=await world();late.go(0,8.5);late.skip(15);late.step(1);assert.equal(late.park.court,undefined,'nobody stands there at three in the morning')
  const noon=await world(),{id}=noon.snap();noon.go(0,8.5);noon.skip(2.9);noon.step(1);assert.equal(noon.snap().id,id,'up to three hours it is the same game')
  noon.skip(.2);noon.step(1);await new Promise(r=>setTimeout(r,20));noon.step(1);assert.notEqual(noon.snap().id,id);assert.equal(noon.snap().phase,'dead','and after that another one is on')
  const mine=await inGame(),{respect}=mine.park.queue.book;mine.skip(5);mine.step(1)
  assert.equal(mine.said.at(-1).kind,'home');assert(!mine.park.playing());assert.equal(mine.park.queue.book.respect,respect)
})
test('a league game planned for next week does not keep the pickup players off the court',async()=>{
  const w=await world(),{place}=w.snap();w.go(0,400);w.step(1);assert.equal(w.park.court,undefined)
  for(const m of w.engine.service.near('waterloo',basketball.x,0,basketball.z,9))while(!['final','abandoned'].includes(m.snapshot().phase))m.leave(m.snapshot().line.a.active[0],'x')
  assert.equal(w.engine.service.open('t',{id:'week',rules:'basketball-league',start:Date.parse('2026-06-23T12:00:00-04:00'),place,sides:{a:{name:'a',players:['x']},b:{name:'b',players:['y']}}}).status,'committed')
  w.go(0,95);w.step(200,()=>w.park.court);assert(w.park.court,'a game starts')
})
test('acceptance 13: beside an official E argues three times, and the player who stays loses the game without being moved',async()=>{
  const w=await world(),{park,ctx}=w,ids=ctx.city.workers.map(p=>p.id)
  park.hold(true);w.go(0,8.5)
  const players=['player',...ids.slice(20,29)].map((id,i)=>({id,side:i<5?'a':'b'})),team=k=>({name:k,players:players.filter(p=>p.side===k).map(p=>p.id)})
  const {place}=w.engine.service.near('waterloo',basketball.x,0,basketball.z,9)[0].snapshot()
  assert.equal(w.engine.service.open('t',{id:'l',rules:'basketball-league',start:0,place,sides:{a:team('a'),b:team('b')}}).status,'committed')
  const match=w.engine.service.match('l'),game=leagueGame(ctx,w.engine,ctx.residents,match,{judges:ids.slice(30,32).map(id=>({id,skill:100})),now:()=>0,say:e=>w.said.push(e)}),{court}=game
  park.visit(game.visit);let serial=0
  const step=(seconds,each)=>{for(let i=0;i<Math.round(seconds*20);i++){w.engine.update(.05);game.update(.05);if(each?.())return i*.05}return seconds}
  assert(court.field.officials.length===2&&ctx.people.uniforms.size===2)
  for(let n=0;n<3;n++){
    for(let i=0;i<30&&w.engine.desk('l').whistle?.argued.length!==0;i++){
      assert(step(90,()=>match.snapshot().phase==='live')<90,JSON.stringify(match.snapshot()))
      const s=match.snapshot()
      assert.equal(match.event({source:'page',serial:++serial,instant:s.instant,kind:'contact',actor:s.line.b.active[0],target:s.line.a.active.at(-1),data:{speed:3,set:true}}),'committed')
      step(.3)
    }
    assert.deepEqual(w.choices(),[],'nobody near')
    const o=court.field.officials[0];w.go(o.u,o.v-1.5);step(.05)
    const [c]=w.choices(o.u,o.v);assert.equal(c?.verb,'argue');assert(park.act(c));assert.deepEqual(w.choices(o.u,o.v),[])
    assert.equal(w.said.at(-1).kind,['heard','technical','ejected'][n])
    if(n<2)w.go(0,8.5)
  }
  w.go(0,3);step(59);assert.equal(match.snapshot().phase,'dead');step(1.2)
  assert.deepEqual([match.snapshot().phase,match.snapshot().winner],['defaulted','b'])
  assert.deepEqual([ctx.player.x,ctx.player.z],[at(0,3).x,at(0,3).z]);game.stop();assert.equal(ctx.people.uniforms.size,0)
})
