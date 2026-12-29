import test from 'node:test'
import assert from 'node:assert/strict'
import {wrap} from '../src/things/subtitles-and-captions/layout.ts'

const speech=(runs,width)=>wrap({entry:{channel:'speech',runs}},width,s=>s.length)
const lines=(text,width)=>speech([{lang:'fr-CA',text}],width).map(line=>line.parts.map(p=>p.text).join(''))

test('French speech keeps the last name with the nonbreaking colon across runs',()=>{
  const name={lang:'und',isolate:true,text:'Marie Roy'}
  const suffix={lang:'fr-CA',text:'\u00a0: Oui'}
  const result=speech([name,suffix],name.text.length)
  assert.deepEqual(result.map(line=>line.parts),[
    [{...name,text:'Marie',name:true}],
    [{...name,text:'Roy',name:true},{...suffix,name:false}]
  ])
})

test('a narrow no-break space keeps a distance and its unit together',()=>{
  assert.deepEqual(lines('Encore 10\u202fm','Encore 10'.length),['Encore','10\u202fm'])
})

test('ordinary spaces and hard breaks keep their boundaries and overlong groups still wrap',()=>{
  assert.deepEqual(lines('Un mot ici',6),['Un mot','ici'])
  assert.deepEqual(lines('Un mot\nici',9),['Un mot','ici'])
  assert.deepEqual(lines('12345\u202fm',4),['1234','5\u202fm'])
})
