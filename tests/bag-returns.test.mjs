// Giving bags back: what it settles, and what a reload leaves possible at the station.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {world} from './wallet-world.mjs'
import {phys} from './world.mjs'
import {Encounters,carries} from '../src/encounters.ts'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {Response,path,resident} from '../src/response.ts'
import {install,satchels} from '../src/things/inventory-and-ownership/live.ts'
import {itemId} from '../src/things/inventory-and-ownership/index.ts'
import {bindOrders} from '../src/things/held-props-and-grips/orders.ts'

const css=registerHooks({load:(url,ctx,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,ctx)})
const {Connections}=await import('../src/connections.ts')
css.deregister()

// A stranger with a satchel, somebody watching, and the player beside them.
function street(t,shop=world()){
  t.after(()=>shop.stop())
  const encounters=new Encounters(),p={x:0,y:0,z:0,heading:0,elapsed:0,speed:0,grounded:true}
  let id=100001
  while(!carries({id,action:'walk'},encounters))id++
  const owner={id,x:0,y:0,z:-1.2,a:Math.PI,action:'walk'},witness={id:100067,x:3,y:0,z:-2,a:0,action:'walk'}
  const flat={wet:()=>false,blocked:()=>false,plan:{at:()=>undefined,floor:()=>0}}
  const city=Object.assign(Object.create(Connections.prototype),{state:shop.city,p,drive:{pressed:-1},life:{visible:()=>true},
    crowd:{encounters,selected:[owner,witness],dogs:{visible:new Map()},flee:new Map(),phys:flat},
    panel:{hidden:true},satchels:{air:new Map()},allows:()=>true,notify(){}})
  satchels(shop.inv,encounters,()=>10,n=>'citizen/'+n,()=>({city:'Waterloo',room:'exterior',level:0}),()=>true).issue(id)
  return {shop,d:shop.city.data,city,owner,witness,encounters,
    knock(){city.collision(owner,0,-6,undefined,'vehicle',false);encounters.active.clear()},
    // Satchels moves the bag at contact and reports it, and Connections settles what follows.
    take(){handover(()=>{assert(encounters.pickup(p,encounters.bags.get(id)));return {id,returned:false}})},
    give(){handover(()=>{
      assert(encounters.property('return',{id,x:0,y:0,z:-1.2,angle:0}));encounters.carrying=undefined
      return {id,returned:true}
    })}}
  function handover(draw){city.satchels.draw=draw;city.fight(0,{body:{controlled:true}})}
}
const bill=s=>[s.d.owed,s.d.reports,s.d.cash]
test('giving a dropped bag back cancels the fine for taking it',t=>{
  const s=street(t)
  s.knock();s.take()
  assert.deepEqual(bill(s),[18,1,45])
  // Setting it down and picking it up again is fined again, and settled with the rest.
  s.city.drop();Object.assign(s.city.p,s.encounters.bags.get(s.owner.id),{id:undefined});s.take()
  assert.deepEqual(bill(s),[36,2,45])
  s.give()
  assert.deepEqual(bill(s),[0,0,45])
  assert(s.shop.city.apologize(s.witness.id))
  const again=s.shop.reload()
  t.after(()=>again.stop())
  assert.deepEqual([again.city.data.owed,again.city.data.reports,again.city.data.cash],[0,0,45])
})
test('only the bag is settled, never another fine, a robbery or money already paid',t=>{
  const s=street(t)
  s.shop.city.incident('Vehicle collision',45,[s.witness.id],s.owner.id)
  s.knock();s.take();s.give()
  assert.deepEqual(bill(s),[45,1,45],'the crash is still owed')

  const robbed=street(t)
  robbed.shop.city.incident('Assault',25,[robbed.witness.id],robbed.owner.id)
  robbed.knock();robbed.take();robbed.give()
  assert.deepEqual(bill(robbed),[43,2,45],'so are a push and the bag taken after it')

  const paid=street(t)
  paid.knock();paid.take();paid.shop.city.repay();paid.give()
  assert.deepEqual(bill(paid),[0,0,27],'a fine already paid stays paid')

  const part=street(t)
  part.shop.city.money.post('Spent',-3500,'test')
  part.knock();part.take();part.shop.city.repay()
  assert.deepEqual(bill(part),[8,1,0])
  part.give()
  assert.deepEqual(bill(part),[0,0,0],'only the unpaid part goes')
  part.shop.city.bagReturned(part.owner.id)
  assert.deepEqual(bill(part),[0,0,0])
})
test('a report the wallet refuses a fine for is not left behind',t=>{
  const s=street(t)
  s.shop.city.money.issue=()=>false
  s.shop.city.incident('Assault',25,[s.witness.id],s.owner.id)
  assert.deepEqual(bill(s),[0,0,45])
})
test('asking the player to stop following never improves what somebody thinks of them',t=>{
  const s=street(t),{owner,city,d}=s
  Object.assign(city,{tracking:new Map(),until:0,clock:()=>0,near:()=>true})
  for(const [before,after] of [[-4,-4],[2,-1]]){
    Object.assign(owner,{route:{time:0,moving:1},a:0});Object.assign(city.p,{z:1,speed:1})
    city.crowd.flee.clear();s.shop.city.remember(owner.id).trust=before
    for(let n=0;n<9;n++)city.before(1)
    assert(city.crowd.flee.has(owner.id))
    assert.equal(d.people[owner.id].trust,after)
  }
})

