import assert from 'node:assert/strict'
import test from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import {changeQueue} from '../tools/world/storage.mjs'
import {apply,board} from '../tools/world/queue.mjs'
import {lane,offers} from '../tools/world/t3.mjs'
import {expand,perimeter} from '../tools/world/frontier.mjs'

const rows=(name,n,fields={})=>Array.from({length:n},(_,i)=>({id:name+i,role:'build',ready:true,model:'astra',pool:'any',...fields}))
const choose=(tasks,n=8)=>offers({tasks,hostLimit:8},true,n).map(o=>tasks.find(t=>t.id===o.id))
test('half of eight slots go to new work under continuous repair and audit pressure',()=>{
 const work=[...rows('fix-',20),...rows('qa-',20,{checks:'source'}),...rows('reach-',8),...rows('new-',8)]
 const lanes=choose(work).map(lane)
 assert.deepEqual(lanes.sort(),['audit','audit','expand','expand','expand','new','repair','repair'])
 const running={stage:'Running',ready:false}
 const active=[...rows('fix-old-',7,running),...rows('reach-guest-',5,{...running,owner:'Astra · Community'})]
 for(let i=0;i<4;i++){
  const [next]=choose([...active,...work],1)
  assert.ok(['expand','new'].includes(lane(next)))
  Object.assign(next,running)
  active.shift()
 }
 assert.equal(lane(choose([...active,...work],1)[0]),'audit')
 assert.equal(choose(rows('fix-',20)).length,8)
 assert.equal(choose(rows('reach-',20)).length,8)
})
test('submitted construction frees planning capacity without accepting a block',()=>{
 const blocks=Array.from({length:15},(_,i)=>({id:i,p:[[i*200,0],[i*200+1,0],[i*200,1]]}))
 const batch=expand([],blocks)
 assert.equal(batch.length,20)
 assert.deepEqual(expand(batch,blocks),[])
 for(const t of batch)if(t.id.endsWith('-model'))t.revision='submitted'
 const second=expand(batch,blocks)
 assert.equal(second.length,20)
 assert.deepEqual(expand([...batch,...second],blocks),[])
 const road=perimeter([])
 assert.equal(road.length,4)
 assert.equal(perimeter(road).length,0)
 road[0].stage='Done'
 assert.equal(perimeter(road).length,1)
})
test('a high effort host pass accepts the latest synced visual change exactly once',()=>{
 const state={tasks:[],history:[],world:{head:'a'.repeat(40),tail:[]}}
 const run=(op,payload,at=5)=>apply(state,op,payload,true,at)
 run('add',{tasks:[{id:'test',role:'build',instructions:'do the work',title:'Test'},{id:'next',role:'test',instructions:'test',title:'Next',deps:['test']}]})
 const [job]=run('claim',{worker:'worker',protocol:1})
 const source=state.tasks[0]
 source.demo='/demo/a';source.context='/demo/b'
 const head='b'.repeat(40)
 source.lease.upload={base:job.base,head,key:'key',received:1,count:1}
 const summary='Both views show the handrail joining the post at the measured height in https://example.org/photo.'
 run('submit',{...job,head,stage:'In review',summary})
 const [review]=run('claim',{worker:'reviewer',protocol:1})
 assert.equal(review.inputs[0].result,summary)
 assert.equal(review.inputs[0].revision,head)
 assert.throws(()=>run('submit',{...review,stage:'Done',summary:'ok'}))
 assert.equal(source.stage,'In review')
 run('submit',{...review,stage:'Done',summary:summary+'\nFollow-up: Existing step at the library west gate.'})
 assert.equal(source.stage,'Done')
 assert.equal(board(state,6).tasks.find(t=>t.id==='next').ready,true)
 assert.equal(board(state,6).progress.hour,1)
 assert.equal(board(state,3600005).progress.hour,0)
 assert.equal(board(state,6).progress.built,1)
 assert.ok(state.tasks.some(t=>t.id.startsWith('follow-')&&t.stage==='Pending'))
})
test('the original SQLite row can grow and shrink across Unicode page boundaries',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec('CREATE TABLE queue(id INTEGER PRIMARY KEY,value TEXT NOT NULL)')
 db.prepare('INSERT INTO queue VALUES (1,?)').run('{"data":"old"}')
 const sql={exec:(query,...args)=>({toArray:()=>db.prepare(query).all(...args)})}
 const run=(query,...args)=>query.startsWith('SELECT')?sql.exec(query,...args):db.prepare(query).run(...args)
 const large='a'.repeat(255990)+'🌳'+'b'.repeat(2200000)
 const change=fn=>changeQueue({exec:run},fn)
 change(s=>{assert.equal(s.data,'old');s.data=large})
 change(s=>{assert.equal(s.data,large);s.data='short'})
 assert.equal(change(s=>s.data),'short')
 assert.equal(db.prepare('SELECT count(*) AS n FROM queue').get().n,1)
 db.close()
})

test('perimeter crews keep building while the previous batch is reviewed',()=>{
 const first=perimeter([]).map(t=>({...t,stage:'In review',revision:'built'}))
 const second=perimeter(first)
 assert.equal(second.length,4)
 const all=[...first,...second]
 for(const [i,a] of all.entries())for(const b of all.slice(i+1)){
  assert.ok(Math.hypot(a.place.x-b.place.x,a.place.z-b.place.z)>=50)
 }
 for(const t of second)Object.assign(t,{revision:'built',stage:'In review'})
 assert.deepEqual(perimeter(all),[])
 first[1].stage='Done'
 assert.equal(perimeter(all).length,1)
})
