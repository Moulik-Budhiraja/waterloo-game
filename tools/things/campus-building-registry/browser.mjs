import {build} from 'esbuild'
import {resolve,join} from 'node:path'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {pack} from './pack.mjs'
import {crossing,expanded} from './fixtures.mjs'
import assert from 'node:assert/strict'

export async function bundle(out){
 const result=await build({entryPoints:['src/main.ts'],bundle:true,write:false,outdir:out,preserveSymlinks:true,
  external:['/assets/*'],target:'es2022',minify:true,format:'esm',plugins:[{name:'campus-trial',setup(b){
   b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
    loader:'ts',resolveDir:resolve('src/things/feature-modules'),
    contents:catalogSource().replace('function catalogue','function discovered')+
     "\nimport {probe} from '../../../tools/things/campus-building-registry/probe.mjs'\n"+
     "export function catalogue(){const all=discovered();return window.referenceCampus?all.filter(t=>t.id!=='campus-building-registry'):[...all,probe]}"
   }))
  }}]})
 return result.outputFiles.find(f=>f.path.endsWith('main.js')).contents
}

export async function setup(page,out,n,js){
 await page.route('**/main.js*',r=>r.fulfill({body:Buffer.from(js),contentType:'text/javascript'}))
 if(n===5||n===9){
  const dir=out
  await pack(dir,out,n===5?crossing():expanded())
  await page.route('**/assets/things/campus-building-registry/**',r=>{
   const {hostname,pathname}=new URL(r.request().url())
   assert.equal(hostname,'127.0.0.1')
   return r.fulfill({path:join(dir,pathname),contentType:'application/json'})
  })
 }
 await page.addInitScript(reference=>{
  window.referenceCampus=reference
  const fetch=window.fetch
  window.reads=[]
  window.fetch=async(...args)=>{
   const response=await fetch(...args)
   if(typeof args[0]==='string'){
    const url=new URL(args[0],location.href).pathname
    const bytes=url.includes('/campus-building-registry/')?(await response.clone().arrayBuffer()).byteLength:0
    reads.push({url,bytes})
   }
   return response
  }
 },n===0)
}

