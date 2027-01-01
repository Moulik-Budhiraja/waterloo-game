import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {world} from './wallet-world.mjs'
import {load} from '../src/supply.ts'
import {roster} from '../src/shifts.ts'
import {start as home} from '../src/household.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {instant,owners} from '../src/things/game-clock/owners.ts'
const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())
const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const day=20834,purse='["player","cash","purse"]'

// The Shifts page over the shipped wallet and clock. A wait stops at every picnic, box and kitchen time it passes.
function play(t,a,clock,h){
  let buttons=[],serial=clock.save().revision??0,customer=9000000018
  const panel={hidden:true,dataset:{},querySelector:()=>undefined,querySelectorAll:()=>buttons}
  const page=Object.assign(Object.create(Connections.prototype),{state:a.city,panel,tracking:new Map(),workers:town.people,p:{elapsed:0},
    clock:()=>clock.now().minute,workDay:()=>clock.now().dayKey,atTill:()=>true,allows:()=>true,near:()=>true,drive:{},life:{},
    crowd:{selected:[9000000018,9000000021].map(id=>({id,actor:{person:{group:{visible:true}}}})),
      encounters:{active:new Map()},flee:new Map(),pickup:()=>customer},
    show(_title,_body,choices,name){
      panel.hidden=false;panel.dataset.page=name;panel.firstElementChild={}
      buttons=choices.map(c=>({key:c.field?.key,click:c[1]}))
    }})
  const skip=(target,reason)=>clock.skip({owner:'game',id:String(++serial),untilMs:target,reason}).status==='complete'
  page.waitUntil=(stamp,reason)=>skip(instant(stamp),reason)
  const stop=owners(clock,page,h,()=>false)
  t.after(()=>a.stop())
  const job=()=>a.city.data.employment
  return {a,clock,job,
    now:()=>[clock.now().dayKey-day,clock.now().minuteOfDay],
    at:()=>[job().day-day,job().minute,job().phase,job().misses],
    offers(key){page.shifts();return buttons.some(b=>b.key==='shifts.button.'+key)},
    press(...keys){
      for(const key of keys){
        page.shifts()
        const b=buttons.find(b=>b.key==='shifts.button.'+key)
        assert.ok(b,key+' in '+buttons.map(b=>b.key));b.click()
      }
    },
    next(id){customer=id},
    wait(days,minute){assert.ok(skip(instant((day+days)*1440+minute),'manual'))},
    reload(){
      a.city.save()
      const b=a.reload(),saved=JSON.parse(JSON.stringify(clock.save())),kept=structuredClone(h)
      stop();a.stop()
      return play(t,b,createClock(0,{saved}),kept)
    },
    balanced(){
      const earned=job().receipts.reduce((n,r)=>n+r.cents,0)
      assert.equal(Math.round(a.city.data.cash*100),4500+earned)
      assert.equal(a.s.balance(purse),4500+earned)
    }}
}
function begin(t,minute,job,kitchen=true){
  const a=world(),clock=createClock(instant(day*1440+minute))
  a.city.data.employment={...roster(day,minute),available:true,...job}
  if(kitchen)load(a.city,day*1440+minute)
  return play(t,a,clock,home(clock.now(),town))
}
// Take the offered cover, work it all and get paid for it.
function cover(x,days){
  x.press('offer-to-cover','accept-shift')
  x=x.reload()
  assert.deepEqual(x.at(),[days,x.now()[1],'booked',0])
  x.press('wait-until-14-00','sign-in','ask-for-order','ring-up-order','work-until-18-00','take-meal-break','resume-shift')
  x.next(9000000021)
  x.press('ask-for-order','ring-up-order','work-until-22-00')
  const job=x.job(),worked=job.receipts.slice(-2)
  assert.deepEqual([job.phase,job.paid,job.reliable,job.misses],['finished',450,1,0])
  assert.deepEqual(worked.map(r=>[r.day-day,r.cents]),[[days,7200],[days,6300]])
  assert.deepEqual(x.now(),[days,1320])
  x.balanced()
  return x
}

