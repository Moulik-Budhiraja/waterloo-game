import {test} from 'node:test'
import assert from 'node:assert/strict'
import {graph,initial,accepts} from '../../../src/things/home-utilities-and-hvac/index.ts'
import {climate,zone} from '../../../src/things/home-utilities-and-hvac/climate.ts'
import {water,L,depth} from '../../../src/things/home-utilities-and-hvac/water.ts'

function seed(kind,pump=false){
  const s=initial('test',{electric:true,account:true,block:true,water:true,waterAccount:true,gas:true,gasAccount:true})
  s.water=water(kind,pump)
  s.water.floor.cells=64
  return s
}
const press=(g,key)=>g.control('a').operate(key,g.stats().revision)
for(const kind of ['gas-tank','electric-tank']){
  test(kind+' hot reserve, pressure and metered recovery',()=>{
    const g=graph(seed(kind))
    g.setSource('block',false,2,100)
    assert.equal(g.draw(2*L,200,1).hot,2*L)
    assert.equal(g.draw(2*L,200,1).hot,2*L)
    assert.equal(g.draw(L,200,1),undefined)
    g.setSource('block',true,3,300);g.advance(30300)
    const {water:w,energy}=g.read()
    assert.equal(w.tank.hot,(kind==='gas-tank'?150:149)*L)
    assert.equal(w.tank.volume,150*L);assert.equal(w.meter,String(2*L))
    assert.equal(energy,kind==='gas-tank'?'3000000':'135000000')
    assert.equal(w.gas,kind==='gas-tank'?'360000000':'0')
    g.setSource('water',false,2);assert.equal(g.draw(L,30300,2).hot,0)
    g.setSource('water',true,3);g.advance(60300)
    assert.equal(g.stats().watts,0)
    assert.equal(g.draw(149*L,60300,3).hot,149*L)
    assert.equal(g.draw(2*L,60300,4).cold,L)
  })
  test(kind+' breach, shut, durable reload, controlled refill',()=>{
    const g=graph(seed(kind))
    g.advance(50);assert(g.failure('vessel'));assert(!g.failure('vessel'))
    g.advance(550);assert(press(g,'feed'))
    assert.equal(g.read().water.spilled,String(150.15*L))
    g.advance(700)
    const q=graph(JSON.parse(JSON.stringify(g.read())))
    q.failure('vessel',false);q.advance(1700)
    assert.equal(q.read().water.tank.volume,0)
    assert(press(q,'feed'));q.advance(501699)
    assert.equal(q.draw(L,501699,1).cold,0)
    q.advance(501700);assert.equal(q.read().water.tank.volume,150*L)
    assert.equal(q.read().water.tank.hot,0);assert.equal(q.stats().watts,0)
    assert(press(q,'tank-enable'));assert(q.stats().watts>0)
    assert.equal(q.read().water.spilled,String(150.15*L))
    q.failure('inlet');q.failure('feed');assert(!press(q,'feed'))
    q.advance(502700);assert.equal(q.read().water.spilled,String(150.45*L))
    q.setSource('water',false,2);q.advance(503700);assert.equal(q.read().water.spilled,String(150.45*L))
  })
}
test('one loop charge, sealed repair, explicit service receipt and restart',()=>{
  const s=seed();s.climate=climate('boiler',[zone('a'),zone('b')])
  const g=graph(s)
  g.advance(200);g.fault('a','radiator',true);g.fault('b','loop',true)
  assert.equal(g.read().water.spilled,String(24*L))
  g.advance(300);assert.equal(g.stats().watts,0)
  g.fault('a','radiator',false);assert(!g.fillLoop(24*L,1,true))
  g.fault('b','loop',false);assert(press(g,'power'));assert.equal(g.stats().watts,0)
  assert(!g.fillLoop(24*L,1,false));assert(!g.fillLoop(L,1,true))
  assert(g.fillLoop(24*L,1,true));assert.equal(g.stats().watts,150)
  assert(!g.fillLoop(24*L,1,true))
})
function sump(){
  const s=seed(undefined,true)
  s.water.pit.volume=40*L;s.water.floor.contacts=[{branch:'outlets',index:0,mm:2}]
  const g=graph(s);g.liquid(12);g.setSource('block',false,2)
  return g
}
test('overflow, wet trip through outage, durable recovery, inspection then manual reset',()=>{
  const g=sump()
  g.advance(200000);assert.equal(g.read().water.floor.volume,0)
  g.advance(201249);assert.equal(g.read().switches.outlets.position,'closed')
  g.advance(201250);assert.equal(g.read().switches.outlets.position,'tripped')
  g.advance(210000)
  assert.equal(Array.from({length:64},(_,i)=>depth(g.read().water,i)).filter(Boolean).length,8)
  const remote=sump();remote.advance(1000);remote.advance(210000)
  const q=graph(remote.read())
  for(const a of [g,q]){
    a.liquid(0);a.setSource('block',true,3)
    a.advance(230000);assert.equal(a.read().water.pit.volume,17*L)
    assert.equal(a.read().water.floor.volume,.98*L)
    a.advance(233256);assert.equal(a.read().water.pit.volume,10*L-24000)
    assert.equal(a.stats().watts,0);a.advance(1210000)
    assert.equal(a.read().water.floor.volume,0)
    assert(!a.verb('outlets'));assert(a.inspect('outlets',true));assert.equal(a.verb('outlets'),'Reset')
    assert(a.operate('outlets',a.stats().revision))
  }
  assert.deepEqual(q.read(),g.read())
})
test('severed outlet, blockage, float, failed basin and owner inflow',()=>{
  const g=sump();g.failure('float');g.setSource('block',true,3);g.advance(1000)
  assert.equal(g.stats().watts,0)
  g.failure('float',false);g.failure('blocked');press(g,'pump-enable')
  assert.equal(g.stats().watts,0)
  g.failure('blocked',false);press(g,'pump-enable');g.failure('outlet')
  g.advance(2000);assert.equal(g.read().water.spilled,String(129000000))
  g.failure('basin');g.advance(3000)
  assert.equal(g.read().water.spilled,String(40.3*L))
  const s=g.read();s.water.pit.actual=3
  const q=graph(s);q.liquid(90);q.advance(4000)
  assert.equal(q.read().water.spilled,String(40.3*L+3000))
  s.water.pit.volume=-1;assert(!accepts([s]))
})
test('floor edges, pending water, drain and visual cap preserve volume',async()=>{
  const {spread}=await import('../../../src/things/home-utilities-and-hvac/pool.ts')
  const cells=Array.from({length:9},(_,i)=>({row:Math.floor(i/3),column:i%3,edges:[i-1,i+1,i-3,i+3]}))
  cells[1].edges=[];assert.deepEqual(spread(cells,0),[0,3,4,6,5,7,2,8])
  const s=seed('gas-tank');s.water.floor.cells=0
  const g=graph(s);g.failure('vessel');g.setSource('water',false,2);g.advance(10000)
  const held=g.read();assert.equal(held.water.floor.volume,150*L)
  held.water.floor.cells=1;held.water.floor.drains=1
  const q=graph(held);q.advance(11000)
  assert.equal(q.read().water.floor.volume,149.8*L)
  assert(depth(q.read().water,0)>10)
})
test('rain clamping, partial overflow and cycling are independent of time slicing',()=>{
  const s=seed(undefined,true)
  s.water.pit.volume=60*L-13;s.water.pit.melt=1
  const a=graph(s),b=graph(s)
  for(const g of [a,b]){
    g.liquid(11.4);assert.equal(g.read().water.pit.inflow,6000)
    g.liquid(90);assert.equal(g.read().water.pit.inflow,30000)
    g.setSource('block',false,2);g.advance(1)
    assert.equal(g.read().water.floor.volume,29987)
    g.setSource('block',true,3)
  }
  a.advance(840000)
  for(let t=1;t<840000;t+=137)b.advance(t)
  b.advance(840000)
  assert.deepEqual(a.read(),b.read())
})
test('simultaneous breach ordering and durable consistency',()=>{
  const s=seed();s.climate=climate('boiler',[zone('a'),zone('b')])
  const g=graph(s)
  const hits=[{room:'b',part:'loop'},{room:'a',part:'radiator'}]
  assert(g.breaches(hits));assert(!g.breaches(hits))
  assert.equal(g.read().water.breach,'a/radiator')
  const corrupt=g.read();corrupt.water.floor.volume++
  assert(!accepts([corrupt]));assert.throws(()=>g.restore(corrupt))
})
