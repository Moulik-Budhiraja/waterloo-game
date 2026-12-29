import assert from 'node:assert/strict'
import test from 'node:test'
import {products} from '../crafting-system/catalogue.ts'
import {resolve} from '../localized-text-system/index.ts'
import {projectsPhone} from './phone.ts'

for(const lang of ['en-CA','fr-CA'])test('Projects omits blank search text and keeps the designs in '+lang,t=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'document')
 t.after(()=>{if(prior)Object.defineProperty(globalThis,'document',prior);else delete globalThis.document})
 globalThis.document={documentElement:{lang},createElement:tag=>tag==='form'?{append(n){this.input=n}}:{style:{},setAttribute(){},focus(){}}}
 let input,lines,actions
 const panel={dataset:{},contains:n=>n===input,querySelector:()=>({append:form=>input=form.input})}
 const city={panel,open:true,devices:{client:'Phone',access:()=>false},remote:()=>true,
  show(_,body,choices,page){
   panel.dataset.page=page
   lines=[body].flat().map(field=>resolve(field,lang))
   actions=choices
  }}
 const craft={requirements:()=>products.map(p=>({product:p.id})),result:id=>products.find(p=>p.id===id)}
 projectsPhone({city,signal:new AbortController().signal,onCleanup:fn=>t.after(fn)},craft,{library:{browser:()=>false}})
 function submit(text){
  const options=[]
  city.projectOptions(options)
  options[0][1]()
  input.value=text
  actions.find(c=>c.field.key==='recipe-discovery.phone.search')[1]()
  assert.equal(panel.dataset.page,'project-results')
  assert(lines.every(r=>!r.fallback),lines.map(r=>r.text).join(' '))
 }
 for(const text of ['', '   ']){
  submit(text)
  assert.deepEqual(lines,[])
  assert(actions.length>8)
  actions.find(c=>c.field.key==='recipe-discovery.phone.more')[1]()
  assert.deepEqual(lines,[])
  assert(actions.some(c=>c.field.key==='recipe-discovery.phone.previous'))
 }
 submit('  visibility  ')
 assert.equal(lines[0].text,'visibility')
 submit('no-design-has-this-name')
 assert.equal(lines.length,1)
 assert.equal(actions.length,1)
})
