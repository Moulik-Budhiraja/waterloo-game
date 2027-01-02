import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import ts from 'typescript'

const source=readFileSync('index.html','utf8').match(/<script id="boot-copy">([\s\S]*?)<\/script>/)[1]
const settle=async()=>{for(let i=0;i<4;i++)await new Promise(setImmediate)}
const answer=(status,etag)=>({ok:status===200,status,headers:{get:k=>k==='etag'?etag??null:null}})
const gone=()=>{throw TypeError('Failed to fetch')}
// The page as it is before main.js runs, with a clock that only steps by hand.
function page(server,{lang='en-CA',sheet={},Intl=globalThis.Intl}={}){
  const waits=[],events={},asked=[],added=[],ids={status:{textContent:''},retry:{hidden:true}}
  const state={now:0,reloads:0,ready:false}
  const element=(localName,given={})=>{
    const n={localName,replaceWith(next){added.push(next)},setAttribute(k,v){n[k]=k==='src'||k==='href'?new URL(v,'http://game.test/').href:v}}
    for(const [k,v] of Object.entries(given))n.setAttribute(k,v)
    Object.defineProperty(n,'attributes',{get:()=>Object.keys(n).filter(k=>['id','src','href','rel','type','defer'].includes(k)).map(name=>({name,value:n[name]}))})
    return n
  }
  const style=Object.assign(element('link',{rel:'stylesheet',href:'main.css?v=0123456789ab'}),{sheet})
  runInNewContext(source,{Intl,URL,location:{reload(){state.reloads++}},
    document:{documentElement:{lang,style:{setProperty(){}}},body:{classList:{contains:()=>state.ready}},
      getElementById:k=>ids[k],querySelector:()=>style,querySelectorAll:()=>[],createElement:k=>element(k)},
    localStorage:{getItem:()=>null},
    window:{addEventListener(k,fn){(events[k]??=[]).push(fn)}},
    setTimeout(fn,ms){waits.push({at:state.now+ms,fn})},
    async fetch(url,{method}){asked.push({url,method,at:state.now});return server(asked.length,url)}})
  return {state,style,asked,added,waits,status:ids.status,retry:ids.retry,element,
    lose(target){for(const fn of events.error)fn({target})},
    online(){for(const fn of (events.online??[]).splice(0))fn()},
    async run(ms){
      const end=state.now+ms
      await settle()
      for(;;){
        waits.sort((a,b)=>a.at-b.at)
        if(!(waits[0]?.at<=end))break
        const {at,fn}=waits.shift()
        state.now=at;fn();await settle()
      }
      state.now=end
    }}
}
const digest='0123456789ab'+'c'.repeat(52),bound=()=>answer(200,'"'+digest+'-br"')
const script=p=>p.element('script',{id:'game-module',type:'module',src:'main.js?v=0123456789ab'})

for(const seconds of [2,10,60])test('main.js lost for '+seconds+' s is brought in once the server answers',async()=>{
  const p=page(()=>p.state.now<seconds*1000?gone():bound())
  p.lose(script(p))
  await p.run(1400)
  assert.equal(p.status.textContent,'Waiting for the connection')
  assert.equal(p.added.length,0)
  await p.run(seconds*1000+2000-1400)
  assert.equal(p.added.length,1)
  const {id,type,src}=p.added[0]
  assert.deepEqual([id,type],['game-module','module'])
  // A new address for the page, the same one for the server and the cache.
  const url=new URL(src)
  assert.equal(url.pathname+url.search,'/main.js?v=0123456789ab')
  assert.notEqual(url.hash,'')
  assert.equal(p.status.textContent,'Loading campus')
  assert.equal(p.retry.hidden,true)
  assert.ok(p.asked.every(a=>a.method==='HEAD'&&a.url==='http://game.test/main.js?v=0123456789ab'))
  assert.ok(p.asked.length<=5+seconds,p.asked.length+' questions')
  await p.run(60000)
  assert.equal(p.added.length,1)
  assert.equal(p.state.reloads,0)
})

test('the online event asks at once',async()=>{
  let up=false
  const p=page(()=>up?bound():gone())
  p.lose(script(p))
  await p.run(20000)
  const before=p.asked.length
  up=true;p.online();await settle()
  assert.equal(p.asked.length,before+1)
  assert.equal(p.added.length,1)
})

