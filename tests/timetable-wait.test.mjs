import test from 'node:test'
import assert from 'node:assert/strict'
import {Learning,enrol} from '../src/learning.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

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
    show(_,lines,choices){city.lines=lines;city.choices=choices}}
  const wait=()=>city.choices.find(([name])=>name==='Wait until class')[1]()
  new Learning(city,{}).page()
  wait()
  assert.equal(learning.now,day*1440+(interrupted?570:540))
  assert.equal(resolve(city.lines[0],'en-CA').text,'Could not wait until 2026-12-29 10:00. Try again.')
  assert.equal(resolve(city.lines[0],'fr-CA').text,'Impossible d’attendre le 2026-12-29 à 10:00. Réessayez.')
  wait()
  assert.equal(learning.now,day*1440+600)
  assert.equal(city.lines[0],'')
  assert.equal(attempts,2)
})
