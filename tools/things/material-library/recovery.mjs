import assert from 'node:assert/strict'
export async function recovery(page){
 const result=await page.evaluate(async()=>{
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const buckets=[]
  for(const n of [0,19,20,84,85,99]){buckets.push(qa.forceBucket(n));await delay(100)}
  await delay(400)
  await qa.fault('retain')
  const old=qa.fault('stall')
  await delay(200);await qa.fault('release');await delay(10000)
  await qa.fault('cancel')
  await qa.override({})
  const ready=qa.stats()
  const cancelled=await old
  const started=performance.now(),cold=await qa.fault('cold'),elapsed=performance.now()-started
  const failed=qa.stats()
  await qa.fault('retry')
  const corrupt=await qa.fault('corrupt')
  const held=qa.sample()
  await qa.fault('retry')
  let unknown=false
  try{await qa.override({family:'nonexistent'})}catch{unknown=true}
  const projection=qa.sample({},{position:[1,0],u:[0,0],v:[0,1]})
  const before=qa.stats()
  const canvas=walk.renderer.domElement
  const event=name=>new Promise(resolve=>canvas.addEventListener(name,()=>resolve(),{once:true}))
  const lost=event('webglcontextlost')
  await qa.fault('lost');await lost;await delay(300)
  const restored=event('webglcontextrestored')
  await qa.fault('restore');await restored
  await qa.settled();walk.render()
  return {buckets,ready,cancelled,cold,elapsed,failed,corrupt,held,unknown,projection,before,after:qa.stats(),sample:qa.sample()}
 })
 console.log('recovery',JSON.stringify(result))
 assert.deepEqual(result.buckets,['clean','clean','used','used','worn','worn'])
 assert.equal(result.ready.arrays,2);assert.equal(result.ready.owners,1)
 assert.equal(result.cancelled.event,'materialsFailed')
 assert.equal(result.failed.timers,0);assert.equal(result.failed.arrays,0)
 assert.equal(result.cold.event,'materialsFailed');assert.ok(result.elapsed>=17990)
 assert.equal(result.corrupt.event,'materialsFailed')
 assert.ok(result.unknown&&result.projection.projected)
 assert.equal(result.after.arrays,2);assert.ok(result.after.generation>result.before.generation)
}
