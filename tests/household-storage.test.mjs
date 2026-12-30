import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Scene} from 'three'
import {start,clock,held,working,action} from '../src/household.ts'
import {readFileSync} from 'node:fs'
import {resolve} from '../src/things/localized-text-system/index.ts'

// Exercise the actual startup and pagehide handlers without loading city models.
const hook=registerHooks({load(url,context,next){
  if(url.endsWith('/level-of-detail/cold.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export const loadCold=async()=>({scene:new Group()})"}
  if(url.endsWith('/src/people.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export class Person{group=new Group();owner(){return this}}"}
  return next(url,context)
}})
const {neighbours}=await import('../src/neighbours.ts').finally(()=>hook.deregister())
const {createResidents}=await import('../src/things/resident-model/index.ts')
const {householdLink}=await import('../src/things/resident-model/live.ts')
const key='waterloo.households.v1',local={year:2026,month:12,day:29,minute:600,dayOfWeek:2}
async function load(t,raw,denied=false){
  const data=new Map(raw===null?[]:[[key,raw]])
  const previous=['window','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
  t.after(()=>{for(const [k,d] of previous)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]})
  const window=new EventTarget()
  const store={getItem(k){
    if(denied){denied=false;throw Error('storage temporarily denied')}
    return data.get(k)??null
  },setItem(k,v){data.set(k,v)}}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store})
  globalThis.window=window
  const town={people:Array.from({length:4},(_,i)=>({id:'p000'+(i+1),name:'Cast'+i})),households:[{id:'h0001',incomeBand:1}]}
  const city={state:{data:{cash:12}},allows:()=>false,drive:{},crowd:{encounters:{}},panel:{dataset:{},querySelector:()=>({}),contains:()=>true}}
  const p={x:1,y:0,z:0,elapsed:1,grounded:true}
  const homes=await neighbours(new Scene(),{height:()=>0},p,{visible:()=>true},{},{},local,{},city,town)
  return {homes,data,city,p,hide:()=>window.dispatchEvent(new Event('pagehide'))}
}

test('a denied first read cannot replace existing household progress on pagehide',async t=>{
  const raw=JSON.stringify({...start(local),revision:8,phase:'delivered'})
  const {data,hide,homes}=await load(t,raw,true)
  hide()
  assert.equal(data.get(key),raw)
  assert.equal(homes.save(),false)
  assert.equal(homes.offer()[0],'save')
})

test('a denied first read can still save once storage confirms an empty slot',async t=>{
  const {data,homes}=await load(t,null,true)
  assert.equal(homes.save(),true)
  assert.equal(JSON.parse(data.get(key)).phase,'planned')
})

for(const raw of ['{','null','{"phase":"carrying","money":{}}'])test('a damaged household record does not block startup: '+raw,async t=>{
  const {data,homes}=await load(t,raw)
  assert.equal(homes.s.phase,'planned')
  assert.equal(homes.s.money.h0001,5000)
  assert.equal(homes.save(),true)
  assert.equal(JSON.parse(data.get(key)).phase,'planned')
  assert.equal(data.get(key+'.invalid'),raw)
})

test('an intact household record restores progress, explicit zero balances and the current wallet',async t=>{
  const state=start(local)
  state.phase='agreed';state.revision=5;state.money.h0001=0
  const {homes,data,hide}=await load(t,JSON.stringify(state))
  assert.equal(homes.s.phase,'agreed')
  assert.equal(homes.s.money.h0001,0)
  hide()
  const saved=JSON.parse(data.get(key))
  assert.equal(saved.revision,5)
  assert.equal(saved.money.player,1200)
  assert.equal(data.size,1)
})

test('a stale pagehide cannot rewind a household save made in another tab',async t=>{
  const {homes,data,hide}=await load(t,JSON.stringify(start(local)))
  assert.equal(homes.save(),true)
  const latest=JSON.stringify({...homes.s,phase:'agreed',revision:2})
  data.set(key,latest)
  hide()
  assert.equal(data.get(key),latest)
  assert.equal(homes.save(),false)
})

test('a failed backup preserves the damaged original until a retry can save both',async t=>{
  const {homes,data}=await load(t,'{')
  const write=localStorage.setItem
  localStorage.setItem=(k,v)=>{if(k===key+'.invalid')throw Error('quota');write(k,v)}
  assert.equal(homes.save(),false)
  assert.equal(data.get(key),'{')
  localStorage.setItem=write
  assert.equal(homes.save(),true)
  homes.s.revision++
  assert.equal(homes.save(),true)
  assert.equal(data.get(key+'.invalid'),'{')
  assert.equal(JSON.parse(data.get(key)).revision,1)
})

test('a conflicting tab can dismiss the save warning and resume play without overwriting progress',async t=>{
  const {homes,data}=await load(t,JSON.stringify(start(local)))
  const newer=JSON.stringify({...start(local),phase:'delivered',revision:11})
  data.set(key,newer)
  assert.equal(homes.save(),false)
  assert.match(homes.offer()[1],/another tab/)
  assert.equal(homes.act(),true)
  assert.equal(homes.offer(),undefined)
  assert.equal(homes.save(),false)
  assert.equal(homes.offer(),undefined)
  assert.equal(data.get(key),newer)
})

test('unavailable storage does not trap every interaction behind an endless retry',async t=>{
  const {homes,data}=await load(t,null)
  const write=localStorage.setItem
  localStorage.setItem=()=>{throw Error('quota')}
  assert.equal(homes.save(),false)
  assert.equal(homes.offer()[1],'Retry saving the book pickup')
  assert.equal(homes.act(),true)
  assert.match(homes.offer()[1],/Continue without saving/)
  assert.equal(homes.act(),true)
  assert.equal(homes.offer(),undefined)
  assert.equal(data.size,0)
  localStorage.setItem=write
  assert.equal(homes.save(),true)
  assert.equal(JSON.parse(data.get(key)).phase,'planned')
})

test('an ordinary retry still saves after storage comes back',async t=>{
  const {homes,data}=await load(t,null)
  const write=localStorage.setItem
  localStorage.setItem=()=>{throw Error('quota')}
  assert.equal(homes.save(),false)
  localStorage.setItem=write
  assert.equal(homes.act(),true)
  assert.equal(homes.offer(),undefined)
  assert.equal(JSON.parse(data.get(key)).phase,'planned')
})

test('French and English prompts give the afternoon reservation and evening shift end',async t=>{
  const thursday={year:2026,month:9,day:17,minute:1018,dayOfWeek:4}
  const {homes,city,p}=await load(t,JSON.stringify(start(thursday)))
  city.allows=()=>true
  clock(homes.s,thursday)
  assert.ok(held(homes.s))
  Object.assign(p,{x:449.003,z:-730.939})
  const car=homes.offerText()[1]
  assert.match(resolve(car,'fr-CA').text,/17\s+h\s+02/)
  assert.match(resolve(car,'en-CA').text,/5:02 PM/)
  clock(homes.s,{...thursday,minute:1022})
  assert.equal(held(homes.s),false)
  const bea=JSON.parse(readFileSync('public/assets/population.json')).people[3]
  assert.equal(bea.shift[1],21*60)
  assert.ok(working(homes.s,bea))
  Object.assign(homes.town.people[3],bea)
  homes.actors[3].group.position.set(25,0,25)
  Object.assign(p,{x:24,z:25})
  const shift=homes.offerText()[1]
  assert.match(resolve(shift,'fr-CA').text,/21\s+h/)
  assert.match(resolve(shift,'en-CA').text,/9 PM/)
})

for(const [answer,suffix] of [['We traded numbers.','Nous avons échangé nos numéros.'],['No numbers exchanged.','Aucun numéro échangé.'],['','']]){
  test('Nora’s dialogue, captions and delivery confirmation stay in French: '+(answer||'without phone'),async t=>{
    const {city,homes}=await load(t,JSON.stringify({...start(local),phase:'offered'}))
    const fr=field=>{
      const result=resolve(field,'fr-CA')
      assert.equal(result.fallback,undefined,field.key)
      return result.text
    }
    let page,spoken,notice,confirmed=0
    city.allows=()=>true
    city.show=(title,text,choices)=>{page={title,text,choices}}
    city.voice={turn:(_,field)=>spoken=field}
    city.notify=field=>notice=field
    city.close=()=>{}
    if(answer)city.numbers={
      topic(){},offer:()=>()=>({origin:'books'}),
      finish:()=>{confirmed++;return ' '+answer}
    }
    assert.ok(homes.act())
    assert.equal(fr(page.title),'Nora')
    assert.equal(fr(page.text),fr(spoken))
    assert.equal(fr(page.choices[0].field),'Comment ça va?')
    page.choices[0][1]()
    assert.equal(fr(page.text),fr(spoken))
    assert.match(fr(spoken),/livres/)
    assert.match(fr(page.choices[0].field),/boîte/)
    page.choices[0][1]()
    assert.equal(confirmed,Number(!!answer))
    assert.equal(homes.s.phase,'agreed')
    assert.equal(fr(notice),'Nora · Merci! La boîte est à côté de la porte.'+(suffix?' '+suffix:''))
    assert.equal(resolve(notice,'en-CA').text,'Nora · Thank you! The box is beside the door.'+(answer?' '+answer:''))
  })
}

test('Nora’s pre-pickup dialogue is translated independently of the original recording',async t=>{
  const {city,homes}=await load(t,null)
  let page,spoken
  city.allows=()=>true
  city.show=(_,text,choices)=>{page={text,choices}}
  city.voice={turn:(_,field)=>spoken=field}
  assert.ok(homes.act())
  page.choices[0][1]()
  assert.equal(spoken.key,'neighbours.speech.later')
  assert.equal(resolve(page.text,'fr-CA').text,'J’attends Ivo un peu plus tard.')
})

function carriedBooks(){
  const now={year:2026,month:12,day:17,minute:1022,dayOfWeek:4}
  const state=start(now)
  clock(state,now)
  assert.ok(action(state,'accept',state.revision))
  assert.ok(action(state,'pickup',state.revision))
  state.position.x=454.32
  return state
}

test('a missing book handler is reconstructed before residents publish the active delivery',async t=>{
  const state=carriedBooks()
  delete state.handler
  const {homes,data}=await load(t,JSON.stringify(state))
  const town=JSON.parse(readFileSync('public/assets/population.json'))
  const residents=createResidents(1023,town,undefined,undefined,homes.s)
  assert.equal(householdLink(residents,homes.s)(),'carrying')
  assert.equal(homes.s.handler,'player')
  assert.equal(homes.s.position.x,454.32)
  assert.equal(homes.s.revision,state.revision)
  assert.ok(homes.save())
  assert.equal(JSON.parse(data.get(key)).handler,'player')
  assert.ok(!data.has(key+'.invalid'))
})

for(const patch of [{handler:'p0001'},{inventory:{books:'porch'}},{handler:{id:'player'}},{receipt:{helper:'p0001'}}]){
  test('a conflicting carrying record is backed up before starting over with '+JSON.stringify(patch),async t=>{
    const raw=JSON.stringify({...carriedBooks(),...patch})
    const {homes,data}=await load(t,raw)
    assert.equal(homes.s.phase,'planned')
    assert.ok(homes.save())
    assert.equal(data.get(key+'.invalid'),raw)
  })
}

for(const phase of ['agreed','carrying','primary'])test('restore a missing Ivo route target during '+phase,async t=>{
  const state=phase==='carrying'?carriedBooks():{...start(local),phase}
  if(phase==='primary'){
    state.handler=state.inventory.books='p0001'
    state.next=3
  }
  state.revision=33
  delete state.target
  const {homes,data}=await load(t,JSON.stringify(state))
  assert.equal(homes.s.phase,phase)
  assert.equal(homes.s.revision,33)
  assert.equal(homes.s.target,phase==='primary'?state.next:5)
  assert.ok(homes.save())
  assert.equal(data.has(key+'.invalid'),false)
})
