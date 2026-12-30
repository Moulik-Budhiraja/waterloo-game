import {strict as assert} from 'node:assert'

const events=(row,event)=>row.trace.filter(e=>!e.channel&&e.event===event)
export async function encounters({reset,advance,checked,sample,page,poses}){
  const people=mode=>checked(mode=>walk.doorQA.visitors(mode),mode)
  const only=process.env.DOOR_CASES?.split(',')
  const run=name=>!only||only.includes(name)
  for(const [name,mode,fast,kind] of [
    ['courtesy','hold',false,'nod'],['ordinary','close',false],['slam','close',true,'flinch'],['unseen','hidden',true]
  ]){
    if(!run(name))continue
    await reset(name,'plate',{open:true,leaf:'both'})
    const setup=await people(mode)
    console.log(name,'hold',setup.visitors,setup.leaves.map(l=>l.held))
    const held=await sample('held',.30)
    assert.equal(held.leaves[0].held,'H')
    assert.equal(events(held,'contact').length,1)
    let result
    if(mode==='hold'){
      assert.equal(events(await sample('approach',1.59),'noticed').length,0)
      result=await sample('passed',1.60)
      assert.equal(events(result,'crossed').length,1)
      assert.equal(result.leaves[0].held,null)
    }else{
      const stop=await sample('stop',.60)
      assert(Math.abs(stop.visitors[1].travelled-.55)<.001)
      assert.equal((await checked(f=>walk.doorQA.close(f),fast)).status,'accepted')
      const end=fast?1:1.24
      result=await sample('seated',end)
      // 0.64 s is 76.8 solver ticks. Preserve the exact marker and check
      // the first whole tick after it within the specified one-step tolerance.
      if(result.leaves[0].q>0)result=await sample('settled',end+1/120)
      assert.equal(result.leaves[0].q,0)
      assert(Math.abs(events(result,'seated')[0].time-end)<=1/120+1e-8)
      assert(Math.abs(events(result,'seated')[0].speed-(fast?3.225:2.015625))<1e-6)
    }
    assert.deepEqual(events(result,'noticed').map(e=>e.kind),kind?[kind]:[])
    if(kind)assert(events(result,'noticed')[0].performed)
    await sample('response',result.time+.28)
    const travel=async dest=>{
      const [,x,z,yaw,pitch]=poses.find(([n])=>n===dest)
      return checked(async({x,z,yaw,pitch})=>{
        if(!await walk.go(x,z,yaw,pitch))throw Error('Travel failed')
        walk.chase.place(yaw,pitch);walk.update(0,true)
        return walk.doorQA.pose()
      },{x,z,yaw,pitch})
    }
    const away=await travel('gate')
    assert.equal(away.inside,'SLC')
    const saved=await checked(()=>{
      const snapshot=walk.doorQA.checkpoint()
      const persisted=JSON.parse(localStorage.getItem('waterloo.thing.1.door-handling')??'null')
      if(JSON.stringify(persisted?.data)!==JSON.stringify(snapshot))throw Error('Door checkpoint was not durable')
      return snapshot
    })
    console.log(name,'checkpoint',saved.facts??[])
    assert.equal(saved.facts?.length??0,kind?1:0)
    // On a shared GPU let Chrome reclaim the old scene before loading
    // the same URL again. Keep the origin and persisted world unchanged.
    if(process.env.DOOR_SMOKE){
      const url=page.url()
      await page.goto('about:blank',{timeout:90000})
      await page.goto(url,{timeout:90000})
    }else await page.reload({timeout:90000})
    console.log(name,'reloaded')
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    await checked(()=>walk.clockQA.pin(Date.parse('2026-10-06T17:00:00Z'),'Clear'))
    const restored=await reset(name+'-return','plate')
    assert.equal(restored.facts.length,kind?1:0)
    await people('meet')
    const reunion=await sample('recognition',.28)
    const response=kind==='nod'?'returning nod':'guarded'
    assert.deepEqual(events(reunion,'noticed').map(e=>e.kind),kind?[response]:[])
    if(kind)assert(events(reunion,'noticed')[0].performed)
    assert.equal(reunion.facts.length,0)
    await travel('gate')
    await reset(name+'-again','plate')
    await people('meet')
    assert.equal(events(await sample('quiet',.28),'noticed').length,0)
  }
  if(run('timeout')){
    await reset('timeout','plate',{open:true,leaf:'both'})
    await people('wait')
    assert.equal((await advance(1.99)).leaves[0].held,'H')
    assert.equal((await sample('released',2)).leaves[0].held,null)
  }
  if(run('resident')){
    await reset('resident','plate',{leaf:'both'})
    await people('push')
    const manual=await sample('manual',.30)
    assert.equal(events(manual,'commit')[0]?.actor,'R')
    assert((await sample('opened',.8)).leaves.some(l=>l.q>0))
  }
}
