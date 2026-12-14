import test from 'node:test'
import assert from 'node:assert/strict'
import {scan,conflicts} from '../tools/survey/shell-conflicts.mjs'
import {where,interior,plan,phys} from './world.mjs'
import {mathWorld} from '../src/math-plan.ts'
import {inRing,segments} from '../src/geo.ts'

test('a recessed entrance cannot cast an invisible wall across a different floor',()=>{
  // The two round supports at the ends of the Davis Centre north gallery
  // are part of the room. All other outside lines should stop at its walls.
  const unexpected=scan().flatMap(({id,floor,hits})=>hits.filter(h=>
    !(id==='DC'&&floor===1&&!h.length&&h.owner==='outdoor'&&h.a[1]===-59.527&&
      [-.091,43.826].includes(h.a[0])&&h.r===.504)).map(h=>({id,floor,...h})))
  assert.deepEqual(unexpected,[])
})

test('the scan detects a collision through a clean upper-floor aisle',()=>{
  const r=interior(where('LIB'),3),old=phys.walls
  const q=[...old.grid.around(...r.world(0,0),55)].find(t=>t.owner===r.l)
  assert.ok(q)
  const a=r.world(4.938,-20.574),b=r.world(-9.053,-20.574)
  const wall={...q,a,b,base:r.y-.15,top:r.y+2.97,r:.105}
  try{
    phys.walls={grid:{around:()=>[wall]}}
    const span=conflicts(r).reduce((n,c)=>n+c.length,0)
    assert.ok(span>12,'Only detected '+span+' m of test wall')
  }finally{phys.walls=old}
})

test('M4 wraps around the MC tower without intersecting the occupied upper floors',()=>{
  const m4=plan.layouts.find(l=>l.b.ref==='M4').b.p
  const tower=where('MC').b.survey
  for(const [first,second] of [[m4,tower],[tower,m4]]){
    for(const [a,b,len] of segments(first,true)){
      for(let d=0;d<=len;d+=.06)assert.ok(!inRing(a[0]+(b[0]-a[0])*d/len,a[1]+(b[1]-a[1])*d/len,second))
    }
  }
  assert.ok(inRing(...mathWorld(34,-42),m4))
  assert.ok(inRing(...mathWorld(34,-37),tower))
})
