import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {font} from '../src/fonts.ts'

test('the main script is asked for again before the page gives up',t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const boot=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/<script id="boot-copy">([\s\S]*?)<\/script>/)[1]
  const nodes={status:{textContent:'Loading'},retry:{hidden:true}}
  let lost,now={id:'game-module',src:'http://game.test/main.js?v=abc'}
  const asked=[]
  const script=()=>({replaceWith(next){assert.equal(next.id,'game-module');assert.equal(next.type,'module');asked.push(next.src);now=next}})
  Object.assign(now,script())
  const document={documentElement:{lang:'en-CA',style:{setProperty(){}}},body:{classList:{contains:()=>false}},
    getElementById:id=>nodes[id],querySelectorAll:()=>[],createElement:script}
  new Function('document','window','localStorage','location',boot)(document,{addEventListener:(_,fn)=>{lost=fn}},{getItem:()=>null},{})
  for(let n=1;n<5;n++){
    lost({target:now})
    assert.equal(nodes.retry.hidden,true,'Gave up after '+n)
    t.mock.timers.tick(200*2**n*1.5)
    assert.equal(asked.length,n)
  }
  assert.deepEqual(asked,[1,2,3,4].map(n=>'http://game.test/main.js?v=abc&try='+n))
  // Another file that is lost is not the script's business.
  lost({target:{id:'picture'}})
  assert.equal(nodes.retry.hidden,true)
  lost({target:now})
  t.mock.timers.tick(10000)
  assert.equal(nodes.retry.hidden,false)
  assert.match(nodes.status.textContent,/Check the connection/)
  assert.equal(asked.length,4)
})

test('a lost font is fetched again, and one that stays lost still fails',async t=>{
  const added=[],asked=[]
  let works=false,answer=new Response('face')
  const fakes={document:{fonts:{async load(){if(!works)throw new DOMException('A network error occurred.','NetworkError')},add:face=>added.push(face)}},
    FontFace:class{constructor(family,data,{weight}){Object.assign(this,{family,size:data.byteLength,weight})}async load(){return this}}}
  for(const [name,value] of Object.entries(fakes)){
    const old=globalThis[name]
    globalThis[name]=value
    t.after(()=>{if(old)globalThis[name]=old;else delete globalThis[name]})
  }
  t.mock.method(globalThis,'fetch',async url=>{asked.push(url);return answer})
  await font('inter-700.woff2','Inter')
  assert.deepEqual(asked,['/assets/inter-700.woff2'])
  assert.deepEqual(added.map(f=>({...f})),[{family:'Inter',size:4,weight:'700'}])
  answer=new Response(null,{status:404})
  await assert.rejects(font('inter-700.woff2','Inter'),/Could not load/)
  works=true
  await font('inter-700.woff2','Inter')
  assert.equal(asked.length,2)
})
