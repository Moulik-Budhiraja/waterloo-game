import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Scene} from 'three'
import town from '../../../public/assets/population.json' with {type:'json'}
// The real neighbours, without their models.
const hook=registerHooks({load(url,context,next){
  if(url.endsWith('/level-of-detail/cold.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export const loadCold=async()=>({scene:new Group()})"}
  if(url.endsWith('/src/people.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export const contact=()=>new Group(); export class Person{group=new Group();bones={};owner(){return this}resident(){return this}pose(w){this.group.position.set(w.x,w.y,w.z)}}"}
  return next(url,context)
}})
const {neighbours}=await import('../../neighbours.ts').finally(()=>hook.deregister())
const {CityState,firstName,named}=await import('../../city-state.ts')
const {createClock}=await import('../game-clock/index.ts')
const {links}=await import('../game-clock/live.ts')
const {createResidents,accepts}=await import('../resident-model/index.ts')
const {cityLink}=await import('../resident-model/live.ts')
const {default:residents}=await import('../resident-model/thing.ts')
const {arrange}=await import('./arrange.ts')
const {trips}=await import('./trip.ts')
const {minute}=await import('./market.ts')
const {PetWalk}=await import('../../pet-walk.ts')

const noon=Date.parse('2026-04-24T16:00:00Z'),nora='p0003',jules='["care","Jules"]',mina='["care","Mina"]'
const place={lot:1,name:'Lot',x:0,y:0,z:0,spots:[[-.5,0],[.5,0]]}
const flush=()=>new Promise(r=>setImmediate(r))
/** The real trips on open ground, with the player standing in the lot. */
function outing(people,crowd={}){
  const ctrl=new AbortController(),rejoined=[]
  Object.assign(crowd,{guidance:new Map(),errands:crowd.errands??new Map(),flee:new Map(),selected:[],encounters:{active:new Map()}})
  const phys={plan:{floor:()=>0,at:()=>undefined,roads:{at:()=>[]},layouts:[],data:{blocks:[],streets:[],areas:[]}},wet:()=>false,blocked:()=>false}
  const nav={elapsed:0,ready:true,planned:false,clear:()=>true,cancel(){},registerNetwork:()=>()=>{},project:()=>({}),
    plan(){this.planned=true;return {status:'failed',result:Promise.resolve(),abort:new AbortController()}},rejoin:(id,g)=>rejoined.push([id,g])}
  const walks=trips({physics:phys,plan:phys.plan,player:{x:0,y:0,z:0},rooms:{},signal:ctrl.signal,people:crowd},people,nav,{
    carry(){},stow(){},seen:()=>false,arrived(){},blocked(){}})
  return {walks,crowd,nav,rejoined,
    deal:seller=>({id:'D1',seller,buyer:'player',place,start:noon,end:noon+20*minute,travel:{[seller]:0,player:0}}),
    /** Set out from where they stand, so they are waiting at once. */
    async go(x,t=noon,from=x.place.spots[1]){
      walks.force(x.seller,from)
      walks.update([x],t,0);await flush()
      for(let i=1;i<4;i++)walks.update([x],t+i,.001)
      const n=crowd.errands.get(x.seller)
      if(n!==undefined)crowd.selected=[{id:n}]
      return n
    }}
}

for(const who of [nora,jules,mina])test('someone greeted on a trip keeps their number, name and memories after every reload: '+who,async()=>{
  const disk={},store={getItem:k=>disk[k]??null,setItem:(k,v)=>{disk[k]=v}},numbers=[]
  let saved,size
  for(let session=0;session<4;session++){
    named.clear()
    const people=createResidents(1023,town,saved&&structuredClone(saved))
    for(const name of ['Mina','Jules'])people.role('care',name,name,'office',undefined,undefined,'["care-household"]')
    const city=new CityState(store)
    cityLink(people,city)
    // Whoever the save names must already be the right person, before anyone sets out again.
    for(const n of numbers){
      assert.equal(people.resolve('city',n),who)
      assert.equal(firstName(n),people.get(who).name)
      assert.equal(city.data.people[n].trust,session)
    }
    assert.equal(people.size(),size??=people.size(),'nobody was made up')
    const {go,deal}=outing(people),n=await go(deal(who))
    if(!session)numbers.push(n)
    assert.equal(n,numbers[0])
    const m=city.remember(n)
    m.met=true;m.trust++
    city.save();city.residents.flush()
    saved=JSON.parse(JSON.stringify(people.save()))
    assert.ok(accepts(saved))
    assert.deepEqual(Object.keys(saved.rows).filter(id=>id.startsWith('["city"')),[])
  }
})
test('a number already taken by someone else is passed over once, and the next one is kept',async()=>{
  const fresh=outing(createResidents(1023,town)),first=await fresh.go(fresh.deal(nora))
  // A save from before numbers were kept can hold a made-up person under it.
  const old=createResidents(1023,town),stranger=old.role('city',first,'Elliot S.','office',first)
  assert.equal(old.commit('city',1,{[stranger]:0},[{kind:'relationship',id:stranger,to:'player',met:true,delta:{trust:1}}]).status,'committed')
  let saved=old.save()
  const seen=new Set()
  for(let i=0;i<3;i++){
    const next=createResidents(1023,town,structuredClone(saved)),o=outing(next),n=await o.go(o.deal(nora))
    assert.equal(next.resolve('city',n),nora);assert.equal(next.resolve('city',first),stranger)
    seen.add(n);saved=next.save();assert.ok(accepts(saved))
  }
  assert.equal(seen.size,1)
})
test('someone with a place of their own in the crowd keeps that number',async()=>{
  const people=createResidents(1023,town)
  people.alias(9000000054,'p0054')
  const o=outing(people)
  assert.equal(await o.go(o.deal('p0054')),9000000054)
  assert.equal(people.save().links,undefined)
})
// Walking groups and courts number people afresh each time the game runs, so the city must never remember anyone by those.
for(const [kind,n] of [['walking group',82638418],['court',9200000003]])
  test('someone a '+kind+' has numbered goes out under a saved number of their own',async()=>{
    let saved
    const seen=new Set()
    for(let i=0;i<3;i++){
      const people=createResidents(1023,town,saved&&structuredClone(saved))
      people.alias(n+i,nora)
      const o=outing(people),out=await o.go(o.deal(nora))
      seen.add(out);saved=people.save()
      assert.ok(accepts(saved));assert.notEqual(out,n+i)
      assert.equal(createResidents(1023,town,structuredClone(saved)).resolve('city',out),nora)
    }
    assert.equal(seen.size,1)
  })
test('someone in a fight under their number waits instead of taking another',async()=>{
  const people=createResidents(1023,town),o=outing(people),x=o.deal(nora)
  const n=await o.go(x)
  o.walks.update([],noon+10,.01);o.walks.stop()
  const later=outing(people)
  later.crowd.encounters.active.set(n,{})
  assert.equal(await later.go(x),undefined)
  later.crowd.encounters.active.clear()
  assert.equal(await later.go(x),n)
})

/** A browser's storage for one test, put back afterwards. */
function storage(t){
  const old=['window','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]),disk=new Map()
  t.after(()=>{for(const [k,d] of old)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]})
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>{disk.set(k,v)}}})
  globalThis.window=new EventTarget()
}
/** Nora, Ivo and the others at 308 Lester at noon, with the real resident feature behind them. */
async function street(t){
  storage(t)
  const local={year:2026,month:4,day:24,dayOfWeek:5,minute:720},people={...town,people:town.people.map(p=>structuredClone(p))}
  const p={x:0,y:0,z:0,elapsed:1,grounded:true},ctrl=new AbortController(),cleanups=[]
  const crowd={walks:{paths:[]},seats:{cells:new Map()},riders:[],errands:new Map(),encounters:{active:new Map()},flee:new Map()}
  const city={p,state:new CityState(localStorage),allows:()=>true,close(){},notify(){},drive:{},crowd,life:{},panel:{dataset:{},querySelector:()=>null,contains:()=>true},show(){}}
  const phys={height:()=>0,blocked:()=>false},homes=await neighbours(new Scene(),phys,p,{visible:()=>true},{},{visible:[]},local,{},city,people)
  const clock=createClock(noon)
  t.after(()=>{ctrl.abort();for(const f of cleanups.reverse())f();clock.stop()})
  links.set(city,{homes})
  const services={'game-clock':clock,'save-state':{snapshot:()=>({status:'durable'})}}
  const live=await residents.setup({city,people:crowd,scene:{},plan:{},signal:ctrl.signal,saved:undefined,get:k=>services[k],checkpoint(){},onCleanup:f=>cleanups.push(f)})
  const look=(i=2)=>{
    // Stand by someone's usual place and look for a frame or two.
    homes.actors[i].group.visible=false
    for(const at of [{x:462.8,z:-690},{x:439.56,z:-740},{x:462.06,z:-689},{x:508.17,z:-600}]){
      Object.assign(p,at)
      for(let k=0;k<2;k++){p.elapsed+=.1;homes.update(local,.1,false);live.update({dt:.1})}
      if(homes.actors[i].group.visible)return {visible:true,offer:homes.offerText()?.[0]}
    }
    return {visible:false,offer:homes.offerText()?.[0]}
  }
  return {homes,crowd,people:live.service,look,local,p}
}
test('a neighbour out on a trip is not also at home, and is back when it ends',async t=>{
  const s=await street(t)
  for(const [i,id] of ['p0001','p0002','p0003','p0004'].entries()){
    if(!s.look(i).visible)continue
    assert.ok(s.people.forBody(s.homes.actors[i]),id+' starts at home')
    s.crowd.errands.set(id,86000000+i)
    assert.equal(s.look(i).visible,false,id+' is out')
    assert.equal(s.people.forBody(s.homes.actors[i]),undefined)
    assert.ok(s.homes.walkers.length<4,'nobody invisible blocks the porch')
    s.crowd.errands.delete(id)
    assert.equal(s.look(i).visible,true,id+' is home again')
    assert.equal(s.people.forBody(s.homes.actors[i]),id)
  }
  Object.assign(s.p,{x:462.8,z:-690})
  s.homes.update(s.local,.1,false)
  assert.equal(s.homes.offerText()[0],'hello')
  s.crowd.errands.set(nora,86000002)
  s.homes.update(s.local,.1,false)
  assert.notEqual(s.homes.offerText()?.[0],'hello')
})
for(const end of ['cancelled','skipped past','walked home','lost','blocked','stopped'])test('nobody stays hidden once a trip is '+end,async t=>{
  const s=await street(t),o=outing(s.people,s.crowd),x=o.deal(nora),blocked=end==='blocked'
  assert.equal(s.look().visible,true)
  const n=await o.go(x,noon,blocked?[9,0]:undefined)
  assert.equal(o.nav.planned,blocked)
  assert.equal(o.walks.states()[0].state,blocked?'away':'waiting')
  assert.equal(s.look().visible,false)
  if(end==='lost')s.crowd.selected=[]
  if(end==='stopped')o.walks.stop()
  else o.walks.update([],end==='skipped past'?noon+60*minute:noon+5,.001)
  if(end==='cancelled'||end==='walked home'){
    assert.equal(o.rejoined.length,1)
    assert.equal(s.look().visible,false,'still on the way')
    // Either they get there, or the player leaves first, whatever became of the walk.
    if(end==='walked home')s.crowd.guidance.delete(n)
    else s.crowd.selected=[]
    o.walks.update([],noon+10,.001)
  }
  assert.equal(s.crowd.errands.size,0)
  assert.deepEqual(s.look(),{visible:true,offer:'hello'})
})
test('Mina and the dogs are not at home while Mina is out',t=>{
  storage(t)
  const crowd={group:new Scene(),models:[],dogs:{routes:new Map(),available:()=>true},errands:new Map()}
  const walk=Object.assign(new PetWalk(crowd,{}),{visible:()=>true,open:true})
  assert.equal(walk.offer({}).pet,'talk')
  crowd.errands.set(mina,86000001)
  assert.equal(walk.offer({}),undefined)
  walk.owner.group.visible=true
  walk.draw({x:0,y:0,z:0})
  assert.equal(walk.owner.group.visible,false)
  crowd.errands.delete(mina)
  assert.equal(walk.offer({}).pet,'talk')
})

/** Who the marketplace thinks is free, over real residents. */
function diary(){
  const people=createResidents(noon/minute-60,town),clock=createClock(noon)
  const a=arrange({player:{x:0,z:0},plan:{}},people,{available:()=>true},clock,{},{cash:()=>9999},()=>({}),()=>[])
  return {people,clear:(from,to,who='p0159')=>a.trade.clear(who,noon+from*minute,noon+to*minute),publish:a.publish,
    give:(id,change,provider='events-calendar')=>assert.equal(people.commit(provider,people.serial(provider)+1,{[id]:people.get(id).revision},[{id,...change}]).status,'committed')}
}
const session={id:'market-1',setup:noon+30*minute,open:noon+120*minute,close:noon+300*minute,release:noon+330*minute,start:840,end:1020,lead:30,cleanup:30,site:'square'}
test('nobody is booked for a sale while they are promised to an event',async()=>{
  const {deliver,write}=await import('../events-calendar/attendance.ts'),d=diary(),id='p0159'
  const queue={serial:0,pending:[],retry:[],error:''},guest={id,travel:20}
  const attend=(state,at)=>{write(queue,session,{...guest,state},noon+at*minute);deliver(queue,d.people);assert.equal(queue.error,'')}
  assert.ok(d.clear(100,140))
  attend('reserved',60)
  for(const [from,to] of [[50,70],[100,140],[200,220],[319,340]])assert.equal(d.clear(from,to),false,from+'-'+to)
  assert.ok(d.clear(10,60));assert.ok(d.clear(320,340));assert.ok(d.clear(100,140,'p0160'))
  // While they are there the promise still stands. Once they are home, or never went, it does not.
  attend('present',125);assert.equal(d.clear(200,220),false)
  attend('complete',310);assert.ok(d.clear(311,330))
})
test('nobody promised to a sale agrees to an event at the same time',async()=>{
  const {eligible}=await import('../events-calendar/attendance.ts'),id='p0159'
  const going=(from,to,state='booked')=>{
    const d=diary()
    d.publish({deals:[{id:'D1',seller:nora,buyer:id,start:noon+from*minute,end:noon+to*minute,travel:{[id]:10*minute},state:'booked'}]})
    if(state!=='booked')d.publish({deals:[{id:'D1',seller:nora,buyer:id,start:noon+from*minute,end:noon+to*minute,travel:{[id]:10*minute},state}]})
    return eligible(d.people,id,session,20,false,'home')
  }
  // The event runs from 120 to 300, with 20 minutes' travel either side.
  assert.equal(going(150,170),false);assert.equal(going(90,105),false);assert.equal(going(325,345),false)
  assert.equal(going(60,80),true);assert.equal(going(335,350),true)
  assert.equal(going(150,170,'cancelled'),true)
})
test('tutoring, an unfinished errand and the picnic crew’s evening all count as busy',()=>{
  const d=diary(),from=noon/minute
  d.give('p0159',{kind:'assignment',value:{provider:'recipe-discovery',key:'kit',start:from+30,end:from+90,primary:false,duty:'workshop',place:'E7'}},'recipe-discovery')
  assert.equal(d.clear(60,80),false);assert.ok(d.clear(95,110))
  assert.ok(d.clear(60,80,'p0160'))
  d.give('p0160',{kind:'activity',value:{decision:'primary',reason:'books',goal:'delivery',obstacle:'',place:'porch',start:d.people.minute(),end:null}},'household')
  assert.equal(d.clear(60,80,'p0160'),false)
  // Noon plus 290 minutes is 16:50, and the crew is due at 17:00.
  assert.equal(d.clear(290,310,'p0005'),false);assert.ok(d.clear(290,310,'p0161'));assert.ok(d.clear(260,295,'p0005'))
})
