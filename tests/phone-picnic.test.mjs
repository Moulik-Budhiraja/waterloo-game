import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {advance,crew} from '../src/picnic.ts'
import {choice,label} from '../src/things/localized-text-system/city.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function fixture(){
  const state=new CityState({getItem:()=>null,setItem(){}}),people=crew.map(id=>({id}))
  let draws=0,buttons=[],focused,body
  const panel={hidden:true,dataset:{},querySelector:()=>focused,querySelectorAll:()=>buttons}
  const city=Object.assign(Object.create(Connections.prototype),{
    state,panel,tracking:new Map(),p:{elapsed:1},life:{},enabled:()=>true,counter:()=>undefined,
    drive:{nearby:()=>undefined},crowd:{selected:[],encounters:{outUntil:0},flee:new Map()},
    devices:{client:'Phone',access:()=>false,options(){}},
    mobile:{options(){},open(choices,summary){city.home(summary,choices)},remote(){assert.fail('unexpected data request')}},
    show(title,text,choices,page){
      draws++;body=text;focused=undefined;panel.hidden=false;panel.dataset.page=page
      buttons=choices.map(c=>({key:c.field.key,dataset:{control:c[0]},click:c[1],focus(options){this.focusOptions=options;focused=this}}))
    }
  })
  function tick(minute,storm=false){
    advance(state,people,1+Math.floor(minute/1440),minute%1440,storm)
    city.before(1/60)
    return draws
  }
  city.phone()
  return {state,city,panel,tick,button:key=>buttons.find(b=>b.key===key),get focused(){return focused?.key},
    get body(){return body},get keys(){return body.map(line=>line.key)}}
}
const art='phone.home.art',back='phone.home.back',confirmed='picnic-view.phone.confirmed',helper='picnic-view.phone.helper'
const closed='picnic-view.phone.closed',trip='picnic-view.phone.trip'

test('picnic refresh lets focus scroll to a late home choice and Back without taking unfocused buttons',()=>{
  const f=fixture(),bill='phone.network.bill'
  f.city.mobile.options=choices=>{
    for(const key of ['phone.home.messages','phone.home.contacts','phone.home.business',bill])choices.push(choice(label(key),()=>{}))
  }
  f.city.phone()
  const old=f.button(bill)
  old.focus()
  f.tick(1020)
  assert.notEqual(f.button(bill),old)
  assert.equal(f.focused,bill)
  assert.notEqual(f.button(bill).focusOptions?.preventScroll,true)
  f.button(art).click()
  f.tick(1065)
  assert.equal(f.focused,undefined)
  f.button(back).focus()
  f.tick(1230)
  assert.equal(f.focused,back)
  assert.notEqual(f.button(back).focusOptions?.preventScroll,true)
})

test('Art club appears on open home, follows setup and release, then returns home after inspection',()=>{
  const f=fixture()
  assert.equal(f.tick(1019),1)
  assert.equal(f.button(art),undefined)
  f.button('phone.home.jobs').focus()
  assert.equal(f.tick(1020),2)
  assert.equal(f.focused,'phone.home.jobs')
  assert.equal(f.tick(1064),2)
  f.button(art).click()
  assert.deepEqual(f.keys,[confirmed])
  f.button(back).focus()
  assert.equal(f.tick(1065),4)
  assert.deepEqual(f.keys,[confirmed,helper])
  assert.equal(f.body[1].args.person.literal,'Dana')
  assert.equal(f.focused,back)
  assert.equal(f.tick(1080),4)
  const s=f.state.data.picnic
  s.present.push('player')
  assert.equal(f.tick(1229),4)
  assert.equal(f.tick(1230),5)
  assert.deepEqual(f.keys,[closed,trip])
  assert.deepEqual([f.body[0].args.loose,f.body[0].args.bag],[4,0])
  assert.equal(f.tick(1231),5)
  s.trip='arrived'
  assert.equal(f.tick(1231),6)
  assert.deepEqual(f.keys,[closed])
  assert.equal(f.tick(1979),6)
  assert.equal(f.tick(1980),7)
  assert.equal(f.panel.dataset.page,'phone-home')
  assert.equal(f.button(art),undefined)
  assert.equal(f.tick(1981),7)
})

test('cancellation updates the detail and inspection removes Art club from an open home',()=>{
  const f=fixture()
  f.tick(1080);f.button(art).click()
  assert.equal(f.tick(1081,true),4)
  assert.deepEqual(f.keys,['picnic-view.phone.cancelled'])
  assert.equal(f.body[0].args.loose,3)
  f.button(back).click()
  assert.equal(f.tick(1980,true),5)
  assert.ok(f.button(art))
  assert.equal(f.tick(1981),6)
  assert.equal(f.button(art),undefined)
})

test('visible cleanup counts update without a permit or minute change',()=>{
  const f=fixture()
  f.tick(1080);f.tick(1230);f.button(art).click()
  const s=f.state.data.picnic
  s.loose--;s.bag++
  assert.equal(f.tick(1230),4)
  assert.deepEqual([f.body[0].args.loose,f.body[0].args.bag],[2,1])
  assert.equal(f.tick(1231),4)
})

test('Art club clicked after inspection but before redraw does not open stale detail',()=>{
  const f=fixture()
  f.tick(1080)
  advance(f.state,crew.map(id=>({id})),2,540,false)
  f.button(art).click()
  assert.equal(f.panel.dataset.page,'phone-home')
  assert.equal(f.button(art),undefined)
})

for(const away of ['closed','activity'])test(`picnic changes leave ${away} alone`,()=>{
  const f=fixture()
  f.tick(1229);f.button(art).click()
  if(away==='closed')f.panel.hidden=true
  else {f.button(back).click();f.button('phone.home.activity').click()}
  const page=f.panel.dataset.page,draws=away==='closed'?3:5
  assert.equal(f.tick(1230),draws)
  assert.equal(f.tick(1980),draws)
  assert.equal(f.panel.hidden,away==='closed')
  assert.equal(f.panel.dataset.page,page)
})
