import assert from 'node:assert/strict'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {reserve} from '../../../src/things/furniture-interactions/support.ts'
import {describe} from '../../../src/things/restaurant-seating/catalogue.ts'
import {serviceBook,meal,preset,accepts,offsets} from '../../../src/things/restaurant-seating/service.ts'
import {handling,moveStock,stackAccess} from '../../../src/things/restaurant-seating/handling.ts'
import {recipe} from '../../../src/things/restaurant-seating/generated.ts'
import {room,box} from '../furniture-asset-contract/fixture.mjs'
import {stations,fitSurvey} from '../../../src/things/restaurant-seating/survey.ts'
import {actions} from '../../../tests/activity.mjs'
import {site,interior,venues} from '../../../tests/world.mjs'

const cafe=interior(venues.find(l=>l.b.id===39606059),1)
const bank=actions(cafe).filter(q=>q.seat!==undefined&&Math.abs(q.y-cafe.y-.224)<.001)
assert.equal(bank.length,14)
let links=0
for(const q of bank){
  for(const [side,reverse] of [['left','right'],['right','left']]){
    const next=q[side]
    if(!next)continue
    assert.ok(bank.includes(next)&&next[reverse]===q)
    assert.ok(Math.abs(Math.hypot(q.x-next.x,q.z-next.z)-.664)<.001)
    assert.equal(q.seat,next.seat)
    links++
  }
}
assert.equal(links,24)
console.log('3: both banks, all 24 directed links and legacy lift passed')

const e={minute:1023,profile:'adult',clear:true,level:true,stance:true,reach:true}
let serial=0
function world(saved){
  const inventory=createInventory(saved?.inventory),damage=new DamageModel(saved?.damage)
  const api=furniture(new AbortController().signal,{inventory,damage})
  const crew=handling(api,inventory),exits=[]
  function bind(model,key,x=0,z=-.75,ready=()=>true){
    const def=describe(api,model,'formal'),home={provider:'dining/'+key,key,owner:'venue',permitted:['resident','player','staff'],
      revision:1,place:{city:'Waterloo',level:1,room:'C',anchor:'floor',support:'floor',xyz:[x,0,z],q:[0,0,0,1]}}
    const h=api.bind(def,home,{room:v=>({...room(),required:[],support:{...room().support,gap:p=>p[1]-(v.place.anchor?.startsWith('nest/')?.085:0)}}),
      ready,clear:()=>true,dismount:(...args)=>exits.push(args)})
    const read=()=>api.read(h.id,'staff')
    const sit=(actor='player',evidence=e)=>reserve(api,h.id,'sit-0',actor,String(++serial),evidence)
    return {...h,home,read,sit}
  }
  return {api,crew,inventory,damage,bind,exits}
}
const contact=(api,t,confirmed=true)=>api.contact(t,{...e,actor:t.actor,target:t.target,confirmed})
const pair=world(),{api,damage:m,exits}=pair
const chair=pair.bind('chair','1'),target=chair.keys.frame
pair.bind('pair','2',0,0)
assert.equal(chair.sit('player',{...e,obstacles:[box('pane',[.21,1,-.75],[.01,2,1])]}),undefined)
const first=chair.sit('resident')
assert.ok(first)
assert.equal(chair.sit(),undefined)
api.release(first,'cancel')
assert.equal(contact(api,chair.sit(),false).reason,'miss')
const producer='furniture-asset-contract'
function hit(dose){
  const serial=m.next(producer)
  const impact={target,actor:'P',producer,serial,event:'hit'+serial,incident:'episode',revision:m.readPart(target).revision,
    point:[0,.2,-.75],normal:[1,0,0],zone:'torso',time:0,cause:'explicit',dose}
  const result=m.applyBatch([impact])
  assert.equal(result.status,'accepted',JSON.stringify(result))
}
function repair(){
  for(const [method,extra] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
    const serial=m.next(producer)
    const result=m[method]({target,revision:m.readPart(target).revision,producer,actor:'staff',authorizedBy:chair.id,
      incident:'fix',serial,job:'replace'+exits.length,receipt:'work'+serial,...extra})
    assert.equal(result.status,'accepted',JSON.stringify(result))
  }
  assert.equal(chair.read().grade,100)
}
const early=chair.sit()
hit(200)
assert.ok(!contact(api,early).ok&&!exits.length)
repair()
const settled=chair.sit()
assert.ok(contact(api,settled).ok)
hit(198);assert.equal(chair.read().grade,1);assert.equal(exits.length,0)
hit(2);assert.equal(exits.length,1)
api.release(settled,'physics');repair()
console.log('4: pane, contention, miss, early and late damage, one dismount, replacement passed')

