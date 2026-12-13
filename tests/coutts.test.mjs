import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {where,navigation} from './world.mjs'
import {floor} from './routes.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {headroom} from '../tools/survey/clearance.mjs'
import {walkFlights} from '../tools/survey/walk.mjs'
import {storeys} from '../src/levels.ts'
import {onStair,stairLength} from '../src/physics.ts'

const l=where('RCH')
test('Both spiral stairs connect to circulation on both storeys, and all theatre aisles work in either direction',()=>{
  assert.equal(l.doors.length,4)
  assert.deepEqual(storeys(l),[1,2,3])
  for(const level of [2,3]){
    const r=floor(l,level),nav=navigation(r,.15)
    const curves=r.stairs.filter(t=>t.arc)
    assert.equal(curves.length,2)
    for(const t of curves){
      const p=r.toRoom(onStair(t,t.lower===level?-.55:stairLength(t)+.55))
      assert.equal(nav.component(p,.17),nav.main,JSON.stringify({p,level}))
    }
  }
  for(const delta of [-.11,0,.11]){
    const report=walkFlights('RCH',.541,delta)
    assert.equal(report.length,16)
    assert.deepEqual(report.filter(q=>q.error),[])
  }
})

test('Each of the 22 Coutts classrooms matches the seat inventory and has a clear view from every seat',()=>{
  const inventory=JSON.parse(readFileSync(new URL('../tools/survey/inventory.json',import.meta.url))).RCH
  const report=sightlines('RCH')
  assert.equal(report.length,22)
  assert.deepEqual(Object.keys(inventory).map(k=>'RCH '+k).sort(),report.map(q=>q.owner).sort())
  for(const q of report){
    assert.equal(q.seats,inventory[q.owner.slice(4)][0],q.owner)
    assert.equal(q.rays,9*q.seats)
    assert.equal(q.obscured,0,q.owner+' '+JSON.stringify(q.blocked))
  }
})

test('Stair runs have vertical clearance at both shoulders and along the centre line',()=>{
  let n=0
  for(const code of ['RCH','AL','QNC','MC','HLTH','LHI','BMH','DC','CIM','SLC','PAC','PSE','E5']){
    const {lines,hits}=headroom(code)
    n+=lines/3
    assert.deepEqual(hits,[],code+' '+JSON.stringify(hits.slice(0,3)))
  }
  assert.ok(n>=134,n+' flights')
})
