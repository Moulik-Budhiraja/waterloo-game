import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createContext,runInContext} from 'node:vm'
import * as costs from '../../../src/things/performance-budget/index.ts'
import {registerCounters} from '../../../src/things/checkout-counters-and-tills/budget.ts'
import {recordedOutputs,installPair,paired} from './pairs.mjs'
import {contribution} from './ledger.mjs'

const row=(tick,outputs)=>({tick,observations:{'performance-budget':{outputs},shop:{loaded:false}}})
const descriptor={peak:1,cases:['quad'],active:()=>[],resources:[],batches:[],control:()=>()=>{},replay(){}}
test('plain evidence and instrumented QA pages expose the same replay inputs',async()=>{
 const {default:capture}=await import('../../../src/things/capture-harness/thing.ts')
 const {default:budget}=await import('../../../src/things/performance-budget/thing.ts')
 const stop=registerCounters(new Set([{visible:true},{visible:false}]))
 const clocks=costs.registerCost('lights',{...descriptor,sampleOutput:tick=>({instant:tick,twilight:.25})})
 const before=[globalThis.window,globalThis.location]
 try{
   globalThis.location={hostname:'127.0.0.1',search:'?qa'}
   for(const metered of [false,true]){
     const cleanup=[],onCleanup=f=>cleanup.push(f)
     globalThis.window={__take:{},budgetMeter:metered?{attach:()=>()=>{},ready(){}}:undefined}
     try{
       capture.setup({id:'capture-harness',onCleanup})
       budget.setup({id:'performance-budget',onCleanup})
       const rows=[0,1].map(tick=>({tick,...window.capture.observe(tick)}))
       assert.deepEqual(recordedOutputs(rows,'checkout-counters-and-tills',1),[[true,false],[true,false]])
       assert.deepEqual(recordedOutputs(rows,'lights',1),[{instant:0,twilight:.25},{instant:1,twilight:.25}])
       if(metered)await window.capture.ready(['performance-budget/meter'])
       else await assert.rejects(window.capture.ready(['performance-budget/meter']),/Missing readiness/)
     }finally{for(const dispose of cleanup.reverse())dispose()}
   }
 }finally{
   stop();clocks()
   for(const [i,k] of ['window','location'].entries()){
     if(before[i]===undefined)delete globalThis[k]
     else globalThis[k]=before[i]
   }
 }
})

test('pair recordings require each owner and tick, including explicit nulls',()=>{
 const stop=costs.registerCost('shop',{...descriptor,sampleOutput:t=>t})
 const release=costs.registerCost('sign',descriptor)
 try{
   const rows=[0,1].map(t=>row(t,costs.recordOutputs(t)))
   assert.deepEqual(recordedOutputs(rows,'shop',1),[0,1])
   assert.deepEqual(recordedOutputs(rows,'sign',1),[null,null])
   assert.throws(()=>recordedOutputs(rows,'missing',1),/Missing cost output/)
   assert.throws(()=>recordedOutputs(rows,'shop',2),/Incomplete/)
   assert.throws(()=>recordedOutputs(rows.toReversed(),'shop',1),/Invalid cost boundary/)
   delete rows[0].observations['performance-budget']
   assert.throws(()=>recordedOutputs(rows,'shop',1),/Missing cost output/)
 }finally{stop();release()}
 const missing=costs.registerCost('broken',{...descriptor,sampleOutput:()=>undefined})
 try{assert.throws(()=>costs.recordOutputs(2),/Missing cost output broken 2/)}finally{missing()}
})

test('a visible checkout remains available to readers without adding a control draw',()=>{
 const a={visible:true},b={visible:false},groups=new Set([a,b])
 const stop=registerCounters(groups),id='checkout-counters-and-tills'
 try{
   const outputs=costs.recordOutputs(0)[id]
   assert.deepEqual(outputs,[true,false])
   const take=costs.control(id,[outputs,[false,true]])
   take.advance(0)
   assert.deepEqual(costs.recordOutputs(0)[id],outputs)
   take.advance(1)
   assert.deepEqual(costs.recordOutputs(1)[id],[false,true])
   assert.deepEqual([a.visible,b.visible],[false,false])
   take.finish()
   assert.deepEqual([a.visible,b.visible],outputs)
   for(const bad of [null,[],[1,0],Array(2)]){
     const invalid=costs.control(id,[bad])
     assert.throws(()=>invalid.advance(0),/Checkout replay mismatch/)
     assert.throws(()=>invalid.finish(),/Incomplete/)
     assert.deepEqual([a.visible,b.visible],outputs)
   }
 }finally{stop()}
})

