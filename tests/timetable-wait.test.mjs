import test from 'node:test'
import assert from 'node:assert/strict'
import {Learning,enrol} from '../src/learning.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

// Like the real phone, each page replaces the body that the timetable checks before refreshing.
function phonePage(){
  let body
  return {open:false,panel:{dataset:{},querySelector:()=>body,contains:n=>n===body},
    show(_,lines,choices,page){body={};this.open=true;this.panel.dataset.page=page;this.lines=lines;this.choices=choices}}
}

for(const interrupted of [false,true])test('timetable explains a '+(interrupted?'partly completed':'refused')+' wait and offers a retry',()=>{
  const day=Date.UTC(2026,11,29)/86400000
  let now=540,attempts=0
  const learning=enrol(day*1440+now)
  const city={state:{data:{learning},save(){}},life:{},otherDuty:()=>false,drive:{},crowd:{encounters:{}},
    workDay:()=>day,clock:()=>now,
    waitUntil(to,reason){
      assert.deepEqual([to,reason],[day*1440+600,'course'])
      if(++attempts===1){
        if(interrupted)now=570
        return false
      }
      now=600
      return true
    },
    ...phonePage()}
  const wait=()=>city.choices.find(([name])=>name==='Wait until class')[1]()
  new Learning(city,{}).page()
  wait()
  assert.equal(learning.now,day*1440+(interrupted?570:540))
  assert.equal(resolve(city.lines[0],'en-CA').text,'Could not wait until December 29, 2026, 10:00. Try again.')
  assert.equal(resolve(city.lines[0],'fr-CA').text,'Impossible d’attendre jusqu’au 29 décembre 2026 à 10:00. Réessayez.')
  wait()
  assert.equal(learning.now,day*1440+600)
  assert.equal(city.lines[0],'')
  assert.equal(attempts,2)
})

for(const [opened,applied] of [[605,608],[1439,1441]])test('the 10:00 graduation decision uses the actual application date after leaving the phone open at minute '+opened,()=>{
  const day=Date.UTC(2026,11,31)/86400000
  let now=day*1440+opened
  const learning={...enrol(day*1440+600),attended:day*1440+600,studied:true,passed:true,asked:true}
  const city={state:{data:{learning},save(){}},life:{},otherDuty:()=>false,drive:{},crowd:{encounters:{}},
    workDay:()=>Math.floor(now/1440),clock:()=>now%1440,
    waitUntil(to){now=to;return true},
    ...phonePage()}
  const choose=name=>city.choices.find(c=>c[0]===name)[1]()
  const phone=new Learning(city,{})
  phone.page()
  now=day*1440+applied
  phone.tick()
  choose('Apply to graduate')
  const due=(Math.floor(now/1440)+1)*1440+600
  assert.equal(learning.applied,due)
  assert.match(resolve(city.lines[2],'en-CA').text,/10:00$/)
  choose('Wait to tomorrow · 10:00')
  assert.equal(learning.award,due)
})
