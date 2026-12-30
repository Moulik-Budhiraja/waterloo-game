import test from 'node:test'
import assert from 'node:assert/strict'
import {createRules} from './index.ts'
import {apart,clearance,createField,openSpot,rim} from './field.ts'
import {basketOffset} from '../../park-plan.ts'
import {chance,contest,freeThrow,skillOf,talent,topSpeed} from './skills.ts'
import {drawn,guests,numberOf,regulars} from './court.ts'
import {firstName} from '../../city-state.ts'

const close=(a,b,by)=>assert(Math.abs(a-b)<=by,`${a} is not within ${by} of ${b}`)
const six=['a1','a2','a3','b1','b2','b3']
/** A pickup game with its own rules engine, stepped as frames step it. */
function game(seed,options={}){
  const engine=createRules({now:()=>1}),serials={n:0,refused:[]}
  const side=k=>({name:k,players:[1,2,3].map(i=>k+i)})
  assert.equal(engine.service.open('t',{id:'g',rules:'basketball-pickup',start:0,
    place:{world:'w',x:0,y:0,z:0,yaw:0,length:28.04,width:14.91},sides:{a:side('a'),b:side('b')}}).status,'committed')
  const match=engine.service.match('g')
  const field=createField({seed,entries:six.map((id,i)=>({id,side:id[0],pace:[85,30,55,60,20,70][i],basketball:[60,40,30,55,45,35][i],stamina:3+i%3})),
    rules:()=>{const {phase,ball,ready,instant}=match.snapshot();return {phase,ball,ready,at:instant}},
    emit(kind,actor,data){
      const status=match.event({source:'court',serial:serials.n+1,instant:match.snapshot().instant,kind,actor,...(data?{data}:{})})
      serials.n++
      if(status!=='committed')serials.refused.push([kind,actor,status])
      return status==='committed'
    },...options})
  return {engine,match,field,refused:serials.refused,step(dt,...rest){engine.update(dt);field.step(dt,...rest)}}
}
const free=(entries,options={})=>createField({seed:1,entries,rules:()=>({phase:'dead',ball:null,ready:Infinity,at:0}),emit:()=>false,...options})
const runner=(id,pace,stamina=3)=>({id,side:'a',pace,basketball:50,stamina})

