import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Quaternion,Vector3} from 'three'
import {phys,plan,where} from '../../../tests/world.mjs'
import {local,nearLine} from '../../geo.ts'
import {bounds} from '../held-props-and-grips/profiles.ts'
import {english} from '../localized-text-system/screen.ts'
import {hand,pack,street,unit} from './goods-fixture.mjs'
import {exchange} from './exchange.ts'
import {stock} from './supply.ts'
import {allowed,registerOwners} from '../player-activity-state/live.ts'

const kinds=['furniture','bike','book'],offsite={anchor:'closet',offsite:true}
async function world(t,options){
  const w=await street(options)
  t.after(()=>w.close())
  await w.load()
  return w
}
/** Stands a solid block outdoors, and returns what takes it away again. */
function block(x,z,w,d,y){
  const before=new Set(phys.outdoor.grid.at(x,z))
  phys.outdoor.box(x,z,w,d,0,y-1,3)
  const added=[...phys.outdoor.grid.at(x,z)].filter(b=>!before.has(b))
  assert.ok(added.length)
  return ()=>{for(const b of added)b.breached=true}
}
/** The box an item fills where it is drawn. */
const extent=(w,id)=>bounds(w.own.rows.get(id).item.profile,w.root(id).matrixWorld)

for(const kind of kinds)test('the '+stock[kind].kind+' goes down on clear ground beside the player and comes up again',async t=>{
  const w=await world(t),id=w.buy(kind),hands=stock[kind].hands
  await w.load();w.run(1)
  assert.equal(w.inv.get(id).grip,hands)
  assert.equal(w.activity.read().hands?.hands,hands)
  assert.equal(w.pickup.fits.length,hands)
  // The model hangs from the palms, no finger sinks into it, and it fills the sizes the hands and the ground go by.
  const {model,item}=w.own.rows.get(id),size=bounds(item.profile,new Matrix4()),drawn=new Box3().setFromObject(model.clone(),true)
  assert.ok(w.root(id).visible)
  for(const end of ['min','max'])assert.ok(drawn[end].distanceTo(size[end])<.006,JSON.stringify([drawn,size]))
  assert.deepEqual(size.getSize(new Vector3()).toArray().map(v=>Math.round(v*1000)).sort(),[...stock[kind].size].sort())
  assert.ok(w.worst.gap>=-.002&&w.worst.position<=.005&&w.worst.angle<=.05236&&!w.worst.lost,JSON.stringify(w.worst))
  assert.ok(w.pickup.release())
  w.run(1)
  assert.equal(w.activity.read().hands,undefined)
  assert.equal(w.inv.held('player').some(u=>u.grip),false)
  const box=extent(w,id),{xyz}=w.place(id)
  assert.ok(w.root(id).visible)
  assert.ok(Math.abs(box.min.y-phys.height(xyz[0],xyz[2]))<.015)
  assert.ok(Math.hypot(xyz[0]-w.p.x,xyz[2]-w.p.z)<.94,'within reach')
  assert.ok(w.root(id).position.distanceTo(new Vector3(...xyz))<1e-6)
  w.aim(id);w.press()
  assert.equal(w.notices.length,0)
  w.run(1.5)
  assert.deepEqual(w.place(id),hand)
  assert.equal(w.pickup.held('player')?.id,id)
  assert.ok(w.pickup.fits.every(f=>f.status==='fit'&&f.gap>=-.002))
  assert.equal(w.inv.history(id).length,2)
})

test('whichever way the player faces, an item goes down clear of their own feet and within reach',async t=>{
  const w=await world(t),{x,z}=w.p
  for(const kind of kinds){
    const id=w.buy(kind,offsite),size=bounds(w.own.rows.get(id).item.profile,new Matrix4())
    let n=0
    for(let heading=0;heading<6.2;heading+=.5){
      w.walk(x,z,heading);w.p.grounded=true;w.frame()
      const at=w.own.spot(id)
      if(!at)continue
      const feet=new Vector3(x-at.xyz[0],0,z-at.xyz[2]).applyQuaternion(new Quaternion().fromArray(at.q).invert()).setY(size.min.y)
      assert.ok(size.distanceToPoint(feet)>=.26,kind+' '+heading+': '+size.distanceToPoint(feet))
      assert.ok(Math.hypot(at.xyz[0]-x,at.xyz[2]-z)<.94);n++
    }
    assert.ok(n>8,kind+' '+n)
  }
})

