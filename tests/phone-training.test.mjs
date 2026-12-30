import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {fixture} from '../src/things/phone-network-and-numbers/fixture.ts'
import {mobile} from '../src/things/phone-network-and-numbers/live.ts'
import {roster,syncShift} from '../src/shifts.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function shiftMenu(modules,minute,phase='training',state=new CityState({getItem:()=>null,setItem(){}}),here=true){
  const day=20804
  const s=state.data.employment={...roster(day,minute),phase,modules,available:true}
  let focused,buttons,draws=0,heading,body
  const panel={hidden:true,dataset:{},querySelector:()=>focused,querySelectorAll:()=>buttons}
  const city=Object.assign(Object.create(Connections.prototype),{
    state,panel,tracking:new Map(),workers:[],clock:()=>minute,workDay:()=>day,atTill:()=>here,
    crowd:{selected:[],encounters:{},flee:new Map(),pickup:()=>undefined},
    setMinute(time){minute=time},
    show(title,_body,choices,page){
      body=_body;draws++;heading=title.args.time;panel.hidden=false;panel.dataset.page=page;panel.firstElementChild={};focused=undefined
      buttons=choices.map(c=>({dataset:{control:c[0]},key:c.field.key,click:c[1],focus(options){this.focusOptions=options;focused=this}}))
    }
  })
  city.shifts()
  return {s,panel,state,city,get draws(){return draws},focusLeave(){buttons.at(-1).focus()},button:key=>buttons.find(b=>b.key===key),
    get heading(){return heading},get body(){return body},setClock(time){minute=time},
    tick(time,preSync=false){
      minute=time
      if(preSync)syncShift(state,{day,minute,here:true,busy:false,people:[]})
      city.before(1/60)
      return [draws,buttons[0].key,focused?.key]
    }}
}

for(const role of ['driver','passenger'])for(const phase of ['offer','training']){
  test(`${role} gets car exit guidance for ${phase} and can retry on foot`,()=>{
    const booking=phase==='offer',modules=booking?3:0,minute=booking?840:660
    const action=booking?'shifts.button.accept-shift':'shifts.button.attend-lesson'
    const {city,s,state,button}=shiftMenu(modules,minute,phase,undefined,false)
    const activity=city.activity=createActivity(),car={parking:{key:'lot/4'}}
    registerOwners(activity)
    city.drive={car:role==='driver'?car:undefined}
    city.passage={passengerCar:role==='passenger'?car:undefined}
    activity.sync('transport',{support:{role,id:car.parking.key,seat:role}})
    activity.sync('phone',{focus:{owner:'phone',page:city.panel.dataset.page}})
    assert.equal(city.allows('work','work',1),false)
    city.shifts()
    button(action).click()
    assert.deepEqual([s.phase,s.modules,s.minute,s.receipts.length,state.data.cash],[phase,modules,minute,0,45])
    assert.equal(s.reply,'Get out of the car first.')
    const french=resolve(s.replyFields[0],'fr-CA')
    assert.equal(french.fallback,undefined)
    assert.equal(french.text,'Sortez d’abord de la voiture.')
    activity.sync('phone',{focus:null})
    activity.sync('transport',{support:null,seat:null})
    city.drive.car=city.passage.passengerCar=undefined
    activity.sync('phone',{focus:{owner:'phone',page:city.panel.dataset.page}})
    assert.equal(city.allows('work','work',1),true)
    city.shifts()
    if(!booking){
      button(action).click()
      assert.equal(s.replyFields[0].key,'shifts.response.face-register')
      city.atTill=()=>true
    }
    button(action).click()
    assert.deepEqual([s.phase,s.modules,s.minute,s.receipts.length,state.data.cash],
      booking?['booked',3,840,0,45]:['training',1,720,1,63])
  })
}

