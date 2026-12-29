import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {household,profile} from '../src/care.ts'
import {registerHooks} from 'node:module'

const hook=registerHooks({load(url,context,next){
  if(url.endsWith('/src/people.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export function contact(){}; export class Person{group=new Group();resident(){return this}}"}
  return next(url,context)
}})
const {PetWalk}=await import('../src/pet-walk.ts').finally(()=>hook.deregister())

const key='oak.care.1'
function load(t,raw,denied=false){
  const data=new Map(raw===null?[]:[[key,raw]])
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem(k){
      if(denied){denied=false;throw Error('denied')}
      return data.get(k)??null
    },
    setItem(k,v){data.set(k,v)}
  }})
  const open=()=>new PetWalk({group:new Group(),models:[,,new Group()],dogs:{routes:new Map()}},{})
  return {walk:open(),data,open}
}

test('an older Moss walk restores trust, remaining exercise and the interrupted lead handoff',t=>{
  const old=household()
  old.index=1;old.revision=13;old.phase='walking';old.pets[1].handler='player'
  old.people.Mina.trust=70;old.pets[1].left=206
  delete old.fit;delete old.fitting
  const {walk,open}=load(t,JSON.stringify(old))
  assert.equal(walk.s.phase,'pending')
  assert.equal(walk.s.fit,0)
  assert.equal(walk.s.fitting,false)
  assert.equal(profile(walk.s).name,'Moss')
  assert.equal(walk.s.pets[1].left,206)
  assert.equal(walk.s.people.Mina.trust,70)
  walk.save()
  assert.deepEqual(open().s,walk.s)
})

for(const [label,patch] of [
  ['invalid dog index',{index:2}],['missing pets',{pets:null}],['empty owner',{people:{}}],
  ['unknown phase',{phase:'gone'}],['broken lead',{end:[0,1]}],['invalid counts',{inventory:{...household().inventory,bags:-1}}],
  ['missing meal status',{phase:'hungry',pets:household().pets.map(p=>({...p,meal:undefined}))}],
  ['invalid walk timer',{phase:'waiting',started:'later'}],
  ['malformed JSON',null]
])test('damaged pet care data can reopen safely and keeps a backup for '+label,t=>{
  const raw=patch?JSON.stringify({...household(),...patch}):'{'
  const {walk,data}=load(t,raw)
  assert.equal(profile(walk.s).name,'Fern')
  assert.deepEqual(walk.s,household())
  walk.save()
  assert.equal(data.get(key+'.invalid'),raw)
  assert.equal(data.get(key),JSON.stringify(household()))
})

test('a denied first read cannot erase an existing dog walk on pagehide',t=>{
  const raw=JSON.stringify({...household(),index:1,phase:'talk'})
  const {walk,data}=load(t,raw,true)
  walk.save()
  assert.equal(data.get(key),raw)
})

test('closing a stale tab preserves the newer dog walk',t=>{
  const {walk,data,open}=load(t,null)
  walk.save()
  const newer=open()
  newer.s.phase='talk';newer.s.revision++
  newer.save()
  walk.save()
  assert.equal(data.get(key),JSON.stringify(newer.s))
})

test('a Moss conversation without inventory keeps the conversation, trust and revision',t=>{
  const state=household()
  state.index=1;state.phase='talk';state.revision=55;state.pets[1].trust=72
  delete state.inventory
  const {walk,open,data}=load(t,JSON.stringify(state))
  assert.equal(walk.s.phase,'talk')
  assert.deepEqual(walk.s.inventory,household().inventory)
  walk.save()
  const restored=open().s
  assert.equal(restored.revision,55)
  assert.equal(restored.index,1)
  assert.equal(restored.pets[1].trust,72)
  assert.equal(data.has(key+'.invalid'),false)
})

test('missing care counters get defaults without resetting existing zeroes',t=>{
  const state=household()
  state.phase='accepted';state.revision=6;state.inventory.water=0
  delete state.inventory.spare
  delete state.money
  const {walk}=load(t,JSON.stringify(state))
  assert.equal(walk.s.revision,6)
  assert.equal(walk.s.inventory.water,0)
  assert.equal(walk.s.inventory.spare,2)
  assert.deepEqual(walk.s.money,household().money)
})