test('a repeat that is lost as well gets another address of the same length',async()=>{
  const p=page(bound)
  p.lose(script(p));await p.run(3000)
  p.lose(p.added[0]);await p.run(3000)
  p.lose(p.added[1]);await p.run(3000)
  const urls=p.added.map(n=>new URL(n.src))
  assert.equal(new Set(urls.map(u=>u.href)).size,3)
  assert.equal(new Set(urls.map(u=>u.href.split('#')[0])).size,1)
  assert.ok(urls.every(u=>/^#\d+$/.test(u.hash)))
})

test('a missing main.js fails at once and a broken server after ten goes',async()=>{
  const missing=page(()=>answer(404))
  missing.lose(script(missing));await missing.run(400)
  assert.match(missing.status.textContent,/^Unable to load campus/)
  assert.equal(missing.retry.hidden,false)
  assert.equal(missing.asked.length,1)
  await missing.run(60000)
  assert.equal(missing.asked.length,1)

  const broken=page(()=>answer(502))
  broken.lose(script(broken));await broken.run(3000)
  assert.equal(broken.retry.hidden,true)
  await broken.run(30000)
  assert.match(broken.status.textContent,/^Unable to load campus/)
  assert.equal(broken.asked.length,10)

  // The server answers, yet the script never arrives: blocked, for instance.
  const blocked=page(bound)
  let node=script(blocked)
  for(let i=0;i<20&&node;i++){blocked.lose(node);await blocked.run(2500);node=blocked.added[i]}
  assert.equal(blocked.retry.hidden,false)
  assert.ok(blocked.added.length<=10)
})

test('silence ends with the failure message after about five minutes',async()=>{
  const p=page(gone,{lang:'fr-CA'})
  p.lose(script(p))
  await p.run(3000)
  assert.equal(p.status.textContent,'En attente de la connexion')
  await p.run(180000)
  assert.equal(p.retry.hidden,true)
  await p.run(180000)
  assert.match(p.status.textContent,/^Impossible de charger le campus/)
  assert.equal(p.retry.hidden,false)
  const asked=p.asked.length
  await p.run(60000)
  assert.equal(p.asked.length,asked)
})

test('a deploy during the wait reloads the page instead of mixing two builds',async()=>{
  const p=page(()=>p.state.now<4000?gone():answer(200,'"'+'f'.repeat(64)+'"'))
  p.lose(script(p))
  await p.run(8000)
  assert.equal(p.state.reloads,1)
  assert.equal(p.added.length,0)
  // A proxy that drops or weakens the tag says nothing about the build.
  for(const tag of [undefined,'W/"'+digest+'-gzip"']){
    const q=page(()=>answer(200,tag))
    q.lose(script(q));await q.run(1000)
    assert.equal(q.state.reloads,0)
    assert.equal(q.added.length,1)
  }
})

test('a lost style sheet and version list return without touching the message',async()=>{
  const p=page(()=>p.state.now<3000?gone():bound(),{sheet:null})
  const list=p.element('script',{defer:'',src:'assets/versions.js?v=0123456789ab'})
  p.lose(list)
  // Some browsers report the style sheet after the page script has seen it.
  p.lose(p.style)
  await p.run(6000)
  assert.deepEqual(p.added.map(n=>new URL(n.src??n.href).pathname).sort(),['/assets/versions.js','/main.css'])
  assert.equal(p.added.find(n=>n.href).rel,'stylesheet')
  assert.equal(p.status.textContent,'')
  // The game runs without either, so a missing one is no reason to stop.
  const q=page(()=>answer(404),{sheet:null})
  q.lose(q.element('script',{src:'assets/versions.js?v=0123456789ab'}))
  await q.run(60000)
  assert.equal(q.retry.hidden,true)
  assert.equal(q.added.length,0)
})

test('pictures, preloads and a running game are left alone',async()=>{
  const p=page(bound)
  p.lose(p.element('img',{src:'mark.svg'}))
  p.lose(p.element('link',{rel:'preload',href:'assets/barlow-condensed-700.woff2'}))
  p.lose({});p.lose(undefined)
  await p.run(5000)
  assert.equal(p.asked.length,0)
  const late=page(()=>answer(404))
  late.lose(script(late));late.state.ready=true
  await late.run(1000)
  assert.equal(late.retry.hidden,true)
})

test('a browser without modules or Intl behaves as before',async()=>{
  // No module support means no request and no error event, so nothing starts.
  const quiet=page(bound)
  await quiet.run(60000)
  assert.equal(quiet.asked.length,0)
  assert.equal(quiet.retry.hidden,true)
  const old=page(bound,{Intl:null})
  assert.match(old.status.textContent,/^Unable to load campus/)
  old.lose(script(old));await old.run(5000)
  assert.equal(old.asked.length,0)
  assert.equal(old.retry.hidden,false)
})

// These live inside main.ts, which needs a whole page. Run their shipped text.
const main=readFileSync('src/main.ts','utf8')
function shipped(name,scope){
  const tree=ts.createSourceFile('main.ts',main,ts.ScriptTarget.Latest,true)
  const node=tree.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text===name)
  assert.ok(node,name)
  const text=ts.transpile(node.getText(tree),{target:ts.ScriptTarget.ES2022})
  return Function(...Object.keys(scope),'let failed=false;'+text+';return Object.defineProperty('+name+',"failed",{get:()=>failed})')(...Object.values(scope))
}

test('a font the browser lost is supplied through the retrying fetch',async()=>{
  const fetched=[],added=[]
  const load=result=>({fonts:{load:async use=>{if(!result)throw Error('A network error occurred.');return result.map(()=>use)},add:f=>added.push(f)}})
  class FontFace{constructor(family,bytes,{weight}){Object.assign(this,{family,bytes,weight})}async load(){this.loaded=true;return this}}
  const asset=async name=>{fetched.push(name);return {arrayBuffer:async()=>'bytes of '+name}}
  await shipped('face',{document:load(['face']),asset,FontFace})('Inter','700')
  assert.deepEqual([fetched,added],[[],[]])
  await shipped('face',{document:load(null),asset,FontFace})('Barlow Condensed','700')
  assert.deepEqual(fetched,['barlow-condensed-700.woff2'])
  assert.deepEqual({...added[0]},{family:'Barlow Condensed',bytes:'bytes of barlow-condensed-700.woff2',weight:'700',loaded:true})
  // No rule for the face at all: its style sheet has not arrived yet.
  await shipped('face',{document:load([]),asset,FontFace})('Inter','700')
  assert.deepEqual(fetched,['barlow-condensed-700.woff2','inter-700.woff2'])
  const build=readFileSync('tools/build.mjs','utf8')
  const used=[...main.matchAll(/face\('([^']+)','(\d+)'\)/g)].map(m=>m.slice(1))
  for(const [family,weight] of used)assert.ok(build.includes("['"+family.toLowerCase().replace(' ','-')+"',"+weight+']'),family)
  // Every face the page declares, or its text would keep the fallback font for the whole visit.
  const declared=[...readFileSync('src/main.css','utf8').matchAll(/@font-face\{font-family:"?([^;"]+)"?;font-weight:(\d+)/g)].map(m=>m.slice(1))
  assert.equal(declared.length,3)
  assert.deepEqual(used.map(String).sort(),declared.map(String).sort())
})

test('the failure screen frees the mouse and play cannot take it back',()=>{
  const nodes={retry:{hidden:true}},classes=new Set(['ready']);let freed=0
  const scope={console:{error(){}},status:{},copy:k=>k,el:id=>nodes[id],location:{reload(){}},
    document:{body:{classList:{remove:k=>classes.delete(k)}},exitPointerLock(){freed++}}}
  const fail=shipped('fail',scope)
  fail(Error('Missing area'))
  assert.equal(nodes.retry.hidden,false)
  assert.equal(freed,1)
  assert.equal(fail.failed,true)
  // Controls asks this before every request for the mouse, and before keeping one.
  const [,busy]=main.match(/new Controls\(chase,(\(\)=>.+?),toggle,travel\)/)
  const controls={blocked:false,permits:()=>true}
  assert.equal(Function('failed','onDuty','travelling','controls','return '+busy)(true,false,false,controls)(),true)
  assert.equal(Function('failed','onDuty','travelling','controls','return '+busy)(false,false,false,controls)(),false)
})