function station(t,shop=world()){
  t.after(()=>shop.stop())
  const p=new Walker(),w=new Response(phys,resident('player',[0,0],0),shop.city),encounters=new Encounters(),life=new Life(),notes=[]
  const ctx={city:{state:shop.city,life,drive:{},out:false,satchels:{air:new Map()}},player:p,physics:phys,rooms:{},avatar:{body:{}},
    people:{selected:[],encounters,station:w},onCleanup(){}}
  install(ctx,shop.inv,{minute:()=>10,resolve:(ns,n)=>ns+'/'+n})
  bindOrders(ctx,shop.inv,{register:()=>()=>{},flight:()=>false,canIssue:()=>true},()=>undefined)
  const city=Object.assign(Object.create(Connections.prototype),{state:shop.city,p,crowd:{encounters,selected:[],phys,flee:new Map()},
    drive:{},life,panel:{hidden:true},satchels:{},allows:()=>true,notify:m=>notes.push(m.key)})
  w.restore()
  return {shop,w,p,city,notes,at(i){const [x,z]=path[[10,12][i]];p.teleport(x,phys.height(x,z),z,0);return w.cases[i]},
    wait(seconds){for(let n=0;n<seconds*24;n++){p.elapsed+=1/24;w.tick(1/24,p,{cars:[]},{closed:()=>false,trains:[]})}}}
}
test('after a reload the owner takes the station bag back without another shove',t=>{
  for(const i of [0,1]){
    const s=station(t)
    s.at(i)
    assert.deepEqual([s.w.act(s.p),s.w.act(s.p)],['push','take'])
    assert(s.shop.city.save())
    const r=station(t,s.shop.reload()),c=r.at(i)
    assert.equal(c.holder,r.w.player)
    assert.equal(r.city.buy('coffee',false,true),false)
    assert.deepEqual([r.w.act(r.p),r.w.act(r.p)],['ask','offer'])
    r.wait(20)
    assert.equal(c.holder,c.owner);assert.equal(r.w.active,undefined)
    const bag=r.shop.inv.get(itemId('response',c.bag,1))
    assert.equal(bag.holder,bag.owner)
    assert.equal(r.city.buy('coffee',false,true),true,'the hand is free for a counter again')
  }
})
test('a case that custody saved keeps its own state over the reloaded bag',t=>{
  const s=station(t)
  s.at(0);s.w.act(s.p);s.w.act(s.p);s.at(1);s.w.act(s.p)
  s.w.active=s.w.cases[1];s.w.change(s.w.cases[1],'custody')
  assert(s.shop.city.save())
  const r=station(t,s.shop.reload())
  assert.deepEqual(r.w.cases.map(c=>c.state),['queued','custody'])
  assert.equal(r.w.cases[0].holder,r.w.player)
})
test('the station bag goes to whichever hand is free, or says that neither is',t=>{
  const load=(s,...slots)=>s.shop.inv.register('satchels',1,{units:slots.map(slot=>({key:slot,owner:'citizen/5',
    place:{actor:'player',slot},def:{kind:'satchel',mass:1500,size:[300,250,90],grip:1}}))})
  for(const [full,free] of [['left','right'],['right','left']]){
    const s=station(t),c=s.at(0)
    load(s,full);s.w.act(s.p)
    assert.equal(s.w.act(s.p),'take')
    assert.equal(c.holder,s.w.player)
    assert.equal(s.shop.inv.get(itemId('response',c.bag,1)).place.slot,free)
  }
  const s=station(t),c=s.at(0)
  load(s,'left','right');s.w.act(s.p)
  assert.equal(s.w.act(s.p),'full')
  assert.equal(c.holder,c.owner)
})
