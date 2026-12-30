import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export async function verify(page,invoke,out,at,which,log){
 const initial=await invoke('audit')
 const failures=[]
 try{
 assert.equal(initial.keys.length,2)
 assert(initial.physical.every(p=>!p.physical.available.length))
 const paths=[1.561,2.499].map(v=>[[10,2],[11.5,2],[11.5,-2.1],[14.85,-2.1],[14.85,v],[14.018,v]].map(p=>at(...p)))
 for(const ms of [0,1000]){
  const hits=await page.evaluate(paths=>paths.map(path=>{
   let n=0,hits=0
   for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,k=Math.ceil(Math.hypot(dx,dz)/.025)
    for(let j=0;j<=k;j++){
     const a=x+dx*j/k,b=z+dz*j/k;n++
     if(walk.phys.blocked(a,walk.phys.height(a,b)+.114,b,.35,1.8))hits++
    }
   }
   return {n,hits}
  }),paths)
  console.log(ms,hits)
  assert(hits.every(h=>!h.hits))
 }
 for(let i=0;i<2;i++){
  const result=await invoke('staff',i,true)
  console.log(i,result)
  assert(result.contacts?.sole.every(n=>Math.abs(n)<=.001))
  assert.equal(result.events.find(e=>e.event==='occupied')?.at,550)
  assert.equal(result.events.find(e=>e.event==='vacated')?.at,1350)
 }
 for(const go of [[57.8,58.1,0,.15],[...at(10,2),-2.460012627,.24]]){
  assert(await page.evaluate(async go=>{const ok=await walk.go(...go);walk.update(0,true);return ok},go))
  const after=await invoke('audit')
  assert.deepEqual(after.keys,initial.keys);assert.equal(after.leases,0)
 }
 writeFileSync(join(out,'live.json'),JSON.stringify({initial,log}))
 }catch(error){failures.push(error);console.error(error)}
 if(which!==7){
  for(const view of ['normal','wide','reverse']){
   const a=log['after'+view].info,b=log['before'+view].info
   console.log(view,a.calls-b.calls,a.triangles-b.triangles)
   if(a.calls-b.calls>8||a.triangles-b.triangles>8000)failures.push(Error('Westmount budget '+view))
  }
  for(const kind of ['bench','cubicle','lift','executive','table','reception','file']){
   try{
    await invoke('fixture',{kind,finish:4})
    for(const view of ['N','W','glass']){
     const a=await invoke('record',view),b=await invoke('record',view)
     writeFileSync(join(out,'station-'+kind+view+'.png'),Buffer.from(a,'base64'))
     if(a!==b)failures.push(Error('Full repeat '+kind+view))
    }
   }catch(e){failures.push(e);console.error(e)}
  }
  await invoke('reset')
 }
 if(which!==7&&await page.evaluate(()=>!!walk.officeFurnitureQA.compare)){
  try{await (await import('./stress.mjs')).stress(page,invoke,out)}catch(error){failures.push(error);console.error(error)}
 }
 if(failures.length)throw new AggregateError(failures)
}
