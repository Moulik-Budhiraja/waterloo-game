import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import mail from './thing.ts'
import {instant} from '../game-clock/owners.ts'
import {CityState} from '../../city-state.ts'
import {Learning} from '../../learning.ts'
import {roster} from '../../shifts.ts'
import {resolve} from '../localized-text-system/index.ts'

const hooks=registerHooks({load(url,context,next){
  if(!url.endsWith('.css'))return next(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../../connections.ts').finally(()=>hooks.deregister())

const day=Math.floor(Date.parse('2026-09-17')/86400000),cityKey='waterloo.city.1'
const english=field=>resolve(field,'en-CA').text
const box={top:0,bottom:20,left:0,right:10,height:20}
const element=()=>({dataset:{},setAttribute(){},removeAttribute(){},replaceChildren(){},append(){},after(){},querySelector:()=>null,isConnected:true})
function screen(t){
  const globals={HTMLButtonElement:class{},innerHeight:540,innerWidth:960,getComputedStyle:()=>({visibility:'visible'}),requestAnimationFrame(){},
    document:{documentElement:{lang:'en-CA'},visibilityState:'visible',createElement:element,createTextNode:text=>({text}),
      createRange:()=>({selectNodeContents(){},getClientRects:()=>[box]})}}
  const old=Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
  t.after(()=>{for(const [k,d] of old)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]})
  for(const [k,value] of Object.entries(globals))Object.defineProperty(globalThis,k,{configurable:true,writable:true,value})
}
function disk(){
  const rows=new Map()
  return {full:false,getItem:k=>rows.get(k)??null,setItem(k,v){if(this.full)throw Error('QuotaExceededError');rows.set(k,v)}}
}
/** The real menus and mailbox, with pages kept as their choices. */
function play(t,{client='Phone',storage=disk(),saved,minute=1023}={}){
  screen(t)
  let now=day*1440+minute,buttons=[],choices=[]
  const ctrl=new AbortController(),state=new CityState(storage),kept={}
  const panel={hidden:true,dataset:{},scrollTop:0,contains:()=>false,getBoundingClientRect:()=>({...box,bottom:540}),
    querySelector:s=>s==='p'?element():null,querySelectorAll:()=>buttons}
  const workers=[{id:'p0054',name:'Jas Gill',shift:[840,1320]},{id:'p0026',name:'Lee',shift:[1320,1400]},
    ...['p0161','p0269'].map(id=>({id,name:id,duty:'student'}))]
  const city=Object.assign(Object.create(Connections.prototype),{state,panel,workers,p:{elapsed:0},life:{},drive:{},
    devices:{client,laptop:true,terminal:true,pc:true,a:{}},clock:()=>now%1440,workDay:()=>Math.floor(now/1440),atTill:()=>true,otherDuty:()=>false,
    crowd:{selected:[],encounters:{active:new Map()},flee:new Map(),pickup:()=>undefined},setMinute(m){now=Math.floor(now/1440)*1440+m},
    notify(){},close(){panel.hidden=true},
    show(title,_lines,next,page){
      choices=next;buttons=next.map(()=>element())
      panel.hidden=false;panel.dataset.page=page??english(title);panel.firstElementChild={}
    },
    phone(){const home=[];city.mail.options(home);city.show('',[],home,'phone-home')}})
  const services={'game-clock':{now:()=>({instant:instant(now)})},'save-state':{snapshot:()=>({status:'durable'}),watch:()=>()=>{}},
    'phone-network-and-numbers':{status:()=>({id:'original'}),can:()=>'ok',subscribe:()=>()=>{}}}
  const thing=mail.setup({city,signal:ctrl.signal,saved,get:id=>services[id],onCleanup(){},checkpoint(){kept.mail=thing.save()}})
  return {city,state,thing,kept,storage,
    at(stamp){now=stamp;thing.update()},
    labels:()=>choices.map(([name])=>name),
    press(label){
      const found=choices.find(([name])=>label instanceof RegExp?label.test(name):name===label)
      assert(found,label+' is not one of '+choices.map(([name])=>name).join(', '));found[1]()
    },
    letters:()=>thing.save().letters.map(l=>l.fact.category+'/'+l.fact.revision)}
}
const hire=['Call shift lead','Available until 22:00','Send résumé','Ask the cook']

for(const client of ['Laptop','Computer'])test(`an open ${client.toLowerCase()} hears about a room change while the player reads`,t=>{
  const start=()=>{
    const g=play(t,{client})
    new Learning(g.city,{}).page();g.press('Enrol')
    g.city.phone();g.press('Email · 1 unread')
    return g
  }
  const reading=start()
  reading.press(/MC 2054/)
  assert(reading.labels().includes('Open Timetable'))
  reading.at((day+1)*1440+600)
  assert.deepEqual(reading.labels(),['Read the update','Back'])
  const listed=start()
  listed.at((day+1)*1440+600)
  listed.press('Show new · 1')
  assert.match(listed.labels()[0],/^Unread .*\n.*MC 2065/)
})
test('enrolling in Timetable records the decision its letter comes from',t=>{
  const g=play(t)
  new Learning(g.city,{}).page();g.press('Enrol')
  const {first}=g.state.data.learning
  assert.deepEqual(g.state.data.notices,[{serial:1,kind:'enrolled',at:day*1440+1023,first}])
  assert.deepEqual(JSON.parse(g.storage.getItem(cityKey)).notices,g.state.data.notices)
})
test('each answer in Shifts records the decision its letter comes from, in the same save',t=>{
  const g=play(t,{minute:660})
  g.city.shifts()
  for(const label of hire)g.press(label)
  Object.assign(g.state.data.employment,{...roster(day,700),phase:'vacancy',available:true})
  g.city.shifts();g.press('Offer to cover');g.press('Accept shift')
  assert.deepEqual(g.state.data.notices.map(n=>[n.kind,n.answer]),[['interview',undefined],['hired',undefined],['cover','accepted']])
  assert.deepEqual(JSON.parse(g.storage.getItem(cityKey)).notices,g.state.data.notices)
})
test('a decision the city could not save sends nothing until it is saved',async t=>{
  const g=play(t,{minute:660})
  assert(g.state.save())
  g.storage.full=true
  g.city.shifts()
  for(const label of hire)g.press(label)
  g.at(day*1440+661)
  await Promise.resolve()
  // The mailbox has its own record, which can still be written.
  assert.deepEqual(g.letters(),[])
  g.storage.full=false
  const again=play(t,{storage:g.storage,saved:g.thing.save(),minute:662})
  again.city.shifts()
  for(const label of hire)again.press(label)
  again.at(day*1440+663)
  assert.deepEqual(again.letters(),['interview/1','hire/1'])
  // Without closing the game, the letters come once a save goes through.
  assert(g.state.save());g.at(day*1440+664)
  assert.deepEqual(g.letters(),['interview/1','hire/1'])
})
