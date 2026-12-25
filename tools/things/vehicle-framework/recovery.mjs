import assert from 'node:assert/strict'

export async function checks(page,shot,tap,advance,phase,settle){
  const visit=(pose='A',sky='Clear',keep=true)=>page.evaluate(args=>walk.vehicleLab.reset(...args),[pose,sky,keep])
  const command=(...commands)=>page.evaluate(commands=>{
    const l=walk.vehicleLab
    for(const cmd of commands)l.at(l.snapshot().time,cmd)
  },commands)
  const key='waterloo.thing.1.vehicle-framework'
  const raw=()=>page.evaluate(k=>localStorage.getItem(k),key)
  const checkpoint=()=>page.evaluate(()=>walk.vehicleLab.checkpoint())
  const restart=()=>page.evaluate(async()=>{walk.things.stop();walk.things.stop();await walk.things.restart()})
  await visit('A','Clear',false)
  const start=await shot(phase+'Start')
  assert(Math.abs(start.y-7.439004)<.01)
  if(phase==='failure'){
    await page.evaluate(()=>walk.vehicleLab.stage())
    await advance(.1);await page.evaluate(()=>walk.vehicleLab.cancel());await shot('cancel')
    await advance(.1);await page.evaluate(()=>walk.vehicleLab.retry())
    const fresh=await shot('retry')
    assert(fresh.stale===1&&fresh.effects===0&&fresh.bodies===1)
    await checkpoint()
    const previous=await raw()
    await page.evaluate(key=>{
      const write=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v){if(k===key)throw Error('fixture');return write.call(this,k,v)}
      window.restoreWrite=()=>{Storage.prototype.setItem=write}
    },key)
    await command('lamps')
    const pending=await shot('pending')
    assert.equal(await raw(),previous)
    assert(pending.status==='pending'&&pending.unit.condition.requested)
    await page.evaluate(()=>restoreWrite())
    await checkpoint();await checkpoint()
    const durable=await shot('durable')
    assert(durable.status==='durable'&&durable.effects===1&&await raw()!==previous)
    await restart();await visit();await command('dark')
    const after=await shot('restarted')
    const duplicate=await page.evaluate(()=>{
      const found=new Set()
      walk.scene.traverse(o=>{
        for(const m of [o.material].flat()){
          if(!m||m.customProgramCacheKey().split('-ambient-v2-').length<3)continue
          let name=o.name
          for(let p=o.parent;p;p=p.parent)if(p.name)name=p.name+'/'+name
          found.add(name+' '+m.type+' '+m.customProgramCacheKey().slice(-180))
        }
      })
      return [...found]
    })
    console.log('Ambient wrappers after host restart',duplicate)
    assert(after.effects===1&&!after.unit.condition.requested&&after.unit.condition.revision===2)
    const newer=JSON.stringify({version:2,data:{opaque:'preserve'}})
    await page.evaluate(([k,v])=>{walk.things.stop();localStorage.setItem(k,v)},[key,newer])
    // Isolate the foreign-version startup from the hot-restart case.
    await page.reload()
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await settle()
    await visit();await command('lamps');await checkpoint()
    assert.equal((await shot('protected')).status,'newer')
    assert.equal(await raw(),newer)
    return
  }
  await tap('e');await advance(.1);await tap('1')
  const paid=await shot('paid')
  assert(paid.driving&&paid.cash===33&&paid.grants===1)
  await tap('e');await advance(1.4)
  await page.evaluate(()=>walk.vehicleLab.restartClock())
  await command('charge','break','lock','lamps')
  const initial=await shot('changed')
  assert.equal(initial.unit.condition.stores[0].amount,12345)
  await advance(.1);await checkpoint()
  assert.equal((await shot('saved')).status,'durable')
  await advance(.1);await visit('B')
  const away=await shot('away')
  assert(Math.abs(away.y-8.14694)<.01)
  assert(!away.pages.some(k=>['0_-1','1_-1'].includes(k))&&!away.handles&&!away.wallRefs&&!away.proxies&&!away.unit.leases.length&&away.unit.controller==='remote')
  await advance(.1);await command('debit')
  const remote=await shot('remote')
  assert(!remote.handles&&!remote.wallRefs&&!remote.playerSound)
  assert.equal(remote.unit.condition.stores[0].amount,12340)
  await advance(.1)
  for(const label of ['winter','reload']){
    await visit('A','Snow')
    const s=await shot(label),c=s.unit.condition
    assert.equal(s.unit.id,start.unit.id)
    assert(c.stores[0].amount===12340&&s.lens===0&&c.rear&&c.requested&&s.proxies===1&&s.grants===1)
    await advance(.1);await tap('e')
    const drive=await shot(label+'Drive')
    assert(drive.driving&&drive.cash===33&&drive.grants===1&&!drive.proxies&&drive.unit.condition.engine==='running')
    if(label==='reload')break
    await advance(.1);await tap('e');await advance(1.4)
    assert.equal((await shot('exit')).bodies,1)
    await visit('C');await advance(.1);await tap('e')
    const sedan=await shot('sedanOffer')
    assert(sedan.offer&&!sedan.driving&&sedan.unit.id!==start.unit.id&&Math.abs(sedan.y-7.380902)<.01)
    await advance(.1);await tap('Escape')
    assert(!(await shot('cancelled')).offer)
    await page.evaluate(()=>walk.things.flush())
    await page.reload()
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await settle()
  }
}