test('beside a parking bay the item still goes down in front of the player',async t=>{
  // The first meeting place, where the front left is a marked bay.
  const w=await world(t,{at:[-31.995,81.866]})
  w.p.heading=.471166
  const id=w.buy('furniture');await w.load();w.run(1)
  assert.ok(w.pickup.release());w.run(.5)
  const [x,,z]=w.place(id).xyz
  assert.ok((w.p.x-x)*Math.sin(w.p.heading)+(w.p.z-z)*Math.cos(w.p.heading)>.2,[x,z].join())
  assert.equal(w.look(Math.atan2(w.p.x-x,w.p.z-z),.7)?.verb,'pickup')
})

test('a glance down offers what was just put down, and only to free hands that can reach it',async t=>{
  for(const kind of kinds){
    const w=await world(t),id=w.buy(kind)
    await w.load();w.run(1);w.pickup.release();w.run(.5)
    const [x,,z]=w.place(id).xyz,to=()=>Math.atan2(w.p.x-x,w.p.z-z)
    assert.equal(w.look(to(),.7)?.verb,'pickup',kind)
    // It gives way to everything else, and it is not offered behind the player or a step too far away.
    assert.ok(w.look(to(),.7).priority<80)
    w.p.heading+=Math.PI;assert.equal(w.look(to(),.7),undefined);w.p.heading-=Math.PI
    const at=[w.p.x,w.p.z];w.p.x+=(w.p.x-x)*.8;w.p.z+=(w.p.z-z)*.8
    assert.equal(w.look(to(),.5),undefined);[w.p.x,w.p.z]=at
    registerOwners(w.activity);w.activity.sync('life',{hands:{owner:'life',id:'cup',hands:1,kind:'food'}})
    assert.equal(w.look(to(),.7),undefined);w.activity.sync('life',{hands:null})
    w.look(to(),.7);w.press();w.run(1.5)
    assert.equal(w.pickup.held('player')?.id,id)
    w.close()
  }
})

test('an item stays where it was put down through a reload, a trip away, another floor and a month',async t=>{
  const first=await world(t),id=first.buy('bike')
  first.run(1);first.pickup.release();first.run(1)
  const at=first.place(id),home=[first.p.x,first.p.z],saved=JSON.parse(JSON.stringify(first.inv.save()))
  first.close()
  const w=await world(t,{saved,at:home})
  const there=()=>{
    w.run(.1)
    assert.deepEqual(w.place(id),at)
    assert.ok(w.root(id).position.distanceTo(new Vector3(...at.xyz))<1e-6)
    return w.root(id).visible
  }
  assert.ok(there())
  w.walk(home[0]+500,home[1]);assert.ok(!there(),'hidden far away')
  const room=w.rooms.load(where('SLC'),1);w.rooms.enter(room);w.walk(...room.world(0,0));there()
  w.rooms.reset();w.walk(...home);w.p.elapsed+=30*86400
  assert.ok(there(),'back in place')
  assert.equal(w.ctx.scene.children.filter(o=>o.name==='classifieds-goods/bike').length,1)
  assert.equal(w.inv.owned('player').filter(u=>u.id===id).length,1)
  w.aim(id);w.press();w.run(1.5)
  assert.deepEqual(w.place(id),hand)
})

test('an item put down inside a building is drawn on that floor only',async t=>{
  const w=await world(t,{ref:'DC',at:[0,0]})
  const room=w.rooms.active,id=w.buy('furniture')
  const spot=free(w,room,id)
  assert.ok(spot,'a clear spot in the building')
  w.run(1);assert.ok(w.pickup.release());w.run(1)
  assert.equal(w.place(id).room,'DC');assert.equal(w.place(id).level,1)
  assert.ok(w.root(id).visible)
  w.rooms.enter(w.rooms.load(where('DC'),2));w.frame();assert.ok(!w.root(id).visible)
  w.rooms.enter(room);w.frame();assert.ok(w.root(id).visible)
})
function free(w,room,id){
  const [a,b,c,d]=room.bounds
  for(let u=a+1;u<c;u+=2)for(let v=b+1;v<d;v+=2){
    const [x,z]=room.world(u,v)
    if(!room.inside(u,v,.6)||phys.blocked(x,phys.height(x,z)+.14,z))continue
    w.walk(x,z);w.frame()
    if(w.own.spot(id))return [x,z]
  }
}

