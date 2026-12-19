import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,board} from '../tools/world/queue.mjs'
import {lane} from '../tools/world/t3.mjs'

const task=(id,fields={})=>({id,title:id,instructions:'Check '+id,role:'test',...fields})
function fixture(repairTurn=0){
 const state={tasks:[],history:[],repairTurn}
 const run=(op,data={})=>apply(state,op,{worker:'fixture',...data},true,1)
 const add=(...tasks)=>run('add',{tasks})
 const row=id=>state.tasks.find(t=>t.id===id)
 const picks=(slots=1)=>run('offers',{slots}).map(t=>t.id)
 const start=id=>run('claim',{id})[0]
 const finish=(job,stage='Done')=>run('submit',{...job,stage,summary:'Fixture result'})
 // Seed only the failed work. Recovery must discover the named repairs
 // and create the final fix itself, including both directions of each link.
 function block(root,depth,release=false){
  const ids=Array.from({length:depth},(_,i)=>root+'-repair'.repeat(i))
  add(...ids.map(id=>task(id,{place:{name:id,x:0,z:0},releaseBlocker:release&&id===root})))
  for(const id of ids)row(id).stage='Blocked'
  return 'fix-'+ids.at(-1)+'-1'
 }
 return {state,run,add,row,picks,start,finish,block}
}

const edges=[26,27,29]
function replay(depth,release){
 const {state,run,add,row,picks,start,finish,block}=fixture()
 const leaves=new Map()
 for(let rank=50;rank>=1;rank--){
  const root='edges-'+rank
  const nested=release?rank===39:edges.includes(rank)
  const leaf=block(root,nested?depth:1,release?nested:rank<=4)
  leaves.set(rank,leaf)
  if(!release&&nested)add(task('sector-'+rank,{deps:[root]}))
 }
 assert.deepEqual(run('recover').repairs,[...leaves.values()])
 if(!release){
  for(const rank of [30,31,32,41])add(task('sector-'+rank,{deps:[leaves.get(rank)]}))
  const snapshot=board(state)
  for(const rank of edges)assert.ok(snapshot.tasks.find(t=>t.id==='sector-'+rank).held)
 }
 // Restore legacy ordering after recovery. No tickets existed on this board.
 for(const id of leaves.values())delete row(id).repairTicket
 const order=[]
 for(let i=0;i<50;i++){
  const [id]=picks()
  assert.ok(id)
  order.push(id)
  finish(start(id))
 }
 assert.equal(state.repairTurn,50)
 assert.deepEqual(new Set(order),new Set(leaves.values()))
 return (release?[39]:edges).map(rank=>order.indexOf(leaves.get(rank))+1)
}

for(const depth of [1,2,3])test('50-repair recovery at depth '+depth,t=>{
 const starts=replay(depth,false)
 const [release]=replay(depth,true)
 t.diagnostic(JSON.stringify({depth,starts,release}))
 assert.deepEqual(starts,[2,5,8])
 assert.equal(release,1)
})

