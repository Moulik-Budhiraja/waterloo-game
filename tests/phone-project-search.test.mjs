import test from 'node:test'
import assert from 'node:assert/strict'
import {projectsPhone} from '../src/things/recipe-discovery/phone.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {products} from '../src/things/crafting-system/catalogue.ts'

test('Projects submits the current search once by native Enter or button and ignores detached forms',t=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  t.after(()=>{if(previous)Object.defineProperty(globalThis,'document',previous);else delete globalThis.document})
  let form,choices,online=true,requests=0,results=0
  globalThis.document={documentElement:{lang:'en-CA'},createElement(tag){
    if(tag==='input')return {style:{},setAttribute(){},focus(){}}
    assert.equal(tag,'form')
    return {append(input){this.input=input}}
  }}
  const panel={dataset:{},contains:input=>form?.input===input,
    querySelector:()=>({append(node){form=node}})}
  const city={panel,open:true,devices:{client:'Phone',access:()=>false},
    remote(){requests++;return online},
    show(title,text,options,page){
      form=undefined;choices=options;panel.dataset.page=page
      if(page==='project-results'){
        results++
        assert.equal(resolve(text,'en-CA').text,'spoon')
        assert.deepEqual(options.map(o=>o[0]),['wooden spoon','Back'])
      }
    }}
  const crafting={requirements:()=>[{product:'wooden-spoon'},{product:'cable-clip'}],result:id=>products.find(p=>p.id===id)}
  projectsPhone({city,signal:new AbortController().signal,onCleanup(){}},crafting,{library:{browser:()=>false}})
  const home=[]
  city.projectOptions(home)
  home[0][1]()
  const submit=node=>{
    const e=new Event('submit',{cancelable:true})
    node.onsubmit(e)
    assert.equal(e.defaultPrevented,true)
  }
  const first=form
  first.input.value='  spoon  '
  const before=requests
  submit(first)
  assert.equal(results,1)
  assert.equal(requests,before+1)
  choices.at(-1)[1]() // Back creates a fresh field on the same page.
  submit(first)
  assert.equal(requests,before+1)
  assert.equal(results,1)
  online=false
  submit(form)
  assert.equal(results,1)
  online=true
  choices[0][1]()
  assert.equal(results,2)
  assert.equal(requests,before+3)
})