test('a save with an item stuck in the hands is freed by the same action',async t=>{
  for(const kind of kinds){
    // What a sale left behind before goods could be put down.
    const old=await street(),id=unit(kind)
    old.inv.register(JSON.parse(id)[0],1,{units:[{key:kind,owner:'p0005',def:stock[kind],place:offsite}]})
    const q={producer:JSON.parse(id)[0],serial:1,actor:'p0005',minute:720,receipt:'economy',expected:{},
      changes:[{id,kind:'sell',place:hand}],sale:{seller:'p0005',buyer:'player',currency:'CAD',cents:2000}}
    const done=old.inv.settleSale({...q,expected:old.inv.preview(q).expected},{source:'economy',confirm:()=>'durable'})
    assert.equal(done.status,'committed',done.reason)
    const saved=JSON.parse(JSON.stringify(old.inv.save()))
    old.close()
    const w=await world(t,{saved})
    w.run(1)
    assert.equal(w.pickup.held('player')?.id,id)
    assert.ok(w.pickup.release());w.run(1)
    assert.equal(w.inv.held('player').some(u=>u.grip),false)
    w.close()
  }
})

test('nothing is ever put down in a lane, a parking bay, a doorway, a lift, on stairs or in a vehicle',async t=>{
  const w=await world(t),ids=kinds.map(k=>w.buy(k,offsite)),wide=[.23,.49,.09]
  const spots=(x,z,heading=0)=>{w.walk(x,z,heading);w.p.grounded=true;w.frame();return ids.map(id=>w.own.spot(id)?.xyz)}
  const lanes=plan.data.streets.filter(s=>!s.sky&&['road','service','aisle'].includes(s.type))
  let placed=0,tried=0
  const outside=(x,z)=>{
    for(const heading of [0,2])for(const [i,at] of spots(x,z,heading).entries()){
      tried++
      if(!at)continue
      placed++
      const [u,,v]=at,r=wide[i]
      assert.ok(!lanes.some(s=>nearLine(u,v,s.p,s.w/2+r)),'lane '+at)
      assert.ok(!plan.at(u,v),'building '+at)
      assert.ok(!phys.blocked(u,at[1]+.05,v,.05,.2),'wall '+at)
      assert.ok(!plan.entries.at(u,v)?.some(d=>{
        const [a,b]=local(0,0,-d.yaw,u-d.x,v-d.z)
        return Math.abs(a)<d.w/2&&Math.abs(b)<1.2
      }),'doorway '+at)
      for(const b of plan.data.parking)if(Math.hypot(b.p[0]-u,b.p[1]-v)<b.n*b.w+9){
        const [a,c]=local(0,0,-b.a,u-b.p[0],v-b.p[1])
        assert.ok(!(a>0&&a<b.n*b.w&&Math.abs(c)<(b.paired?b.d:b.d/2)),'bay '+at)
      }
    }
  }
  const some=(list,n)=>list.filter((_,i)=>!(i%Math.ceil(list.length/n)))
  for(const s of some(lanes,30)){
    const [a,b]=s.p,k=Math.hypot(b[0]-a[0],b[1]-a[1]),side=s.w/2+.35
    outside((a[0]+b[0])/2,(a[1]+b[1])/2)
    outside((a[0]+b[0])/2-(b[1]-a[1])/k*side,(a[1]+b[1])/2+(b[0]-a[0])/k*side)
  }
  for(const d of some(plan.layouts.flatMap(l=>l.doors),30))for(const out of [.8,2.6])outside(...local(d.x,d.z,d.yaw,0,out))
  for(const b of some(plan.data.parking,20))outside(...local(...b.p,b.a,b.n*b.w/2,2))
  assert.ok(placed>40&&placed<tried*.8,`${placed} of ${tried} placed`)
  for(const [ref,level] of [['DC',1],['MC',3],['SLC',1]]){
    const room=w.rooms.load(where(ref),level)
    w.rooms.enter(room)
    for(const e of room.elevators)assert.deepEqual(spots(...local(e.x,e.z,e.angle,0,.9)).filter(Boolean),[],ref+' lift')
    for(const s of room.stairs){
      const [a,b]=[s.bottom,s.top]
      assert.deepEqual(spots((a[0]+b[0])/2,(a[1]+b[1])/2).filter(Boolean),[],ref+' stairs')
    }
    w.rooms.reset()
  }
  w.walk(36.56,41);w.frame()
  assert.ok(ids.every(id=>w.own.spot(id)),'clear ground')
  phys.riding=true
  try{assert.ok(ids.every(id=>!w.own.spot(id)),'on the ION')}finally{phys.riding=false}
  w.city.passage={support:{id:'bus'}}
  assert.ok(ids.every(id=>!w.own.spot(id)),'in a bus')
  delete w.city.passage
})

