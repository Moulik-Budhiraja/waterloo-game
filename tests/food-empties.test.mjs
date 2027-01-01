// Used cups, containers and plates over the shipped wallet, city, inventory, food
// journal, bins and counters. Only storage, the room and the physics are faked.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,InstancedMesh,Matrix4,Mesh,Vector3} from 'three'
import {world} from './wallet-world.mjs'
import {createClock} from '../src/things/game-clock/index.ts'
import {install} from '../src/things/food-and-drink-items/live.ts'
import {FoodItems} from '../src/things/food-and-drink-items/index.ts'
import {accepts} from '../src/things/food-and-drink-items/state.ts'
import {supports} from '../src/things/food-and-drink-items/placements.ts'
import {choices} from '../src/things/interaction-arbitration/live.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
import {itemId,key} from '../src/things/inventory-and-ownership/index.ts'

const pack=itemId('city-property','pack'),day=86400000,epoch=Date.UTC(2026,11,19,17)
const hooland={id:2100250005,x:425.371,z:-355.605},naija={id:2100280102,x:531.913,z:-583.751}
const bin=JSON.stringify(['food-bin',hooland.id,1,0])

function cafe(t,{db,food,now=epoch}={}){
  const clock=createClock(now),minute=()=>Math.floor(clock.now().instant/60000)
  const a=world(db,minute),{city,inv}=a,notes=[],providers=new Map(),undo=[]
  const bins=new InstancedMesh(undefined,undefined,1),group=new Group(),points=new Map()
  bins.name='bin';bins.setMatrixAt(0,new Matrix4());group.add(bins)
  const room={group,l:{b:{id:hooland.id}},level:1,y:0,yaw:0,world:(x,z)=>[x,z],
    activity:{points:{cells:points,at:()=>[...points.values()].flat()}}}
  const life={portions:0,hotLines:0,started:0,hands:{model:()=>new Mesh()},returns:city.returns,takeawayOpen:()=>false}
  const player={x:0,y:0,z:0,heading:0,grounded:true,elapsed:0}
  const physics={walls:{grid:{around:()=>[]}},viewCast:()=>1,blocked:()=>false,wet:()=>false,height:()=>0}
  const get={'inventory-and-ownership':inv,'game-clock':clock,'resident-model':{minute,resolve:(ns,n)=>ns+'/'+n},
    'save-state':{snapshot:()=>({status:'durable'})},
    'interaction-arbitration':{register(p){providers.set(p.id,p);return()=>providers.delete(p.id)}}}
  const page={state:city,life,drive:{},meals:new Map(),notify:m=>notes.push(english(m))}
  // An order needs a free hand, as in held-props-and-grips/orders.ts.
  city.property.handling.fit=()=>!inv.held('player').some(u=>u.grip)
  const live=install({city:page,player,rooms:{active:room,live:new Map()},avatar:{body:{}},controls:{},scene:new Group(),saved:food,
    physics,get:k=>get[k],checkpoint(){},onCleanup:f=>undo.push(f)},new FoodItems(async()=>{throw Error('not drawn')}))
  const stop=()=>{undo.reverse().forEach(f=>f());undo.length=0;a.stop()}
  t.after(stop)
  const x={a,city,inv,life,live,journal:live.journal,notes,physics,player,page,room,clock,stop,
    // Stand at a venue's meal counter.
    at({id,x:px,z}){
      room.l.b.id=id;player.x=px;player.z=z
      points.clear();points.set('0',[{x:px,y:0,z,radius:1.2,product:'meal'}])
    },
    atBin(){room.l.b.id=hooland.id;player.x=player.z=0;points.clear()},
    buy(type,venue,steal=false){
      if(venue)x.at(venue)
      if(!city.purchase(type,steal,true,venue&&{x:venue.x,y:0,z:venue.z}))return false
      const {item}=city.data
      life.product=item.type;life.portions=item.left
      return true
    },
    bite(){
      const g=city.food.gesture()
      if(!g)return false
      life.started=player.elapsed;player.elapsed+=1.6
      if(!g.commit())return false
      if(!city.data.item){life.product=undefined;life.portions=0}
      return true
    },
    finish(){while(city.data.item&&x.bite());return !city.data.item},
    eat(type,venue){assert.ok(x.buy(type,venue));assert.ok(x.finish())},
    offers:()=>[...providers.values()].flatMap(p=>p.query().map(o=>({label:o.label,priority:o.priority,run:()=>p.begin({},o)}))),
    press(label){
      const o=x.offers().find(o=>o.label===label)
      return !!o&&o.run()
    },
    // One frame of the food thing's update.
    frame(){live.journal.observe();live.clean()},
    skip(to){assert.equal(clock.skip({owner:'test',reason:'test',id:String(to),untilMs:to}).status,'complete')},
    packed:()=>inv.contents(pack).filter(v=>v.def.condition?.startsWith('food/')).map(v=>v.id),
    outcomes:()=>live.journal.active().map(u=>u.outcome??'food').sort(),
    reload(now=clock.now().instant){
      city.save()
      const saved=JSON.parse(JSON.stringify(live.save()))
      assert.ok(accepts(saved))
      const kept=new Map(a.db);stop()
      return cafe(t,{db:kept,food:saved,now})
    }}
  city.record('QA funds',900,'qa')
  return x
}
const room=x=>12-x.inv.contents(pack).length
const fill=(x,n=room(x))=>x.inv.register('supplies',1,{units:Array.from({length:n},(_,i)=>({
  key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}}))})
