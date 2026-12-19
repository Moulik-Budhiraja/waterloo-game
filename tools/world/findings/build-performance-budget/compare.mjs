// Independent diagnostic. Never promote a build or create an accepted ledger.
import {join,resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {audit,inventory,profile} from '../../../things/performance-budget/certify.mjs'
import {cases,name} from '../../../things/performance-budget/cases.mjs'
import {provisional} from '../../../things/performance-budget/ledger.mjs'
import {execFileSync} from 'node:child_process'
const [accepted,candidate,report]=process.argv.slice(2).map(p=>resolve(p))
const cpu=execFileSync('sysctl',['-n','machdep.cpu.brand_string'],{encoding:'utf8'}).trim()
const profiles=Object.fromEntries(['laptop','phone'].map(d=>[d,profile(d,{cpu})]))
// Use the catalogue saved when the stage was built, even if a board sync
// changed the working source while Chrome was running.
const stage=process.argv[5]??'../candidate'
const files=inventory(stage)
const ids=JSON.parse(readFileSync(process.argv[6]??'../control/dependency.json')).ids
for(const [file] of files){
 const owner=file.match(/^assets\/things\/([^/]+)\//)?.[1]
 if(owner)assert.ok(ids.includes(owner))
}
const job={profiles,owners:ids}
const baseline=await audit(accepted,job),current=await audit(candidate,job,baseline)
const read=path=>JSON.parse(readFileSync(path))
for(const c of cases){
 const id=name(c)
 for(const take of ['original','repeat']){
   const file=join(id,take,'manifest.json')
   const a=read(join(accepted,file)),b=read(join(candidate,file))
   assert.equal(a.assets,b.assets)
   assert.deepEqual(a.profile,b.profile)
   assert.deepEqual(a.start,b.start)
   for(const f of a.files.filter(f=>f.path.endsWith('.png')||f.path==='trace.jsonl'))
     assert.equal(f.sha256,b.files.find(t=>t.path===f.path).sha256,id+'/'+f.path)
 }
}
console.log('Owner count',job.owners.length,'missing',current.unregisteredCount,current.unregistered)
for(const result of [baseline,current])console.table(result.metrics.map(({device,case:id,metric,measured,value,limit,over,run,tick})=>({device,id,metric,measured,value,limit,over,run,tick})))
writeFileSync(report,JSON.stringify({diagnostic:true,provisional,job,baseline,current},null,2),{flag:'wx'})
