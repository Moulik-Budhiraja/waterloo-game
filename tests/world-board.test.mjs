import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {setImmediate} from 'node:timers/promises'

const script=readFileSync(new URL('../tools/world/web/board.js',import.meta.url),'utf8')
const row=(id,more={})=>({id,title:'Title '+id,stage:'Pending',view:'approach',deps:[],waiting:[],ready:true,held:false,archived:false,needsDemo:false,place:{name:'Hall',x:0,z:0},...more})
const list=(...tasks)=>({tasks,history:[],devices:0,hostActive:0,hostLimit:10})
// Only what the script touches. Text and children are enough to read a result.
class Node{
 children=[];classList={toggle(){},add(){},remove(){}};style={}
 set textContent(text){this.children=[String(text)]}
 get textContent(){return this.children.map(c=>c.textContent??c).join('')}
 append(...rows){this.children.push(...rows)}
 prepend(...rows){this.children.unshift(...rows)}
 replaceChildren(...rows){this.children=rows}
 setAttribute(name,value){this[name]=value}
 getAttribute(name){return this[name]}
 insertAdjacentHTML(){}scrollIntoView(){}getContext(){}
}
const settle=async()=>{for(let i=0;i<8;i++)await setImmediate()}
// Serve each path with a function that returns a response, or throws when offline.
async function page({routes,cache,storage={},hash=''}){
 const nodes=new Map(),timers=new Map(),asked=[]
 const querySelector=q=>nodes.get(q)??nodes.set(q,new Node()).get(q)
 let now=0,ids=0
 runInNewContext(script,{
  document:{querySelector,querySelectorAll:()=>[],createElement:()=>new Node(),body:new Node(),addEventListener(){}},
  location:{hostname:'world.moulik.dev',hash},history:{replaceState(){}},innerWidth:1280,ResizeObserver:class{observe(){}},matchMedia:()=>({matches:false}),
  setTimeout:(run,ms)=>{timers.set(++ids,{run,at:now+ms});return ids},clearTimeout:id=>timers.delete(id),
  AbortController,TextDecoder,Response,localStorage:storage,caches:{open:async()=>cache??{put(){},match(){}}},
  fetch:async(path,{headers={},signal}={})=>{
   if(!/^\/(page|board|task)\b/.test(path))return new Promise(()=>{})
   asked.push(path)
   const reply=routes[path.startsWith('/task/')?'/task/':path]
   return reply?reply({path,tag:headers['if-none-match'],signal}):new Response(null,{status:404})
  }
 })
 await settle()
 return {
  asked,read:q=>querySelector(q).textContent,status:()=>querySelector('#live').textContent,open:()=>querySelector('#list').children.find(n=>n.className?.startsWith('task')).onclick(),
  async wait(ms){
   for(const end=now+ms;;){
    const [next]=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)
    if(!next){now=end;return}
    timers.delete(next[0]);now=next[1].at;next[1].run();await settle()
   }
  }
 }
}
const offline=()=>{throw Error('offline')}
const tagged=(body,tag)=>seen=>seen.tag===tag?new Response(null,{status:304,headers:{etag:tag}}):Response.json(body,{headers:{etag:tag}})

test('storage quota errors cannot turn a successful refresh into an outage',async()=>{
 const full=()=>{throw new DOMException('Full','QuotaExceededError')}
 const storage={set worldBoard(value){full()}},routes={'/page.json':()=>Response.json(list())}
 const ui=await page({routes,storage,cache:{put:full}})
 assert.equal(ui.status(),'Live')
 routes['/page.json']=offline
 await ui.wait(10000)
 assert.equal(ui.status(),'Offline')
 routes['/page.json']=()=>Response.json(list())
 await ui.wait(10000)
 assert.equal(ui.status(),'Live')
})

test('a cold load uses the last snapshot only when the request fails',async()=>{
 let snapshot
 const cache={put:(_,response)=>{snapshot=response},match:()=>snapshot?.clone()},routes={'/page.json':offline}
 assert.equal((await page({routes,cache})).status(),'Reconnecting')
 routes['/page.json']=()=>Response.json(list(row('one')))
 assert.equal((await page({routes,cache})).status(),'Live')
 routes['/page.json']=offline
 const ui=await page({routes,cache,hash:'#one'})
 assert.equal(ui.status(),'Offline')
 assert.equal(ui.read('h2'),'Title one')
 // The snapshot holds the list. An unopened report must not look empty.
 assert.match(ui.read('#note'),/This report did not load/)
 routes['/page.json']=()=>Response.json(list(row('one')))
 routes['/task/']=()=>Response.json({notes:'Measured the curb'})
 await ui.wait(10000)
 assert.equal(ui.status(),'Live')
 assert.equal(ui.read('#note'),'Measured the curb')
})