// Three packed plates and a bin that took its twelfth cup, as saves have them today.
function stuck(t){
  const x=cafe(t)
  for(const venue of [hooland,hooland,naija])x.eat('meal',venue)
  x.atBin()
  for(let n=0;n<12;n++){x.eat('coffee');assert.ok(x.press('Discard empty Filter coffee'))}
  assert.equal(x.inv.at(bin).length,12)
  x.eat('coffee')
  assert.deepEqual(x.offers(),[],'the full bin offers nothing')
  assert.equal(x.packed().length,4)
  return x
}

test('an old save with a full bin and three packed plates frees both',t=>{
  let x=stuck(t).reload()
  x.frame()
  assert.equal(x.inv.at(bin).length,12,'the bin stays full for the rest of the day')
  x=x.reload(epoch+day)
  const ids=x.inv.at(bin).map(v=>v.id)
  x.frame()
  assert.equal(x.inv.at(bin).length,0)
  for(const id of ids){
    assert.equal(x.journal.readUnit(id).outcome,'retired')
    assert.ok(x.inv.history(id).at(-1).cause.length,'leaving the city is an inventory event')
  }
  assert.ok(x.press('Discard empty Filter coffee'))

  const plates=x.packed(),{cash}=x.city.data
  assert.equal(plates.length,3)
  x.at(hooland)
  assert.ok(x.press('Return dirty plates'))
  assert.equal(x.packed().length,1,'another café keeps its own plate')
  assert.equal(x.press('Return dirty plates'),false)
  x.at(naija)
  assert.ok(x.press('Return dirty plates'))
  assert.deepEqual(x.packed(),[])
  assert.equal(x.city.data.cash,cash)
  x=x.reload()
  assert.equal(x.journal.blocked,false)
  for(const id of plates){
    assert.equal(x.inv.get(id),undefined)
    assert.equal(x.journal.readUnit(id).outcome,'retired')
  }
  x.eat('meal',hooland)
  assert.equal(x.packed().length,1)
})

