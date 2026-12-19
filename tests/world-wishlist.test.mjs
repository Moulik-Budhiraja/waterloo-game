import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,board} from '../tools/world/queue.mjs'
import {load,validate,plan,stages,tasks,builder} from '../tools/world/wishlist.mjs'
import {lint,milestones} from '../tools/world/spec.mjs'
import {lane} from '../tools/world/t3.mjs'
import {spec} from './spec-fixture.mjs'

const item=(id,deps=[],more={})=>({id,title:'Item '+id,kind:'asset',basis:'place',tier:0,deps,want:'Something players can see everywhere in Waterloo.',...more})
const world=()=>({tasks:[],history:[],world:{head:'a'.repeat(40),tail:[]}})
const sha=n=>String(n).repeat(40).slice(0,40)
const proof='Compared with https://example.org/reference.jpg from the same angle, and the shapes match.'

// Claim one task by id and return the job.
function claim(s,id,{admin=true,actor,worker='w'}={}){
 const [job]=apply(s,'claim',{worker,protocol:1,id},admin,Date.now(),actor)
 assert.ok(job,'expected to claim '+id)
 return job
}
function build(s,job,head,{admin=true,actor}={}){
 const t=s.tasks.find(t=>t.id===job.id)
 t.demo='/demo/'+job.id+'/a.jpg';t.context='/demo/'+job.id+'/b.jpg'
 t.lease.upload={base:job.base,head,key:'k'+head,received:1,count:1}
 apply(s,'submit',{...job,head,stage:'In review',summary:'Built it. '+proof},admin,Date.now(),actor)
 s.world.head=head
}
const judge=s=>s.tasks.find(t=>t.step==='judge'&&t.stage==='Pending')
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
test('the planner adds items in tier order and keeps a bounded number open',()=>{
 const items=[item('late',['base'],{tier:2}),item('base'),item('mid',['base'],{tier:1}),item('side')]
 const first=plan(items,[],3)
 assert.deepEqual(first.filter(t=>t.step==='spec').map(t=>t.item),['base','side','mid'])
 assert.deepEqual(first.find(t=>t.id==='build-mid').deps,['spec-mid','build-base'])
 assert.deepEqual(first.find(t=>t.id==='spec-mid').deps,['spec-base'])
 assert.deepEqual(plan(items,first,3),[])
 first.find(t=>t.id==='build-base').stage='Done'
 assert.deepEqual(plan(items,first,3).map(t=>t.id),['spec-late','build-late'])
 assert.equal(builder('asset'),'fable');assert.equal(builder('system'),'astra');assert.equal(builder('mechanic'),'opus')
 for(const t of tasks(item('x')))assert.equal(lane(t),'new')
})
test('the spec check accepts a complete spec and names what is missing',()=>{
 assert.deepEqual(lint(spec(3)),[])
 assert.equal(milestones(spec(3)).length,3)
 assert.match(lint(spec(1).replace('## Coverage','## Where')).join(' '),/Missing sections: Coverage/)
 assert.match(lint(spec(1).replace('30 m spacing','spacing TBD')).join(' '),/open values/)
 assert.match(lint(spec(1).replace(/## Art direction\n.*\n/,'')).join(' '),/Art direction/)
 assert.deepEqual(lint(spec(1).replace(/## Art direction\n.*\n/,''),{visible:false}),[])
 assert.match(lint(spec(9)).join(' '),/one to eight/)
 assert.match(lint(spec(2).replace('2. Milestone 2:','2. Later:')).join(' '),/milestone 2/)
 assert.match(lint('# Short\n## Summary\nToo short.').join(' '),/at least 1,000/)
})
test('an accepted spec with several milestones adds a chain before the final build',()=>{
 const items=[item('base'),item('lights',['base'],{tier:1})]
 const rows=plan(items,[]).map(t=>({...t,stage:'Pending'}))
 rows.find(t=>t.id==='spec-lights').stage='Done'
 const {add,depends}=stages(items,rows,id=>id==='lights'?spec(3):undefined)
 assert.deepEqual(add.map(t=>[t.id,t.deps]),[['build-lights-m1',['spec-lights','build-base']],['build-lights-m2',['spec-lights','build-lights-m1']]])
 assert.ok(add.every(t=>t.milestone&&t.model==='fable'))
 assert.deepEqual(depends,[{id:'build-lights',deps:['spec-lights','build-base','build-lights-m2']}])
 assert.deepEqual(stages(items,[...rows,...add],()=>spec(3)).add,[])
 assert.deepEqual(stages(items,rows,()=>spec(1)),{add:[],depends:[]})
})
test('a passing judge from the other provider accepts the build and releases dependents',()=>{
 const s=world()
 apply(s,'add',{tasks:plan([item('base'),item('next',['base'],{tier:1})],[])},true)
 const curator=claim(s,'spec-base')
 assert.match(curator.instructions,/design\/guides\/curator\.md/)
 assert.equal(curator.step,'spec')
 apply(s,'submit',{...curator,stage:'Done',summary:'Wrote design/specs/base.md with one milestone.'},true)
 const job=claim(s,'build-base')
 assert.equal(job.model,'fable')
 build(s,job,sha(2))
 const j=judge(s)
 assert.equal(j.model,'astra');assert.equal(j.level,'high');assert.equal(j.pool,'any');assert.equal(j.item,'base')
 assert.match(j.instructions,/design\/guides\/judge\.md/);assert.match(j.instructions,new RegExp(sha(2)))
 const review=claim(s,j.id)
 assert.equal(review.inputs[0].result,undefined,'judges never see the builder report')
 assert.equal(review.inputs[0].revision,sha(2))
 apply(s,'submit',{...review,base:s.world.head,stage:'Done',summary:'Scores: look 4, feel 4, spec 5\n'+proof+'\nFollow-up: An old curb at the east gate.'},true)
 assert.equal(s.tasks.find(t=>t.id==='build-base').stage,'Done')
 assert.ok(!s.tasks.some(t=>t.id.startsWith('follow-')),'judges never create follow-up tasks')
 assert.equal(board(s).tasks.find(t=>t.id==='build-next').waiting.length,1)
 assert.equal(board(s).progress.finished,1)
})
test('a failed judgement restarts the same build and three failures return the spec',()=>{
 const s=world()
 apply(s,'add',{tasks:plan([item('base',[],{kind:'system'})],[])},true)
 apply(s,'submit',{...claim(s,'spec-base'),stage:'Done',summary:'Spec written.'},true)
 for(let attempt=1;attempt<=3;attempt++){
  const job=claim(s,'build-base')
  assert.equal(job.attempt,attempt)
  if(attempt>1)assert.match(job.instructions,new RegExp('Finding '+(attempt-1)))
  build(s,job,sha(attempt+1))
  const j=judge(s)
  assert.equal(j.model,'opus')
  apply(s,'submit',{...claim(s,j.id),base:s.world.head,stage:'Blocked',summary:'Finding '+attempt+': the pole floats 0.3 m above the curb at 10 m east.'},true)
  assert.equal(board(s).tasks.find(t=>t.id===j.id).archived,true)
 }
 const rows=new Map(s.tasks.map(t=>[t.id,t]))
 assert.equal(rows.get('spec-base').stage,'Pending')
 assert.match(rows.get('spec-base').instructions,/Finding 1[\s\S]*Finding 3/)
 assert.equal(rows.get('build-base').stage,'Pending')
 assert.equal(rows.get('build-base').attempt,1)
 assert.equal(board(s).tasks.find(t=>t.id==='build-base').ready,false)
 assert.ok(!s.tasks.some(t=>t.id.startsWith('fix-')))
 apply(s,'recover',{},true)
 assert.ok(!s.tasks.some(t=>t.id.startsWith('fix-')),'recovery leaves wishlist items alone')
})
test('a contributor never judges their own build',()=>{
 const s=world()
 apply(s,'add',{tasks:plan([item('base')],[])},true)
 s.roster={keys:[],until:Infinity}
 apply(s,'submit',{...claim(s,'spec-base'),stage:'Done',summary:'Spec written.'},true)
 const job=claim(s,'build-base',{admin:false,actor:7})
 build(s,job,sha(2),{admin:false,actor:7})
 const j=judge(s)
 assert.deepEqual(apply(s,'claim',{worker:'w',protocol:1,id:j.id},false,Date.now(),7),[])
 assert.equal(claim(s,j.id,{admin:false,actor:8}).id,j.id)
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
