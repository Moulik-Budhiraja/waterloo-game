import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {promote,withViewBuild} from '../../build.mjs'
import {release} from '../../world/mirror.mjs'
import {destination} from './probe.mjs'
import {certify,verifyJob} from './certify.mjs'
import {contribution,batch,sceneLimits,ownerLimits,grade} from './ledger.mjs'
import {percentile} from './passes.mjs'

export async function verify(n,dir){
 const out=destination(dir)
 if(n===4){
   const baseline=process.env.WATERLOO_BASELINE,build=process.env.WATERLOO_CANDIDATE
   if(!baseline||!build)throw Error('Select WATERLOO_BASELINE and WATERLOO_CANDIDATE')
   const root=join(out,'calibration')
   const calibration=await certify('calibrate',baseline,root)
   if(calibration===2)return 2
   const before=readFileSync(join(root,'ledger.json'))
   const code=await certify('check',build,join(out,'candidate'),root,{verification:true})
   assert.deepEqual(readFileSync(join(root,'ledger.json')),before)
   return Math.max(calibration,code)
 }
 const dist=join(out,'dist'),read=()=>readFileSync(join(dist,'game'),'utf8')
 mkdirSync(dist)
 writeFileSync(join(dist,'game'),'previous')
 const results=[]
 async function attempt(label,want,run){
   const before=read()
   let calls=0
   const code=await promote(dist,root=>{
     mkdirSync(root)
     writeFileSync(join(root,'game'),label)
   },async root=>{
     calls++
     try{return await run(root)}catch(e){
       if(want!==2)throw e
       results.push({label,error:e.message})
       return 2
     }
   })
   assert.equal(calls,1)
   assert.equal(code,want)
   assert.equal(read(),want?before:label)
   results.push({label,code})
 }
 if(n===5){
   const scene={calls:1200,triangles:3500000,bytes:1400000000,percentileMs:18,maximumMs:40}
   for(const device of ['laptop','phone']){
     const cap=sceneLimits(device,scene),share=ownerLimits(device,cap)
     for(const key of ['equal',...Object.keys(share)]){
       const v={...share}
       if(key!=='equal')v[key]+=key==='percentileMs'?.1:1
       const arm=(calls,triangles,ms)=>({intervals:Array(120).fill(18),parity:Array(121).fill('quad'),
         spans:Array(121).fill(ms),draws:Array(121).fill([calls,triangles]),storage:0})
       const pairs=['full','control','full'].map(order=>({
         order,exclusive:Array(120).fill(v.percentileMs),
         full:{...v,...arm(v.calls,v.triangles,v.percentileMs),heap:scene.bytes,graphics:0},
         control:{...arm(0,0,0),heap:scene.bytes-v.bytes}
       }))
       await attempt(device+' '+key,key==='equal'?0:1,()=>{
         const rows=grade('new',device,'budget-quad',contribution('new',pairs),share).filter(r=>r.over)
         assert.deepEqual(rows.map(r=>r.metric),key==='equal'?[]:[key])
         assert.equal(grade('scene',device,'budget-quad',scene,cap).some(r=>r.over),false)
         results.push(...rows)
         return Number(rows.length>0)
       })
     }
   }
   assert.deepEqual([...batch('a',6,8,[{owner:'a',start:0,count:4},{owner:'b',start:4,count:4}]).values()],
     [{calls:1,triangles:8},{calls:0,triangles:8}])
   for(const calls of [1200,1201])await attempt('combined '+calls,calls-1200,()=>{
     const rows=grade('scene','phone','budget-quad',{...scene,calls},sceneLimits('phone',scene))
     return Number(rows.some(r=>r.over))
   })
 }else{
   let stale
   for(const fault of ['missing phone','emulation','changed asset','absent owner','duplicate binding','missing interval']){
     for(const bad of [true,false]){
       const job={request:randomUUID(),profiles:{laptop:'hardware',phone:'hardware'},payload:'shops',owners:['a','b']}
       const reply=structuredClone({...job,complete:true})
       await attempt((bad?'reject ':'recover ')+fault,bad?2:0,root=>{
         if(stale)assert.equal(verifyJob(job,stale),false)
         const times=Array(120).fill(17)
         if(bad){
           stale=structuredClone(reply)
           if(fault==='missing phone')delete reply.profiles.phone
           if(fault==='emulation')reply.profiles.phone='emulated'
           if(fault==='changed asset')writeFileSync(join(root,'game'),'changed')
           if(fault==='absent owner')reply.owners.pop()
           if(fault==='duplicate binding')batch('a',6,2,[{owner:'a',start:0,count:1},{owner:'b',start:0,count:1}])
           if(fault==='missing interval')times.pop()
         }
         assert.equal(readFileSync(join(root,'game'),'utf8'),(bad?'reject ':'recover ')+fault)
         assert.equal(times.length,120)
         percentile(times)
         assert.ok(verifyJob(job,reply))
         return 0
       })
     }
   }
   const previous=read()
   let views=0
   await withViewBuild(out,root=>{
     views++
     assert.ok(readFileSync(join(root,'main.js')).length)
     assert.equal(read(),previous)
   })
   assert.equal(views,1)
   writeFileSync(join(out,'served-revision'),'before')
   const sentinel=new Error('Release filter matched')
   await assert.rejects(release(async()=>({mirror:'after'}),{
     text:(...args)=>args.includes('tools/things/performance-budget')?'tools/things/performance-budget/ledger.json':'',
     materialize(){throw sentinel}
   },out),e=>e===sentinel)
 }
 writeFileSync(join(out,'fixtures.json'),JSON.stringify(results,null,2))
 return 0
}
