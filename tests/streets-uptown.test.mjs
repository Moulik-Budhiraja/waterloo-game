import test from 'node:test'
import assert from 'node:assert/strict'
import {data} from './world.mjs'
import {insideWorld,CENTER} from '../src/geo.ts'
import {crossings} from '../src/rail-line.ts'
import {parametric} from '../tools/streets-drives.mjs'

test('all approaches at Caroline and Erb have signals and wait for ION',()=>{
  const approaches=data.drives.filter(r=>r.stops.some(([,g,t])=>g===-2&&t===11))
  assert.equal(approaches.length,5)
  for(const r of approaches){
    const [s]=r.stops.find(([,g,t])=>g===-2&&t===11)
    const [p,g]=r.stops.find(([,g,t])=>g>=0&&t===58)
    assert.ok(p>s&&p-s<.05)
    assert.equal(g,r.name.startsWith('Erb')?0:1)
    const [x,z]=parametric(r.p).at(s)
    const d=Math.hypot(crossings[11].x-x,crossings[11].z-z)
    assert.ok(d>15&&d<42)
  }
  const heads=data.streetPlan.signals.filter(s=>s.offset===58)
  assert.ok(heads.some(h=>h.group===0)&&heads.some(h=>h.group===1))
  const bauer=data.drives.filter(r=>r.name==='Father David Bauer Drive')
  assert.equal(bauer.length,2)
  for(const r of bauer)assert.ok(r.stops.some(([,g,t])=>g===-2&&t===12))
})

test('park, uptown and expanded approaches retain parking and complete lanes',()=>{
  const rows=data.parking.filter(({p:[x,z]})=>Math.hypot(x-CENTER[0],z-CENTER[1])>1000)
  assert.ok(new Set(rows.map(r=>r.lot)).size>=85)
  assert.ok(rows.reduce((n,r)=>n+r.n*(r.paired?2:1),0)>4900)
  assert.ok(rows.some(r=>insideWorld(...r.p)&&r.p[0]>1200))
  for(const name of ['Erb Street West','Caroline Street North']){
    const inbound=data.drives.filter(l=>l.name===name&&l.p.some(([x,z])=>x>1100&&insideWorld(x,z)))
    assert.ok(inbound.length>=3)
  }
})