const pageState=()=>({__take:{seed:42},realNow:()=>0,budgetMeter:{costs,inventory:costs.inventory},
 walk:{p:{x:1,y:2,z:3},chase:{yaw:0,pitch:0},crowd:{selected:[]},traffic:{visible:[]},controls:{keys:new Set()}}})
test('inventory patches preserve every active identity, position, metadata change and removal',()=>{
 const state=pageState()
 const item={owner:'lights',peak:10000,active:Array.from({length:10000},(_,i)=>'light/'+i),
   cases:['quad'],resources:['pools'],batches:['glow']}
 const list=[item]
 state.budgetMeter.inventory=()=>list
 state.window=state
 const stop=costs.registerCost('shop',descriptor)
 try{
   const ticks=10
   const start=runInContext('('+installPair+')',createContext(state))
   start({owner:'shop',outputs:Array(ticks).fill(null),limits:{},control:true})
   const expected=[]
   for(let tick=0;tick<ticks;tick++){
     if(tick===2)item.active.splice(5,2,'a','b','c')
     if(tick===3)item.active.pop()
     if(tick===4)item.active.unshift('first')
     if(tick===5)item.active.reverse()
     if(tick===6)item.resources[0]='wall'
     if(tick===7)item.peak++
     if(tick===8)list.pop()
     if(tick===9)list.push(item)
     state.pair.before(tick)
     state.pair.after(tick)
     expected.push(structuredClone(list))
   }
   const {parity}=structuredClone(state.pair.finish())
   const previous=[]
   for(const [tick,frame] of parity.entries()){
     const patches=frame.at(-2)
     previous.length=patches.length
     for(const [i,patch] of patches.entries()){
       if(patch===null)continue
       if(patch.owner)previous[i]=structuredClone(patch)
       else previous[i].active.splice(patch.at,patch.drop,...patch.insert)
     }
     assert.deepEqual(previous,expected[tick])
   }
   assert.equal(parity[1].at(-2)[0],null)
   assert.deepEqual(parity[2].at(-2)[0],{at:5,drop:2,insert:['a','b','c']})
 }finally{stop()}
})

test('both arms replay identical route inputs and restore the provider after each draw and memory pass',async()=>{
 const c={device:'desktop',ticks:2,inputs:[[0,'down','KeyW'],[1,'up','KeyW']]}
 const rows=[0,1,2].map(t=>row(t,{shop:'price/'+t}))
 const order=[]
 async function session(mode,run){
   let suppressed=false,last=-1,clock=0,draw=false
   const events=[],state=pageState()
   const stop=costs.registerCost('shop',{...descriptor,
     control(){suppressed=true;return ()=>{suppressed=false}},
     replay(t,value){assert.equal(value,'price/'+t);last=t}
   })
   const boundary=t=>{if(suppressed)assert.equal(last,t)}
   Object.assign(state,{window:state,realNow:()=>clock+=12,
     capture:{dispose(){}},document:{hidden:false,hasFocus:()=>true},
     KeyboardEvent:class{constructor(type,{code}){this.type=type;this.code=code}},
     dispatchEvent(e){events.push([e.type,e.code])},
     sampleBoundary:({tick})=>boundary(tick),requestAnimationFrame:queueMicrotask})
   Object.assign(state.__take,{advance:boundary,close(){},drain(){}})
   state.walk.controls.clear=()=>{}
   Object.assign(state.walk,{info:()=>({ms:20}),render(){draw=true},
     renderer:{info:{render:{calls:1,triangles:2}},
       getContext:()=>({getExtension:()=>({}),getParameter:()=>'Hardware'})}})
   Object.assign(state.budgetMeter,{begin(){},storage:{peak:5,live:4,events:[]},lighting:{claims:[]},finish(){
     const n=draw?(suppressed?1:2):0
     draw=false
     return {calls:n,triangles:n*2,extra:0,segments:[]}
   }})
   const context=createContext(state)
   const page={evaluate:async(fn,args)=>structuredClone(await runInContext('('+fn+')',context)(args))}
   const heap={samples:[],disposals:[],sample(tick){
     this.samples.push({tick,data:{usedSize:10,embedderHeapUsedSize:1,backingStorageSize:3},
       id:'page',workers:[],started:0,bytes:14})
   }}
   try{
     const result=await run({c,page,gate:p=>p,heap})
     assert.equal(suppressed,false)
     assert.deepEqual(events,[['keydown','KeyW'],['keyup','KeyW']])
     order.push([mode,last])
     return result
   }finally{stop()}
 }
 const pairs=await paired(session,c,rows,'shop',{maximumMs:30},{})
 assert.deepEqual(contribution('shop',pairs),{percentileMs:0,calls:1,triangles:2,bytes:0})
 assert.deepEqual(order,[-1,2,2,-1,-1,2].flatMap(t=>[['draw',t],['memory',t]]))
})
