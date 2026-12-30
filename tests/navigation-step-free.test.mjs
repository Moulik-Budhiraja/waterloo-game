import test from 'node:test'
import assert from 'node:assert/strict'
import {search} from '../src/things/navigation/search.ts'

function edge(id,kind,a,b,grade=0){
  const end=Math.hypot(b[0]-a[0],b[1]-a[1])
  return {id,kind,a,b,row:-1,start:0,end,support:'ground',width:2,surface:kind,grade}
}

for(const kind of ['steps','curb'])test(`step-free walkers bypass ${kind} only if the ramp meets their grade limit`,()=>{
  // Both branches rise 24 cm. The shortcut's average grade alone would qualify.
  const edges=[
    edge('entry','approach',[-2,0],[0,0]),
    edge('shortcut',kind,[0,0],[6,0],.04),
    edge('up','ramp',[0,0],[0,4],.06),
    edge('across','approach',[0,4],[6,4]),
    edge('back','approach',[6,4],[6,0]),
    edge('exit','approach',[6,0],[8,0])
  ]
  const request={actor:'walker',trip:'entrance',departure:0,
    start:{x:-2,z:0,support:'ground'},goal:{x:8,z:0,support:'ground'}}
  const route=profile=>search(edges,{...request,profile:{mode:'walk',...profile}})
  assert.deepEqual(route({}).sections.map(e=>e.id),['entry','shortcut','exit'])
  assert.deepEqual(route({stepFree:true,maxGrade:.06}).sections.map(e=>e.id),
    ['entry','up','across','back','exit'])
  assert.equal(route({stepFree:true,maxGrade:.05}),undefined)
})
