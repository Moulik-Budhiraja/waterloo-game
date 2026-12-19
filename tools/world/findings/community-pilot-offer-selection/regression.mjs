import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {apply,leaseMs} from '../../queue.mjs'

const row=(id,model='astra',pool='any',deps=[])=>({id,title:id,instructions:id,role:'test',model,pool,deps})
const ids=items=>items.map(x=>x.id)
const add=(s,...tasks)=>apply(s,'add',{tasks},true,0)
const empty=()=>({tasks:[],history:[],world:{head:'a'.repeat(40),tail:[]}})
const guest=(s,op,fields={},now=1,actor=1)=>apply(s,op,{worker:'w',machine:'one',protocol:1,...fields},false,now,actor)
const offers=(s,opts,now,actor)=>guest(s,'offers',opts,now,actor)
const take=(s,id,opts,now,actor)=>guest(s,'claim',{...opts,id},now,actor)
const bench='bench-fit',edge='paving-edge'
function pilot(s){
 add(s,row('bench','astra','host'),row('paired','opus','host'),
  {...row(bench,'astra','community',['bench']),role:'measure'},row(edge,'opus','community',['paired']),
  row('pilot-next','astra','host',[bench,edge]))
 for(const t of s.tasks)if(['bench','paired'].includes(t.id))t.stage='Done'
}
function cli(t){
 const home=mkdtempSync(join(tmpdir(),'offer-probe-')),key=join(home,'fixture')
 t.after(()=>rmSync(home,{recursive:true,force:true}))
 execFileSync('ssh-keygen',['-q','-t','ed25519','-N','','-f',key])
 return (models,slots,...args)=>{
  const env={HOME:home,PATH:process.env.PATH,WORLD_HOME:join(home,'claims'),WORLD_URL:'http://127.0.0.1:1',WORLD_SIGNING_KEY:key}
  if(models)env.WORLD_MODELS=models
  if(slots)env.WORLD_SLOTS=String(slots)
  const child=spawnSync(process.execPath,[...process.execArgv,'--import',new URL('wire.mjs',import.meta.url).href,
   fileURLToPath(new URL('../../cli.mjs',import.meta.url)),...args],{env,encoding:'utf8'})
  assert.equal(child.status,0,child.stderr)
  return {...JSON.parse(child.stderr.split('\n')[0]),result:JSON.parse(child.stdout)}
 }
}

test('signed CLI work and claim send the same explicit model and budget through the API',t=>{
 const run=cli(t)
 const work=run('opus',1,'work')
 const offered=run('opus',1,'claim',work.result[0].id)
 const claim=work.result[0].id===edge?offered:run('opus',1,'claim',edge)
 assert.equal(work.op,'offers')
 assert.equal(claim.op,'claim')
 assert.equal(claim.result.id,edge)
 assert.deepEqual(claim.body.models,['opus'])
 assert.equal(work.body.machine,claim.body.machine)
 assert.equal(work.body.slots,1)
 assert.equal(claim.body.slots,1)
 console.log('Opus wire:',work.body.models,ids(work.result),offered.result.id??'rejected',claim.body.models,claim.result.id)
 assert.equal(offered.result.id,work.result[0].id)
 assert.deepEqual(work.body.models,claim.body.models)
 assert.deepEqual(ids(work.result),[edge])
})
test('signed CLI preserves omitted filters, multiple models and manual-only Neon',t=>{
 const run=cli(t)
 const all=run(undefined,undefined,'work')
 assert.ok(!('models' in all.body||'slots' in all.body))
 assert.deepEqual(ids(all.result),['fix-a',edge])
 assert.deepEqual(run('opus,astra',4,'work').body.models,['opus','astra'])
 assert.deepEqual(run('neon',1,'work').result,[])
})

test('every offer can be claimed by ID on the same state and by the same actor and machine',()=>{
 const s=empty()
 add(s,row('fix-a'),row('fix-b'),row('manual','neon'),row('f','fable'),row('h','astra','host'))
 pilot(s)
 const supported=['opus','astra','fable','neon']
 const filters=Array.from({length:15},(_,i)=>supported.filter((_,bit)=>(i+1)&(1<<bit)))
 for(const slots of [1,4,undefined])for(const models of [...filters,undefined]){
  const opts={slots,models},list=offers(s,opts)
  const expected=['fix-a','fix-b','f',bench,edge].filter(id=>!models||models.includes(s.tasks.find(t=>t.id===id).model))
  assert.deepEqual(ids(list),expected.slice(0,slots??Infinity))
  assert.equal(new Set(ids(list)).size,list.length)
  const batch=structuredClone(s)
  for(const {id,target} of list){
   const model=s.tasks.find(t=>t.id===id).model
   assert.equal(target.model,{opus:'claude-opus-5-5',astra:'gpt-6.3-astra',fable:'claude-fable-5-2'}[model])
   assert.deepEqual(ids(take(structuredClone(s),id,opts)),[id])
   assert.deepEqual(ids(take(batch,id,opts)),[id])
  }
 }
})
test('manual-only offers are empty, unknown names fail closed and direct claims keep their rules',()=>{
 const s=empty()
 add(s,row('fix-a'),row('manual','neon'))
 pilot(s)
 assert.throws(()=>offers(s,{models:['unknown']}),{status:400})
 assert.deepEqual(take(s,edge,{slots:1,models:['astra']}),[])
 assert.deepEqual(ids(take(s,edge,{slots:1,models:['opus']})),[edge])
 assert.deepEqual(ids(take(s,'manual',{models:['neon']})),['manual'])
 assert.deepEqual(offers(s,{models:['neon']}),[])
})

