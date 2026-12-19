import assert from 'node:assert/strict'
import {choose} from '../../../src/things/level-of-detail/policy.ts'
export function runPolicy(){
  const options=[[3,800,3],[1,500,2],[2,100,1]].map(([draws,triangles,mb],level)=>({
    level,draws,triangles,bytes:mb*1e6,missing:0,limit:72,qualified:level===1
  }))
  let last
  const sequence=[72,73,65,64].map(px=>last=choose(options,px,'fine',last).winner.level)
  assert.deepEqual(sequence,[1,0,0,1])
  options[1].qualified=false
  assert.equal(choose(options,64,'touch',last).winner.level,0)
  options[1].qualified=options[2].qualified=true
  assert.equal(choose(options,72,'fine').winner.level,1)
  assert.equal(choose(options,72,'touch').winner.level,2)
  return sequence
}
export async function lifecycle(){
  const q=window.detailQA,s=q.service,f=walk.site.furniture
  const original=f.pools.get('BackedTimber').mesh
  const assert=(condition,message)=>{if(!condition)throw Error(message)}
  const full=()=>{
    walk.render()
    assert(s.snapshot().every(([,p])=>!p.level),'Expected L0 fallback')
  }
  q.restart();q.gate('old')
  const obsolete=s.generation
  const stale=s.request().then(()=>false,e=>e.name==='AbortError')
  await Promise.resolve()
  full()
  q.restart()
  await s.request()
  const fresh=original.geometry.index
  walk.render()
  q.release('old')
  assert(await stale,'Obsolete decode succeeded')
  await new Promise(resolve=>setTimeout(resolve,0))
  const released=q.releases.filter(g=>g===obsolete).length
  assert(s.owners===1&&released===1&&original.geometry.index===fresh,'Late publish or release')
  q.restart()
  const start=q.attempts.length
  for(const required of [false,true,true]){
    q.fail('broken')
    let failed=false
    try{await s.request(required)}catch{failed=true}
    assert(failed,'Failure did not reach caller')
    full()
  }
  const attempts=q.attempts.length-start
  assert(attempts===2,'Bad retry count')
  q.gate('retry')
  const retry=s.request(true,true)
  await Promise.resolve()
  q.release('retry')
  await retry
  assert(s.owners===1,'Lost retry')
  await q.ready('settled')
  return {attempts,released,owners:s.owners}
}
