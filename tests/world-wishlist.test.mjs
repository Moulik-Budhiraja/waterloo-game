import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,board} from '../tools/world/queue.mjs'
import {load,validate,plan,stages,tasks,builder,lift,share,room} from '../tools/world/wishlist.mjs'
import {lint,milestones} from '../tools/world/spec.mjs'
import {lane,offers} from '../tools/world/t3.mjs'
import {spec} from './spec-fixture.mjs'

const item=(id,deps=[],more={})=>({id,title:'Item '+id,kind:'asset',basis:'place',tier:0,deps,want:'Something players can see everywhere in Waterloo.',...more})
const world=()=>({tasks:[],history:[],world:{head:'a'.repeat(40),tail:[]}})
const sha=n=>String(n).repeat(40).slice(0,40)
// Run the planner's stage step, as the host does every few minutes.
const advance=(s,items)=>{const {add}=stages(items,s.tasks,()=>spec(1));if(add.length)apply(s,'add',{tasks:add},true)}
const proof='Compared with https://example.org/reference.jpg from the same angle, and the shapes match.'

// Claim one task by id and return the job.
function claim(s,id,{admin=true,actor,worker='w'}={}){
 const [job]=apply(s,'claim',{worker,protocol:1,id},admin,Date.now(),actor)
 assert.ok(job,'expected to claim '+id)
 return job
}
function build(s,job,head,{admin=true,actor,stage='Done',views=true}={}){
 const t=s.tasks.find(t=>t.id===job.id)
 if(views){t.demo='/demo/'+job.id+'/a.jpg';t.context='/demo/'+job.id+'/b.jpg'}
 t.lease.upload={base:job.base,head,key:'k'+head,received:1,count:1}
 const result=apply(s,'submit',{...job,head,stage,summary:'Built it. '+proof},admin,Date.now(),actor)
 s.world.head=head
 return result
}
const extra=s=>s.tasks.filter(t=>!t.item).map(t=>t.id)
test('every wishlist file is valid',()=>{
 const items=load()
 assert.ok(items.length>=20)
 assert.deepEqual(validate(items),[])
})
test('validation rejects broken items',()=>{
 const broken=[
  [item('a'),{...item('a'),file:'other.json'}],
  [item('a',['missing'])],
  [item('a',['b']),item('b',[],{tier:2})],
  [item('a',['b']),item('b',['a'])],
  [item('A b')],
  [item('a',[],{kind:'building'})],
  [item('a',[],{want:'short'})],
  [item('a',[],{refs:['http://insecure.example']})]
 ]
 for(const rows of broken)assert.ok(validate(rows).length,JSON.stringify(rows))
 assert.deepEqual(validate([item('a'),item('b',['a'],{tier:1})]),[])
})
test('lifting tiers moves dependents after their dependencies',()=>{
 const rows=[item('a',['c'],{tier:1}),item('b',['a'],{tier:1}),item('c',[],{tier:3}),item('d',[],{tier:2})]
 assert.ok(validate(rows).length)
 assert.deepEqual(lift(rows).sort(),['a','b'])
 assert.deepEqual(rows.map(t=>t.tier),[3,3,3,2])
 assert.deepEqual(validate(rows),[])
})
test('the planner adds items in tier order and keeps a bounded number open',()=>{
 const items=[item('late',['base'],{tier:2}),item('base'),item('mid',['base'],{tier:1}),item('side')]
 const first=plan(items,[],3)
 assert.deepEqual(first.filter(t=>t.step==='spec').map(t=>t.item),['base','side','mid'])
 assert.ok(first.every(t=>t.step==='spec'))
 assert.deepEqual(first.find(t=>t.id==='spec-mid').deps,[])
 assert.deepEqual(plan(items,first,3),[])
 first.push({id:'build-base',stage:'Done'})
 assert.deepEqual(plan(items,first,3).map(t=>t.id),['spec-late'])
 assert.equal(room,400)
 assert.equal(plan(Array.from({length:room+5},(_,i)=>item('n'+i)),[]).length,room)
 assert.equal(builder('asset'),'astra');assert.equal(builder('mechanic'),'astra');assert.equal(tasks(items[0])[0].model,'astra')
 for(const t of tasks(item('x')))assert.equal(lane(t),'new')
})
test('the spec check accepts a complete spec and names what is missing',()=>{
 assert.deepEqual(lint(spec(3)),[])
 assert.equal(milestones(spec(3)).length,3)
 assert.match(lint(spec(1).replace('## Coverage','## Where')).join(' '),/Missing sections: Coverage/)
 assert.match(lint(spec(1).replace('30 m spacing','spacing TBD')).join(' '),/open values/)
 assert.match(lint(spec(1).replace(/## Art direction\n.*\n/,'')).join(' '),/Art direction/)
 assert.deepEqual(lint(spec(1).replace(/## Art direction\n.*\n/,''),{visible:false}),[])
 assert.match(lint(spec(13)).join(' '),/one to twelve/)
 assert.match(lint(spec(2).replace('2. Milestone 2:','2. Later:')).join(' '),/milestone 2/)
 assert.match(lint('# Short\n## Summary\nToo short.').join(' '),/at least 1,500/)
})
test('an accepted spec adds its milestones and final build together',()=>{
 const items=[item('base'),item('lights',['base'],{tier:1})]
 const rows=plan(items,[]).map(t=>({...t,stage:'Pending'}))
 const read=id=>id==='lights'?spec(3):spec(1)
 rows.find(t=>t.id==='spec-lights').stage='Done'
 assert.deepEqual(stages(items,rows,read),{add:[],depends:[]},'waits for the dependency build to exist')
 rows.find(t=>t.id==='spec-base').stage='Done'
 assert.deepEqual(stages(items,rows,()=>undefined),{add:[],depends:[]},'waits for the spec to sync')
 const {add,depends}=stages(items,rows,read)
 assert.deepEqual(add.map(t=>[t.id,t.deps]),[
  ['build-base',['spec-base']],
  ['build-lights-m1',['spec-lights','build-base']],
  ['build-lights-m2',['spec-lights','build-lights-m1']],
  ['build-lights',['spec-lights','build-base','build-lights-m2']]])
 assert.ok(add.every(t=>t.model==='astra'))
 assert.ok(add.filter(t=>t.id.includes('-m')).every(t=>t.milestone))
 assert.deepEqual(depends,[])
 assert.deepEqual(stages(items,[...rows,...add],read),{add:[],depends:[]})
})
test('an item posted with its build before the spec still gets its milestones',()=>{
 const items=[item('base'),item('lights',['base'],{tier:1})]
 const rows=[...plan(items,[]),{id:'build-base',stage:'Pending',deps:['spec-base']},{id:'build-lights',stage:'Pending',deps:['spec-lights','build-base']}].map(t=>({stage:'Pending',...t}))
 rows.find(t=>t.id==='spec-lights').stage='Done'
 const {add,depends}=stages(items,rows,id=>id==='lights'?spec(3):undefined)
 assert.deepEqual(add.map(t=>[t.id,t.deps]),[['build-lights-m1',['spec-lights','build-base']],['build-lights-m2',['spec-lights','build-lights-m1']]])
 assert.deepEqual(depends,[{id:'build-lights',deps:['spec-lights','build-base','build-lights-m2']}])
 assert.deepEqual(stages(items,rows,()=>spec(1)),{add:[],depends:[]})
 rows.find(t=>t.id==='build-lights').deps.push('gate-wishlist-builds')
 assert.deepEqual(stages(items,rows,()=>spec(1)).depends,[{id:'build-lights',deps:['spec-lights','build-base']}],'a one-milestone item drops the gate')
})
test('a submitted build is final and releases the next build without any review',()=>{
 const s=world()
 const items=[item('base'),item('next',['base'],{tier:1})]
 apply(s,'add',{tasks:plan(items,[])},true)
 const curator=claim(s,'spec-base')
 assert.match(curator.instructions,/design\/guides\/curator\.md/)
 assert.equal(curator.step,'spec')
 apply(s,'submit',{...curator,stage:'Done',summary:'Wrote design/specs/base.md with one milestone.'},true)
 advance(s,items)
 const job=claim(s,'build-base')
 assert.equal(job.model,'astra');assert.equal(job.step,'build')
 assert.match(job.instructions,/design\/guides\/builder\.md/)
 assert.deepEqual(build(s,job,sha(2)),{stage:'Done',synced:true,revision:sha(2)})
 assert.deepEqual(extra(s),[],'no review, repair or follow-up task exists')
 apply(s,'submit',{...claim(s,'spec-next'),stage:'Done',summary:'Wrote design/specs/next.md.'},true)
 advance(s,items)
 assert.equal(board(s).tasks.find(t=>t.id==='build-next').ready,true)
 // A builder used to the old flow may still submit In review.
 build(s,claim(s,'build-next'),sha(3),{stage:'In review'})
 assert.equal(s.tasks.find(t=>t.id==='build-next').stage,'Done')
 assert.deepEqual(extra(s),[])
 assert.equal(board(s).progress.finished,2)
 assert.equal(board(s).progress.specced,2)
})
test('a contributor build is final too, and a visible build still needs both views and a reference',()=>{
 const s=world()
 s.roster={keys:[],until:Infinity}
 apply(s,'add',{tasks:plan([item('base')],[])},true)
 apply(s,'submit',{...claim(s,'spec-base',{admin:false,actor:7}),stage:'Done',summary:'Spec written.'},false,Date.now(),7)
 advance(s,[item('base')])
 const job=claim(s,'build-base',{admin:false,actor:7})
 assert.throws(()=>build(s,job,sha(2),{admin:false,actor:7,views:false}),/demo photograph/)
 assert.throws(()=>apply(s,'submit',{...job,stage:'Done',summary:'Built it without a reference link at all.'},false,Date.now(),7))
 build(s,job,sha(2),{admin:false,actor:7})
 assert.equal(s.tasks.find(t=>t.id==='build-base').stage,'Done')
 assert.deepEqual(extra(s),[])
})
test('a blocked build holds its dependents and recovery leaves wishlist work alone',()=>{
 const s=world()
 const items=[item('base',[],{kind:'system'}),item('next',['base'],{tier:1,kind:'system'})]
 apply(s,'add',{tasks:plan(items,[])},true)
 for(const id of ['spec-base','spec-next'])apply(s,'submit',{...claim(s,id),stage:'Done',summary:'Spec written.'},true)
 advance(s,items)
 const job=claim(s,'build-base')
 assert.equal(job.model,'astra')
 apply(s,'submit',{...job,stage:'Blocked',summary:'The save store from save-state is missing.'},true)
 assert.equal(board(s).tasks.find(t=>t.id==='build-next').held,true)
 apply(s,'recover',{},true)
 assert.deepEqual(extra(s),[])
 assert.equal(s.tasks.find(t=>t.id==='build-base').stage,'Blocked')
})
test('legacy tasks can be retired without touching running or wishlist work',()=>{
 const s=world()
 apply(s,'add',{tasks:[{id:'old',title:'Old',role:'build',instructions:'Fix a curb',place:{name:'Gate',x:1,z:2}},{id:'busy',title:'Busy',role:'test',instructions:'Run'},...plan([item('base')],[])]},true)
 claim(s,'busy')
 assert.throws(()=>apply(s,'retire',{ids:['busy'],summary:'Replaced by the wishlist.'},true))
 assert.throws(()=>apply(s,'retire',{ids:['spec-base'],summary:'Replaced by the wishlist.'},true))
 assert.throws(()=>apply(s,'retire',{ids:['old'],summary:'Replaced by the wishlist.'},false))
 apply(s,'retire',{ids:['old'],summary:'Replaced by the wishlist.'},true)
 assert.equal(board(s).tasks.find(t=>t.id==='old').archived,true)
 apply(s,'recover',{},true)
 assert.ok(!s.tasks.some(t=>t.id.startsWith('fix-')))
})
test('Ralph starts ready builds before more specs',()=>{
 const items=[item('base'),item('other')]
 const rows=[...plan(items,[]),{id:'build-base',item:'base',step:'build',role:'build',model:'astra',pool:'any',deps:['spec-base']}]
 const tasks=rows.map(t=>({stage:'Pending',ready:true,...t}))
 tasks.find(t=>t.id==='spec-base').stage='Done';tasks.find(t=>t.id==='spec-base').ready=false
 assert.deepEqual(offers({tasks,hostLimit:10},true,1).map(t=>t.id),['build-base'])
})
test('every spec and every build that is mostly code is open to Astra or Opus, and only Astra builds assets and landmarks',()=>{
 for(const kind of ['system','activity','ui','mechanic','tech','asset','landmark']){
  const coded=!['asset','landmark'].includes(kind),items=[item('x',[],{kind})]
  const rows=plan(items,[])
  const {add}=stages(items,[{...rows[0],stage:'Done'}],()=>spec(2))
  assert.equal(add.length,2)
  for(const t of [...rows,...add]){
   assert.equal(t.model,'astra')
   assert.deepEqual(t.models,t.step==='spec'||coded?['astra','opus']:undefined,kind+' '+t.id)
  }
 }
})
test('a worker that asks for Opus gets only work open to Opus, and the board records Opus',()=>{
 const s=world(),items=[item('model'),item('ui',[],{kind:'ui'})]
 apply(s,'add',{tasks:plan(items.slice(0,1),[])},true)
 apply(s,'submit',{...claim(s,'spec-model'),stage:'Done',summary:'Spec written.'},true)
 advance(s,items.slice(0,1))
 apply(s,'add',{tasks:plan(items.slice(1),[])},true)
 const row=()=>s.tasks.find(t=>t.id==='spec-ui')
 assert.equal(row().owner,'Astra 6.3 or Opus 5.6 · High')
 for(const admin of [true,false]){
  const offer=models=>apply(s,'offers',{worker:'w',models},admin)
  assert.deepEqual(offer(['opus']),[{id:'spec-ui',target:{providerInstanceId:'claudeAgent',model:'claude-opus-5-6',options:{effort:'high'}}}])
  assert.deepEqual(offer().map(t=>t.target.model),['gpt-6.3-astra','gpt-6.3-astra'])
  assert.deepEqual(offer(['fable']),[])
 }
 const take=(id,models)=>apply(s,'claim',{worker:'w',protocol:1,id,models},true)
 assert.deepEqual(take('build-model',['opus']),[])
 const [job]=take('spec-ui',['opus'])
 assert.equal(job.model,'opus');assert.equal(row().owner,'Opus 5.6 · High')
 // A released task is open to both again.
 apply(s,'release',job,true)
 assert.equal(row().model,'astra');assert.equal(row().owner,'Astra 6.3 or Opus 5.6 · High')
 assert.equal(take('spec-ui')[0].model,'astra')
})
test('the planner opens tasks already on the board to both models once',()=>{
 const s=world(),items=[item('sim',[],{kind:'system'}),item('busy',[],{kind:'tech'}),item('done'),item('model')]
 apply(s,'add',{tasks:plan(items,[]).map(({models,...t})=>t)},true)
 apply(s,'submit',{...claim(s,'spec-done'),stage:'Done',summary:'Spec written.'},true)
 advance(s,items)
 const ids=share(items,s.tasks)
 assert.deepEqual(ids,['spec-sim','spec-busy','spec-model'],'the asset build stays with Astra')
 claim(s,'spec-busy')
 const models=['astra','opus']
 assert.throws(()=>apply(s,'models',{ids,models},false),/Maintainer/)
 assert.throws(()=>apply(s,'models',{ids:['spec-sim'],models:['astra']},true))
 assert.throws(()=>apply(s,'models',{ids:['spec-sim'],models:['astra','neon']},true))
 assert.equal(s.tasks.find(t=>t.id==='spec-sim').models,undefined)
 assert.deepEqual(apply(s,'models',{ids,models},true),{models:['spec-sim','spec-model']})
 assert.equal(s.tasks.find(t=>t.id==='spec-busy').models,undefined)
 assert.deepEqual(share(items,s.tasks),[])
})
