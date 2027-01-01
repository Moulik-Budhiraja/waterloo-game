import test from 'node:test'
import assert from 'node:assert/strict'
import {driver} from './overturned.mjs'

// design/specs/vehicle-handling-physics.md, "Air, slide catch and righting".
for(const body of [0,1,2,3])test(`holding A or D puts car ${body} back on its wheels`,()=>{
  for(const roll of [180,90,-90])for(const right of [1,-1]){
    const s=driver(body),name=`from ${roll} degrees, key ${right}`
    s.tip(roll)
    assert(s.up()<.5)
    let held=0
    while(s.up()<.8&&held++<480)s.frame({right})
    assert(s.up()>=.8,name+': still over after 8 s')
    let low=1
    for(let i=0;i<180;i++){s.frame();low=Math.min(low,s.up())}
    assert(low>.5,name+': went over again')
    assert(s.up()>.98,name+': rests at '+s.up())
    assert(s.solid().v.length()<.3,name+': still moving')
  }
})

test('righting needs a held key, a stopped car and a dead engine makes no difference',()=>{
  const idle=driver(0)
  idle.tip(180)
  for(let i=0;i<240;i++)idle.frame({forward:1})
  assert(idle.up()<-.9)

  const dead=driver(0)
  dead.drive.operable=()=>false
  dead.tip(180)
  for(let i=0;i<480&&dead.up()<.8;i++)dead.frame({right:1})
  assert(dead.up()>=.8)

  const sliding=driver(0)
  sliding.tip(180)
  const b=sliding.solid()
  b.v.set(0,0,-9);sliding.bodies.wake(b.handle)
  sliding.frame({right:1})
  assert(b.v.length()>2&&b.w.length()<.3,'turned at speed: '+b.w.length())
})

test('A and D only steer an upright car',()=>{
  const s=driver(0)
  for(let i=0;i<60;i++)s.frame()
  for(let i=0;i<120;i++)s.frame({right:1})
  assert(s.up()>.999)
})
