// Run from source with node --experimental-transform-types. No build or network required.
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {busway} from '../../../../src/rail-line.ts'
import {parked,terminalRoofs,terminalStops} from '../../../../src/terminal-plan.ts'
import {createClock,accepts} from '../../../../src/things/game-clock/index.ts'
import {key,select} from '../../../../src/things/world-streaming/index.ts'

const x=242.4421,z=-508.82135,owner='places-beyond-the-map'
console.log({
  platform:busway.uv(x,z),cell:key(x,z),requested:select(x,z).length,
  roofs:terminalRoofs.length,stops:terminalStops.length,parked:parked.length,
  go:parked.filter(t=>t.go).length,consumers:load().filter(i=>i.deps.includes(owner)).map(i=>i.id)
})
for(const dz of [0,1]){
  let lo=0,hi=2500
  assert(insideWorld(x,z)&&!insideWorld(x+hi,z+dz*hi))
  for(let n=0;n<60;n++){
    const d=(lo+hi)/2
    if(insideWorld(x+d,z+dz*d))lo=d
    else hi=d
  }
  console.log('last inside',x+lo,z+dz*lo)
}
const start=Date.parse('2026-12-17T18:00:00Z'),due=start+75*60000
let saved
function open(){
  const clock=createClock(start,{saved,checkpoint:data=>{
    saved=structuredClone(data)
    return true
  }})
  clock.participate('test-call',{
    snapshot:()=>null,
    nextBoundary:(from,to)=>from<due&&due<=to?{id:'call',instant:due,kind:'interrupt',reason:'call'}:null,
    advance(){},reduce(){},validate(){},commit(){},restore(){}
  })
  return clock
}
let clock=open()
for(const [id,minutes,reached] of [['1',30,30],['2',4350,75],['3',4350,4350],['4',4380,4380]]){
  const request={owner,id,untilMs:start+minutes*60000,reason:'trip'}
  const before=clock.now().instant
  const preview=clock.preview(request)
  assert.equal(clock.now().instant,before)
  const receipt=clock.skip({...request,revision:preview.revision})
  assert.equal(receipt.status,minutes===reached?'complete':'interrupted')
  assert.equal(receipt.reached,start+reached*60000)
  assert.equal(receipt.reached,preview.reached)
  assert.deepEqual(clock.skip(request),receipt)
  assert(accepts(saved))
  console.log(id,receipt.status,receipt.reached,clock.now().date,clock.now().minute)
  clock.stop()
  clock=open()
  assert.equal(clock.skip(request).reached,receipt.reached)
  assert.equal(clock.now().instant,receipt.reached)
}
for(const [date,minute] of [['2026-03-07',840],['2026-10-31',720]]){
  const end=clock.at(clock.resolve(date,780)[0]+72*3600000)
  assert.equal(end.minute,minute)
  console.log(date,'+72h',end.date,end.minute)
}
clock.stop()
