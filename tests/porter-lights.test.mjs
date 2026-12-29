import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,LIGHT} from '../src/mesh.ts'
import {porterLights} from '../src/porter-lights.ts'

function fixture({nearby=[],adjust=0,opening=()=>false,post=true,buffered=false}={}){
  const m=new Batch(buffered),at=[]
  if(post){
    m.box(0,2.95,0,.18,.1,.18,0)
    // One face may have been computed independently from its neighbour.
    if(adjust)m.positions[12]+=adjust
  }
  const place=m.box.bind(m)
  m.box=(x,y,z,w,h,d,c,k,a)=>{
    if(k===LIGHT)at.push([x,z,w,a])
    place(x,y,z,w,h,d,c,k,a)
  }
  const r={m,bounds:[-2,-2,2,2],h:3,inside:()=>true}
  porterLights(r,4,4,1,opening,nearby)
  return at.at(-1)
}

test('the shared slide order keeps ties, blocked rows and adjoining corners distinct',()=>{
  const below=[0,-.25,1,0],above=[0,.25,1,0],centre=[0,0,1,0]
  assert.deepEqual(fixture(),below)
  assert.deepEqual(fixture({post:false}),centre)
  assert.deepEqual(fixture({buffered:true}),below)
  assert.deepEqual(fixture({buffered:true,opening:(_x,z)=>z<0}),above)
  assert.deepEqual(fixture({opening:(_x,z)=>z<0}),above)
  assert.deepEqual(fixture({adjust:.00001}),below)
  assert.deepEqual(fixture({adjust:.00011}),centre)
  assert.deepEqual(fixture({nearby:[[0,-.8,1]]}),above)
  assert.deepEqual(fixture({nearby:[[0,-30,1]]}),below)
  assert.deepEqual(fixture(),below)
})