let book=serviceBook(),period=meal(1023),clear=true,open=true
const stock=new Map(),key='2/0'
let writes=0
const support='table/2/0'
function transfer(d){
  if(d.actor!=='staff')return false
  const off=d.op==='lift'||d.op==='consume'
  const positions=d.op==='reset'?offsets(d.ids.map(id=>stock.get(id).name)):[[-40,0]]
  const moves=d.ids.map((id,i)=>({id,from:off?support:'stock',place:off?{anchor:'used',offsite:true}:
    {anchor:support,support,city:'Waterloo',room:'C',level:1,xyz:[positions[i][0]/1000,d.op==='deliver'?.779:.755,-.2+positions[i][1]/1000],q:[0,0,0,1]}}))
  if(moves.length&&!moveStock(pair.inventory,'restaurant-stock','staff',1023,moves))return false
  writes++;return true
}
function bind(){
  book.bindService(key,{status:()=>({finish:'formal',period,clear,open,
    use:chair.read().occupants.length?'occupied':chair.read().available.length?'empty':'reserved'}),
    stock:id=>stock.get(id),commit:transfer})
}
bind()
const read=()=>book.surface(key)
export const frames={}
function record(name){
  frames[name]=read().items.map(({name,id})=>{
    const [x,,z]=pair.inventory.get(id).place.xyz
    return {name,x,z:z+.2}
  })
}
function request(op,ids=[],order){return {key,producer:'waiter',serial:++serial,actor:'staff',expected:read().revision,op,ids,order}}
function item(name,grams=recipe.settings[name]?.[3]){
  const key='ware-'+(stock.size+1),id=itemId('restaurant-stock',key)
  pair.inventory.register('restaurant-stock',stock.size+1,{units:[{key,owner:'venue',permitted:['staff'],
    def:{kind:name,mass:grams,size:recipe.settings[name]?.slice(0,3)??[180,20,180]},place:{anchor:'stock',offsite:true}}]})
  stock.set(id,{id,name,grams});return id
}
const dinner=preset('formal',period).map(n=>item(n))
assert.equal(book.service(request('reset',['absent',...dinner.slice(1)])),undefined)
clear=false;assert.equal(book.service(request('reset',dinner)),undefined)
clear=true;open=false;assert.equal(book.service(request('reset',dinner)),undefined)
open=true;assert.ok(book.service(request('reset',dinner)))
assert.equal(read().grams,950);record('dinner')
assert.equal(new Set(dinner.map(id=>JSON.stringify(pair.inventory.get(id).place.xyz))).size,5)
const diner=chair.sit('resident')
assert.ok(contact(api,diner).ok)
const serving=item('serving',300),delivery=request('deliver',[serving],'course-1')
assert.ok(book.service(delivery))
assert.equal(book.service(delivery),book.service(delivery))
assert.equal(writes,2);assert.equal(read().grams,1250)
assert.equal(book.service({...delivery,actor:'player'}),undefined)
period=meal(300)
assert.ok(book.service(request('programme')))
assert.equal(read().grams,1250)
assert.ok(book.service(request('consume',[serving],'course-1')))
api.release(diner,'exit')
assert.ok(book.service(request('lift',[dinner[0]])))
const saved=JSON.parse(JSON.stringify(book.save()))
assert.ok(accepts(saved));book=serviceBook(saved);bind()
assert.equal(pair.inventory.get(dinner[0]).place.anchor,'used')
assert.ok(dinner.slice(1).every(id=>pair.inventory.get(id).place.anchor===support))
assert.equal(read().grams,400);record('cleared');assert.deepEqual(read().items.map(i=>i.id),dinner.slice(1))
assert.equal(book.service(request('wipe')),undefined)
for(const id of dinner.slice(1))assert.ok(book.service(request('lift',[id])))
assert.ok(book.service(request('wipe')));record('bare')
assert.ok(book.service(request('reset',preset('formal',period).map(n=>item(n)))))
assert.equal(read().grams,385);record('breakfast')
const second=chair.sit();assert.ok(contact(api,second).ok)
assert.equal(book.service(request('deliver',[item('serving',4616)],'heavy')),undefined)
assert.equal(read().grams,385);api.release(second,'exit')
assert.deepEqual([299,300,659,660,1019,1020,1439].map(meal),['dinner','breakfast','breakfast','lunch','lunch','dinner','dinner'])
console.log('5: 950, 1250, 400, 385 g. Duplicate, changed actor, missing stock, bag, closed, 5001 g and boundaries passed')

