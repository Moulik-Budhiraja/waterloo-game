import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,board,leaseMs} from '../tools/world/queue.mjs'
import {lane,offers} from '../tools/world/t3.mjs'

const task=(id,fields={})=>({id,title:id,instructions:'Test '+id,role:'test',...fields})
const ranks=[26,27,29]
const original=rank=>'fix-sample-'+rank
const seed=()=>{
 const state={tasks:[],history:[]}
 const tasks=Array.from({length:44},(_,i)=>task(original(44-i)))
 apply(state,'add',{tasks},true)
 // Model a board upgraded in place. The original insertion times are unknown.
 for(const t of state.tasks)delete t.repairTicket
 state.tasks.find(t=>t.id===original(39)).releaseBlocker=true
 for(const rank of ranks){
  const id='edge-'+rank
  state.tasks.push({...task(id),stage:'Blocked',deps:[],repair:original(rank)})
  state.tasks.find(t=>t.id===original(rank)).fixes=id
  apply(state,'add',{tasks:[task('sector-'+rank,{deps:[id]})]},true)
 }
 return state
}

// All transitions run against local objects. Each offer has just one free slot.
// For the audit run alternate the vacancy between an audit and a repair.
function drain(mode,limit=132,marked=true){
 const state=seed()
 if(!marked)delete state.tasks.find(t=>t.id===original(39)).releaseBlocker
 const run=(op,data)=>apply(state,op,{worker:'fixture',...data},true,1)
 const add=(...tasks)=>run('add',{tasks})
 const first=new Map()
 let audits=0,ongoing
 const pressure=mode==='audit'
 if(pressure){
  for(const id of ['reach-a','reach-b','reach-c','new-a','qa-a','fix-active','qa-b']){
   add(task(id,id.startsWith('qa-')?{role:'review'}:{}))
   ongoing=run('claim',{id})[0]
  }
 }
 for(let turn=1;turn<=limit;turn++){
  if(mode==='append'&&turn%2===0)add(task('follow-'+turn))
  if(mode==='prepend'&&turn%2===0){
   const id='incoming-'+turn
   add(task(id,{place:{name:id,x:0,z:0}}))
   state.tasks.at(-1).stage='Blocked'
   run('recover',{})
  }
  if(mode==='retry'&&turn===1)add(task('release-retry'))
  if(pressure){
   const edge='follow-'+turn
   add(task('release-'+turn),task(edge),task('sector-more-'+turn,{deps:[edge]}),task('qa-new-'+turn,{role:'review'}))
  }
  const [offer]=run('offers',{slots:pressure?8:1})
  if(!offer){assert.ok(first.size>=44);break}
  const id=offer.id
  const [job]=run('claim',{id})
  if(pressure){
   assert.equal(lane(state.tasks.find(t=>t.id===id)),'repair')
   run('submit',{...ongoing,stage:'Done',summary:'Checked'})
   const [review]=run('offers',{})
   assert.equal(lane(state.tasks.find(t=>t.id===review.id)),'audit')
   ongoing=run('claim',{id:review.id})[0]
   audits++
  }
  if(!first.has(id))first.set(id,turn)
  if(id==='release-retry')run('release',job)
  else run('submit',{...job,stage:'Done',summary:'Checked'})
 }
 const wait=rank=>first.get(original(rank))??Infinity
 return {release:wait(39),edges:ranks.map(wait),worst:Math.max(...Array.from({length:44},(_,i)=>wait(i+1))),audits}
}

test('a half-rate stream of appended work must not keep a failed check waiting at turn 60',()=>{
 const result=drain('append',60)
 assert.ok(result.release<=3,'failed check selected on turn '+result.release)
})
for(const mode of ['prepend','append','retry','audit'])test('bounded repair turns with '+mode,t=>{
 const result=drain(mode)
 t.diagnostic(JSON.stringify(result,(_,v)=>v===Infinity?'>132':v))
 assert.ok(result.release<=3)
 assert.ok(Math.max(...result.edges)<=9)
 assert.ok(result.worst<=132)
 if(mode==='audit')assert.equal(result.audits,132)
})

test('an unmarked legacy failure still drains ahead of later ordinary arrivals',t=>{
 const result=drain('append',60,false)
 t.diagnostic(JSON.stringify(result,(_,v)=>v===Infinity?'>60':v))
 assert.ok(result.release<=44)
 assert.equal(result.worst,44)
})

test('mixed insertion, repeated polls, retries and community activity preserve host order',()=>{
 const state={tasks:[],history:[]}
 const run=(op,data={})=>apply(state,op,{worker:'local',...data},true,1)
 run('add',{tasks:[
  task('follow-old',{model:'opus'}),task('source',{place:{name:'example',x:0,z:0}}),
  task('fix-check',{releaseBlocker:true}),task('fix-edge',{model:'fable'}),
  task('sector-wait',{deps:['fix-edge']}),task('release-guest',{pool:'community'}),
  task('release-ineligible',{model:'neon'}),task('guest-wait',{pool:'community',deps:['follow-old']})
 ]})
 state.tasks.find(t=>t.id==='source').stage='Blocked'
 run('recover')
 run('add',{tasks:[task('follow-new'),task('release-next')]})
 const ids=()=>offers(board(state),true,8).map(t=>t.id)
 const expected=['fix-check','fix-edge','follow-old','release-next','fix-source-1','follow-new']
 assert.deepEqual(ids(),expected)
 assert.deepEqual(ids(),expected)
 const [guest]=apply(state,'claim',{worker:'guest',id:'release-guest'},false,1)
 assert.ok(guest)
 assert.deepEqual(ids(),expected)
 const [job]=run('claim',{id:'fix-check'})
 run('release',job)
 assert.deepEqual(ids(),['fix-edge','follow-old','release-next','fix-source-1','follow-new','fix-check'])
})

test('a recovered failure inherits release priority and an expired repair rejoins at the back',()=>{
 const state={tasks:[],history:[]}
 const run=(op,data={},now=0)=>apply(state,op,{worker:'local',...data},true,now)
 run('add',{tasks:[
  task('follow-first'),task('follow-second'),
  task('surface',{releaseBlocker:true,place:{name:'surface',x:1,z:2}})
 ]})
 state.tasks.at(-1).stage='Blocked'
 run('recover')
 assert.equal(run('offers')[0].id,'fix-surface-1')
 run('claim',{id:'follow-first'})
 const ids=run('offers',{},leaseMs).map(t=>t.id)
 assert.deepEqual(ids,['follow-second','fix-surface-1','follow-first'])
})

test('new ordinary repairs get every third start even when both priority classes retry forever',()=>{
 for(const phase of [0,1,2]){
  const state={tasks:[],history:[],repairTurn:phase}
  const run=(op,data={})=>apply(state,op,{worker:'local',slots:1,...data},true,1)
  const ordinary=Array.from({length:44},(_,i)=>task('follow-arrival-'+i))
  run('add',{tasks:ordinary})
  run('add',{tasks:[task('release-loop'),task('fix-loop'),task('sector-held',{deps:['fix-loop']})]})
  let served=0
  for(let turn=1;turn<=132;turn++){
   const [{id}]=run('offers')
   const [job]=run('claim',{id})
   if(id.endsWith('-loop'))run('release',job)
   else{
    assert.equal(id,ordinary[served++].id)
    assert.equal(turn,3*served-phase)
    run('submit',{...job,stage:'Done',summary:'Checked'})
   }
  }
  assert.equal(served,44)
 }
})