test('an unchanged poll downloads nothing and a lost connection keeps the tag',async()=>{
 let sent=0
 const reply=tagged(list(row('one')),'W/"a"'),routes={'/page.json':async request=>{const r=await reply(request);if(r.status===200)sent++;return r}}
 const ui=await page({routes}),online=routes['/page.json']
 const shown=ui.read('#list')
 await ui.wait(30000)
 assert.equal(ui.status(),'Live')
 routes['/page.json']=offline
 await ui.wait(10000)
 assert.equal(ui.status(),'Offline')
 routes['/page.json']=online
 await ui.wait(10000)
 assert.equal(ui.status(),'Live')
 assert.equal(ui.read('#list'),shown)
 assert.equal(sent,1)
 assert.equal(ui.asked.length,6)
})

test('a board whose tags are stripped still updates',async()=>{
 let board=list(row('one'))
 const ui=await page({routes:{'/page.json':()=>Response.json(board)}})
 board=list(row('one',{title:'Renamed'}))
 await ui.wait(10000)
 assert.match(ui.read('#list'),/Renamed/)
})

test('an older board without the short list shows its own reports',async()=>{
 const routes={'/board.json':()=>Response.json(list(row('one',{notes:'From the old board'})))}
 const ui=await page({routes,hash:'#one'})
 assert.equal(ui.status(),'Live')
 assert.equal(ui.read('#note'),'From the old board')
 // The board is replaced while the page is open.
 routes['/page.json']=()=>Response.json(list(row('one')))
 routes['/task/']=()=>Response.json({notes:'From the new board'})
 await ui.wait(10000)
 assert.equal(ui.read('#note'),'From the new board')
 assert.deepEqual(ui.asked,['/page.json','/board.json','/page.json','/task/one.json'])
})

test('an open report follows the board and a failed one is fetched again',async()=>{
 let board=list(row('one')),notes='Brief',up=false
 const routes={'/page.json':r=>tagged(board,JSON.stringify(board.tasks[0].stage))(r),'/task/':r=>up?tagged({notes},JSON.stringify(notes))(r):offline()}
 const ui=await page({routes})
 assert.deepEqual(ui.asked,['/page.json'])
 ui.open()
 assert.equal(ui.read('#note').split(' ').slice(0,3).join(' '),'Loading the report')
 await settle()
 assert.match(ui.read('#note'),/This report did not load/)
 up=true
 await ui.wait(10000)
 assert.equal(ui.read('#note'),'Brief')
 // Nothing changed, so the report is not requested again.
 ui.asked.length=0
 await ui.wait(20000)
 assert.deepEqual(ui.asked,['/page.json','/page.json'])
 board=list(row('one',{stage:'Done'}));notes='Finished'
 await ui.wait(10000)
 assert.equal(ui.read('#note'),'Finished')
 // A report that was read stays readable through an outage.
 routes['/page.json']=offline;up=false
 await ui.wait(10000)
 ui.open()
 await settle()
 assert.equal(ui.status(),'Offline')
 assert.equal(ui.read('#note'),'Finished')
})

test('a slow list may take longer than ten seconds but a stalled one is dropped',async()=>{
 let body,ended
 const routes={'/page.json':({signal})=>new Response(new ReadableStream({start(controller){
  body=controller
  signal.onabort=()=>{ended=true;controller.error(signal.reason)}
 }}))}
 const ui=await page({routes}),text=new TextEncoder().encode(JSON.stringify(list(row('one',{title:'Crêpe stand'}))))
 for(let i=0;i<5;i++){
  body.enqueue(text.slice(i*50,i<4?i*50+50:undefined))
  await settle();await ui.wait(8000)
 }
 body.close();await settle()
 assert.equal(ui.status(),'Live')
 assert.match(ui.read('#list'),/Crêpe stand/)
 // The next poll stops halfway.
 await ui.wait(10000)
 body.enqueue(text.slice(0,50))
 await settle();await ui.wait(9000)
 assert.equal(ended,undefined)
 await ui.wait(1000)
 assert.equal(ended,true)
 assert.equal(ui.status(),'Offline')
 assert.match(ui.read('#list'),/Crêpe stand/)
})