for(const kitchen of [false,true])for(const minute of [30,700,900,1320])
  test(`tomorrow’s shift is still open when asked at ${minute} ${kitchen?'after using':'without'} the kitchen`,t=>{
    let x=begin(t,minute,{phase:'finished',modules:3},kitchen)
    x.press('check-tomorrow-s-roster')
    assert.deepEqual([x.now(),x.at()],[[1,660],[1,660,'vacancy',0]])
    x=x.reload()
    x.wait(1,810)
    assert.deepEqual(x.at(),[1,810,'vacancy',0])
    x=cover(x.reload(),1)
    x.press('check-tomorrow-s-roster')
    assert.deepEqual([x.now(),x.at()],[[2,660],[2,660,'vacancy',0]])
    x.balanced()
  })

test('someone hired in the afternoon gets tomorrow’s lessons and then the shift',t=>{
  let x=begin(t,900,{phase:'training'})
  x.press('wait-for-next-class')
  assert.deepEqual([x.now(),x.at()],[[1,660],[1,660,'training',0]])
  x=x.reload()
  x.press('attend-lesson','attend-lesson','attend-lesson')
  assert.deepEqual([x.now(),x.at()],[[1,840],[1,840,'vacancy',0]])
  assert.equal(x.a.city.data.cash,99)
  x.balanced()
})

test('a week after a dismissal the lead answers in time for that day’s lessons',t=>{
  let x=begin(t,900,{phase:'dismissed',modules:3,misses:2,ended:day})
  x.press('wait-one-week')
  assert.deepEqual([x.now(),x.at()],[[7,660],[7,660,'ask',0]])
  x=x.reload()
  x.press('call-shift-lead','available-until-22-00','send-re-sume','ask-the-cook','attend-lesson')
  assert.deepEqual(x.at(),[7,720,'training',0])
  x.balanced()
})

test('the cutoff still ends an opening and a booking on their own day, once',t=>{
  const open=begin(t,900,{phase:'finished',modules:3})
  open.press('check-tomorrow-s-roster');open.wait(1,856)
  assert.deepEqual(open.at(),[1,856,'reserve',0])
  const booked=begin(t,900,{phase:'finished',modules:3})
  booked.press('check-tomorrow-s-roster','offer-to-cover','accept-shift');booked.wait(1,900)
  assert.deepEqual(booked.at(),[1,900,'reserve',1])
  booked.balanced()
})

// Main saved this after asking at 15:00: tomorrow at 11:00, with a roster already at 23:53.
const lost={day:day+1,minute:1433,absent:'p0054',reserve:'p0026',phase:'reserve',modules:3,available:true}
const later=(t,minute,job)=>begin(t,1440+minute,{...lost,...job}).reload()
test('a save that already lost its opening gets it back before the cutoff',t=>{
  const x=later(t,660)
  assert.deepEqual(x.at(),[1,660,'vacancy',0])
  cover(x,1)
})
test('after the cutoff a lost opening stays lost but the next day’s is open',t=>{
  const x=later(t,870)
  assert.deepEqual(x.at(),[1,870,'reserve',0])
  x.press('check-tomorrow-s-roster')
  assert.deepEqual([x.now(),x.at()],[[2,660],[2,660,'vacancy',0]])
  x.balanced()
})
for(const phase of ['ask','apply','interview','training'])test(`a saved ${phase} roster ahead of its clock returns to it`,t=>{
  const x=later(t,660,{phase,modules:0,absent:undefined,reserve:undefined})
  assert.deepEqual(x.at(),[1,660,phase,0])
  if(phase!=='training')return
  x.press('attend-lesson')
  assert.deepEqual(x.at(),[1,720,'training',0])
  x.balanced()
})
test('loading leaves every ordinary roster alone',t=>{
  for(const [minute,job] of [[660,{minute:660}],[780,{minute:780}],[900,{minute:900,misses:1}],
    [660,{minute:720,phase:'training'}],[700,{day:day+2}],
    ...['booked','working','meal','finished','dismissed'].map(phase=>[660,{phase}])]){
    const x=begin(t,1440+minute,{...lost,...job}),before=structuredClone(x.job())
    assert.deepEqual(before,{...roster(day,0),...lost,...job})
    assert.deepEqual(x.reload().job(),before)
  }
})
