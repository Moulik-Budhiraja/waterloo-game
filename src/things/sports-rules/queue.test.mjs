import test from 'node:test'
import assert from 'node:assert/strict'
import {createQueue,fresh,validBook,me} from './queue.ts'
import {accepts,createRules} from './index.ts'

const skill=id=>id===me?50:Number(id.slice(1))
const make=(groups,able)=>{const q=createQueue(fresh(),skill,able);q.book.groups=groups.map(g=>[...g]);return q}
const line={a:['r60','r40','r30'],b:['r55','r45','r35']}

test('acceptance 10: three wins in a row and two groups waiting send the winners off',()=>{
  for(const [groups,stays] of [[[['r20','r21'],['r22']],false],[[['r20','r21']],true]]){
    const q=make([['r1','r2','r3']])
    let now=line
    for(let i=1;i<3;i++){
      q.book.groups=[['r1','r2','r3']]
      const r=q.finish(now,'a')
      assert.deepEqual([r.stays,r.wins],[true,i])
      const next=q.pick()
      assert.deepEqual(new Set(next.b),new Set(line.a),'the winners stay together')
      now={a:next.b,b:next.a}
    }
    q.book.groups=groups.map(g=>[...g])
    assert.deepEqual(q.finish(now,'a'),{stays,wins:3,waiting:groups.length})
    const next=q.pick(),on=[...next.a,...next.b]
    assert.equal(on.length,6);assert.equal(new Set(on).size,6)
    assert(groups.flat().every(p=>on.includes(p)),'whoever waited plays')
    assert.equal(line.a.every(p=>on.includes(p)),stays)
    if(!stays)assert.deepEqual(q.book.groups,[line.a],'the winners wait together')
  }
})
test('whole groups go on in order, and a new side of winners starts again from one',()=>{
  const q=make([['r1','r2'],['r3','r4'],[me]])
  assert(q.finish(line,'b').stays)
  const {a,b}=q.pick()
  assert.deepEqual([a,b],[['r1','r2',me],line.b]);assert.deepEqual(q.book.groups,[['r3','r4'],line.a])
  assert.deepEqual(q.finish({a,b},'a'),{stays:true,wins:1,waiting:2})
  assert(!q.has(me),'the player keeps their place as a winner')
  assert.deepEqual(q.pick(),{a:['r3','r4','r60'],b:['r1','r2',me]})
})
test('captains choose in turn by skill and respect',()=>{
  const pool=[['r80','r70','r52'],['r48','r20'],[me]]
  const sides=respect=>{const q=make(pool);q.book.respect=respect;return q.pick()}
  // At 0 the player rates 50, below r52. At 5 they rate 60 and are chosen before r52.
  assert.deepEqual(sides(0),{a:['r80',me,'r20'],b:['r70','r52','r48']})
  assert.deepEqual(sides(5),{a:['r70',me,'r48'],b:['r80','r52','r20']})
  const q=make([])
  assert.equal(q.respect(9),10);assert.equal(q.respect(-20),0)
})
test('somebody who does not come loses the place but not the turn',()=>{
  const q=make([['r1','r2'],[me]])
  q.finish(line,'b')
  const sides=q.pick(),next=q.miss(sides)
  assert.deepEqual(next,{a:['r1','r2','r60'],b:line.b});assert.equal(q.ahead(me),0)
  const alone=make([['r1','r2'],[me]])
  alone.finish({a:[],b:line.b},'b')
  assert.deepEqual(alone.miss(alone.pick()),{a:['r1','r2'],b:['r55','r45']})
})
test('too few people make equal sides, and below two a side nobody plays',()=>{
  const q=make([['r1','r2','r3','r4','r5']]),five=q.pick()
  assert.deepEqual([five.a.length,five.b.length,q.people().length],[2,2,1])
  assert.equal(make([['r1','r2','r3']]).pick(),null)
  // The hurt are passed over.
  const some=make([['r1','r2'],['r3','r4','r5']],p=>p!=='r2')
  assert(![...Object.values(some.pick()).flat(),...some.people()].includes('r2'))
})
test('acceptance 9: five minutes far away empties the place in the queue',()=>{
  const q=make([['r1','r2']])
  assert(q.join(me));assert(!q.join(me));assert.equal(q.ahead(me),2)
  for(let i=0;i<2998;i++)assert.equal(q.tick(.1,41),false)
  q.tick(.1,39);assert.equal(q.book.away,0,'coming back starts the time again')
  let t=0
  while(!q.tick(.1,41)&&t<400)t+=.1
  assert(Math.abs(t-299.9)<.15,String(t));assert(!q.has(me));assert(!q.leave(me))
})
test('the queue and respect are kept with the matches, and an older record still loads',()=>{
  const saved={matches:[],finals:[]}
  assert(accepts(saved));assert(accepts({...saved,courts:{park:fresh()}}))
  assert(!accepts({...saved,courts:{park:{...fresh(),respect:11}}}));assert(!accepts({...saved,courts:[]}))
  assert(!validBook({...fresh(),groups:[['x'],['x']]}))
  const one=createRules({now:()=>1,saved})
  assert(!('courts' in one.save()))
  const book=one.court('park');book.respect=7;book.groups=[['r1',me]];one.keep()
  const two=createRules({now:()=>1,saved:JSON.parse(JSON.stringify(one.save()))})
  assert.deepEqual(two.court('park'),{groups:[['r1',me]],streak:null,respect:7,away:0})
})
test('a full pickup game puts somebody in the queue, and sends the next person on when one leaves',()=>{
  const e=createRules({now:()=>1}),q=make([['r1','r2']])
  const place={world:'w',x:0,y:0,z:0,yaw:0,length:28,width:15},side=k=>({name:k,players:[1,2,3].map(i=>k+i)})
  e.service.open('t',{id:'g',rules:'basketball-pickup',start:0,place,sides:{a:side('a'),b:side('b')}})
  const m=e.service.match('g')
  e.host({join:(_,p)=>q.join(p),leave:(_,p)=>q.leave(p),next:()=>q.next()})
  assert.equal(m.join(me),'queued');assert.equal(m.join(me),'duplicate');assert(q.has(me))
  m.event({source:'x',serial:1,instant:m.snapshot().instant,kind:'restart',actor:'a1'})
  assert.equal(m.snapshot().phase,'live')
  assert.equal(m.leave('a2','left'),'committed')
  assert.deepEqual([m.snapshot().line.a.active,m.snapshot().phase],[['a1','r1','a3'],'live'])
  assert.equal(m.leave(me,'left'),'committed');assert(!q.has(me));assert.equal(m.leave(me,'left'),'invalid')
  m.leave('b1','left');m.leave('b2','left')
  // The queue is empty now, so that side is one short, and the next to come goes straight in at a dead ball.
  assert.equal(m.snapshot().line.b.active.length,2)
  m.event({source:'x',serial:2,instant:m.snapshot().instant,kind:'score',actor:'a1',data:{points:1}})
  assert.equal(m.join(me),'committed');assert(m.snapshot().line.b.active.includes(me))
})
