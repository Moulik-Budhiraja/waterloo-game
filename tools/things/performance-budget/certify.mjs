import {createHash,randomUUID} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync,realpathSync,writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {homedir,tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {withStagedViews} from '../../build.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {original} from '../capture-harness/compare.mjs'
import {cases,name} from './cases.mjs'
import {probe,destination,identity} from './probe.mjs'
import {summary} from './report.mjs'
import {lightingOwner,inspectLightingPairs} from './owner-evidence.mjs'
import {stressCase,submissionMetrics,measuredPeak} from './peaks.mjs'
import {grade,provisional,sceneLimits,ownerLimits,contribution} from './ledger.mjs'

const read=file=>JSON.parse(readFileSync(file))
const digest=data=>createHash('sha256').update(data).digest('hex')
const hash=value=>digest(JSON.stringify(value))
const tools='tools/things/performance-budget'
function save(root,file,value){
 writeFileSync(join(root,file+'.pending'),JSON.stringify(value,null,2))
 renameSync(join(root,file+'.pending'),join(root,file))
}
export function inventory(path){
 const files=[]
 function walk(dir){
   for(const d of readdirSync(join(path,dir),{withFileTypes:true})){
     const file=join(dir,d.name)
     if(d.isDirectory())walk(file)
     else if(d.isFile())files.push([file,digest(readFileSync(join(path,file)))])
     else throw Error('Unsupported inventory entry '+file)
   }
 }
 walk('')
 return files.sort(([a],[b])=>a<b?-1:a>b?1:0)
}
export function owners(files){
 const ids=new Set([...catalogSource().matchAll(/from '\.\.\/([^/]+)\/thing.ts'/g)].map(m=>m[1]))
 for(const [path] of files){
   const id=path.match(/^assets\/things\/([^/]+)\//)?.[1]
   if(id)ids.add(id)
 }
 return [...ids].sort()
}
function host(){
 const query=(cmd,...args)=>execFileSync(cmd,args,{encoding:'utf8'}).trim()
 return {model:query('sysctl','-n','hw.model'),memory:Number(query('sysctl','-n','hw.memsize')),
   cpu:query('sysctl','-n','machdep.cpu.brand_string'),os:query('sw_vers','-buildVersion')}
}
export function profile(device,runner){
 if(runner.cpu!==provisional.runner||!provisional[device]?.score)throw Error('Uncalibrated runner')
 return {device,provisional:true,emulated:device==='phone',scale:provisional.score/provisional[device].score}
}
export function verifyJob(job,reply){
 if(job.request!==reply.request)return false
 assert.deepEqual(reply.profiles,job.profiles)
 assert.equal(reply.payload,job.payload)
 assert.deepEqual(reply.owners,job.owners)
 assert.equal(reply.complete,true)
 return true
}
export async function audit(dir,job,accepted){
 const scenes={},metrics=[],missing=[],profiles={},shares={},registered=new Map()
 const unregistered=new Set(job.owners)
 const generations=new Set(),populations=new Map()
 for(const c of cases){
   const id=name(c),device=c.device==='desktop'?'laptop':'phone',path=join(dir,id)
   const {m}=await original(join(path,'original/manifest.json'))
   const {m:repeat}=await original(join(path,'repeat/manifest.json'))
   for(const k of ['build','assets','profile','case','start'])assert.deepEqual(m[k],repeat[k])
   for(const f of m.files.filter(f=>f.path.endsWith('.png')||f.path==='trace.jsonl'))
     assert.equal(f.sha256,repeat.files.find(g=>g.path===f.path)?.sha256)
   if(job.identity)for(const key of ['build','assets'])assert.equal(m[key],job.identity[key])
   assert.deepEqual(m.case,c)
   assert.equal(read(join(path,'repeat/comparison.json')).exact,true)
   const runs=[0,1,2].map(i=>{
     const get=k=>read(join(path,k+i+'.json'))
     const time=get('time'),draw=get('draw'),mem=get('memory')
     assert.ok(mem.generation&&!generations.has(mem.generation))
     assert.ok(Array.isArray(mem.disposals),'Missing worker lifetime records')
     generations.add(mem.generation)
     assert.equal(time.renderer,draw.renderer)
     const list=draw.inventory??[]
     assert.equal(new Set(list.map(d=>d.owner)).size,list.length)
     for(const d of list){
       assert.ok(job.owners.includes(d.owner),'Unknown owner '+d.owner)
       unregistered.delete(d.owner)
       const signature=hash([d.cases,d.peak,d.resources,d.batches])
       const entry=registered.get(d.owner)??{signature,seen:0,peak:new Set()}
       assert.equal(entry.signature,signature)
       entry.seen++
       assert.equal(new Set(d.active).size,d.active.length,'Duplicate active ID '+d.owner)
       registered.set(d.owner,entry)
     }
     return {time,draw,mem}
   })
   profiles[id]={...m.profile,renderer:runs[0].time.renderer}
   for(const r of runs)assert.equal(r.time.renderer,profiles[id].renderer)
   const raw=summary(c,runs),scale=job.profiles[device].scale
   const values=Object.fromEntries(raw.map(r=>[r.metric,r.value*(r.unit==='ms'?scale:1)]))
   scenes[id]=sceneLimits(device,values)
   const limits=accepted?accepted.scenes[id]:scenes[id]
   shares[id]={}
   for(const d of runs[0].draw.inventory??[]){
     const owner=d.owner,file=join(path,owner+'.pairs.json')
     if(c.id==='budget-quad'&&stressCase(owner)){
       const population=join(path,owner+'.peak.json')
       if(existsSync(population)){
         const row=read(population)
         assert.ok(row.generation&&!generations.has(row.generation))
         generations.add(row.generation)
         try{
           const draws=submissionMetrics(d,c.device,row)
           for(const metric of draws)metrics.push({...metric,evidence:id+'/'+owner+'.peak.json'})
           if(!draws.some(m=>m.over))populations.set(device+'/'+owner,row)
         }catch(error){
           missing.push({id,owner,reason:'Invalid population '+stressCase(owner)+': '+error.message})
         }
       }else missing.push({id,owner,reason:'missing populated case '+stressCase(owner)})
     }
     if(!existsSync(file)){
       missing.push({id,owner,reason:'missing paired control and allocation trace'})
       continue
     }
     const pairs=read(file)
     for(const p of pairs)assert.equal(p.full.intervals.length,c.ticks)
     if(lightingOwner(owner))inspectLightingPairs(owner,pairs,c.ticks,generations)
     const costs=contribution(owner,pairs)
     costs.percentileMs*=scale
     shares[id][owner]=ownerLimits(device,scenes[id],costs)
     const cap=accepted?.shares[id]?.[owner]??(accepted?ownerLimits(device,limits):shares[id][owner])
     metrics.push(...grade(owner,device,c.id,costs,cap).map(r=>({...r,evidence:id+'/'+owner+'.pairs.json'})))
     if(measuredPeak(d,c,runs,pairs,populations.get(device+'/'+owner)))registered.get(owner).peak.add(device)
   }
   for(const [i,row] of grade('scene',device,c.id,values,limits).entries()){
     const {run,tick,value,graphicsTick}=raw[i]
     metrics.push({...row,run,tick,graphicsTick,measured:value,evidence:id})
   }
 }
 for(const [owner,r] of registered){
   if(r.seen!==cases.length*3)missing.push({owner,reason:'inconsistent registration'})
   for(const device of ['laptop','phone'])if(!r.peak.has(device))
     missing.push({owner,device,reason:'Missing measured peak and paired controls for '+(stressCase(owner)??'declared case')})
 }
 return {scenes,shares,metrics,profiles,missing,unregistered:[...unregistered].sort(),unregisteredCount:unregistered.size}
}

// The two configured local runner services own the physical Chrome targets.
// They write independent take directories into this job's evidence directory.
export async function physical(config,job,build,raw){
 mkdirSync(raw)
 const hosts=new Set()
 for(const device of ['laptop','phone']){
   const url=new URL(config[device])
   assert.ok(url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname))
   const selected=cases.filter(c=>(c.device==='desktop'?'laptop':'phone')===device)
   const response=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(90000),
     headers:{'content-type':'application/json'},body:JSON.stringify({job,build,raw,device,cases:selected})})
   assert.ok(response.ok)
   const reply=await response.json()
   assert.ok(verifyJob(job,reply),'Stale measurement')
   const h=reply.hardware
   assert.equal(h.device,device)
   assert.equal(h.model,device==='laptop'?'MacBookAir10,1':'Pixel 7')
   if(device==='laptop')assert.equal(h.gpuCores,7)
   assert.equal(h.memoryGiB,8)
   assert.ok(h.host&&!hosts.has(h.host)&&h.os&&h.browser&&h.renderer)
   assert.equal(h.emulated,false)
   assert.equal(h.refreshHz,60)
   assert.equal(h.externalPower,true)
   assert.equal(h.normalPower,true)
   assert.equal(h.thermalWarning,false)
   assert.equal(h.foreground,true)
   assert.equal(h.hardwareWebGL2,true)
   assert.doesNotMatch(h.renderer,/software|swiftshader|llvmpipe/i)
   hosts.add(h.host)
   save(raw,device+'.json',reply)
 }
}
export async function certify(mode,path,dir,root,options={}){
 const out=destination(dir),request=randomUUID()
 try{
   const settings=join(homedir(),'.waterloo-walk','performance.json')
   const config=existsSync(settings)?read(settings):null
   const build=realpathSync(path),files=inventory(build),runner=config?null:host()
   const job={request,runner,payload:hash(files),identity:identity(build),owners:owners(files),cases:hash(cases),
     source:hash(inventory('src')),tool:hash(inventory(tools).filter(([p])=>p!=='ledger.json')),
     profiles:Object.fromEntries(['laptop','phone'].map(device=>[device,config?{device,scale:1,provisional:false}:profile(device,runner)]))}
   save(out,'job.json',job)
   save(out,'inventory.json',files)
   let accepted
   if(mode==='check'){
     const selected=root??config?.evidenceRoot
     if(config&&!selected)throw Error('Missing calibration directory')
     accepted=read(join(selected??tools,'ledger.json'))
     if(!options.verification)assert.equal(hash(accepted),hash(read(join(tools,'ledger.json'))),'Unapproved ledger')
     assert.equal(accepted.version,1)
     assert.equal(Boolean(accepted.provisional),!config)
     assert.equal(accepted.cases,job.cases)
     if(accepted.tool)assert.equal(accepted.tool,job.tool)
     save(out,'ledger-digest.json',hash(accepted))
   }
   const raw=join(out,'raw')
   if(config)await physical(config,job,build,raw)
   else await withStagedViews(build,()=>probe(raw,2,null,accepted))
   const result=await audit(raw,job,accepted)
   save(out,'measurements.json',result)
   assert.equal(hash(inventory(build)),job.payload,'Staged payload changed')
   const hardware=config?['laptop','phone'].map(d=>read(join(raw,d+'.json')).hardware):null
   if(config)for(const c of cases){
     const h=hardware[c.device==='desktop'?0:1],profile=result.profiles[name(c)]
     assert.equal(profile.renderer,h.renderer)
     assert.equal(profile.browser,h.browser)
   }
   if(accepted){
     if(config)assert.deepEqual(hardware,accepted.hardware)
     for(const [id,profile] of Object.entries(accepted.profiles))
       for(const key of Object.keys(profile))assert.equal(result.profiles[id][key],profile[key])
   }else save(out,'ledger.json',{version:1,provisional:config?null:provisional,hardware,runner,baseline:job.payload,
     source:job.source,cases:job.cases,tool:job.tool,profiles:result.profiles,scenes:result.scenes,shares:result.shares})
   const failures=result.metrics.filter(r=>r.over)
   for(const row of failures)console.error(JSON.stringify(row))
   console.log('Unregistered features',result.unregisteredCount,result.unregistered)
   if(result.missing.length)throw Error('Incomplete registered owner evidence. See measurements.json')
   const blocking=blockingFailures(failures,!config)
   save(out,'verdict.json',{request,complete:true,diagnostic:!config,failures,blocking,unregistered:result.unregistered})
   return blocking.length?1:0
 }catch(e){
   save(out,'incomplete.json',{request,error:e.stack})
   console.error(e.message,out)
   return 2
 }
}
// A CPU benchmark ratio cannot certify or veto a frame on another GPU.
// Keep projected timing violations in the report alongside measured costs.
export function blockingFailures(failures,diagnostic){
 return failures.filter(row=>!diagnostic||row.unit!=='ms'||row.owner!=='scene')
}
export function checkBuild(path){
 return certify('check',resolve(path),join(tmpdir(),'waterloo-budget-'+randomUUID()))
}
