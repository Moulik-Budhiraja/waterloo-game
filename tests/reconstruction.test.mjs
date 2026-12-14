import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {Room} from '../src/room.ts'
import {deskSupport,projection} from '../tools/survey/table-banks.mjs'
import {review} from '../tools/survey/classroom-audit.mjs'
import {local,boxRing} from '../src/geo.ts'

test('the room inventory distinguishes a suffixed room, counts a split theatre once and includes occupied seats',()=>{
  const results=review(['B1','B2','CPH','DC','DWE','E2','EV1','EV2','EV3','ML','PAS','PHY','QNC','RCH','STP'])
  for(const q of results)assert.equal(q.actual,q.expected,q.ref+' '+q.id)
  const room=(name,id)=>results.find(q=>q.id===id&&q.ref===name)
  assert.equal(room('DWE','3522').actual,102)
  assert.equal(room('DWE','3522A').actual,48)
  assert.equal(room('RCH','101').actual,352)
  assert.ok(results.some(q=>q.students>0))
})

test('a proposed room cannot bury a narrow wall return or an entire column between floor samples',()=>{
  for(const a of [0,.422,-1.13]){
    const ring=points=>points.map(([x,z])=>local(0,0,a,x,z))
    const r=Object.assign(Object.create(Room.prototype),{holes:[],corridors:[],reserved:[]})
    r.outer=ring([[-9,-8],[9,-8],[9,8],[1.31,8],[1.31,2.7],[1.03,2.7],[1.03,8],[-9,8]])
    assert.equal(r.fits(0,0,8,6,a,0),false)
    r.outer=boxRing(0,0,18,16,a)
    r.holes=[boxRing(...local(0,0,a,1.8,-1.3),.36,.43,a)]
    assert.equal(r.fits(0,0,8,6,a),false)
    assert.equal(r.fits(...local(0,0,a,-2.7,1.6),5,4,a),true)
  }
})

test('the image check detects a shifted desk and flags missing evidence without moving neighbouring rows',()=>{
  const g=createCanvas(660,460).getContext('2d')
  const points=[[0,0],[0,9],[6,9],[6,0]].map(([x,z])=>[x,z,x*71+38+z*.49,38+z*41-x*.2])
  const map=projection({anchors:points,width:660})
  g.fillStyle='#978979';g.fillRect(0,0,660,460)
  for(const [x,z] of [[3,2],[3,4.37]]){
    g.beginPath()
    for(const p of boxRing(x,z,4,.51,0))g.lineTo(...map(...p))
    g.closePath()
    g.fillStyle='#eeeeee';g.fill()
  }
  const result=deskSupport(g,map,[2,4,6].map((z,i)=>({i,side:0,x:3,z,a:0,w:4})))
  assert.deepEqual(result.map(q=>q.review),[false,true,true])
  assert.ok(Math.abs(result[1].shift-.37)<.087)
  assert.equal(result[2].visible,0)
  assert.throws(()=>projection({width:100,anchors:[[0,0,7,9],[1,1,8,10],[2,2,9,11]]}))
})
