// Run from source with Node 24. This exercises the existing search, not a weather controller.
import assert from 'node:assert/strict'
import {search, allowed} from '../../../../src/things/navigation/search.ts'

const support = 'fixture'
const start = {x:0, z:0, support}, goal = {x:30, z:0, support}
const edge = (id,a,b,shelter) => ({
  id, a, b, row:-1, start:0, end:Math.hypot(a[0]-b[0],a[1]-b[1]), width:2,
  kind:'floor', surface:'floor', room:support, support, shelter
})
const edges = [
  edge('yard',[0,0],[30,0],false),
  edge('near',[0,0],[0,10],true),
  edge('hall',[0,10],[30,10],true),
  edge('far',[30,10],[30,0],true)
]
for (const [preferShelter,closed,seconds] of [[false,false,24],[true,false,40],[true,true,24]]) {
  edges[3].closed = closed
  const r = search(edges,{start,goal,profile:{mode:'walk',pace:1.25,preferShelter},departure:0})
  const ids = r.sections.map(e => e.id)
  assert.equal(r.seconds,seconds)
  assert.equal(r.metres,seconds*1.25)
  assert.deepEqual(ids,seconds === 24 ? ['yard'] : ['near','hall','far'])
  console.log({preferShelter,closed,metres:r.metres,seconds:r.seconds,edges:ids})
}
for (const width of [.599,.600,.601]) {
  assert.equal(allowed({...edges[0],width},{mode:'walk'}),width > .6)
}
for (const ceiling of [1.739,1.74]) {
  assert.equal(allowed({...edges[0],ceiling},{mode:'walk'}),ceiling >= 1.74)
}
for (const maxGrade of [.05762,.057621]) {
  const result = allowed({...edges[0],grade:.910/15.793},{mode:'walk',stepFree:true,maxGrade})
  assert.equal(result,maxGrade === .057621)
  console.log({maxGrade,result})
}
