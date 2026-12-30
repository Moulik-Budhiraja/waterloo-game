import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three'
import {chart,arc,plane,metric,describe,registerFinish,resolve,hash} from '../../../src/things/material-library/index.ts'
import {appendHash} from '../../../src/things/material-library/catalog.ts'

test('appending surface identifiers retains exact UTF-8 bytes and field boundaries',()=>{
 for(const words of [[],[''],[1,'',-0,'field\0name',197.3],['Côte',-2,'👋','e\u0301'],['\ud800','\udc00','a\ud800x']]){
  let expected=2166136261
  for(const byte of new TextEncoder().encode(words.join('\0')))expected=Math.imul(expected^byte,16777619)
  assert.equal(hash(...words),expected>>>0)
  for(let n=1;n<words.length;n++)
   assert.equal(words.slice(n).reduce(appendHash,hash(...words.slice(0,n))),expected>>>0)
 }
})
test('rest projections preserve metre intervals through mirrors, turns and zero',()=>{
 for(const [u,v] of [[[2,0],[0,.5]],[[-1,0],[0,1]],[[0,1],[-1,0]],[[1,0],[0,1]]]){
  const position=[-.25,-.25],p=metric({position,u,v}).point
  for(const axis of [u,v]){
   const q=metric({position:position.map((x,i)=>x+axis[i]/Math.hypot(...axis)),u,v}).point
   assert.ok(Math.abs(Math.hypot(q[0]-p[0],q[1]-p[1])-1)<.01)
  }
 }
 assert.throws(()=>plane([0,0,0],[1,0,0],[1,0,0]))
 assert.deepEqual(arc([[0,0,0],[3,4,0],[3,4,1]]),[0,5,6])
})
test('rest chart, scale compensation and collapsed author UV',()=>{
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute([0,0,0,.5,0,0,0,0,2],3))
 g.setAttribute('uv',new Float32BufferAttribute([0,0,1,0,0,1],2))
 const scale=new Vector3(-2,1,.5)
 assert.deepEqual(chart(g,scale).uvScale,[1,1])
 g.deleteAttribute('uv')
 assert.equal(chart(g,scale).projected,true)
 assert.equal(chart(g,new Vector3(0,0,0)),null)
})
test('stable identifiers, extensions and explicit seed zero',()=>{
 assert.equal(hash('hello'),0x4f9f2cab)
 const descriptor={owner:'a',part:'b',run:'panels',family:'concrete'}
 assert.equal(resolve(descriptor).seed,resolve({...descriptor,owner:'c',part:'d'}).seed)
 assert.equal(resolve({...descriptor,seed:0}).seed,0)
 assert.throws(()=>describe('missing'))
 const remove=registerFinish('rubbed','concrete',{roughness:.4})
 assert.throws(()=>registerFinish('rubbed','brick',{}))
 const held=resolve({...descriptor,family:'rubbed'}).d
 remove()
 assert.equal(held.roughness,.4)
 assert.throws(()=>resolve({...descriptor,family:'rubbed'}))
})