test('a plate in the hand goes back too, and only from beside the counter',t=>{
  const x=cafe(t)
  fill(x)
  x.eat('meal',hooland)
  const [plate]=x.journal.plates()
  assert.equal(x.inv.get(plate.id).grip,2,'no room in the backpack')
  x.player.x+=1.3
  assert.equal(x.press('Return dirty plates'),false)
  x.player.x-=1.3
  for(const [busy,value] of [['seat',{}],['motion','eat']]){
    x.life[busy]=value
    assert.equal(x.press('Return dirty plates'),false)
    delete x.life[busy]
  }
  // The same key would otherwise buy another meal.
  const [point]=x.room.activity.points.at(),order=choices()({label:'Curry rice',point,order:true},false,()=>{},false,false)
  assert.ok(x.offers().find(o=>o.label==='Return dirty plates').priority>order.priority)
  assert.ok(x.press('Return dirty plates'))
  assert.deepEqual(x.journal.plates(),[])
  assert.ok(x.buy('meal',hooland))
})

test('the cleaners leave unfinished food, and empties someone has put away',t=>{
  let x=cafe(t)
  const table={at:[0,.75,.6],yaw:0,width:.5,depth:.5}
  supports.set(x.room,[table])
  // Half a meal, set down at a table.
  assert.ok(x.buy('meal',hooland));assert.ok(x.bite())
  const meal=x.city.data.property.food,{left}=x.journal.readUnit(meal)
  x.atBin()
  const put=x.offers().find(o=>o.label.startsWith('Set down '))
  assert.ok(put.run())
  assert.equal(JSON.parse(x.inv.get(meal).place.anchor)[0],'food-table')
  // A cup on a shelf at home.
  x.eat('coffee')
  const [cup]=x.journal.empties(),shelf=key('home-shelf',308)
  assert.ok(x.city.property.settle('city-property',[{kind:'drop',id:cup.id,holder:'player',
    place:{anchor:shelf,offsite:true}}],'player',undefined,()=>true))
  x=x.reload(epoch+3*day);x.frame()
  assert.equal(x.journal.readUnit(meal).left,left)
  assert.ok(x.inv.get(meal))
  assert.deepEqual(x.inv.at(shelf).map(v=>v.id),[cup.id])
})

test('the cleaners clear a plate from a table, a thrown cup at rest and an empty handed back',t=>{
  const x=cafe(t)
  supports.set(x.room,[{at:[0,.75,.6],yaw:0,width:.5,depth:.5}])
  fill(x)
  x.eat('meal',hooland);x.atBin()
  const [plate]=x.journal.plates()
  assert.ok(x.press('Set down dirty plate'))
  assert.equal(JSON.parse(x.inv.get(plate.id).place.anchor)[0],'food-table')
  // The places physics-and-ragdoll/throws.ts and a resident with full hands use.
  const y=cafe(t)
  const cups=[key('throws','cup',1),key('food-returns','resident/7')].map(anchor=>{
    y.eat('coffee')
    const [{id}]=y.journal.empties()
    assert.ok(y.city.property.settle('city-property',[{kind:'drop',id,holder:'player',place:{anchor,offsite:true}}],'player',undefined,()=>true))
    return id
  })
  for(const [saved,ids] of [[x,[plate.id]],[y,cups]]){
    const next=saved.reload(epoch+day)
    next.frame()
    for(const id of ids){
      assert.equal(next.inv.get(id),undefined)
      assert.equal(next.journal.readUnit(id).outcome,'retired')
    }
  }
})

test('the cleaners come at midnight on the nights the clocks change',t=>{
  for(const [dropped,checked,left] of [
    // Autumn: dropped at 00:10 and still there at 00:40 the same night.
    [Date.UTC(2027,10,7,4,10),Date.UTC(2027,10,7,4,40),1],
    // Spring: dropped at 23:30 and gone at 00:30.
    [Date.UTC(2027,2,14,4,30),Date.UTC(2027,2,14,5,30),0]]){
    let x=cafe(t,{now:dropped})
    x.frame();x.eat('coffee')
    assert.ok(x.city.food.dropEmpties())
    x=x.reload(checked);x.frame()
    assert.equal(x.outcomes().length,left,new Date(checked).toISOString())
  }
})