test('with no clear ground the item stays in hand, and a wall never knocks it out',async t=>{
  const w=await world(t),id=w.buy('furniture')
  w.run(1)
  const take=block(w.p.x+.5,w.p.z,.1,3,w.p.y)
  t.after(take)
  const before=w.inv.history(id).length
  w.run(2)
  assert.equal(w.inv.history(id).length,before)
  assert.deepEqual(w.place(id),hand);assert.deepEqual(w.notices,[])
  phys.riding=true
  try{assert.equal(w.pickup.release(),false)}finally{phys.riding=false}
  assert.deepEqual(w.place(id),hand)
  assert.deepEqual(w.notices,['Move to a clear spot'])
})

test('the ground can be surveyed again without losing what lies on it',async t=>{
  const first=await world(t),id=first.buy('furniture')
  first.run(1);first.pickup.release();first.run(1)
  const saved=JSON.parse(JSON.stringify(first.inv.save())),home=[first.p.x,first.p.z]
  first.close()
  for(const shift of [-.3,.3]){
    const changed=structuredClone(saved)
    for(const e of changed.entries)if(e.request)for(const c of e.request.changes)if(c.place?.xyz)c.place.xyz[1]+=shift
    const w=await world(t,{saved:changed,at:home}),[x,,z]=w.place(id).xyz
    w.run(.2)
    assert.ok(Math.abs(extent(w,id).min.y-phys.height(x,z))<.015)
    w.aim(id);w.press();w.run(1.5)
    assert.deepEqual(w.place(id),hand)
    w.close()
  }
})

test('the phone puts an item down, and the book goes into the backpack and out again',async t=>{
  const w=await world(t),offers=()=>w.city.goodsChoices().map(c=>c[0]),pick=text=>w.city.goodsChoices().find(c=>c[0]===text)[1]()
  assert.deepEqual(offers(),[])
  const stool=w.buy('furniture')
  w.run(1)
  assert.deepEqual(offers(),['Put down the folding stool'])
  w.city.life.seat={};assert.deepEqual(offers(),[]);delete w.city.life.seat
  pick('Put down the folding stool');w.run(1)
  assert.ok('xyz' in w.place(stool));assert.deepEqual(offers(),[])
  const book=w.buy('book')
  w.run(1)
  assert.deepEqual(offers(),['Put down the course book','Put the course book in your backpack'])
  pick('Put the course book in your backpack');w.run(.2)
  assert.deepEqual(w.place(book),{parent:pack,slot:'main'})
  assert.equal(w.root(book).visible,false)
  assert.equal(w.activity.read().hands,undefined)
  assert.deepEqual(offers(),['Take the course book out of your backpack'])
  pick('Take the course book out of your backpack');w.run(1)
  assert.deepEqual(w.place(book),hand)
  assert.equal(w.pickup.held('player')?.id,book)
})