const groups=fitSurvey(0,stations([...site.points.cells.values()].flat()))
assert.equal(groups.length,8)
function patio(saved){
  const w=world(saved),chairs=[],tops=[]
  for(const g of groups){
    tops.push(w.bind('patio-pair',g.key,g.x,g.z))
    for(const p of g.places)chairs.push(w.bind('patio-chair',p.key,p.x,p.z))
  }
  const active=()=>chairs.filter(c=>'xyz' in w.inventory.get(c.id).place&&c.read().available.length).map(c=>c.id)
  function lift(c){return w.crew.grip(c.id,'staff',String(++serial),e)}
  function store(c){
    const claim=lift(c)
    if(!claim)return false
    assert.equal(claim.contact(e,true).reason,'moved')
    assert.equal(w.inventory.get(c.id).grip,2)
    return w.crew.transfer(c.id,'staff',c.home,false,e.minute,()=>true)
  }
  const restore=c=>w.crew.transfer(c.id,'staff',c.home,true,e.minute,()=>true)
  return {...w,chairs,tops,active,lift,store,restore}
}
const p=patio(),keys=p.active(),one=p.chairs[0]
assert.equal(keys.length,16)
const ticket=one.sit()
assert.ok(contact(p.api,ticket).ok)
assert.equal(p.store(one),false)
assert.deepEqual(one.read().occupants,['sit-0'])
p.api.release(ticket,'exit')
p.lift(one).cancel()
assert.equal(p.inventory.held('staff').length,0)
const all=[...p.chairs,...p.tops]
for(const c of all)assert.ok(p.store(c),c.id)
assert.equal(p.active().length,0)
for(const c of [...all].reverse())assert.ok(p.restore(c),c.id)
assert.deepEqual(p.active(),keys)
assert.ok(p.crew.grip(one.id,'player',String(++serial),e).contact(e,true).ok)
for(const c of all.slice(1))assert.ok(p.store(c))
const again=patio({inventory:p.inventory.save(),damage:p.damage.save()})
for(const c of [...again.tops,...again.chairs])again.restore(c)
assert.deepEqual(again.active(),keys.slice(1))
const members=['stack-1','stack-2'].map(k=>itemId('dining/'+k,k))
const access=members.map(id=>stackAccess(again.inventory,id,()=>members))
const a=again.bind('stacker','stack-1',0,-.75,access[0]),b=again.bind('stacker','stack-2',2,-.75,access[1])
const stack=ids=>again.crew.stack(ids,'staff',()=> 'formal')
const sitting=a.sit()
assert.ok(contact(again.api,sitting).ok)
assert.equal(stack([a.id,b.id]),undefined)
again.api.release(sitting,'exit')
assert.equal(stack([a.id,b.id]).positions.filter(p=>p.sit).length,0)
function setTop(place){
  assert.ok(again.lift(b).contact(e,true).ok)
  const producer=b.home.provider,i=again.inventory
  const q={actor:'staff',minute:1023,producer,serial:i.serial(producer),expected:{[b.id]:i.get(b.id).revision},
    changes:[{id:b.id,kind:'drop',place}]}
  const plan=i.preview(q)
  assert.equal(plan.status,'valid')
  assert.equal(i.commit({...q,expected:plan.expected}).status,'committed')
}
const upper=stack(members).positions[1]
setTop({...a.home.place,anchor:'nest/'+a.id,xyz:[0,upper.y/1000,-.75+upper.z/1000]})
assert.equal(again.lift(a),undefined)
assert.deepEqual([a.read().available,b.read().available],[[],[]])
setTop(b.home.place)
assert.deepEqual(a.read().available,['sit-0'])
assert.equal(stack([a.id]).positions.filter(p=>p.sit).length,1)
console.log('6: patio 16/0/16/15, occupied refusal, two hands, cancellation, reload and stack passed')