test('a skip over several days leaves the same city as playing each one, and idle days write nothing',t=>{
  const state=x=>x.journal.save().units
  const first=stuck(t),food=JSON.parse(JSON.stringify(first.live.save())),{db}=first.a
  const played=cafe(t,{db:new Map(db),food}),skipped=cafe(t,{db:new Map(db),food})
  for(let n=1;n<=5;n++){played.skip(epoch+n*day);played.frame();played.frame()}
  skipped.skip(epoch+5*day);skipped.frame()
  assert.equal(skipped.inv.at(bin).length,0)
  assert.deepEqual(state(played),state(skipped))
  for(const x of [played,skipped])assert.equal(x.city.data.property.receipts.length,first.city.data.property.receipts.length+1)
  const bytes=skipped.a.belongings().length
  for(let n=6;n<=30;n++){skipped.skip(epoch+n*day);skipped.frame()}
  assert.equal(skipped.a.belongings().length,bytes)
})

test('a cleaning that never reached storage happens again after a reload, once',t=>{
  const x=stuck(t),food=JSON.parse(JSON.stringify(x.live.save())),kept=new Map(x.a.db)
  x.skip(epoch+day);x.frame()
  assert.equal(x.inv.at(bin).length,0)
  const b=cafe(t,{db:kept,food,now:epoch+day})
  assert.equal(b.inv.at(bin).length,12)
  b.frame()
  assert.equal(b.inv.at(bin).length,0)
  assert.equal(b.journal.blocked,false)
  assert.equal(b.reload().journal.blocked,false)
})

test('a refused write leaves every plate, cup and bin as it was',t=>{
  const x=stuck(t),{settle}=x.city.property
  const before=x.outcomes(),held=x.packed()
  x.city.property.settle=()=>false
  x.at(hooland)
  assert.equal(x.press('Return dirty plates'),false)
  assert.equal(x.city.food.dropEmpties(),false)
  x.skip(epoch+day);x.frame()
  assert.deepEqual(x.outcomes(),before)
  assert.deepEqual(x.packed(),held)
  assert.equal(x.inv.at(bin).length,12)
  x.city.property.settle=settle
  x.frame()
  assert.equal(x.inv.at(bin).length,12,'it waits a minute before the next try')
  x.skip(epoch+day+60000);x.frame()
  assert.equal(x.inv.at(bin).length,0)
})

test('a half-eaten meal in a bin is written off with its contents',t=>{
  let x=cafe(t)
  assert.ok(x.buy('half'));assert.ok(x.bite())
  const id=x.city.data.property.food
  assert.ok(x.press('Discard Mixed chicken'))
  assert.equal(x.journal.readUnit(id).left,3)
  x.skip(epoch+day);x.frame()
  assert.equal(x.inv.get(id),undefined)
  const {left,loss,outcome}=x.journal.readUnit(id)
  assert.deepEqual([left,loss,outcome],[0,450,'retired'])
  x=x.reload()
  assert.equal(x.journal.blocked,false)
  assert.equal(x.journal.save().doses.length,1)
})