for(const phase of [0,1])test('only the current eligible fix inherits turn '+phase+' after recovery',()=>{
 const {state,run,add,row,picks,start,finish,block}=fixture(phase)
 add(task('follow-old'),task('fix-stale'),task('follow-next'),task('fix-sibling'),task('release-guest',{pool:'community'}))
 const leaf=block('edges',3,phase===0)
 if(phase===1)add(task('sector-check',{deps:['edges']}))
 row('fix-stale').fixes='edges'
 row('fix-sibling').fixes='edges-repair-repair'
 run('recover')
 assert.equal(row('edges').repair,'edges-repair')
 assert.equal(row('edges-repair').repair,'edges-repair-repair')
 assert.equal(row('edges-repair-repair').repair,leaf)
 assert.equal(row(leaf).fixes,'edges-repair-repair')
 assert.deepEqual(picks(8),[leaf,'follow-old','fix-stale','follow-next','fix-sibling'])
 for(const edits of [
  {edges:{repair:'missing'}},
  {'edges-repair':{fixes:'missing'}},
  {'edges-repair':{repair:'edges'},edges:{fixes:'edges-repair'}},
  {'edges-repair':{pool:'community'}},
  {[leaf]:{pool:'community'}}
 ]){
  const copy=structuredClone(state)
  for(const [id,fields] of Object.entries(edits))Object.assign(copy.tasks.find(t=>t.id===id),fields)
  assert.equal(apply(copy,'offers',{worker:'fixture',slots:1},true,1)[0].id,'follow-old',JSON.stringify(edits))
 }
 const active=start(leaf)
 // Consume the other two turns while the current fix is leased.
 for(const id of ['follow-old','fix-stale']){
  assert.deepEqual(picks(2),[id])
  finish(start(id))
 }
 assert.deepEqual(picks(8),['follow-next','fix-sibling'])
 finish(active,'Blocked')
 const ticket=row(leaf).repairTicket
 assert.deepEqual(run('recover').repairs,[])
 assert.equal(row(leaf).retry,1)
 assert.ok(row(leaf).repairTicket>ticket)
 assert.deepEqual(picks(),[leaf])
 finish(start(leaf),'Blocked')
 run('recover')
 assert.equal(row(leaf).stage,'Blocked')
 assert.deepEqual(picks(),['follow-next'])
})

test('recovered priorities share eight slots with audits and new work, then borrow unused slots',()=>{
 const {add,run,row,picks,block,start,finish,state}=fixture()
 const release=block('failed-check',2,true)
 const edge=block('edges',3)
 add(task('sector-check',{deps:['edges']}),task('fix-guest',{pool:'community'}))
 for(let i=0;i<8;i++)add(task('follow-'+i))
 run('recover')
 assert.deepEqual(picks(8),[release,edge,...Array.from({length:6},(_,i)=>'follow-'+i)])
 for(let i=0;i<8;i++)add(task('reach-'+i),task('new-'+i),task('qa-'+i,{role:'review'}))
 const batch=picks(8)
 assert.deepEqual(batch.map(id=>lane(row(id))).sort(),['audit','audit','expand','expand','expand','new','repair','repair'])
 assert.deepEqual(batch.filter(id=>lane(row(id))==='repair'),[release,edge])
 const jobs=batch.map(start)
 finish(jobs.find(job=>lane(row(job.id))==='audit'))
 assert.equal(lane(row(picks(8)[0])),'audit')
 assert.equal(state.repairTurn,2)
})

test('ordinary tickets drain every third start despite continuous nested arrivals',()=>{
 const {add,block,run,picks,start,finish}=fixture()
 const ordinary=Array.from({length:12},(_,i)=>'follow-'+i)
 add(...ordinary.map(id=>task(id)))
 for(const id of ordinary){
  const release=block('failed-'+id,2,true)
  const edge=block('edges-'+id,3)
  add(task('sector-'+id,{deps:['edges-'+id]}))
  run('recover')
  for(const expected of [release,edge,id]){
   assert.deepEqual(picks(),[expected])
   finish(start(expected))
  }
 }
})

test('a failed audit on a named repair creates the next prerequisite fix only once',()=>{
 const {add,row,run,picks,block}=fixture(1)
 add(task('follow-old'))
 const leaf=block('edges',2)
 add(task('sector-check',{deps:['edges']}),task('qa-failed',{role:'review'}))
 Object.assign(row('edges-repair'),{role:'build',stage:'In review',audit:'qa-failed'})
 Object.assign(row('qa-failed'),{stage:'Blocked',checks:'edges-repair'})
 assert.deepEqual(run('recover').repairs,[leaf])
 assert.deepEqual(run('recover').repairs,[])
 assert.deepEqual(picks(8),[leaf,'follow-old'])
})