export async function live(page,n,trace){
 const results=await page.evaluate(async n=>{
  const {service:s,stream,placements}=campusQA
  const owner='campus-building-registry'
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  const state=()=>{
   const {x,y,z,yaw,pitch}=walk.info()
   return {x,y,z,yaw,pitch,generation:stream.current().generation,keys:stream.current().keys,
    tickets:walk.streaming.trace.filter(e=>e.event==='request').length,
    handles:stream.stats().handles,placements:placements.inspect().filter(l=>l.name.startsWith(owner)),
    storage:Object.keys(localStorage).sort(),terrain:walk.terrain.tiles.size}
  }
  const before=state()
  check(before.placements.length===2,'expected two families')
  const requests=reads.filter(r=>r.url.includes('/'+owner+'/'))
  const startup={requests:requests.length,bytes:requests.reduce((a,b)=>a+b.bytes,0),
   rows:s.inArea(stream.current().bounds).map(p=>p.id),handles:before.placements.reduce((a,b)=>a+b.readers,0)}
  check(!requests.some(r=>r.url.includes('/13_7')||r.url.includes('/12_7')||/\/[a-f0-9]{64}\//.test(r.url)),'preloaded remote records')
  const lib=s.byFootprint('campus',43250626)
  check(lib.code==='LIB'&&lib===s.local(lib.id)&&s.levels(lib.id).length===12&&s.entrances(lib.id,2).length===2,'library')
  check(s.inArea([-1,79,1,81]).some(p=>p.name==='Arts Quad'),'quad')
  for(const [block,code] of [[43250595,'DC'],[43250630,'MC'],[382735686,'PSE'],[382726586,'EXP']])
   check(s.byFootprint('campus',block).code===code,code)
  check(s.inArea([500,500,510,510]).status==='unavailable','unsurveyed area')
  const start=reads.length
  let report
  if([4,7,8,9].includes(n)){
   const remote=[]
   for(const code of ['PHR','IHB','IA']){
    const mark=reads.length
    const hit=await s.resolve(code)
    check(hit.status==='found'&&hit.record.code===code,'remote '+code)
    const r=hit.record
    check(s.local(r.id).status==='unavailable'&&s.inArea([r.anchor[0],r.anchor[1],r.anchor[0]+1,r.anchor[1]+1]).status==='unavailable','fabricated locality')
    check(reads.slice(mark).filter(r=>r.url.includes('/'+owner+'/')).length===1,'posting budget')
    const cell=r.anchor.map(v=>Math.floor(v/256)).join('_')
    check(cell===(code==='IA'?'12_7':'13_7'),'remote cell')
    remote.push([code,r.anchor,r.municipal.BUILDINGID,r.floorCount,r.levelIds.length,r.id])
   }
   const additional=reads.slice(start).filter(r=>/\/placements\/|world-streaming|\.glb$|\/land\//.test(r.url))
   check(!additional.length,'additional area reads '+JSON.stringify(additional))
   const rev=await s.resolve('REV')
   check(rev.record.kind==='group'&&rev.record.members.length===25,'REV group')
   check((await s.lookup(rev.record.members[0])).record.parent===rev.record.id,'REV member')
   for(const [alias,current] of [[' e7 ','PSE'],['HLTH','EXP']]){
    const r=(await s.resolve(alias)).record
    check(s.display(r,'0013C').text===current+' 0013C'&&s.local(r.id).code===current,'display divergence')
   }
   if(n===9)check((await s.resolve('COPY-PHR')).record.anchor[0]===3477.94+32768,'unreachable expansion')
   const expected=n===7?'Pearl Sullivan Engineering':'Arts Quad'
   if(n===7||n===8){
    const heading=document.querySelector('h1').textContent
    check(heading===expected,'heading '+heading)
    const row=document.querySelector('nav [data-place="2"]')
    check(row.ariaLabel==='Pearl Sullivan Engineering'&&row.textContent.endsWith(row.ariaLabel),'destination title')
    const labels=[]
    const ctx=walk.hud.mini.getContext('2d'),draw=ctx.fillText
    try{
     ctx.fillText=function(str,...args){labels.push(str);return draw.call(this,str,...args)}
     walk.hud.refreshText()
    }finally{ctx.fillText=draw}
    check(labels.includes(n===7?'PSE':'LIB')&&!labels.includes('HLTH')&&!labels.includes('E7'),'map '+labels)
    const p=(await s.resolve(' e7 ')).record
    check(s.display(p,'1327').text==='PSE 1327','plate')
    check(s.display(s.byFootprint('campus',382726586),'1689').text==='EXP 1689','health')
    check(s.byFootprint('campus',-43250595)===s.byFootprint('campus',43250595),'CIM part')
    check(s.local((await s.resolve('SLC')).record.id).responsibility.id==='wusa','operation')
    check((await s.resolve('Skén:nen Tsi Nón:we Tewaya’taróroks')).record.code===null,'gathering')
    report={heading,labels}
   }
   report={...report,remote,additional}
  }else report=await campusQA.run(n)
  const after=state()
  check(JSON.stringify(before)===JSON.stringify(after),'player, leases or saves changed '+JSON.stringify({before,after}))
  check(s.local(lib.id)===lib,'changed live binding')
  return {requests,startup,report,after,reads:reads.slice(start).filter(r=>r.url.includes('/'+owner+'/'))}
 },n)
 trace.push(results)
 if([4,7,8,9].includes(n)){
  assert.deepEqual(results.report.remote.map(r=>r.slice(0,-1)),[
   ['PHR',[3477.94,1905.87],2084479,9,10],['IHB',[3462.73,1965.42],2084473,3,4],['IA',[3292.19,2026.9],2013863,null,0]])
  assert.equal(new Set(results.report.remote.map(r=>r.at(-1))).size,3)
 }
 return {startup:results.startup,report:results.report}
}
