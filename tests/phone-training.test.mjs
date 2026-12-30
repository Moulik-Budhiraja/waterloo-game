import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {roster,syncShift} from '../src/shifts.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function shiftMenu(modules,minute,phase='training'){
  const state=new CityState({getItem:()=>null,setItem(){}}),day=20804
  const s=state.data.employment={...roster(day,minute),phase,modules,available:true}
  let focused,buttons,draws=0,heading
  const panel={hidden:true,dataset:{},querySelector:()=>focused,querySelectorAll:()=>buttons}
  const city=Object.assign(Object.create(Connections.prototype),{
    state,panel,tracking:new Map(),workers:[],clock:()=>minute,workDay:()=>day,atTill:()=>true,
    crowd:{selected:[],encounters:{},flee:new Map(),pickup:()=>undefined},
    setMinute(time){minute=time},
    show(title,_body,choices,page){
      draws++;heading=title.args.time;panel.hidden=false;panel.dataset.page=page;focused=undefined
      buttons=choices.map(c=>({dataset:{control:c[0]},key:c.field.key,click:c[1],focus(){focused=this}}))
    }
  })
  city.shifts()
  return {s,panel,state,focusLeave(){buttons.at(-1).focus()},button:key=>buttons.find(b=>b.key===key),
    get heading(){return heading},setClock(time){minute=time},
    tick(time,preSync=false){
      minute=time
      if(preSync)syncShift(state,{day,minute,here:true,busy:false,people:[]})
      city.before(1/60)
      return [draws,buttons[0].key,focused?.key]
    }}
}

for(const modules of [0,1,2])test(`open training page follows the start and last eligible minute with ${modules} modules done`,()=>{
  const f=shiftMenu(modules,658),last=660+60*modules
  assert.deepEqual(f.tick(659),[1,'shifts.button.wait-until-11-00',undefined])
  f.focusLeave()
  const attend=[2,'shifts.button.attend-lesson','connections.choice.leave']
  assert.deepEqual(f.tick(660),attend)
  assert.deepEqual(f.tick(last),attend)
  const late=[3,'shifts.button.wait-for-next-class','connections.choice.leave']
  assert.deepEqual(f.tick(last+1,modules===1),late)
  assert.deepEqual(f.tick(last+1),late)
  assert.deepEqual(f.tick(last+10),late)
  assert.equal(f.s.modules,modules)
  assert.equal(f.s.receipts.length,0)
  assert.equal(f.state.data.cash,45)
})

for(const closed of [true,false])test(`training cutoff leaves a ${closed?'closed':'replaced'} page alone`,()=>{
  const f=shiftMenu(0,660)
  if(closed)f.panel.hidden=true
  else f.panel.dataset.page='Wallet'
  assert.equal(f.tick(661)[0],1)
  assert.equal(f.s.minute,661)
  assert.equal(f.panel.hidden,closed)
  if(!closed)assert.equal(f.panel.dataset.page,'Wallet')
})

const wait='shifts.button.wait-10-minutes',sign='shifts.button.sign-in'
test('a booked shift refreshes the time and keeps focus until the sign-in cutoff',()=>{
  const f=shiftMenu(3,839,'booked')
  assert.ok(f.button('shifts.button.wait-until-14-00'))
  assert.equal(f.tick(840)[1],sign)
  f.button(wait).focus()
  assert.deepEqual(f.tick(844),[3,sign,wait])
  assert.deepEqual(f.tick(845),[4,sign,wait])
  assert.equal(f.heading,845)
  assert.deepEqual(f.tick(845),[4,sign,wait])
  assert.deepEqual(f.tick(854),[5,sign,wait])
  assert.equal(f.tick(855,true)[1],'shifts.button.wait-until-14-20')
  assert.equal(f.heading,855)
  assert.equal(f.button(sign),undefined)
  assert.equal(f.button(wait),undefined)
  assert.equal(f.button('shifts.button.call-out'),undefined)
  assert.equal(f.tick(855)[0],6)
  assert.equal(f.s.misses,1)
})

test('a wait pressed before the next frame must be confirmed against the new minute',()=>{
  const f=shiftMenu(3,844,'booked'),old=f.button(wait)
  old.focus()
  f.setClock(845)
  old.click()
  assert.deepEqual([f.heading,f.s.minute,f.s.phase,f.s.misses],[845,845,'booked',0])
  assert.deepEqual(f.tick(845),[2,sign,wait])
  assert.notEqual(f.button(wait),old)
  f.button(wait).click()
  assert.deepEqual([f.heading,f.s.minute,f.s.phase,f.s.misses],[855,855,'reserve',1])
  assert.equal(f.s.receipts.length,0)
  assert.equal(f.state.data.cash,45)
})

for(const [phase,action] of [['vacancy','shifts.button.offer-to-cover'],['offer','shifts.button.accept-shift']])
 test(`open ${phase} expires at 14:15 without accepting a shift`,()=>{
  const f=shiftMenu(3,853,phase)
  f.focusLeave()
  assert.deepEqual(f.tick(854),[2,action,'connections.choice.leave'])
  assert.equal(f.heading,854)
  assert.equal(f.tick(855,phase==='offer')[0],3)
  assert.equal(f.heading,855)
  assert.ok(f.button('shifts.button.wait-until-14-20'))
  assert.equal(f.button(action),undefined)
  assert.equal(f.button('shifts.button.decline'),undefined)
  assert.equal(f.s.phase,'reserve')
  assert.equal(f.s.misses,0)
  assert.equal(f.tick(855)[0],3)
})

test('14:14 still allows accepting and signing in before the cutoff',()=>{
  const f=shiftMenu(3,854,'vacancy')
  f.button('shifts.button.offer-to-cover').click()
  f.button('shifts.button.accept-shift').click()
  f.button(sign).click()
  f.tick(855)
  assert.deepEqual([f.s.phase,f.s.late,f.s.misses],['working',true,0])
  assert.equal(f.s.receipts.length,0)
})

for(const [phase,action] of [['vacancy','shifts.button.offer-to-cover'],['offer','shifts.button.accept-shift']])
 test(`stale ${phase} click at 14:15 before the next frame cannot book or cause a miss`,()=>{
  const f=shiftMenu(3,854,phase)
  const old=f.button(action)
  f.setClock(855)
  old.click()
  assert.deepEqual([f.heading,f.s.phase,f.s.misses],[855,'reserve',0])
  assert.equal(f.button(sign),undefined)
  assert.equal(f.button('shifts.button.accept-shift'),undefined)
  assert.ok(f.button('shifts.button.wait-until-14-20'))
  assert.equal(f.state.data.cash,45)
})

for(const closed of [true,false])test(`booking expiry leaves a ${closed?'closed':'replaced'} page alone`,()=>{
  const f=shiftMenu(3,854,'booked')
  if(closed)f.panel.hidden=true
  else f.panel.dataset.page='Wallet'
  assert.equal(f.tick(855)[0],1)
  assert.equal(f.s.misses,1)
  assert.equal(f.panel.hidden,closed)
  if(!closed)assert.equal(f.panel.dataset.page,'Wallet')
})
