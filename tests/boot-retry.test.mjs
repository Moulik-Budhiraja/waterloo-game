import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync('index.html','utf8').match(/<script id="boot-copy">([\s\S]*?)<\/script>/)[1]
const settle=async()=>{for(let i=0;i<4;i++)await new Promise(setImmediate)}
// The page before main.js: one script, one stylesheet, and a clock to step.
function page(reply,{sheet={},lang='en-CA'}={}){
  const timers=new Map(),events={},asked=[],scripts=[],nodes={status:{textContent:'Loading campus',dataset:{}},retry:{hidden:true}}
  let id=0
  const style={href:'http://game.test/main.css?v=1',sheet}
  const script=src=>({id:'game-module',src,replaceWith(next){scripts.push(next)}})
  runInNewContext(source,{Intl,location:{reload(){}},
    document:{documentElement:{lang,style:{setProperty(){}}},body:{classList:{contains:()=>false}},
      getElementById:k=>nodes[k],querySelector:()=>style,querySelectorAll:()=>[],createElement:()=>script('')},
    localStorage:{getItem:()=>null},
    window:{addEventListener(k,fn){(events[k]??=new Set()).add(fn)},removeEventListener(k,fn){events[k]?.delete(fn)}},
    setTimeout(fn){timers.set(++id,fn);return id},clearTimeout:k=>timers.delete(k),
    async fetch(url,init){asked.push([url,init.method]);return reply(asked.length)}})
  return {nodes,asked,scripts,style,timers,
    lose(src){for(const fn of events.error)fn({target:script(src)})},
    online(){for(const fn of [...events.online??[]])fn()},
    async step(){const [k,fn]=[...timers][0]??[];timers.delete(k);fn?.();await settle()}}
}
const main='http://game.test/main.js?v=1'

test('a lost main script is asked for again once the server answers',async()=>{
  const p=page(n=>{if(n<4)throw TypeError('Failed to fetch');return {ok:true,status:200}})
  p.lose(main)
  assert.equal(p.nodes.status.textContent,'Waiting for the connection')
  for(let i=0;i<3;i++)await p.step()
  assert.equal(p.scripts.length,0)
  p.online();await settle()
  assert.equal(p.scripts.length,1)
  // The page remembers a module address that failed and would not ask again.
  assert.notEqual(p.scripts[0].src,main)
  assert.match(p.scripts[0].src,/^http:\/\/game\.test\/main\.js\?v=1&again=/)
  assert.equal(p.scripts[0].type,'module')
  assert.equal(p.nodes.status.textContent,'Loading campus')
  assert.equal(p.nodes.retry.hidden,true)
  assert.equal(p.timers.size,0)
  const before=p.asked.length
  p.online();await settle()
  assert.equal(p.asked.length,before)
  // The repeat can be lost as well. Its address must not grow each time.
  p.lose(p.scripts[0].src)
  await p.step()
  assert.equal(p.scripts[1].src.match(/again/g).length,1)
  assert.notEqual(p.scripts[1].src,p.scripts[0].src)
})

test('a missing main script fails at once, and a restarting server does not',async()=>{
  const gone=page(()=>({ok:false,status:404}))
  gone.lose(main);await gone.step()
  assert.match(gone.nodes.status.textContent,/^Unable to load/)
  assert.equal(gone.nodes.retry.hidden,false)
  assert.equal(gone.timers.size,0)
  const busy=page(n=>n===1?{ok:false,status:502}:{ok:true,status:200})
  busy.lose(main);await busy.step()
  assert.equal(busy.nodes.retry.hidden,true)
  await busy.step()
  assert.equal(busy.scripts.length,1)
})

test('the boot page stops asking in the end and then offers to try again',async()=>{
  const p=page(()=>{throw TypeError('Failed to fetch')})
  p.lose(main)
  for(let i=0;i<60;i++)await p.step()
  assert.match(p.nodes.status.textContent,/^Unable to load/)
  assert.ok(p.asked.length<=45)
  assert.equal(p.timers.size,0)
  // A server that answers while the script itself never arrives also ends.
  const odd=page(()=>({ok:true,status:200}))
  for(let i=0;i<60;i++){odd.lose(main);await odd.step()}
  assert.equal(odd.scripts.length,45)
  assert.equal(odd.nodes.retry.hidden,false)
})

test('a lost stylesheet is replaced',async()=>{
  const p=page(()=>({ok:true,status:200}),{sheet:null,lang:'fr-CA'})
  assert.equal(p.nodes.status.textContent,'En attente de la connexion')
  await p.step()
  assert.match(p.style.href,/main\.css\?v=1&again=/)
})
