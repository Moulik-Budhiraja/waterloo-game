import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {basketball} from '../../park-plan.ts'
import {createRules} from './index.ts'
import {parkGame} from './court.ts'

const c=Math.cos(basketball.yaw),s=Math.sin(basketball.yaw)
const at=(u,v)=>({x:basketball.x+u*c+v*s,z:basketball.z-u*s+v*c})
/** The park game on flat empty ground, with 60 townspeople and no drawing. */
async function world(saved){
  const people=Array.from({length:60},(_,i)=>({id:'p'+(1000+i),name:'Resident '+i,household:'h'+i,age:20+i%25,shift:null}))
  const player={x:0,y:0,z:0,heading:0},said=[],state={travelling:false,down:false}
  const residents={get:id=>people.find(p=>p.id===id),alias(){},loadIdentity:async id=>people.find(p=>p.id===id)}
  const ctx={player,scene:new T.Scene(),signal:{aborted:false},ground:{at:()=>0},avatar:{body:{controlled:true}},
    city:{workers:people},physics:{move:(x,z,y,dx,dz)=>[x+dx,z+dz],blocked:()=>false},
    people:{guidance:new Map(),encounters:{active:new Map()},outfit:()=>({}),appearance:()=>({scale:1}),hold:null}}
  const engine=createRules({now:()=>Date.parse('2026-06-16T12:00:00-04:00'),saved})
  const park=parkGame(ctx,engine,residents,()=>Date.parse('2026-06-16T12:00:00-04:00'),()=>true,e=>said.push(e),()=>state)
  const w={ctx,engine,park,said,state,player,
    go(u,v){Object.assign(player,at(u,v))},
    step(seconds,each){for(let i=0;i<Math.round(seconds*20);i++){engine.update(.05);park.update(.05,12);if(each?.())return i*.05}return seconds},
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
  w.go(0,95)
  w.step(1);await new Promise(r=>setTimeout(r,20));w.step(6)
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
test('a reload keeps the queue, and stopping leaves nothing behind',async()=>{
  const w=await world()
  w.go(0,8.5);w.step(1);w.park.act({verb:'call'});w.park.queue.respect(2);w.step(1)
  const again=await world(JSON.parse(JSON.stringify(w.engine.save())))
  assert(again.park.queue.has('player'));assert.equal(again.park.queue.book.respect,7)
  assert.equal(again.snap().id,w.snap().id)
  again.park.stop();assert.equal(again.ctx.people.guidance.size,0);assert.equal(again.ctx.scene.children.length,0)
})
