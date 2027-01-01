import test from 'node:test'
import assert from 'node:assert/strict'
import {start} from '../src/household.ts'
import {CityState} from '../src/city-state.ts'
import {Learning,enrol} from '../src/learning.ts'
import {createStore} from '../src/things/save-state/store.ts'
import {install} from '../src/things/game-clock/live.ts'
import {accepts} from '../src/things/game-clock/index.ts'
import {cityAccount} from '../src/things/phone-network-and-numbers/account.ts'
import {carrier} from '../src/things/phone-network-and-numbers/carrier.ts'
import {mobile} from '../src/things/phone-network-and-numbers/live.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

// The live clock, the phone's battery and the timetable, without a page.
const hour=3600000,began=Date.parse('2026-12-17T14:59:59Z')
function town(t,charge){
  const rows=new Map(),storage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>{rows.set(k,v)}}
  const local={year:2026,month:12,day:17,minute:599,dayOfWeek:4}
  let body
  const city={state:new CityState(storage),devices:{client:'Phone'},workers:[],life:{},drive:{},open:false,
    crowd:{encounters:{active:new Map()},flee:new Map()},otherDuty:()=>false,atTill:()=>false,notify(){},refreshClock(){},
    panel:{dataset:{},classList:{contains:()=>false},querySelector:()=>body,contains:n=>n===body},
    show(_,lines,choices,page){body={};this.open=true;this.panel.dataset.page=page;this.lines=lines;this.choices=choices},
    close(){this.open=false;delete this.panel.dataset.page;ui.screen(false)}}
  const homes={s:start(local),guard:{},save:()=>true,ownsSave:()=>true}
  const ctrl=new AbortController(),store=createStore([{id:'game-clock',version:1,accepts}],()=>storage),service=store.connect(ctrl.signal)
  const checkpoint=()=>store.write('game-clock',{version:1,data:live.save()})
  const live=install({city,signal:ctrl.signal,clock:{},get:()=>service,onCleanup(){},checkpoint},
    {homes,weather:{choice:{},value:{storm:false},project(){},set(){}},transit:{trains:[],syncTime(){}},refresh(){}},began)
  city.clock=()=>live.service.now().minuteOfDay
  city.workDay=()=>live.service.now().dayKey
  const ledger=cityAccount(city.state,began),seed=carrier(live.service,ledger,()=>{}),saved=seed.save()
  seed.stop()
  if(charge!==undefined)saved.devices[0].charge=charge
  const phone=carrier(live.service,ledger,()=>{},saved)
  const ui=city.mobile=mobile(city,phone,live.service,()=>{})
  t.after(()=>{ui.off();phone.stop();ctrl.abort()})
  city.state.data.learning=enrol(city.workDay()*1440+Math.floor(city.clock()))
  ui.screen(true)
  const learning=new Learning(city,{})
  learning.page()
  return {city,live,phone,spent:()=>saved.devices[0].charge-phone.save().devices[0].charge,
    wait:()=>city.choices.find(([name])=>name==='Wait to tomorrow · 10:00')[1]()}
}

test('the timetable is still open on the new day after waiting until tomorrow with a full battery',t=>{
  const {city,phone,spent,wait}=town(t)
  wait()
  assert.equal(phone.status().percent,50)
  assert.equal(spent(),24*hour+1000)
  assert.ok(city.open)
  assert.equal(resolve(city.lines[1],'en-CA').text,'December 18, 2026, 10:00')
})

test('the screen uses the battery at the full rate again once a wait ends or is refused',t=>{
  const {city,live,phone,spent}=town(t)
  const hourOn=()=>{const before=spent();live.service.step(3600);return spent()-before}
  assert.equal(hourOn(),4*hour)
  assert.ok(city.elapse(60,'repair'))
  assert.equal(spent(),5*hour)
  assert.equal(hourOn(),4*hour)
  assert.equal(city.elapse(-60,'repair'),false)
  assert.equal(phone.status().mode,'active')
  assert.equal(hourOn(),4*hour)
})

test('a phone without a day of standby left still switches off and closes the timetable',t=>{
  const {city,phone,wait}=town(t,23*hour)
  wait()
  assert.equal(phone.status().charge,0)
  assert.equal(phone.status().mode,'off')
  assert.equal(city.open,false)
  assert.equal(city.clock(),600)
  assert.equal(city.state.data.learning.now%1440,600)
})