test('skills come from the resident, fade after forty and are smaller for children',()=>{
  const a=talent('p1','sport/basketball',30)
  assert.equal(a,talent('p1','sport/basketball',30))
  assert.notEqual(a,talent('p1','sport/pace',30))
  assert(a>=15&&a<=65)
  close(talent('p1','sport/basketball',60),Math.max(5,a-8),1e-9)
  close(talent('p1','sport/basketball',12),a*.6,1e-9)
  const varsity=talent('p1','sport/pace',20,true)
  assert(varsity>=75&&varsity<=95)
  const all=Array.from({length:2000},(_,i)=>talent('p'+i,'sport/pace',25)),mean=all.reduce((s,x)=>s+x)/2000
  close(mean,15+50/2.5,1)
  const values={[JSON.stringify(['skill','sport/pace'])]:85}
  assert.equal(skillOf({get:()=>({age:30,values})},'p1','sport/pace'),85)
  assert.equal(skillOf({get:()=>({age:30,values})},'p1','sport/basketball'),a)
  assert.equal(skillOf({get(){throw Error()}},'player','sport/pace'),50)
})
test('acceptance 7: the chances of a shot',()=>{
  const layup=1,middle=4,long=7
  close(chance(layup,100),.75,1e-12)
  close(chance(layup,0,100,.8),.21,1e-12)
  close(chance(long,85),.405,1e-12)
  close(chance(long,85,30,.8),.291,1e-12)
  assert.equal(chance(long,0,100,.8),.03)
  close(chance(middle,50),.4,1e-12)
  assert.deepEqual([contest(2.5),contest(2),contest(.8),contest(.3)],[0,0,1,1])
  close(contest(1.4),.5,1e-12)
  close(freeThrow(50),.65,1e-12)
})
test('acceptance 5: a quick runner covers 20 m in 4.035 s and a slow one is 4.9 m behind',()=>{
  const field=free([runner('fast',85),runner('slow',30)])
  field.place('fast',-10,0,0);field.place('slow',-10,1,0)
  field.order('fast',{u:200,v:0,through:true});field.order('slow',{u:200,v:1,through:true})
  let t=0
  const [fast,slow]=field.bodies
  while(fast.u<10&&t<10){field.step(1/240);t+=1/240}
  close(t,4.035,.05);close(fast.u-slow.u,4.9,.15)
  // The size of a frame does not matter.
  for(const dt of [1/20,1/60]){
    const again=free([runner('fast',85)])
    again.place('fast',-10,0,0);again.order('fast',{u:200,v:0,through:true})
    for(let i=0;i<4/dt-1e-6;i++)again.step(dt)
    close(again.bodies[0].u,-10+topSpeed(85)*(4-1.1+1.1*Math.exp(-4/1.1)),.09)
  }
})
test('acceptance 7: energy runs out in twelve seconds for each point of stamina',()=>{
  const field=free([runner('r',50,3)]),b=field.bodies[0],dt=1/60
  field.order('r',{u:1e5,v:0,through:true})
  while(b.speed<=.8*b.top)field.step(dt)
  let t=0
  while(b.energy>0&&t<60){field.step(dt);t+=dt}
  close(t,36,.5);close(b.speed/b.top,.8,.01)
  // Standing brings it back in a minute and a half.
  field.order('r',{u:b.u,v:b.v})
  for(t=0;b.energy<1&&t<120;t+=dt)field.step(dt)
  close(t,90,2)
})
test('acceptance 6: six residents play a pickup game to its end',()=>{
  let passes=0,middle=0,long=0
  for(const seed of [12345,1,2,3,4,5,6,7]){
    const g=game(seed),{field}=g
    let t=0,near=9,checks=0
    while(g.match.snapshot().phase!=='final'&&t<1500){
      g.step(1/20);t+=1/20
      for(const a of field.bodies)for(const b of field.bodies)if(a.id<b.id)near=Math.min(near,Math.hypot(a.u-b.u,a.v-b.v))
      const s=g.match.snapshot()
      if(s.phase!=='live'||field.ball.mode!=='held'&&field.ball.mode!=='pass')continue
      checks++
      assert.equal(field.bodies.filter(b=>b.side!==s.ball&&b.intent.purpose==='mark').length,1,'one defender has the ball')
      assert.equal(new Set(field.bodies.filter(b=>b.side===s.ball).map(b=>b.spot)).size,3,'one open place each')
    }
    const s=g.match.snapshot(),{a,b}=s.score,top=Math.max(a,b)
    assert.equal(s.phase,'final',`seed ${seed} ended after ${t} s`)
    assert(top===15||top>=11&&Math.abs(a-b)>=2,JSON.stringify(s.score))
    assert(near>=apart-1e-9,'apart by '+near);assert(checks>500);assert.deepEqual(g.refused,[])
    const m=field.marks
    for(const [i,x] of m.entries())if(x.kind==='score'){
      const over=m.slice(0,i).findLast(y=>y.kind==='rim')
      assert(over.made&&over.at===x.at&&Math.abs(over.h-rim)<1e-9&&Math.abs(Math.abs(over.u)-basketOffset)<1e-9&&Math.abs(over.v)<1e-9,'through the rim first')
      const live=m.slice(i).find(y=>y.kind==='restart')
      if(live)assert(live.at-x.at>1.9&&live.at-x.at<3.2,'live again after '+(live.at-x.at))
    }
    for(const x of m)if(x.kind==='rim'&&!x.made)close(Math.hypot(Math.abs(x.u)-basketOffset,x.v),.15,1e-9)
    close(m.find(x=>x.kind==='restart').at,3,2)
    passes+=m.filter(x=>x.kind==='caught').length
    middle+=m.filter(x=>x.kind==='shot'&&x.from>1.8&&x.from<=6.749).length
    long+=m.filter(x=>x.kind==='shot'&&x.from>6.749).length
  }
  assert(passes>20&&middle>30&&long>5,JSON.stringify({passes,middle,long}))
})
test('the same seed plays the same game',()=>{
  const play=()=>{const g=game(9);for(let i=0;i<2000;i++)g.step(1/20);return JSON.stringify([g.match.snapshot().score,g.field.bodies.map(b=>[b.u,b.v]),g.field.marks.length])}
  assert.equal(play(),play())
})
test('bodies keep clear of the player, stop to talk and stand where a post leaves room',()=>{
  const post={u:6,v:0},open=(u,v)=>Math.hypot(u-post.u,v-post.v)>=.4
  const g=game(3,{clear:open,walk(u,v,du,dv){
    const x=u+du,y=v+dv,d=Math.hypot(x-post.u,y-post.v)
    return d>=.4?[x,y]:[post.u+(x-post.u)*.4/(d||1),post.v+(y-post.v)*.4/(d||1)]
  }})
  let least=9
  for(let i=0;i<4000;i++){
    // The player strolls through the middle of the game and never waits for anybody.
    const t=i/20,me={u:9*Math.sin(t*.13),v:4*Math.cos(t*.21)}
    g.step(1/20,me)
    for(const b of g.field.bodies){
      least=Math.min(least,Math.hypot(b.u-me.u,b.v-me.v))
      assert(Math.hypot(b.u-post.u,b.v-post.v)>=.4-1e-9)
      for(const o of g.field.bodies)if(o!==b)assert(Math.hypot(b.u-o.u,b.v-o.v)>=apart-1e-9)
    }
  }
  assert(least>=clearance-.02,'player '+least)
  const b=g.field.bodies[1],me={u:b.u+1.2,v:b.v}
  g.step(.5,me,[b.id])
  const {u,v}=b
  g.step(1,me,[b.id])
  assert(Math.hypot(b.u-u,b.v-v)<.01&&Math.cos(b.heading-Math.atan2(me.v-b.v,me.u-b.u))>.99)
})
test('the next game starts from where the last one ended',()=>{
  const g=game(2)
  while(g.match.snapshot().phase!=='final')g.step(1/20)
  for(let i=0;i<600;i++)g.step(1/20)
  assert(g.field.bodies.every(b=>b.v>7.5&&b.speed<.1),'at the benches')
  const before=g.field.bodies.map(b=>[b.u,b.v]),next=game(5,{from:g.field})
  assert.deepEqual(next.field.bodies.map(b=>[b.u,b.v]),before)
  for(let i=0;i<20*30;i++)next.step(1/20)
  assert.equal(next.match.snapshot().phase!=='gathering'&&next.field.marks.find(m=>m.kind!=='check').kind,'restart')
})
test('open places are outside the arc and on the court',()=>{
  for(const side of ['a','b'])for(const n of [0,1,2]){
    const p=openSpot(side,n),r=Math.hypot(Math.abs(p.u)-basketOffset,p.v)
    close(r,n?7:7.2,1e-9);assert(r>6.749&&Math.abs(p.v)<7.455)
  }
})
test('body numbers and the regulars',()=>{
  assert.equal(numberOf('["walk",41]'),41)
  const n=numberOf('p0101','Amina Haddad')
  assert(n>=drawn&&n<guests);assert(firstName(n).startsWith('Amina '))
  assert(numberOf('guest/1')>=guests)
  const workers=Array.from({length:300},(_,i)=>({id:'p'+i,name:'Sam B',household:'h'+(i>>1)}))
  const residents={get:id=>({id,age:10+Number(id.slice(1))%60})}
  const pick=regulars(workers,residents,20000,720,id=>id==='p20')
  assert.equal(pick.length,6);assert.deepEqual(pick,regulars(workers,residents,20000,720,id=>id==='p20'))
  assert.notDeepEqual(pick,regulars(workers,residents,20001,720,()=>false))
  // People at work are asked only when too few are free, and those with a part of their own never are.
  const shifts=workers.map((w,i)=>({...w,shift:i%5?[540,1020]:null})),noon=regulars(shifts,residents,20000,720,()=>false)
  assert.equal(noon.length,6);assert(noon.every(p=>Number(p.id.slice(1))%5===0))
  assert.equal(regulars(shifts.slice(17,60),residents,20000,720,()=>false).length,6)
  assert.equal(regulars([{id:'p0161',name:'Jin',household:'x',shift:null}],{get:()=>({age:21})},1,720,()=>false).length,0)
  assert.equal(new Set(pick.map(p=>p.id)).size,6);assert.equal(pick.filter(p=>p.side==='a').length,3)
  for(const p of pick){const {age}=residents.get(p.id);assert(age>=17&&age<=45&&p.id!=='p20')}
  const pace=pick.map(p=>skillOf(residents,p.id,'sport/pace'))
  assert(Math.max(...pace)-Math.min(...pace)>25,'visibly different pace')
})
/** The same six with the player in place of one of them, from the side that starts or the side that defends. */
function withPlayer(seed,side){
  const engine=createRules({now:()=>1}),serials={n:0},ids=six.map(id=>id===side+'2'?'player':id)
  const team=k=>({name:k,players:ids.filter((id,i)=>six[i][0]===k)})
  engine.service.open('t',{id:'g',rules:'basketball-pickup',start:0,place:{world:'w',x:0,y:0,z:0,yaw:0,length:28.04,width:14.91},sides:{a:team('a'),b:team('b')}})
  const match=engine.service.match('g'),refused=[]
  const field=createField({seed,entries:ids.map((id,i)=>({id,side:six[i][0],pace:55,basketball:50,stamina:4,self:id==='player'})),
    rules:()=>{const {phase,ball,ready,instant}=match.snapshot();return {phase,ball,ready,at:instant}},
    emit(kind,actor,data){
      const status=match.event({source:'court',serial:++serials.n,instant:match.snapshot().instant,kind,actor,...(data?{data}:{})})
      if(status!=='committed')refused.push([kind,actor,status])
      return status==='committed'
    }})
  return {match,field,refused,own:field.bodies.find(b=>b.self),step(p,dt=1/30){engine.update(dt);field.step(dt,p)}}
}
test('the check goes out to a defender and back within five seconds, and the player takes it',()=>{
  for(const seed of [1,2,3,4,5,6])for(const side of ['a','b']){
    const g=withPlayer(seed,side),me={u:side==='a'?3:6.5,v:0,heading:0}
    let from,t=0,used=false
    while(g.match.snapshot().phase==='dead'&&t<30){
      g.step(me);t+=1/30
      if(from===undefined&&g.field.check.stage)from=t
      if(side==='b'&&seed%2&&g.own.held&&!used)used=g.field.use(g.field.check.from)
    }
    assert.equal(g.match.snapshot().phase,'live')
    assert(t-from>=.99&&t-from<=5.1,`${side} ${seed} took ${t-from}`)
    if(side==='a')assert.equal(g.field.ball.by,'player')
    else assert(g.field.marks.some(m=>m.kind==='check'&&m.actor==='player'),'the player answered the check')
    assert.deepEqual(g.refused,[]);assert.equal(used,side==='b'&&seed%2===1)
  }
})
test('acceptance 8: teammates leave the place nearest the player, who passes, catches and shoots',()=>{
  let caught=0,shots=0,points=0
  for(const seed of [1,2,3,4,5,6]){
    const g=withPlayer(seed,'a'),me={u:3,v:0,heading:0}
    while(g.match.snapshot().phase==='dead')g.step(me)
    assert(g.field.use('a1'),'the player has the ball');assert(!g.field.use('a1'),'one throw at a time')
    for(let i=0;i<60;i++)g.step(me)
    const attack=()=>g.match.snapshot().phase==='live'&&g.field.bodies.find(b=>b.id===g.field.ball.by)?.side==='a'
    for(const n of [1,2,0,1]){
      // Go straight to another open place, as fast as a runner, and see it left free.
      const to=openSpot('a',n)
      for(let i=0;i<200;i++){
        const d=Math.hypot(to.u-me.u,to.v-me.v),k=Math.min(1,.18/(d||1))
        me.u+=(to.u-me.u)*k;me.v+=(to.v-me.v)*k
        g.step(me)
        if(d<.01)break
      }
      let wait=0
      const mates=()=>g.field.bodies.filter(b=>b.side==='a'&&!b.self)
      while(wait<1.5&&attack()&&mates().some(b=>b.spot===n||b.intent.purpose==='spot'&&Math.hypot(b.u-to.u,b.v-to.v)<1)){g.step(me);wait+=1/30}
      if(attack())assert(wait<1.5&&g.own.spot===n,`place ${n} was free after ${wait}: ${JSON.stringify([g.own.spot,mates().map(b=>[b.spot,b.intent,b.u,b.v,b.speed]),me,g.field.ball.by])}`)
    }
    for(let t=0;t<120&&!['final'].includes(g.match.snapshot().phase);t+=1/30){
      g.step(me)
      if(g.own.held&&g.match.snapshot().phase==='live'&&g.field.use())shots++
    }
    caught+=g.field.marks.filter(m=>m.kind==='caught'&&m.actor==='player').length
    points+=g.field.marks.filter(m=>m.kind==='score'&&m.actor==='player').length
    assert.deepEqual(g.refused,[])
    // Then the player walks off, and somebody from the benches takes the place.
    g.field.enter({id:'w1',side:'b',pace:50,basketball:50,stamina:3,waits:true})
    assert(g.field.bodies.at(-1).waits);g.field.retire('player');g.field.bring('w1','a')
    assert.equal(g.field.bodies.length,6);assert(g.field.bodies.every(b=>!b.waits&&!b.self))
  }
  assert(caught>5&&shots>5&&points>0,JSON.stringify({caught,shots,points}))
})
test('acceptance 11: the player runs into somebody who stands still: one common contact at 0.75 m, and the player is never moved',()=>{
  const got=[],entries=[{id:'player',side:'a',pace:50,basketball:50,stamina:5,self:true},runner('b1',50),runner('a2',50)].map((e,i)=>i===1?{...e,side:'b'}:e)
  for(const dt of [1/60,.05]){
    const field=createField({seed:1,entries,rules:()=>({phase:'live',ball:'a',ready:0,at:0}),emit:(kind,by,data,on)=>{if(kind==='contact')got.push({by,on,...data});return true}})
    field.drop(0,7);field.place('b1',0,0,Math.PI);field.place('a2',-10,5,0)
    for(const id of ['b1','a2']){const b=field.find(id);field.order(id,{u:b.u,v:b.v,face:{u:-20,v:0}})}
    got.length=0
    const b=field.find('b1');let u=-4,most=0
    for(let t=0;t<.75;t+=dt){u+=5.8*dt;field.step(dt,{u,v:0,heading:0});most=Math.max(most,b.stagger)}
    assert.equal(got.length,1,JSON.stringify(got));const c=got[0]
    assert.deepEqual([c.by,c.on,c.set,c.shooting],['player','b1',true,false]);close(c.speed,5.8,.05)
    const {gap}=field.marks.find(m=>m.kind==='contact');assert(gap<=.75&&gap>.65,String(gap))
    assert(most>.4&&most<=.6);assert.equal(field.find('player').u,u,'the player is where they walked')
    assert(b.u>.2,'the other one gives ground')
  }
})
test('five against five with two officials: fouls, free throws and a whole half without a stop',()=>{
  const engine=createRules({now:()=>1}),serial={n:0},near=[]
  const side=k=>({name:k,players:Array.from({length:5},(_,i)=>k+i)})
  engine.service.open('t',{id:'l',rules:'basketball-league',start:1,place:{world:'w',x:0,y:0,z:0,yaw:0,length:28.04,width:14.91},sides:{a:side('a'),b:side('b')}})
  const match=engine.service.match('l')
  const rules=()=>{const {phase,ball,ready,instant,throws}=match.snapshot();return {phase,ball,ready,throws,at:instant}}
  engine.update(.05)
  const field=createField({seed:3,entries:['a','b'].flatMap(k=>side(k).players.map((id,i)=>({id,side:k,pace:20+i*15,basketball:50,stamina:4}))),worth:[2,3],
    officials:[{id:'r1',pace:65},{id:'r2',pace:65}],rules,
    emit(kind,actor,data,target){const s=match.event({source:'c',serial:serial.n+1,instant:match.snapshot().instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})});if(s!=='stale')serial.n++;return s==='committed'}})
  engine.officials('l',c=>field.officials.map(o=>({id:o.id,skill:50,metres:5,clear:true})))
  let dead=0,longest=0,thrown=0,was=0,least=9
  for(let t=0;t<20*60;t+=.05){
    engine.update(.05);field.step(.05)
    const s=match.snapshot(),all=[...field.bodies,...field.officials]
    for(const b of all)for(const o of all)if(o!==b)least=Math.min(least,Math.hypot(b.u-o.u,b.v-o.v))
    if(s.phase==='live'){dead=0;near.push(Math.min(...field.officials.map(o=>Math.hypot(o.u-field.ball.u,o.v-field.ball.v))))}else if(s.phase==='dead')longest=Math.max(longest,dead+=.05)
    if(field.ball.free&&field.ball.mode==='shot'&&was!==field.ball.from){thrown++;was=field.ball.from}
  }
  const s=match.snapshot();near.sort((a,b)=>a-b)
  assert(s.score.a>25&&s.score.b>25&&s.team.a+s.team.b>5&&thrown>4,JSON.stringify([s.score,s.team,thrown]))
  assert(longest<25,String(longest));assert(least>=apart-1e-6,'nobody stands in anybody, and '+least)
  const inside=near.filter(d=>d>=6&&d<=10).length/near.length
  assert(inside>.9,`the nearer official is 6 to 10 m from the ball for ${inside} of the live game`)
  // When it is over they no longer follow the ball: the captain walks up to one of them to rate the other side.
  for(const id of side('b').players)match.leave(id,'left')
  engine.update(.05);assert(['defaulted','final'].includes(match.snapshot().phase))
  for(let t=0;t<2;t+=.05)field.step(.05)
  const stood=field.officials.map(o=>({u:o.u,v:o.v}))
  field.ball.by=null;Object.assign(field.ball,{mode:'loose',u:-stood[0].u,v:-stood[0].v,h:.12,vu:0,vv:0,vh:0})
  for(let t=0;t<20;t+=.05)field.step(.05)
  for(const [i,o] of field.officials.entries())assert(Math.hypot(o.u-stood[i].u,o.v-stood[i].v)<.3,`official ${i} went from ${JSON.stringify(stood[i])} to ${o.u}, ${o.v}`)
})
