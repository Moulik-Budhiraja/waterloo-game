import test from 'node:test'
import assert from 'node:assert/strict'
import {projectsPhone} from '../src/things/recipe-discovery/phone.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {products} from '../src/things/crafting-system/catalogue.ts'
import {search,title,publicDesign} from '../src/things/recipe-discovery/projects.ts'

const byId=new Map(products.map(p=>[p.id,p]))
const catalogue={requirements:()=>products.map(p=>({product:p.id})),result:id=>byId.get(id)}
for(const lang of ['en-CA','fr-CA']){
  const fr=lang==='fr-CA'
  test(`Projects finds exact hyphenated ${lang} titles within the public catalogue`,()=>{
    const all=search(catalogue,'  ')
    assert.deepEqual(new Set(all),new Set(products.filter(publicDesign)))
    const hyphenated=all.filter(p=>title(p,fr).includes('-'))
    assert.ok(hyphenated.length)
    for(const p of hyphenated){
      const name=title(p,fr)
      assert.ok(search(catalogue,name).includes(p),name)
    }
  })

  test(`Projects ${lang} subjects match typed labels through pagination and Back`,t=>{
    const prior=Object.getOwnPropertyDescriptor(globalThis,'document')
    t.after(()=>{if(prior)Object.defineProperty(globalThis,'document',prior);else delete globalThis.document})
    globalThis.document={documentElement:{lang},createElement:()=>({style:{},setAttribute(){},focus(){},append(input){this.input=input}})}
    let form,choices,text
    const panel={dataset:{},contains:n=>n===form?.input,querySelector:()=>({append(node){form=node}})}
    const city={panel,open:true,devices:{client:'Phone',access:()=>false},remote:()=>true,
      show(_,body,options,page){form=undefined;text=body;choices=options;panel.dataset.page=page}}
    projectsPhone({city,signal:new AbortController().signal,onCleanup(){}},catalogue,{library:{browser:()=>false}})
    const home=[]
    city.projectOptions(home);home[0][1]()
    const read=o=>resolve(o.field,lang).text
    const click=name=>choices.find(o=>read(o)===name)[1]()
    const back=fr?'Retour':'Back',more=fr?'Suite':'More',previous=fr?'Précédent':'Previous'
    const subjects=fr?['bois','impression 3D','métal','électronique','fabrication numérique','textile','cuisine']:
      ['wood','printing','metal','electronics','digital','textiles','cooking']
    for(const name of subjects){
      const hits=search(catalogue,name).map(p=>title(p,fr))
      const check=start=>{
        assert.equal(panel.dataset.page,'project-results')
        assert.equal(resolve(text,lang).text,name)
        const labels=hits.slice(start,start+8)
        if(start)labels.push(previous)
        if(start+8<hits.length)labels.push(more)
        assert.deepEqual(choices.map(read),[...labels,back])
      }
      click(name);check(0)
      for(let start=8;start<hits.length;start+=8){click(more);check(start)}
      click(back)
      assert.equal(form.input.value,name)
      form.input.value=name;click(fr?'Rechercher':'Search');check(0)
      click(back)
    }
  })
}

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

test('Projects Back restores the loaded second page offline but new plans and pages still require data',t=>{
  const frames=[]
  for(const [name,value] of Object.entries({
    document:{documentElement:{lang:'en-CA'},createElement:()=>({style:{},setAttribute(){},focus(){},append(input){this.input=input}})},
    requestAnimationFrame:fn=>frames.push(fn)
  })){
    const prior=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{value,configurable:true})
    t.after(()=>{if(prior)Object.defineProperty(globalThis,name,prior);else delete globalThis[name]})
  }
  let form,button,body,choices,text,requests=0,online=true,opened=0
  const panel={dataset:{},contains:n=>n===button||n===form?.input||n===body,
    querySelector:tag=>tag==='button'?button:body}
  const city={panel,open:true,devices:{client:'Phone',a:{phone:'original'},access:()=>false},
    remote(){requests++;return online},
    show(title,lines,options,page){
      form=undefined;button={};body={append(node){form=node}}
      text=lines;choices=options;panel.dataset.page=page
    }}
  const crafting={requirements:()=>products.map(p=>({product:p.id})),result:id=>products.find(p=>p.id===id),requirement:()=>({revision:1})}
  const library={browser:()=>false,openPlan(){opened++}}
  projectsPhone({city,signal:new AbortController().signal,onCleanup(){}},crafting,{library})
  const home=[]
  city.projectOptions(home);home[0][1]()
  const click=name=>choices.find(o=>o[0]===name)[1]()
  form.input.value='e';click('Search');click('More')
  const labels=choices.map(o=>o[0])
  assert.ok(labels.indexOf('Previous')>=2)
  choices[0][1]();frames.shift()()
  assert.equal(panel.dataset.page,'project-plan')
  assert.equal(opened,1)
  online=false
  const before=requests
  click('Back')
  assert.equal(requests,before)
  assert.equal(panel.dataset.page,'project-results')
  assert.equal(resolve(text,'en-CA').text,'e')
  assert.deepEqual(choices.map(o=>o[0]),labels)
  choices[1][1]();frames.shift()()
  assert.equal(requests,before+1)
  assert.equal(opened,1)
  assert.equal(panel.dataset.page,'project-results')
  click('Previous')
  assert.equal(requests,before+2)
  assert.deepEqual(choices.map(o=>o[0]),labels)
  click('Back')
  assert.equal(form.input.value,'e')
})