for(const mode of ['driver','ION','Route 13'])for(const [phase,minute,action,target] of [
  ['training',720,'shifts.button.wait-for-next-class',1440+660],
  ['booked',830,'shifts.button.wait-until-14-00',840],
  ['booked',850,'shifts.button.wait-10-minutes',860]
])test(`${mode} refusal rolls back ${action} and permits retry after exit`,()=>{
  const menu=shiftMenu(phase==='training'?0:3,minute,phase,undefined,false)
  const {city,state,button}=menu,day=menu.s.day,before=structuredClone(menu.s)
  if(mode==='driver')city.drive={car:{parking:{key:'lot/4'}}}
  else if(mode==='ION')city.crowd.phys={riding:true}
  else city.life={commute:{aboard:4414596}}
  let calls=0
  city.waitUntil=(stamp,reason)=>{
    calls++
    assert.equal(reason,'shift')
    assert.equal(stamp,day*1440+target)
    if(city.drive?.car||city.crowd.phys?.riding||city.life?.commute?.aboard)return false
    city.workDay=()=>Math.floor(stamp/1440)
    menu.setClock(stamp%1440)
    return true
  }
  city.shifts()
  button(action).click()
  const {reply,replyFields,...rest}=state.data.employment
  assert.deepEqual({...rest,reply:''},before)
  assert.equal(state.data.cash,45)
  assert.equal(reply,mode==='driver'?'Get out of the car first.':'Get off the bus or train before waiting.')
  assert.deepEqual(replyFields,[menu.body[0]])
  const french=resolve(menu.body[0],'fr-CA')
  assert.equal(french.fallback,undefined)
  assert.equal(french.text,mode==='driver'?'Sortez d’abord de la voiture.':'Descendez de l’autobus ou du train avant d’attendre.')
  if(mode==='driver')city.drive.car=undefined
  else if(mode==='ION')city.crowd.phys.riding=false
  else city.life.commute.aboard=0
  city.shifts()
  button(action).click()
  const after=state.data.employment
  assert.equal(calls,2)
  assert.equal(after.day*1440+after.minute,day*1440+target)
  assert.equal(after.phase,minute===850?'reserve':phase)
  assert.equal(after.misses,minute===850?1:0)
  assert.notEqual(after.reply,reply)
})

for(const mode of ['shutdown','powered','till','other page','same page','refused'])test(`next class wait respects the original shift panel: ${mode}`,t=>{
  const start=Date.UTC(2026,8,17,16),f=fixture(start)
  const menu=shiftMenu(0,720,'training',f.city,mode==='till'),{city,panel,state}=menu
  const day=menu.s.day,next=(day+1)*1440+660
  city.devices={client:'Phone'}
  city.notify=()=>{}
  const ui=mobile(city,f.phone,f.clock,()=>{})
  t.after(()=>{ui.off();f.phone.stop();f.clock.stop()})
  city.close=()=>{panel.hidden=true;delete panel.dataset.page;ui.screen(false)}
  if(mode!=='shutdown'&&mode!=='till')f.powerSource()
  if(mode!=='till')ui.screen(true)
  city.waitUntil=(to,reason)=>{
    assert.equal(reason,'shift');assert.equal(to,next)
    if(mode==='refused')return false
    const end=start+23*3600000
    assert.equal(f.advanceTo(end),end)
    city.workDay=()=>day+1
    menu.setClock(660)
    if(mode==='other page')city.show({args:{}},[],[],'Wallet')
    if(mode==='same page')city.shifts()
    return true
  }
  menu.button('shifts.button.wait-for-next-class').click()
  const s=state.data.employment
  assert.deepEqual([s.day,s.minute],mode==='refused'?[day,720]:[day+1,660])
  assert.deepEqual([s.modules,s.receipts.length,state.data.cash],[0,0,45])
  assert.equal(menu.draws,mode==='shutdown'?1:2)
  assert.equal(city.open,mode!=='shutdown')
  assert.equal(panel.dataset.page,mode==='shutdown'?undefined:mode==='other page'?'Wallet':'shift-training')
  if(mode==='shutdown')assert.equal(f.phone.status().charge,0)
  if(mode==='refused')assert.ok(menu.button('shifts.button.wait-for-next-class'))
  if(mode==='till')assert.ok(menu.button('shifts.button.attend-lesson'))
  if(mode==='powered')assert.equal(menu.heading,660)
})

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
test('booked shift minute rollover lets the replacement fourth choice scroll into view',()=>{
  const f=shiftMenu(3,844,'booked',undefined,false),leave='connections.choice.leave'
  const old=f.panel.querySelectorAll('button')[3]
  assert.equal(old.key,leave)
  old.focus()
  assert.deepEqual(f.tick(845),[2,sign,leave])
  const replacement=f.panel.querySelectorAll('button')[3]
  assert.notEqual(replacement,old)
  assert.equal(f.panel.querySelector('button:focus'),replacement)
  assert.notEqual(replacement.focusOptions?.preventScroll,true)
})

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