test('with no bin near, empties go on clear ground and the cleaners take them overnight',t=>{
  let x=cafe(t)
  x.eat('meal',hooland)
  for(let n=0;n<9;n++)x.eat('coffee')
  // One taken without paying, which still belongs to the shop.
  assert.ok(x.buy('coffee',undefined,true));assert.ok(x.finish())
  const cups=x.journal.empties().map(u=>u.id)
  assert.equal(cups.length,10)
  x.physics.blocked=()=>true
  assert.equal(x.city.food.dropEmpties(),false)
  assert.equal(x.city.food.empties(),10)
  x.physics.blocked=()=>false
  // Water, a closed view, and ground more than a step up or down.
  for(const [check,value] of [['wet',true],['viewCast',0],['height',.3],['height',-.3]]){
    const open=x.physics[check]
    x.physics[check]=()=>value
    assert.equal(x.city.food.dropEmpties(),false,check)
    x.physics[check]=open
  }
  // A wall to the east.
  x.physics.blocked=u=>u>x.player.x+.3
  assert.ok(x.city.food.dropEmpties())
  assert.equal(x.city.food.empties(),0)
  const spots=cups.map(id=>x.inv.get(id).place)
  for(const [n,a] of spots.entries()){
    assert.ok(a.xyz[0]<=x.player.x+.3)
    assert.ok(Math.hypot(a.xyz[0]-x.player.x,a.xyz[2]-x.player.z)<1.25)
    for(const b of spots.slice(0,n))assert.ok(Math.hypot(a.xyz[0]-b.xyz[0],a.xyz[2]-b.xyz[2])>=.25)
  }
  assert.equal(x.packed().length,1,'a café plate is never litter')
  x=x.reload();x.frame()
  assert.deepEqual(cups.map(id=>x.inv.get(id).place),spots)
  // A thrown cup lands as litter as well.
  assert.ok(x.buy('coffee'))
  const mesh=new Mesh();assert.ok(x.city.food.launch(mesh,new Vector3(1,2,0)))
  x.city.food.impact([1,0,0])
  assert.equal(x.outcomes().filter(o=>o==='shell').length,11)
  x=x.reload(epoch+day);x.frame()
  assert.deepEqual(x.outcomes(),['dirty'])
  assert.equal(x.reload().journal.blocked,false)
})

test('empties land on the deck the player stands on, or the ground beneath it',t=>{
  for(const level of [0,19]){
    const x=cafe(t)
    x.eat('coffee')
    x.physics.height=(_x,_z,near)=>near>10?19:0
    x.player.y=level
    const [{id}]=x.journal.empties()
    assert.ok(x.city.food.dropEmpties())
    assert.equal(x.inv.get(id).place.xyz[1],level)
  }
})

test('the last bite says how to make room for what is in the backpack',t=>{
  const say=load=>{
    const x=cafe(t);load(x)
    assert.ok(x.buy('coffee'));assert.equal(x.finish(),false)
    assert.equal(x.city.data.item.left,1)
    return [x,x.notes.at(-1)]
  }
  const [x,cups]=say(x=>{while(room(x))x.eat('coffee')})
  assert.equal(cups,'Your backpack is full. Put your empties in a bin, or drop them from your phone.')
  assert.ok(x.city.food.dropEmpties())
  assert.ok(x.finish())
  const [,plates]=say(x=>{x.eat('meal',hooland);fill(x)})
  assert.equal(plates,'Your backpack is full. Take your dirty plates back to the café counter.')
  const [,books]=say(x=>fill(x))
  assert.equal(books,'Make room in your bag for the empty container.')
})

test('filling up at a fountain reuses the empty bottle',t=>{
  let x=cafe(t),last
  for(let n=0;n<20;n++){
    assert.ok(x.city.refill(true))
    x.life.product='drink';x.life.portions=3
    const id=x.city.data.property.food
    if(last){
      assert.equal(x.journal.readUnit(last).successor,id)
      assert.equal(x.inv.get(last),undefined)
    }
    assert.equal(x.packed().length,0)
    assert.ok(x.finish())
    ;[last]=x.packed()
    assert.equal(x.packed().length,1)
    if(n===9)x=x.reload()
  }
  // A bottle taken without paying still belongs to the shop.
  x=cafe(t)
  assert.ok(x.buy('drink',undefined,true));assert.ok(x.finish())
  const [taken]=x.packed()
  assert.ok(x.city.refill(true))
  assert.deepEqual(x.packed(),[taken])
  // A coffee cup is no bottle.
  x=cafe(t);x.eat('coffee')
  assert.ok(x.city.refill(true))
  assert.equal(x.packed().length,1)
})
