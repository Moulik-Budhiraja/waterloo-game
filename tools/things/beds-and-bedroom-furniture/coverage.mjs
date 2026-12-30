import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {variants,cases} from '../../../src/things/beds-and-bedroom-furniture/index.ts'

export async function run(page,n,out){
 const save=(name,data)=>writeFileSync(out+'/'+name+'.json',JSON.stringify(data,null,2))
 const image=(name,data)=>writeFileSync(out+'/'+name+(data.startsWith('data:image/png')?'.png':'.jpg'),Buffer.from(data.split(',')[1],'base64'))
 async function watchdog(key,job){
   let timeout
   try{return await Promise.race([job,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Bedroom watchdog: '+key)),180000)})])}
   finally{clearTimeout(timeout)}
 }
 const call=(key,...args)=>watchdog(key,page.evaluate(([k,args])=>window.bedroomFurnitureQA[k](...args),[key,args]))
 const {log}=JSON.parse(readFileSync(out+'/baseline.json','utf8'))
 const controls={}
 for(const view of ['normal','wide']){
   const {calls,triangles}=log['clear-0-'+view].info
   assert(calls>0&&triangles>0);controls[view]={calls,triangles}
 }
 const audit=await call('audit');save('providers',audit)
 assert.equal(audit.published,0)
 const idle=await call('stats');assert.equal(idle.tickets,0);assert.equal(idle.bytes,0)
 save('control-cost',{controls,idle})
 await call('fixture','king');await call('advanceTo',100)
 for(const view of ['normal','wide','close'])image('king-'+view,(await call('capture',view)).image)
 if(n===7){
   for(const [name,file] of [['census','tools/world/findings/spec-bedrooms-generator/audit.mjs'],
     ['probe','tools/world/findings/spec-beds-and-bedroom-furniture/probe.mjs'],['supply','tools/things/beds-and-bedroom-furniture/supply.test.mjs']]){
     const output=execFileSync(process.execPath,[file],{timeout:180000,env:{...process.env,BEDROOM_OUT:out}})
     writeFileSync(out+'/'+name+'.log',output);console.log(output.toString())
   }
   const {audit:detached}=JSON.parse(readFileSync(out+'/manifest.json','utf8'))
   const requests=detached.accepted.map(p=>p.assignment)
   await call('advanceTo',200)
   const world=await call('plan',requests);save('world-plan',world)
   assert.deepEqual(JSON.parse(JSON.stringify(world.accepted)),detached.accepted)
   assert.equal(world.admitted,34);assert.equal(world.rejected.length,0)
   assert.equal(world.unloaded,34);assert.equal((await call('stats')).tickets,1)
   await call('advanceTo',300)
   assert.deepEqual(await call('plan',requests.reverse()),world)
   const models={}
   for(const key of [...variants,...cases])models[key]=await call('fixture',key)
   save('catalogue',models)
 }
 if(n===8){
   const results=[]
   for(const key of [...variants,...cases])for(const wear of ['clean','worn']){
     const {places}=await call('pair',key,wear)
     assert.equal((await call('stats')).tickets,2)
     const pairs=[]
     for(const view of ['normal','wide','window']){
       const {referenceImage,automaticImage,...sample}=await call('compare',view,true)
       image(`${key}-${wear}-${view}-full`,referenceImage);image(`${key}-${wear}-${view}-auto`,automaticImage)
       pairs.push(sample)
     }
     for(let i=0;i<81;i+=9)pairs.push(...await watchdog(key+' flight '+i,page.evaluate(i=>Array.from({length:9},(_,j)=>window.bedroomFurnitureQA.compare('flight'+(i+j))),i)))
     const max=Math.max(...pairs.map(p=>p.max));console.log(key,wear,max)
     results.push({key,wear,places,pairs});save('pairs',results)
     assert(pairs.every(p=>p.max<=2&&!p.error&&p.pixels===960*540&&p.level===0&&p.triangles>0))
   }
   assert.equal(results.flatMap(r=>r.pairs).length,5040)
 }
 if(n===9){
   for(const view of ['normal','wide'])for(const f of [1,0,.5]){
     const {image:jpeg,...r}=await call('stress',view,f)
     image(view+f,jpeg);save(view+f,r);console.log(view,f,r.calls,r.triangles,r.gpu)
     assert.equal(r.pieces,168);assert(r.calls>0&&r.calls<=288&&r.triangles>0&&r.triangles<=264000)
     assert.deepEqual(r.gpu,{colour:[1,32856,1024,1024],depth:[1,36012,1024,1024],complete:true,distinct:true,samples:0})
     assert.equal(r.error,0)
   }
   const held=await call('withheld');assert(held.intact&&held.stats.tickets===1);save('withheld',held)
 }
 await call('dispose');assert.equal((await call('stats')).tickets,0)
}