// Use the real recovery path. The queue assigns repair tickets and prepends
// the new jobs to the board. A nonvisual synthetic job needs no media upload.
function inject(s,n){
 const jobs=Array.from({length:n},(_,i)=>{
  const id='seed-'+(s.tasks.length+i)
  return {...row(id,'astra','host'),place:{name:id,x:0,z:0}}
 })
 add(s,...jobs)
 for(const t of s.tasks.slice(-n))t.stage='Blocked'
 const {repairs}=apply(s,'recover',{},true,0)
 assert.equal(repairs.length,n)
 assert.deepEqual(ids(s.tasks.slice(0,n)),repairs)
 return repairs
}
function stress(slots,models,legacy=false,reverse=false){
 const s=empty(),opts={slots,models}
 inject(s,24)
 pilot(s)
 add(s,row('ordinary'))
 if(legacy)for(const t of s.tasks)delete t.communityTicket
 const starts=[]
 for(let round=0;round<30;round++){
  const list=offers(s,opts)
  assert.deepEqual(offers(s,opts),list)
  if(!list.length)break
  assert.equal(list.length,slots??27)
  const jobs=[]
  for(const {id} of reverse?list.toReversed():list){
   const [job]=take(s,id,opts)
   assert.ok(job,'Unclaimable '+id)
   jobs.push(job)
   starts.push(id)
  }
  assert.deepEqual(offers(s,opts),[])
  for(const job of jobs)guest(s,'submit',{...job,stage:'Done',summary:'Synthetic completion'})
  inject(s,jobs.length)
 }
 if(legacy)assert.equal(s.history.length,500)
 const first=id=>starts.includes(id)?starts.indexOf(id)+1:null
 const result=[first(bench),first(edge),first('ordinary')]
 console.log(JSON.stringify({slots:slots??"all",models,legacy,reverse,starts:starts.length,first:result}))
 return result
}
for(const slots of [1,4,8,undefined])test('continuous recovered repairs, slots '+(slots??'unlimited'),()=>{
 assert.deepEqual(stress(slots,undefined),[25,26,27])
})
test('legacy rows keep board order through history truncation',()=>{
 assert.deepEqual(stress(8,undefined,true),[25,26,27])
})
test('single-model contributors advance only compatible work',()=>{
 assert.deepEqual(stress(1,['astra']),[25,null,26])
})
test('Opus-only contributor skips all 24 Astra repairs',()=>{
 assert.deepEqual(stress(1,['opus']),[null,1,null])
})

