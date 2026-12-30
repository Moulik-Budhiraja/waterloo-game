import test from 'node:test'
import assert from 'node:assert/strict'
import {sequence} from './sequence.ts'
import {occupancy} from '../vehicle-framework/occupancy.ts'
import {roadRow} from '../vehicle-framework/models.ts'
import {clearPassage} from '../vehicle-framework/passage.ts'

const passenger={actor:'R',id:'A',place:'passenger',passage:'front-right',exit:false}
const accept=commit=>commit()
for(const obstacle of ['floor','pane'])test('physical passenger race through '+obstacle,()=>{
  const seats=occupancy(),events=[],releases=[],barriers=[],row=roadRow(1)
  const socket=key=>row.sockets.find(s=>s.key===key).position
  const clear=()=>clearPassage(socket('landing-front-right'),socket('actor-front-right'),barriers)
  const begin=actor=>sequence(seats,{...passenger,actor},false,clear,accept,(event,time)=>events.push([actor,event,time]))
  const r=begin('R')
  assert.equal(begin('S'),undefined)
  r.advance(.51,()=>true)
  assert.equal(r.fraction,1)
  barriers.push(obstacle==='pane'?{min:[.96,0,-1],max:[.97,2,1]}:{min:[0,1,-1],max:[2,1.01,1]})
  r.advance(.01,()=>true)
  assert.equal(seats.manifest('A').held.length,0)
  barriers.length=0
  r.advance(.51,()=>true)
  assert.ok(r.done)
  const s=begin('S')
  s.advance(.9,()=>true)
  assert.equal(seats.commit(r.held,()=>true),false)
  assert.equal(seats.occupant('S'),s.held)
  s.advance(.68,()=>true)
  assert.equal(s.fraction,0)
  for(let i=0;i<2;i++)seats.eject(s.held,[0,0,0],v=>releases.push(v))
  assert.deepEqual(releases,[[0,0,0]])
  assert.deepEqual(events.filter(e=>e[1]==='contact'),[['S','contact',.9]])
  assert.deepEqual(events.at(-1),['S','finished',1.58])
})
test('lock tugs twice without support or authorization',()=>{
  const seats=occupancy(),events=[]
  const a=sequence(seats,passenger,true,()=>true,accept,(e,t)=>events.push([e,t]))
  a.advance(.26,assert.fail)
  assert.equal(a.tug,.012)
  a.advance(.28,assert.fail)
  assert.deepEqual(events.slice(2),[['rattle',.26],['rattle',.38],['miss',.54],['finished',.54]])
  assert.equal(seats.occupant('R'),null)
})
test('cancel, retry, half swing, failed payment and stale completion',()=>{
  const seats=occupancy(),start=()=>sequence(seats,passenger,false,()=>true,accept,()=>{})
  const first=start()
  first.advance(.1,assert.fail);first.cancel()
  const next=start()
  next.advance(.3,assert.fail)
  assert.ok(Math.abs(next.fraction-.5)<1e-9)
  next.advance(.6,()=>false)
  next.advance(1,assert.fail)
  assert.equal(seats.occupant('R'),null)
  assert.deepEqual(seats.manifest('A').held,[])
  first.advance(3,assert.fail)
})
