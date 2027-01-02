import test from 'node:test'
import assert from 'node:assert/strict'
import {open,older as rollback,storage,facts,records,size,cards,today} from './saved-world.mjs'
import {random} from './random.mjs'
import {registerHooks} from 'node:module'
import {accepts,count,itemId,key,profiles,requests} from '../src/things/inventory-and-ownership/index.ts'

const hooks=registerHooks({load(url,context,next){
  return url.endsWith('.css')?{format:'module',shortCircuit:true,source:''}:next(url,context)
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())
// A minute of play after which every message shown has been collected.
function warnings(w){
  w.warn??=Object.assign(Object.create(Connections.prototype),{state:w.state,p:{elapsed:0},until:0,panel:{hidden:true},hint:{},
    notify(text){w.notices.push(text.key)}})
  for(let i=0;i<600;i++){
    w.warn.p.elapsed+=.1;w.warn.warnUnsaved()
    if(i%10===0)w.frame()
  }
  return w.notices
}

const weights=[['bite',9],['clear',4],['buy',4],['give',1],['stow',2],['hold',2],['arrive',3],['satchel',2],['stock',1],['sale',1],['craft',1],['share',1.2],['street',.8],['phone',.2]]
function script(seed,length){
  const r=random(seed),total=weights.reduce((n,[,w])=>n+w,0),steps=[]
  for(let i=0;i<length;i++){
    let t=r()*total
    const name=weights.find(([,w])=>(t-=w)<0)[0]
    steps.push([name,name==='buy'?['drink','meal','snack'][Math.floor(r()*3)]:['arrive','share','street'].includes(name)?i:Math.floor(r()*12)])
  }
  return steps
}
const record=disk=>JSON.parse(disk.getItem(records.inventory))
// Every unit ever issued that the record still knows of.
function everything(w){
  const data=w.inv.save(),units=(data.base?.units??[]).map(u=>u.id).filter(id=>JSON.parse(id)[2])
  return [...new Set([...units,...[...requests(data)].flatMap(q=>q.changes.map(c=>c.id))])].sort()
}
function play(w,steps){return steps.map(([name,n])=>w.act(name,n))}
// A record exactly as version 1 wrote it.
function older(disk){
  const row=record(disk)
  assert.deepEqual(Object.keys(row.data),['entries'])
  return storage([...disk.rows].map(([k,v])=>[k,k===records.inventory?JSON.stringify({version:1,data:row.data}):v]))
}

for(const seed of [1,2,3,4])test('random play reads the same with and without folding, across reloads (seed '+seed+')',async()=>{
  const steps=script(seed,330),full=storage(),small=storage()
  let a=await open(full,{folds:false}),b=await open(small)
  const cut=random(seed+100)
  for(let i=0;i<steps.length;i+=30){
    const some=steps.slice(i,i+30)
    assert.deepEqual(play(b,some),play(a,some))
    const ids=everything(a)
    assert.deepEqual(facts(b,ids),facts(a,ids))
    if(cut()<.5){
      const {clock}=a
      a.stop();a=await open(full,{folds:false});b.stop();b=await open(small)
      a.clock=b.clock=clock;a.frame();b.frame()
      assert.deepEqual(facts(b,ids),facts(a,ids))
    }
  }
  const row=record(small)
  assert(row.data.base&&accepts(row.data))
  assert.equal(count(row.data),count(record(full).data))
  assert(row.data.entries.length<64&&b.d.property.receipts.length<128)
  assert(!b.journal.blocked)
})

async function shopping(w,n){
  for(let i=0;i<n;i++){
    assert(w.act('buy','drink'));
    while(w.d.item)assert(w.act('bite'))
    while(w.act('clear',i%12));
  }
}
// Thirty drinks, as the previous version saved them.
let month
async function lived(){
  if(!month){
    const disk=storage(),w=await open(disk,{folds:false})
    await shopping(w,30)
    w.stop()
    month=older(disk)
  }
  return storage(month.rows)
}

test('a version 1 save loads with the same things, cash, serials and revisions, then shrinks',async()=>{
  const disk=storage(),a=await open(disk,{folds:false})
  play(a,script(11,500))
  const ids=everything(a),{clock}=a
  a.stop()
  const old=older(disk),before=size(old.rows)
  const plain=await open(storage(old.rows),{folds:false}),w=await open(old)
  plain.clock=w.clock=clock
  assert.deepEqual(facts(w,ids),facts(plain,ids))
  w.frame()
  const row=record(old)
  assert.equal(row.version,2);assert.equal(row.data.entries.length,0)
  assert.equal(w.d.property.receipts.length,0)
  assert(size(old.rows)*1.5<before,size(old.rows)+' of '+before)
  assert.deepEqual(facts(w,ids),facts(plain,ids))
  w.stop()
  const again=await open(old)
  again.clock=clock
  assert.deepEqual(facts(again,ids),facts(plain,ids))
  assert.deepEqual(again.notices,[])
})

test('a save from before inventory existed still loads',async()=>{
  const city={cash:120,jobs:2,history:[],people:{},keys:['cab key'],taken:[],reports:0,owed:0,item:{name:'Coffee',type:'coffee',left:3}}
  const disk=storage([[records.city,JSON.stringify(city)]])
  let w=await open(disk)
  const id=w.d.property.food
  assert.equal(w.d.cash,120);assert.equal(w.inv.get(id).owner,'player')
  for(;w.d.item.left;w.d.item.left--)assert(w.state.save())
  delete w.d.item;w.state.save()
  assert(!w.d.property.food)
  await shopping(w,20)
  const {cash}=w.d
  w.stop();w=await open(disk)
  assert.equal(w.d.cash,cash);assert.equal(w.inv.get(id),undefined)
  assert.equal(w.inv.commit({producer:'city-property',actor:'player',serial:1,minute:0,expected:{},changes:[{kind:'retire',id,cause:'x'}]}).reason,'conflict')
})

// The state a reload finds, without what a clock or a retry changes.
const holdings=w=>{
  const {units,cash,item,looseFood,book,blocked,owned,serials}=facts(w,everything(w))
  return JSON.stringify({units:Object.values(units).filter(u=>u?.view).map(u=>[u.view.id,u.view.owner,u.view.place,u.view.revision,u.view.def]),cash,item,looseFood,book,blocked,owned,serials})
}
test('killed after any single write, a reload finds the state before or after the action',async()=>{
  const disk=storage(),w=await open(disk),steps=script(21,260)
  // Nothing of theirs is in storage until the first purchase.
  w.act('buy','drink')
  let cuts=[],checked=0,folds=0
  const torn=[]
  disk.wrote=k=>cuts.push([k,[...disk.rows]])
  for(const [name,n] of steps){
    const states=[holdings(w)],{clock,d:{cash}}=w
    cuts=[]
    const {entries}=record(disk)?.data??{entries:[]}
    w.act(name,n)
    states.push(holdings(w))
    const shrunk=(record(disk)?.data.entries.length??0)<entries.length
    if(shrunk)folds++
    if(!shrunk&&entries.length>4&&checked>60)continue
    for(const [k,rows] of cuts){
      const back=await open(storage(rows))
      back.clock=clock;back.frame()
      const now=holdings(back),{food}=back.d.property
      assert(!back.journal.blocked,name+' blocked after '+k)
      assert([cash,w.d.cash].includes(back.d.cash),name+' cash after '+k)
      if(food)assert.equal(back.inv.get(food).def.portions,back.d.item.left,name+' portions after '+k)
      // These take two requests, so there is a state in between.
      if(!['bite','give','craft'].includes(name)&&!states.includes(now))torn.push(name+' after '+k)
      back.stop();checked++
    }
  }
  assert.deepEqual(torn,[])
  assert(folds>=2&&checked>60,folds+' folds, '+checked+' kills')
})

test('killed at any write while an old save shrinks, nothing is lost',async()=>{
  const old=await lived(),plain=await open(storage(old.rows),{folds:false}),before=holdings(plain),cuts=[]
  old.wrote=k=>cuts.push([k,[...old.rows]])
  const w=await open(old)
  w.frame()
  assert(cuts.length>=2&&!w.d.property.receipts.length)
  for(const [k,rows] of cuts){
    const back=await open(storage(rows))
    assert(!back.journal.blocked,k);assert(holdings(back)===before,k)
    back.frame()
    assert(holdings(back)===before,k);assert.equal(back.d.property.receipts.length,0,k)
  }
})

test('receipts stay until the folded inventory is really in storage',async()=>{
  const old=await lived(),{setItem}=old,receipts=JSON.parse(old.getItem(records.city)).property.receipts.length
  old.setItem=(k,v)=>{if(k===records.inventory)throw new DOMException('Full','QuotaExceededError');setItem(k,v)}
  const w=await open(old)
  w.frame()
  assert.equal(w.d.property.receipts.length,receipts)
  await shopping(w,3)
  assert(w.d.property.receipts.length>receipts)
  const {cash}=w.d
  old.setItem=setItem
  const back=await open(storage(old.rows))
  assert(!back.journal.blocked);assert.equal(back.d.cash,cash);assert.equal(back.inv.serial('city-property'),w.inv.serial('city-property'))
  back.frame()
  assert.equal(back.d.property.receipts.length,0)
})

test('an account already at the quota recovers on load and keeps what it buys next',async()=>{
  const filler=await lived()
  for(const wallet of [true,false]){
    const rows=new Map(filler.rows)
    // A city older than the wallet record needs room for that as well.
    if(!wallet){
      const {paymentSequence,...city}=JSON.parse(rows.get(records.city))
      rows.set(records.city,JSON.stringify(city));rows.delete(records.economy)
    }
    const quota=size(rows)+200,full=storage(rows,quota)
    const stuck=await open(storage(rows,quota),{folds:false}),had=holdings(stuck)
    assert(stuck.act('buy','drink'))
    stuck.stop()
    const lost=await open(storage(stuck.disk.rows,quota),{folds:false})
    assert(stuck.disk.refused&&(!lost.d.item||lost.d.cash!==stuck.d.cash||lost.disk.refused),'the full history has no room')
    const w=await open(full)
    assert(holdings(w)===had)
    w.frame();w.frame()
    assert(size(full.rows)<quota*.6)
    // The wallet lets go of its copy of the old city at its next payment.
    assert(w.act('buy','drink'))
    assert(size(full.rows)<quota/4)
    const {cash,property:{food}}=w.d
    w.stop()
    const back=await open(full)
    assert.equal(back.d.cash,cash);assert.equal(back.d.property.food,food);assert.equal(back.inv.get(food).holder,'player')
    assert(!back.journal.blocked)
  }
})

test('running out of room in the middle of a purchase loses neither money nor things',async()=>{
  const base=await lived()
  // Leave room for the first few writes of a purchase and then for more of them.
  for(let room=0;room<16000;room+=800){
    const disk=storage(base.rows,size(base.rows)+room),w=await open(disk,{people:['Lin']})
    const cash=w.d.cash
    assert(w.act('buy','drink'))
    const spent=w.d.cash
    assert(spent<cash)
    const back=await open(storage(disk.rows))
    assert(!back.journal.blocked,'room '+room)
    const {food}=back.d.property
    // Paid and delivered, or neither.
    assert.equal(back.d.cash,back.d.item?spent:cash,'room '+room)
    assert.equal(!!food&&back.inv.get(food)?.owner==='player',!!back.d.item,'room '+room)
  }
})

const locks=v=>v.def.credentials.map(c=>c.lock)
test('shared and taken cars keep their cards, limit and theft claims through every fold',async()=>{
  const full=storage(),small=storage()
  let a=await open(full,{folds:false}),b=await open(small)
  const lots=[],streets=[]
  for(let i=0;i<45;i++){
    for(const w of [a,b]){
      assert(w.act('share',i))
      if(i<35)assert(w.act('street',i))
      if(i%3===0){assert(w.act('buy','drink'));while(w.d.item)assert(w.act('bite'));while(w.act('clear',i%12));}
      w.frame()
    }
    lots.push('lot/'+i)
    if(i<35)streets.push('street/'+i)
    if(i%10===9){
      const {clock}=a
      a.stop();b.stop();a=await open(full,{folds:false});b=await open(small)
      a.clock=b.clock=clock
      assert.deepEqual(facts(b,everything(a)),facts(a,everything(a)))
    }
  }
  // Enough drinks later the last cars are folded as well.
  for(const w of [a,b]){await shopping(w,14);w.frame()}
  const ids=everything(a),every=ids.filter(id=>/^\["city-property","\[\\"(lot|street)/.test(id))
  assert.deepEqual(facts(b,ids),facts(a,ids))
  assert(!JSON.stringify(record(small).data.entries).includes('street/'));assert.equal(every.length,80)
  for(const w of [a,b]){
    const paid=cards(w).filter(v=>v.owner==='player'),stolen=cards(w).filter(v=>v.owner==='car-share')
    assert.equal(paid.length+stolen.length,cards(w).length)
    assert.deepEqual(paid.map(v=>locks(v).length).sort(),[13,32]);assert.deepEqual(stolen.map(v=>locks(v).length).sort(),[3,32])
    assert.deepEqual(paid.flatMap(locks).sort(),lots.toSorted());assert.deepEqual(stolen.flatMap(locks).sort(),streets.toSorted())
    for(const v of paid)assert(!v.thefts?.length)
    // One claim for each stolen car, named after the card it was taken with.
    for(const v of stolen)assert.deepEqual(v.thefts.map(id=>JSON.parse(JSON.parse(id)[1])[0]),locks(v))
    // Every card there ever was leads to the one that opens the same car now.
    for(const id of every)assert(locks(w.inv.get(today(w.inv,id))).includes(JSON.parse(JSON.parse(id)[1])[0]),id)
    const use=lock=>w.inv.access('player',w.inv.keysFor(lock)[0].id,lock,'drive',{minute:w.inv.audit().sequence})
    assert(use('lot/0').permission&&use('lot/44').permission&&use('street/0').physical&&!use('street/0').permission)
  }
})

test('old cards, one for each car, merge alike before a fold, after one and without any',async()=>{
  // As the game wrote them before cards were shared.
  function old(w,lock,paid){
    const {state,d,inv}=w,id=itemId('city-property',key(lock,inv.serial('city-property')),1),place={parent:w.pack,slot:'main'}
    assert(state.property.settle('city-property',[{kind:'issue',id,def:{...profiles.card,credentials:[{lock,version:1,uses:['drive']}]},
      owner:'car-share',place:{anchor:lock,offsite:true}},paid?{kind:'sell',id,place}:{kind:'take',id,location:lock,case:id,place}],
    paid?'car-share':'player',paid?{seller:'car-share',buyer:'player',currency:'CAD',cents:1200}:undefined,()=>{
      d.property.units[key(lock)]=id
      if(paid){d.keys.push(lock);return state.record('Car share',-12,'car-share')}
      d.taken.push(lock);state.incident('Car theft',48,[]);return true
    }))
    return id
  }
  const disk=storage(),w=await open(disk,{folds:false}),ids=[]
  await shopping(w,14)
  for(let i=0;i<7;i++)ids.push(old(w,'lot/'+i,true))
  for(let i=0;i<4;i++)ids.push(old(w,'street/'+i,false))
  const {clock}=w
  w.stop()
  const copy=()=>storage(disk.rows),base=disk=>record(disk).data.base
  // Fold first, with the old cards still apart.
  const early=copy(),first=await open(early)
  first.inv.fold();first.services.checkpoint();first.stop()
  const games={}
  for(const [name,rows,folds] of [['never',copy(),false],['after',copy(),true],['before',early,true]]){
    let g=await open(rows,{folds});g.clock=clock
    assert.equal(cards(g).length,2,name)
    g.frame();g.stop()
    g=await open(rows,{folds});g.clock=clock
    assert.equal(!!base(rows),folds)
    const have=facts(g,ids)
    for(const id of ids)assert(have.units[id]&&have.units[id]===today(g.inv,id),name)
    assert.deepEqual(cards(g).find(v=>v.owner==='car-share').thefts.toSorted(),ids.slice(7).toSorted())
    for(const lock of ['lot/99','street/99'])assert(g.act(lock.split('/')[0]==='lot'?'share':'street',99),name)
    games[name]=facts(g,ids)
  }
  assert.deepEqual(games.after,games.never);assert.deepEqual(games.before,games.never)
})

test('a full disk gives one warning however many records it refuses, and none once folding makes room',async()=>{
  const base=await lived(),disk=storage(base.rows),w=await open(disk)
  // Nothing may grow, and the folded record cannot land either.
  const {setItem}=disk
  disk.setItem=()=>{disk.refused++;throw new DOMException('Full','QuotaExceededError')}
  assert(w.act('buy','drink'));w.act('bite');w.act('buy','meal')
  assert.deepEqual(warnings(w),['connections.notice.save-failed'])
  assert(disk.refused>3)
  disk.setItem=setItem
  w.act('bite');warnings(w)
  assert.equal(w.state.unsaved,undefined)
  assert.equal(w.notices.length,1)
  const back=await open(storage(disk.rows))
  assert(holdings(back)===holdings(w)&&!back.journal.blocked)
  // At the limit, but with room for what folding leaves.
  const tight=await open(storage(base.rows,size(base.rows)+200))
  tight.frame();assert(tight.act('buy','drink'))
  assert.deepEqual(warnings(tight),[])
})

test('two tabs: the one left behind cannot undo the other or a fold',async()=>{
  const disk=await lived(),a=await open(disk),b=await open(disk)
  a.frame()
  await shopping(a,25)
  assert(a.act('buy','meal'))
  const ahead=holdings(a),rows=JSON.stringify([...disk.rows])
  for(let i=0;i<4;i++){b.act('buy','drink');while(b.d.item)b.act('bite');b.frame();while(b.act('clear',i));}
  const back=await open(storage(disk.rows))
  assert(holdings(back)===ahead)
  assert(!back.journal.blocked)
  assert.deepEqual(warnings(b),['connections.notice.save-conflict'])
  assert(holdings(await open(storage(disk.rows)))===ahead)
  // The tab that is ahead carries on.
  a.act('bite')
  const last=holdings(a)
  a.stop()
  assert.notEqual(JSON.stringify([...disk.rows]),rows)
  const after=await open(disk)
  assert(holdings(after)===last)
})

test('replays, duplicates, stale and altered requests are still told apart after a fold',async()=>{
  const disk=storage(),a=await open(disk,{folds:false})
  play(a,script(31,300))
  const all=[...requests(a.inv.save())],{clock}=a
  a.stop()
  const plain=await open(storage(disk.rows),{folds:false}),w=await open(older(disk))
  w.clock=plain.clock=clock
  w.frame()
  assert.equal(record(w.disk).data.entries.length,0)
  w.stop()
  const back=await open(w.disk),producers=[...new Set(all.map(q=>q.producer))]
  for(const q of all){
    assert.equal(back.inv.preview(q).status,'duplicate');assert.equal(plain.inv.preview(q).status,'duplicate')
    for(const bad of [{...q,minute:q.minute+1},{...q,actor:q.actor+'x'},{...q,changes:[...q.changes,...q.changes]}])
      for(const game of [plain,back])assert.deepEqual([game.inv.commit(bad).status,game.inv.commit(bad).reason],['refused','conflict'])
  }
  for(const producer of producers){
    const old=all.filter(q=>q.producer===producer),serial=old.length+1
    for(const q of old){
      // Old terms under the next serial, and a serial that skips one.
      const again=[plain,back].map(({inv})=>inv.commit({...q,serial})),gap=[plain,back].map(({inv})=>inv.commit({...q,serial:serial+1}).reason)
      assert.equal(again[1].status,again[0].status)
      assert(again[1].status==='refused')
      assert.deepEqual(gap,['gap','gap'])
    }
  }
  const issue=all.flatMap(q=>q.changes).find(c=>c.kind==='issue'&&JSON.parse(c.id)[1].startsWith('["order"'))
  for(const {inv} of [plain,back]){
    const q={producer:'city-property',actor:'player',serial:inv.serial('city-property'),minute:0,expected:{},changes:[issue]}
    assert.equal(inv.preview(q).status,'refused')
  }
})

test('the base counts the servings in the city receipts it replaces, for a city that lost them',async()=>{
  const full=storage(),small=storage(),a=await open(full,{folds:false}),b=await open(small)
  for(let i=0;i<30;i++)for(const w of [a,b]){
    assert(w.act('buy',['drink','meal','snack'][i%3]));w.act('bite')
    if(i%3)assert(w.act('give',i));else while(w.d.item)w.act('bite')
    while(w.act('clear',i%12));
  }
  const {base}=record(small).data,last=new Map(base.digests.map(([name,list])=>[name,list.length/11]))
  assert(base.served.through>40&&a.d.property.receipts.length>100)
  // Count them again from every receipt, as a game with the full history does.
  const book={receipts:a.d.property.receipts.filter(q=>q.serial<=(last.get(q.producer)??0)),units:{}},env=a.journal.env
  assert.equal(new a.journal.constructor({...env,book}).revision,base.served.through)
  assert.deepEqual(b.d.property.served,JSON.parse(small.getItem(records.city)).property.served)
  assert(b.d.property.served.through<=base.served.through)
})

test('a changed or missing receipt is still caught while it is in the book',async()=>{
  const disk=storage(),w=await open(disk)
  // Until something is folded and the latest meal's receipt is still in the book.
  do{
    while(w.d.item)w.act('bite')
    while(w.act('clear',1));
    assert(w.act('buy','meal'))
  }while(!w.d.property.folded||!w.d.property.receipts.length)
  w.stop()
  const city=JSON.parse(disk.getItem(records.city)),{food}=city.property,{base}=record(disk).data
  const last=new Map(city.property.folded)
  assert(base&&city.property.receipts.length&&last.size)
  const altered=structuredClone(city),gone=structuredClone(city)
  const sale=q=>q.changes.some(c=>c.id===food&&c.kind==='issue')
  altered.property.receipts.find(sale).sale.cents--
  gone.property.receipts=gone.property.receipts.filter(q=>!sale(q))
  for(const data of [altered,gone]){
    const rows=new Map(disk.rows);rows.set(records.city,JSON.stringify(data));rows.delete(records.economy)
    const back=await open(storage(rows))
    assert.equal(back.inv.get(food),undefined)
    const kept=back.d.property.receipts.length
    back.frame();back.state.save()
    assert.equal(back.d.property.receipts.length,kept)
  }
})

test('a damaged folded record is left alone',async()=>{
  const disk=await lived(),w=await open(disk)
  w.frame();w.stop()
  const row=record(disk)
  assert(accepts(row.data))
  const data=structuredClone(row.data);data.base.sequence++
  const text=JSON.stringify({...row,data});disk.rows.set(records.inventory,text)
  const back=await open(disk).catch(()=>undefined)
  back?.frame();back?.stop()
  assert.equal(disk.getItem(records.inventory),text)
})

// An older game leaves a folded inventory alone and plays on from the city record.
test('what an older game sold, served or used up carries over when this one is back',async()=>{
  const disk=storage();let w=await open(disk)
  await shopping(w,14)
  assert(w.act('buy','drink'))
  const first=w.d.property.food
  w.stop()
  assert(record(disk).data.base)
  const play={bite:d=>d.item.left--,finish:d=>{delete d.item},swap:d=>{d.item={type:'meal',left:4,stolen:false};d.cash-=11},
    key:d=>{d.keys.push('share/7');d.cash-=12}}
  for(const [name,f] of Object.entries(play)){
    const rows=new Map(disk.rows),city=JSON.parse(rows.get(records.city))
    f(city);rows.set(records.city,JSON.stringify(city))
    const back=await open(storage(rows)),{food}=back.d.property,{item}=back.d
    assert(!back.journal.blocked,name)
    assert.equal(back.inv.get(first)?.id,['bite','finish','swap'].includes(name)?undefined:first,name)
    assert.deepEqual(item,city.item,name);assert.equal(!!food,!!item)
    if(item){
      const unit=back.inv.get(food)
      assert.deepEqual([unit.def.kind,unit.def.portions,unit.holder],[item.type,item.left,'player'],name)
      back.journal.adopt(food,item);back.act('hold')
      while(back.d.item)assert(back.act('bite'),name)
    }
    while(back.act('clear',3));
    assert(back.act('buy','snack'),name)
    if(name==='key')assert(back.state.property.canDrive('share/7'))
    const {cash}=back.d
    back.stop()
    const again=await open(back.disk)
    assert(!again.journal.blocked,name);assert.equal(again.d.item.type,'snack');assert.equal(again.d.cash,cash)
  }
})

// Play, go back to the older game for a while and return.
const jobs=disk=>JSON.parse(disk.getItem(records.crafting))?.data.machines
// Everything the player has can be used, and the game saves.
function usable(w,note){
  const {state,d,inv}=w,{food}=d.property
  assert(state.save(),note+' saves')
  assert(!w.journal.blocked,note)
  assert.equal(!!food,!!d.item,note);assert.equal(!!inv.get(food),!!d.item,note)
  if(d.item){
    const unit=inv.get(food)
    assert.deepEqual([unit.def.kind,unit.def.portions],[d.item.type,d.item.left],note)
    // Out of reach during a stop, and never sealed after one.
    if(d.custody)assert.equal(unit.place.anchor,'review',note)
    else assert(!unit.sealedBy,note)
  }
  for(const lock of [...d.keys,...d.taken])if(d.property.units[key(lock)])assert.equal(state.property.canDrive(lock),!d.custody,note+' '+lock)
  assert.equal(state.property.online('phone'),!d.custody,note+' phone')
}
async function eaten(w,note){
  if(w.d.item){
    w.journal.adopt(w.d.property.food,w.d.item)
    assert(w.act('hold'),note+' unpacks')
    while(w.d.item)assert(w.act('bite'),note)
  }
  while(w.act('clear',5));
  assert(w.act('buy','drink'),note+' buys');usable(w,note)
}
const visits={
  'food held during a stop, then eaten':{now:w=>w.act('buy','meal')&&w.act('stopped'),
    then:act=>act('released')&&[1,2,3,4].every(()=>act('bite'))},
  'food held during a stop, then bitten':{now:w=>w.act('buy','meal')&&w.act('stopped'),then:act=>act('released')&&act('bite'),left:3},
  'food held during a stop, then another meal':{now:w=>w.act('buy','meal')&&w.act('stopped'),
    then:act=>act('released')&&[1,2,3,4].every(()=>act('bite'))&&act('buy','snack'),left:2},
  'food held during a stop that goes on':{now:w=>w.act('buy','meal')&&w.act('stopped'),then:()=>true,held:true,left:4},
  'food held during two stops':{now:w=>w.act('buy','meal')&&w.act('stopped'),then:act=>act('released')&&act('bite')&&act('stopped'),held:true,left:3},
  'an exchange lunch, then a drink':{now:w=>w.act('lunch'),then:act=>[1,2,3,4].every(()=>act('bite'))&&act('buy','drink'),left:3},
  'an exchange lunch, then a meal':{now:w=>w.act('lunch'),then:act=>[1,2,3,4].every(()=>act('bite'))&&act('buy','meal')&&act('bite'),left:3},
  'an exchange lunch, bitten':{now:w=>w.act('lunch'),then:act=>act('bite'),left:3},
  'an exchange lunch, finished':{now:w=>w.act('lunch'),then:act=>[1,2,3,4].every(()=>act('bite'))},
  'an exchange lunch during a stop, then bitten':{now:w=>w.act('lunch')&&w.act('stopped'),then:act=>act('released')&&act('bite'),left:3},
  'an exchange lunch during a stop, finished':{now:w=>w.act('lunch')&&w.act('stopped'),then:act=>act('released')&&[1,2,3,4].every(()=>act('bite'))},
  'a phone bought after a stop':{now:w=>w.act('stopped'),then:act=>act('released')&&act('offer','basic',7)}
}
for(const [name,{now,then,left,held}] of Object.entries(visits))test('back from the older game: '+name,async()=>{
  const disk=storage();let w=await open(disk)
  await shopping(w,3)
  assert(now(w));w.stop()
  assert(await rollback(disk,then))
  w=await open(disk)
  for(let i=0;i<3;i++)w.frame()
  const {cash}=w.d
  assert.equal(w.d.item?.left,left);usable(w,name)
  if(w.d.devices)assert.equal(w.inv.get(w.d.property.phone).def.condition,'basic')
  if(held){assert(w.act('released'));usable(w,name+' released')}
  w.stop()
  w=await open(disk);w.frame();usable(w,name+' again');assert.equal(w.d.cash,cash)
  await eaten(w,name)
})

test('back from the older game with a full pack: a meal bought there can be unpacked and eaten',async()=>{
  const disk=storage();let w=await open(disk)
  while(w.act('buy','meal')){
    while(w.d.item&&w.act('bite'));
    if(w.d.item||w.inv.contents(w.pack).length>=12)break
  }
  assert(!w.d.item&&w.inv.contents(w.pack).length>=12)
  w.stop()
  assert(await rollback(disk,act=>act('buy','meal')))
  w=await open(disk);w.frame();usable(w,'full')
  assert.equal(w.inv.get(w.d.property.food).place.anchor,'review')
  const {cash}=w.d
  w.act('clear',1)
  await eaten(w,'full')
  assert(w.d.cash<cash)
})

// A tab that was behind saved over a car taken in another one, so its card is disputed for good.
async function carDisputed(){
  const disk=storage();let w=await open(disk)
  await shopping(w,3)
  assert(w.act('buy','meal'));w.stop()
  const a=await open(disk),b=await open(disk)
  assert(b.act('street',5)&&a.act('hold')&&a.state.save())
  a.stop()
  return disk
}
const servings=w=>w.inv.byProvider('city-property').filter(v=>v.def.portions&&v.holder==='player')
for(const [name,then,item] of [
  ['a bite',act=>act('bite'),['meal',3]],
  ['another meal',act=>[1,2,3,4].every(()=>act('bite'))&&act('buy','drink'),['drink',3]],
  ['a phone',act=>act('offer','basic',7),['meal',4]]
])test('back from the older game while a car card is disputed: '+name,async t=>{
  const warn=t.mock.method(console,'warn',()=>{}),disk=await carDisputed()
  assert(await rollback(disk,then))
  warn.mock.resetCalls()
  for(let i=0;i<3;i++){
    const w=await open(disk);w.frame()
    assert(warn.mock.calls.some(c=>c.arguments[0]==='Disputed city property'))
    usable(w,name)
    assert.deepEqual([w.d.item.type,w.d.item.left],item)
    assert.equal(servings(w).length,1)
    if(name==='a phone')assert.equal(w.inv.get(w.d.property.phone).def.condition,'basic')
    if(i===2)await eaten(w,name)
    w.stop()
  }
})

test('a city that lost its property book gets its serving and phone once, however often it loads',async t=>{
  t.mock.method(console,'warn',()=>{});t.mock.method(console,'error',()=>{})
  const disk=storage();let w=await open(disk)
  await shopping(w,3)
  assert(await rollback(disk,act=>act('offer','basic',7)))
  w=await open(disk);assert(w.act('buy','meal')&&w.act('hold')&&w.act('bite'));w.stop()
  const city=JSON.parse(disk.getItem(records.city));delete city.property
  disk.rows.set(records.city,JSON.stringify(city))
  let all
  for(let i=0;i<4;i++){
    w=await open(disk);w.frame()
    assert(w.state.save())
    assert.deepEqual([w.d.item.type,w.d.item.left],['meal',3])
    // The dispute hides the earlier serving, so only the one in the book shows.
    assert.deepEqual(servings(w).map(v=>v.id),[w.d.property.food])
    assert(w.act('hold')&&w.act('stow'))
    // A phone's ID names the offer it came from, so the earlier one stays the only one.
    const units=record(disk).data.entries.flatMap(e=>'request' in e?e.request.changes:[]).filter(c=>c.kind==='issue').map(c=>c.id)
    assert.equal(units.filter(id=>id.includes('basic')).length,1)
    if(i)assert.deepEqual(units,all)
    all=units
    w.stop()
  }
})

test('a meal replaced in the older game by one of the same kind is as paid for as the one there',async()=>{
  for(const first of ['buy','steal'])for(const second of ['buy','steal']){
    const disk=storage();let w=await open(disk)
    await shopping(w,3)
    assert(w.act(first,'meal'));w.stop()
    // Without a visit it stays the same serving.
    w=await open(disk);const id=w.d.property.food;w.stop()
    w=await open(disk);assert.equal(w.d.property.food,id);w.stop()
    assert(await rollback(disk,act=>[1,2,3,4].every(()=>act('bite'))&&act(second,'meal')))
    w=await open(disk);w.frame()
    usable(w,first+' then '+second)
    const unit=w.inv.get(w.d.property.food),taken=second==='steal'
    assert.deepEqual([w.d.item.stolen,!!unit.thefts?.length,unit.owner],[taken,taken,taken?'food-counter':'player'])
    await eaten(w,first+' then '+second)
  }
})

test('what the city and the inventory say about theft only differs after a visit to the older game',async()=>{
  const r=random(9),names=['buy','steal','bite','bite','hold','stow','drop','pick','stopped','released','released','give','clear','lunch']
  const disk=storage(),met={steal:0,drop:0,pick:0,lunch:0,released:0};let w=await open(disk)
  for(let i=0;i<400;i++){
    const name=names[Math.floor(r()*names.length)],n=['buy','steal'].includes(name)?['drink','meal','snack'][Math.floor(r()*3)]:Math.floor(r()*12)
    if(w.act(name,n)&&name in met)met[name]++
    if(i%8===7){const {clock}=w,id=w.d.property.food;w.stop();w=await open(disk);w.clock=clock;assert.equal(w.d.property.food,id)}
    const {item,property:{food}}=w.d
    if(item)assert.equal(!!w.inv.get(food).thefts?.length,item.stolen,name)
  }
  assert(Object.values(met).every(Boolean),JSON.stringify(met))
})

test('a print that is running carries on after a visit to the older game',async()=>{
  const disk=storage();let w=await open(disk,{printer:true})
  assert(w.act('print')&&w.act('buy','meal'))
  w.stop()
  const before=jobs(disk)
  assert.equal(before.length,1)
  await rollback(disk,act=>act('bite'),{printer:true})
  assert.deepEqual(jobs(disk),before)
  w=await open(disk,{printer:true});w.frame()
  assert.equal(jobs(disk).length,1);usable(w,'print')
  w.services.crafting.test.force(99)
  for(let i=0;i<5;i++)w.frame(10)
  assert.equal(jobs(disk).length,0)
  assert.equal(w.inv.owned('player').filter(v=>v.def.kind==='cable-clip').length,1)
})

for(const seed of [5,6,7])test('random play with visits to the older game keeps everything usable, folded or not (seed '+seed+')',async()=>{
  const r=random(seed),pick=list=>list[Math.floor(r()*list.length)],full=storage(),small=storage(),options={printer:true}
  const extra=[['stopped',1],['released',3],['lunch',2],['print',2]],there=['buy','bite','bite','bite','stopped','released','released','share','street','offer']
  const list=[...weights.filter(([name])=>!['craft','phone'].includes(name)),...extra],total=list.reduce((n,[,w])=>n+w,0)
  const phones=['basic','compact','large','fold'],seen=new Set(),met={held:0,lunch:0,review:0,print:0}
  let a=await open(full,{...options,folds:false}),b=await open(small,options),serial=0
  for(let round=0;round<12;round++){
    for(let i=0;i<24;i++){
      let t=r()*total
      const name=list.find(([,w])=>(t-=w)<0)[0],n=name==='buy'?pick(['drink','meal','snack']):['share','street','arrive'].includes(name)?++serial:Math.floor(r()*12)
      assert.equal(b.act(name,n),a.act(name,n),name)
    }
    // Some visits start with a lunch in hand and some with no room left in the pack.
    if(round%4===1)for(const w of [a,b]){
      w.act('released');w.act('hold')
      while(w.d.item&&w.act('bite'));
      w.act('lunch')
    }
    if(round%4===3)for(const w of [a,b]){
      w.act('released')
      for(let i=0;i<14;i++){
        w.act('hold')
        while(w.d.item&&w.act('bite'));
        if(w.inv.contents(w.pack).length>=12||!w.act('buy','meal'))break
      }
    }
    a.frame(6);b.frame(6)
    const ids=everything(a),{clock}=a
    assert.deepEqual(facts(b,ids),facts(a,ids))
    if(b.d.custody&&b.d.item)met.held++
    if(b.d.item?.exchange)met.lunch++
    if(b.services.crafting.service.machines().length)met.print++
    a.stop();b.stop()
    const steps=round%4===3?[['bite'],['bite'],['bite'],['bite'],['buy','meal']]:[]
    for(let i=0;i<8;i++){
      const name=pick(there),n=name==='buy'?pick(['drink','meal','snack']):name==='offer'?pick(phones):++serial
      if(name==='offer'&&seen.has(n))continue
      if(name==='offer')seen.add(n)
      steps.push([name,n,7])
    }
    const before=jobs(small),visit=act=>steps.map(step=>act(...step))
    assert.deepEqual(await rollback(small,visit,options),await rollback(full,visit,options))
    assert.deepEqual(jobs(small),before)
    a=await open(full,{...options,folds:false});b=await open(small,options)
    a.clock=b.clock=clock
    for(const w of [a,b]){
      w.frame();if(w.d.item&&!w.d.item.exchange&&!w.d.custody)w.journal.adopt(w.d.property.food,w.d.item)
      usable(w,'round '+round+' '+JSON.stringify(steps))
    }
    if(b.inv.get(b.d.property.food)?.place.anchor==='review'&&!b.d.custody)met.review++
    assert.equal(jobs(small)?.length??0,jobs(full)?.length??0)
    const now=everything(a)
    assert.deepEqual(facts(b,now),facts(a,now))
  }
  assert(record(small).data.base)
  assert(Object.values(met).every(Boolean),JSON.stringify(met))
})

// Only an inventory the game can't read makes other records wait, and the bank keep the ledger's receipts.
test('an inventory upgraded from version 1 makes no other record wait, and the bank releases its receipts',async()=>{
  const [{createBanking},{default:banking},{campus,player}]=await Promise.all(['index','thing','campus'].map(n=>import('../src/things/banking-and-cards/'+n+'.ts')))
  const key='waterloo.thing.1.banking-and-cards',savings=JSON.stringify(['player','savings','banking-and-cards:player'])
  let day=Date.parse('2026-10-06T17:00:00Z')
  const bank={...banking,requires:['save-state','economy','inventory-and-ownership'],setup(ctx){
    const money=ctx.get('economy')
    if(money.balance(savings)==='missing')money.open({producer:'probe',serial:1,actor:'world',reason:'opening',place:'x',instant:day,id:savings,cents:5e6})
    const b=createBanking(ctx,{now:()=>day})
    b.service.register('campus',1,campus);b.service.register('player',1,{people:[player]})
    return b
  }}
  const others=['3d-printing','classifieds-and-marketplace','crafting-system','held-props-and-grips','physics-and-ragdoll','sleds-and-toboggans','smoking-and-vaping']
    .map(id=>({id,version:1,accepts:()=>true,requires:['inventory-and-ownership'],setup:()=>({save:()=>({day})})}))
  const nights=async(disk,n)=>{
    const start=day,w=await open(disk,{others:[bank,...others]});w.frame(2)
    for(let i=0;i<n;i++){day+=864e5;w.frame(2)}
    w.stop()
    for(const {id} of others)assert.equal(JSON.parse(disk.getItem('waterloo.thing.1.'+id)).data.day,day,id)
    const end=day,{accruals}=JSON.parse(disk.getItem(key)).data,{journal,acks}=JSON.parse(disk.getItem(records.economy)).data;day=start
    const closes=journal.filter(r=>r.request.input.producer.startsWith('banking-and-cards/close'))
    return {end,accruals,closes:closes.length,released:closes.filter(r=>acks.includes(r.sequence)).length}
  }
  const disk=storage();day=(await nights(disk,2)).end
  const old=older(disk),a=await nights(old,3),b=await nights(disk,3)
  assert.equal(record(old).version,2)
  assert.deepEqual([a.accruals.find(v=>v.person==='player').serial,a.closes,a.released],[5,5,5])
  assert.deepEqual(a,b)
})
