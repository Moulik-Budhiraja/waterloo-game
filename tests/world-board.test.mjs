import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {setImmediate} from 'node:timers/promises'

const script=readFileSync(new URL('../tools/world/web/board.js',import.meta.url),'utf8')
const board={tasks:[],history:[],devices:0,hostActive:0,hostLimit:10}
async function page({cache,storage={},online=true}={}){
 const nodes=new Map()
 function querySelector(q){
  if(!nodes.has(q))nodes.set(q,{getContext(){},replaceChildren(){}})
  return nodes.get(q)
 }
 let refresh
 runInNewContext(script,{
  document:{querySelector,createElement:()=>({}),body:{classList:{toggle(){}}},addEventListener(){}},
  location:{hostname:'world.moulik.dev'},ResizeObserver:class{observe(){}},matchMedia:()=>({matches:false}),
  setTimeout:fn=>{refresh=fn},AbortSignal,Response,
  localStorage:storage,caches:{open:async()=>cache},
  fetch:async path=>{
   if(path!=='/board.json')return new Promise(()=>{})
   if(!online)throw Error('offline')
   return Response.json(board)
  }
 })
 await setImmediate()
 return {status:()=>querySelector('#live').textContent,poll:async connected=>{online=connected;await refresh()}}
}

test('storage quota errors cannot turn a successful refresh into an outage',async()=>{
 const full=()=>{throw new DOMException('Full','QuotaExceededError')}
 const storage={set worldBoard(value){full()}}
 const ui=await page({storage,cache:{put:full}})
 assert.equal(ui.status(),'Live')
 await ui.poll(false)
 assert.equal(ui.status(),'Offline')
 await ui.poll(true)
 assert.equal(ui.status(),'Live')
})

test('a cold load uses the last snapshot only when the request fails',async()=>{
 let snapshot
 const cache={put:(_,response)=>{snapshot=response},match:()=>snapshot}
 assert.equal((await page({cache,online:false})).status(),'Reconnecting')
 assert.equal((await page({cache})).status(),'Live')
 const offline=await page({cache,online:false})
 assert.equal(offline.status(),'Offline')
 await offline.poll(true)
 assert.equal(offline.status(),'Live')
})