for(const preSync of [false,true])test(`open reserve page follows relief and closing times (preSync=${preSync})`,()=>{
  const f=shiftMenu(3,839,'booked'),leave='connections.choice.leave'
  f.city.workers=[{id:'p0026',shift:null}]
  f.button('shifts.button.call-out').click()
  assert.equal(f.s.phase,'reserve')
  assert.ok(f.button('shifts.button.wait-until-14-00'))
  f.focusLeave()
  const tomorrow='shifts.button.check-tomorrow-s-roster'
  for(const [minute,first] of [[840,'shifts.button.wait-until-14-20'],[859,'shifts.button.wait-until-14-20'],
    [860,tomorrow],[1319,tomorrow],[1320,tomorrow]]){
    const expected=[f.draws+1,first,leave]
    assert.deepEqual(f.tick(minute,preSync),expected)
    assert.equal(f.heading,minute)
    assert.equal(f.button('shifts.button.wait-until-14-00'),undefined)
    if(minute>=860){
      assert.equal(f.button('shifts.button.wait-until-14-20'),undefined)
      assert.equal(f.body[1].key,minute<1320?'shifts.screen.lee-is-on-the-till':'shifts.screen.shift-ended')
    }
    assert.deepEqual(f.tick(minute,preSync),expected)
  }
})

for(const closed of [true,false])test(`reserve handoff leaves a ${closed?'closed':'replaced'} page alone`,()=>{
  const f=shiftMenu(3,859,'reserve')
  if(closed)f.panel.hidden=true
  else f.panel.dataset.page='Wallet'
  assert.equal(f.tick(860)[0],1)
  assert.equal(f.s.minute,860)
  assert.equal(f.panel.hidden,closed)
  if(!closed)assert.equal(f.panel.dataset.page,'Wallet')
})

for(const [phase,minute,expired] of [
  ['working',1079,'shifts.button.work-until-18-00'],
  ['working',1290,'shifts.button.take-meal-break'],
  ['meal',1319,'shifts.button.resume-shift']
]){
  function activeMenu(){
    const f=shiftMenu(3,minute,phase)
    if(minute===1079)f.s.served=true
    else{
      f.s.paid=240
      f.s.receipts.push({day:f.s.day,task:'Biryani till',minutes:240,cents:7200})
      f.state.data.cash+=72
    }
    f.city.shifts()
    assert.ok(f.button(expired))
    return f
  }
  for(const preSync of [false,true])test(`open ${phase} updates at minute ${minute+1} (preSync=${preSync})`,()=>{
    const f=activeMenu(),{s,state}=f,day=s.day,paid=s.paid,cash=state.data.cash,receipts=structuredClone(s.receipts)
    const due=minute===1079,first=due?'shifts.button.take-meal-break':'shifts.button.check-tomorrow-s-roster'
    if(phase==='meal')assert.ok(f.button('shifts.button.call-out'))
    f.focusLeave()
    const expected=[f.draws+1,first,'connections.choice.leave']
    assert.deepEqual(f.tick(minute+1,preSync),expected)
    assert.equal(f.button(expired),undefined)
    assert.equal(f.button('shifts.button.call-out'),undefined)
    assert.equal(f.heading,minute+1)
    assert.equal(s.phase,due?'working':'finished')
    assert.deepEqual(f.tick(minute+1,preSync),expected)
    assert.deepEqual([s.day,s.minute,s.paid,state.data.cash,s.receipts],[day,minute+1,paid,cash,receipts])
  })
  test(`${phase} rollover at minute ${minute+1} leaves a replacement panel alone`,()=>{
    const f=activeMenu()
    f.city.show({args:{}},[],[],'Wallet')
    const draws=f.draws,original=f.panel.firstElementChild
    f.setClock(minute+1)
    f.city.before(1/60)
    assert.equal(f.s.minute,minute+1)
    assert.equal(f.draws,draws)
    assert.equal(f.panel.dataset.page,'Wallet')
    assert.equal(f.panel.firstElementChild,original)
  })
}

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