test('competing machines see exclusive leases, same-machine capacity, expiry and stale starts',()=>{
 const s=empty()
 pilot(s)
 add(s,row('shared'),row('next'),row('another'),row('last'))
 const one={slots:1},two={slots:1,machine:'two'}
 const [a]=offers(s,one)
 assert.equal(a.id,bench)
 assert.equal(offers(s,two)[0].id,a.id)
 const [running]=take(s,a.id,one)
 assert.deepEqual(take(s,a.id,two),[])
 assert.deepEqual(offers(s,{...one,worker:'second-process'}),[])
 assert.equal(offers(s,{slots:4}).length,3)
 assert.equal(offers(s,one,1,2)[0].id,edge)
 assert.equal(offers(s,two)[0].id,edge)
 const [paving]=take(s,edge,two,10)
 assert.deepEqual(offers(s,two,11),[])
 assert.deepEqual(offers(s,one,leaseMs),[])
 const expired=offers(s,one,leaseMs+1)
 assert.equal(expired.length,1)
 assert.ok(!offers(s,{},leaseMs+1).some(o=>o.id===edge))
 const [again]=take(s,bench,one,leaseMs+1)
 assert.notEqual(again.token,running.token)
 assert.throws(()=>guest(s,'heartbeat',running,leaseMs+1),{status:409})
 assert.ok(guest(s,'heartbeat',paving,leaseMs+1).expires>leaseMs+1)
})
test('expired and released work moves behind waiting rows, polls do not move them',()=>{
 const s=empty()
 inject(s,1)
 pilot(s)
 const opts={slots:1}
 const [repair]=take(s,offers(s,opts)[0].id,opts)
 for(let i=0;i<5;i++)assert.deepEqual(ids(offers(s,opts,leaseMs+1)),[bench])
 const [job]=take(s,bench,opts,leaseMs+1)
 guest(s,'release',job,leaseMs+1)
 assert.deepEqual(ids(offers(s,{},leaseMs+1)),[edge,repair.id,bench])
})
test('a blocked dependency prevents offers and direct claims until accepted',()=>{
 const s=empty()
 pilot(s)
 s.tasks.find(t=>t.id==='paired').stage='Blocked'
 const opts={models:['opus'],slots:1}
 assert.deepEqual(offers(s,opts),[])
 assert.deepEqual(take(s,edge,opts),[])
 assert.equal(offers(s,{})[0].id,bench)
 apply(s,'review',{id:'paired',stage:'Done',summary:'Synthetic acceptance'},true,1)
 assert.deepEqual(ids(offers(s,opts)),[edge])
 assert.deepEqual(ids(take(s,edge,opts)),[edge])
})
test('host ordering, eight-slot ceiling and direct ID requests stay independent',()=>{
 const s=empty()
 pilot(s)
 inject(s,5)
 add(s,...['reach-1','reach-2','reach-3','normal','audit-a','audit-b','extra'].map(id=>({
  ...row(id,'astra','host'),role:id.startsWith('audit')?'review':'test'
 })))
 const host=(op,fields={})=>apply(s,op,{worker:'host',protocol:1,...fields},true,1)
 const list=host('offers')
 assert.deepEqual(ids(list),['reach-1','reach-2','reach-3','normal','audit-b','fix-seed-5-1','audit-a','fix-seed-6-1'])
 assert.deepEqual(host('claim',{id:edge}),[])
 assert.deepEqual(ids(take(s,edge,{models:['opus'],slots:1})),[edge])
 assert.deepEqual(host('offers'),list)
 assert.throws(()=>host('offers',{slots:9}),{status:400})
 for(const {id} of list)assert.deepEqual(ids(host('claim',{id})),[id])
 assert.deepEqual(host('offers'),[])
 assert.deepEqual(host('claim',{id:'extra',machine:'other'}),[])
 assert.equal(offers(s,{machine:'elsewhere',slots:4}).length,4)
})
test('two one-slot machines compete while compatible repairs keep arriving for each model',()=>{
 const s=empty()
 // Opus repairs here are synthetic additions. Automatic recovery normally chooses Astra or Fable.
 function arrive(n){
  add(s,...Array.from({length:n},(_,i)=>row('fix-mixed-'+(s.tasks.length+i),i%2?'opus':'astra')))
  s.tasks.unshift(...s.tasks.splice(-n))
 }
 arrive(24)
 pilot(s)
 add(s,row('ordinary','opus'))
 const starts={astra:[],opus:[]}
 for(let round=0;round<15;round++){
  for(const model of ['astra','opus']){
   const opts={models:[model],slots:1,machine:model}
   const [{id}]=offers(s,opts)
   const [job]=take(s,id,opts)
   assert.equal(job?.model,model)
   starts[model].push(id)
   assert.deepEqual(offers(s,opts),[])
   guest(s,'submit',{...job,stage:'Done',summary:'Fixture'})
  }
  arrive(2)
 }
 assert.equal(starts.astra[12],bench)
 assert.equal(starts.opus[12],edge)
 assert.equal(starts.opus[13],'ordinary')
})
test('later recovery cannot displace the pilot or an ordinary job already waiting',()=>{
 const s=empty()
 pilot(s)
 add(s,row('ordinary'))
 inject(s,24)
 assert.deepEqual(ids(offers(s,{slots:4})),[bench,edge,'ordinary','fix-seed-6-1'])
 // The claim endpoint still takes board order without an ID and honors a requested ID.
 assert.deepEqual(ids(take(structuredClone(s),undefined,{slots:1})),['fix-seed-6-1'])
 assert.deepEqual(ids(take(s,'fix-seed-29-1',{slots:1})),['fix-seed-29-1'])
})
test('reversing the starts within each complete four-slot batch still serves all three by start 28',()=>{
 assert.deepEqual(stress(4,undefined,false,true),[28,27,26])
})
test('one running lease leaves three filtered offers even when incompatible jobs come first',()=>{
 const s=empty()
 add(s,row('running'),row('fix-0'),row('fix-1'),row('fix-2'),row('fix-3'))
 pilot(s)
 add(s,row('x','opus'),row('y','opus'),row('z','opus'))
 take(s,'running',{slots:4})
 const opts={worker:'other-process',models:['opus'],slots:4}
 const list=offers(s,opts)
 assert.deepEqual(ids(list),[edge,'x','y'])
 for(const {id} of list)assert.deepEqual(ids(take(s,id,opts)),[id])
 assert.deepEqual(offers(s,opts),[])
 assert.deepEqual(take(s,'z',opts),[])
 assert.deepEqual(ids(offers(s,{...opts,machine:'two'})),['z'])
})
