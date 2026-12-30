import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {createVehicles,placements,identity} from './index.ts'
import {roadRow} from './models.ts'

test('Duplicate pages share a body, release and rebind invalidate old handles',()=>{
  const s=createVehicles(),p=placements[1],id=identity(p.source)
  s.define(roadRow(1))
  const car={body:1,parking:{key:p.alias},coat:14474971,matrix:new Matrix4().makeRotationY(Math.PI/2)}
  const a=s.attach(p,'0_-1',car),b=s.attach(p,'1_-1',car)
  assert.equal(s.attach(p,'0_-1',car),a)
  assert.throws(()=>s.attach(p,'1_-1',{...car}),/conflicting/)
  assert.deepEqual(s.read(id).leases,['0_-1','1_-1'])
  assert.equal(s.detach(a),true)
  assert.equal(s.socket(a,'hinge-front-left'),null)
  const [x,,z]=s.socket(b,'hinge-front-left').world
  assert(Math.hypot(x+.92,z-.965)<1e-9)
  s.detach(b)
  assert.equal(s.read(id).presentation,'unloaded')
  const fresh=s.attach(p,'1_-1',{...car})
  assert.equal(s.detach(b),false)
  assert.equal(fresh.generation,2)
  assert.equal(s.socket(b,'hinge-front-left'),null)
  s.dispose();s.dispose()
  assert.equal(s.read(id),null)
})

test('Validation is atomic across every failure and independent of list order',()=>{
  const s=createVehicles(),row=roadRow(0)
  row.parts.reverse()
  const original=s.define(row)
  assert(Object.isFrozen(original.parts[0].position))
  for(const mutate of [
    r=>r.wheels.push(r.wheels[0]),r=>r.parts.find(p=>p.key==='body').parent='hood',
    r=>r.places[0].support='unknown',r=>r.sockets[0].rotation.fill(0),r=>r.parts[0].mass=-1,
    r=>r.bounds[2]=Infinity,r=>r.units='ft',r=>r.sha256='wrong',r=>r.passages[0].hinge='missing'
  ]){
    const next=structuredClone(row)
    next.revision++
    mutate(next)
    assert.throws(()=>s.define(next),/sedan/)
    assert.equal(s.definition(row.model),original)
  }
  assert.throws(()=>s.define({...row,revision:2},AbortSignal.abort()),/AbortError/)
  assert.equal(s.definition(row.model),original)
})
