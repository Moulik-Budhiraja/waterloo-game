import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph,initial,accepts} from '../../../src/things/home-utilities-and-hvac/index.ts'
import {climate,zone,fitBay} from '../../../src/things/home-utilities-and-hvac/climate.ts'
import {stockEquipment} from '../../../src/things/home-utilities-and-hvac/equipment.ts'
import {impact,bay} from '../../../src/things/home-utilities-and-hvac/room.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
function setup(system='furnace',temperature=20,rooms=['a'],outdoor=temperature){
  const seed=initial('house',{electric:true,account:true,block:true,gas:true,gasAccount:true},system==='strip'?rooms:[])
  seed.climate=climate(system,rooms.map(r=>zone(r,temperature,true)),outdoor)
  return graph(seed)
}
function press(g,k,r='a'){return g.control(r).operate(k,g.stats().revision)}
const room=g=>g.read().climate.zones[0]
test('one plant, separate dampers, supply faults, manual isolation and offscreen restore',()=>{
  const g=setup('furnace',20,['a','b'])
  assert.equal(g.stats().watts,500)
  g.advance(30000);g.fault('a','return',true)
  assert(!room(g).heating);assert.equal(g.stats().watts,500)
  assert(g.operate('plant',g.stats().revision))
  g.setSource('block',false,2);g.setSource('block',true,3)
  const q=graph(JSON.parse(JSON.stringify(g.read())))
  assert.equal(q.stats().watts,0)
  q.advance(60000)
  assert.equal(room(q).temperature,20.05);assert.equal(q.read().energy,'15000000')
  assert.equal(q.read().climate.gasEnergy,'540000000')
  assert(q.operate('plant',q.stats().revision));assert.equal(q.stats().watts,500)
  assert(!room(q).heating)
})
test('lower and upper inclusive thresholds, stops and call memory',()=>{
  for(const t of [20,21.5,22.5,23]){
    const g=setup('furnace',t)
    assert(press(g,'plus'));assert.equal(room(g).heating,t<=21.5)
    while(press(g,'plus')){}
    assert.equal(room(g).target,25)
    while(press(g,'minus')){}
    assert.equal(room(g).target,15)
  }
  const g=setup('furnace',20.5)
  g.advance(60000);assert(room(g).call)
  assert(press(g,'enable'));assert(!room(g).call)
  assert(press(g,'enable'));assert(!room(g).call)
})
test('cooling survives partial minute checkpoint, inhibits heating',()=>{
  const g=setup('strip',24)
  g.advance(550);assert(press(g,'selector'));g.advance(44561)
  const q=graph(g.read());q.advance(60550)
  assert.equal(q.read().energy,'27300000')
  assert.equal(room(q).temperature,24-59.45/600)
  assert(press(q,'plus'));assert(press(q,'plus'));assert(press(q,'plus'));assert(press(q,'plus'))
  assert.equal(q.stats().watts,455);assert(press(q,'selector'));assert.equal(q.stats().watts,1000)
})
test('drift bounds, frame independent integration and validation',()=>{
  for(const [t,out,expected] of [[-40,-90,-40],[50,100,50],[20,40,20.02],[20,0,19.98]]){
    const g=setup('boiler',t,['a'],out);press(g,'wheel')
    const q=graph(g.read())
    for(let i=1;i<=60;i++)g.advance(i*1000)
    q.advance(60000);assert.deepEqual(q.read(),g.read());assert.equal(room(g).temperature,expected)
    const s=g.read();s.climate.zones[0].heatMs=1;assert(!accepts([s]))
  }
})
test('isolated strip circuit, restart overload, gas independence',()=>{
  const g=setup('strip',20,['a','b'])
  g.setSource('gas',false,2)
  assert.equal(g.stats().watts,2000)
  g.confirmed({extra:{port:'strip/a',watts:2601}})
  assert(!room(g).heating);assert.equal(g.stats().watts,1000)
  assert(!g.verb('strip/a'))
  g.confirmed({extra:{port:'strip/a',watts:2600}})
  assert(g.operate('strip/a',g.stats().revision));assert.equal(g.stats().watts,4600)
})
test('sash bounds and paired collision',()=>{
  for(const width of [584,585,800,914,915])assert.equal(fitBay({...bay,width})?.wing,width>=585&&width<=914?(width-407)/2:undefined)
  assert(!fitBay({...bay,escape:true}));assert(!fitBay({...bay,sliding:false}))
  assert.deepEqual(impact(),{position:[0,1.1525,-.097],pairs:[['probe','cooler']]})
})
test('equipment recipes, part mass, strip clearance including one millimetre obstruction',()=>{
  const api=furniture(new AbortController().signal)
  for(const m of ['electric-tank','gas-tank','sump','pump-switch','thermostat','boiler','furnace','grille','radiator','strip','cooler','duct','branch','pipe']){
    const files=JSON.parse(readFileSync('public/assets/things/home-utilities-and-hvac/'+m+'/files.json'))
    const {definition,cost}=stockEquipment(api,m,files)
    assert(cost.triangles<=3600)
    assert.equal(definition.data.roles.reduce((n,r)=>n+r.grams,0),definition.data.dryGrams)
    if(m!=='strip')continue
    const pose={center:[0,0,0],rotation:[0,0,0,1]}
    const room={instance:'dry',support:{pose,id:'wall',ancestors:[],gap:()=>0},connected:true,required:[],route:()=>true,
      obstacles:[{...pose,type:'box',kind:'solid',id:'curtain',center:[0,.1,.415],size:[.1,.1,.1]}]}
    assert(api.fit(definition,pose,room).ok)
    room.obstacles[0].center[2]-=.001
    assert(!api.fit(definition,pose,room).ok)
  }
})