/** A resident face to face with the player, ready to trade `id` through the real handover. */
function meeting(w,id,title,price,sells){
  const n=7,[seller,buyer]=sells?['player','p0005']:['p0005','player']
  const x={id:'D1',chat:'T1',seller,buyer,subject:id,price,start:0,end:1e9,state:'booked',place:{x:w.p.x,y:w.p.y,z:w.p.z,name:'Lot'}}
  const r={id:n,x:w.p.x,y:w.p.y,z:w.p.z-1,actor:{person:{}}},paid=[]
  const data={posts:[{id:'L1',source:'s',title,revision:1}],chats:[{id:'T1',post:'L1'}],sources:[{id:'s'}],deals:[x]}
  const m={paid,page:undefined},talk=page=>w.activity.sync('phone',{focus:page?{owner:'phone',page}:null})
  registerOwners(w.activity)
  Object.assign(w.city,{state:{data:{}},life:{hands:{present:(_,point)=>point}},crowd:{selected:[r],hold:n},facing:()=>true,
    allows:(intent,owner,hands)=>allowed(w.activity,intent,owner,hands),
    panel:{dataset:{}},show(title,lines,choices,name){m.page={lines:lines.map(english),choices};w.city.open=true;w.city.panel.dataset.page=name;talk(name)},close(){w.city.open=false;talk()}})
  const service={deals:()=>[x],save:()=>data,interrupt(){},session:()=>({inspect:()=>({condition:'Used'}),command:q=>q,
    submit:q=>{x.state='reaching';x.intent={at:1,to:q.to}}}),settle:(_,pay)=>pay(x)}
  // Until the sale the goods are still with the seller.
  const get=w.inv.get.bind(w.inv),inv={...w.inv,get:k=>k===id?{...get(k),holder:seller}:get(k)}
  const trade=exchange(w.ctx,service,{waiting:()=>r,bound:()=>({deal:'D1'})},{cash:()=>200,preview:()=>undefined,pay:q=>{paid.push(q.intent.to)}},inv,()=>1,w.own)
  return Object.assign(m,{gap:trade.gap,
    greet(){talk('talk');const topics=[];trade.topic(n,topics,()=>true);topics[0][1]()},
    choose(text){const c=m.page.choices.find(c=>c[0]===text);assert.ok(c,m.page.choices.map(c=>c[0]).join());c[1]()},
    finish(each){for(let i=0;i<100&&w.city.open&&!paid.length;i++){w.p.elapsed+=1/60;trade.tick(w.avatar);w.frame(0);each?.()}}})
}

test('a buyer can have the bike put on the ground, and nobody pays once that ground is taken',async t=>{
  for(const taken of [false,true]){
    const w=await world(t),id=w.buy('bike',offsite)
    w.run(.5)
    const m=meeting(w,id,'Folding bike',100)
    m.greet();m.choose('Pay $100, put it on the ground beside me')
    if(taken)t.after(block(w.p.x+.32,w.p.z-.48,.3,.3,w.p.y))
    m.finish()
    if(taken){
      assert.deepEqual(m.paid,[]);assert.match(w.notices.at(-1),/in the way/)
    }else{
      const [to]=m.paid
      assert.equal(to.anchor,id);assert.ok(Math.hypot(to.xyz[0]-w.p.x,to.xyz[2]-w.p.z)<.94)
      assert.deepEqual(m.page.lines,['Paid $100. Folding bike is yours.','The folding bike is on the ground beside you.'])
    }
    w.close()
  }
})

test('the player holds out the stool or bike they sell, and it reaches the other hand',async t=>{
  for(const kind of kinds){
    const w=await world(t),id=w.buy(kind)
    await w.load();w.run(1)
    const beside=w.root(id).position.clone(),m=meeting(w,id,'Item',20,true)
    w.p.heading=0;m.greet();m.choose('Hand it over for $20')
    m.finish()
    assert.equal(m.paid.length,1,kind+': '+w.notices.at(-1))
    assert.ok(m.gap()<=.02,kind+' '+m.gap())
    assert.ok(w.root(id).position.distanceTo(beside)>.05)
    assert.ok(w.worst.gap>=-.002&&w.worst.position<=.005&&w.worst.angle<=.05236&&!w.worst.lost,kind+JSON.stringify(w.worst))
    // Stopping brings it back to where it is carried.
    w.city.close();w.run(.2)
    assert.ok(w.root(id).position.distanceTo(beside)<.01)
    w.close()
  }
})

test('hands full of something else are told to put it down before a trade',async t=>{
  const w=await world(t);w.buy('bike');await w.load();w.run(1)
  const m=meeting(w,w.buy('book',offsite,'p0006'),'Course book',30)
  m.greet()
  assert.ok(m.page.lines.includes('Put down what you’re holding first'),m.page.lines.join())
  assert.deepEqual(m.page.choices.map(c=>c[0]),['Leave'])
  w.city.close();assert.ok(w.pickup.release());w.run(.5);m.greet()
  assert.ok(m.page.choices.some(c=>c[0]==='Pay $30, take it in hand'),m.page.lines.join())
})
