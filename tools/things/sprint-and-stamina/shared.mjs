import assert from 'node:assert/strict'
import {resolve} from 'node:path'

export async function shared({page,out,save,near,reset,sample,down,up}){
  await reset('miss')
  await page.mouse.click(480,300)
  const first=await sample('first',.15)
  near(first.current,94)
  await page.mouse.click(480,300)
  const miss=await sample('recovery',.2)
  near(miss.current,94)
  assert.equal(miss.phase,'recovering')
  const end=await sample('finish',.2)
  assert.equal(end.phase,undefined);near(end.current,94)
  assert.equal(end.punches,1)
  for(const result of ['denied','cancel-before','cancel-after','contact']){
    await reset(result)
    const accepted=['cancel-after','contact'].includes(result)
    if(accepted){
      await page.evaluate(()=>walk.staminaTest.action('start'))
      await sample('start',result==='contact'?.15:.1)
    }
    await page.evaluate(result=>{
      walk.staminaTest.action(result)
      if(result==='contact')walk.staminaTest.action(result)
    },result)
    const v=await sample('injected')
    near(v.current,accepted?94:100);near(v.practice,0)
  }
  for(const mode of ['climb','normal','hang','mantle']){
    await reset(mode)
    const start=await page.evaluate(mode=>{
      const s=walk.staminaTest
      const load=s.bind('carry-heavy-objects','load')
      const water=mode==='normal'
      const owner=water?'surface-swimming':'ledge-grab-and-mantle',channel=water?'water':'climb'
      const handle=s.bind(owner,channel)
      const heavy={...s.receipt(),start:0,end:1,mode:'heavy',total:40,carriers:2,drive:1,metres:0}
      const start=mode==='climb'?1:0,drive=mode==='climb'?.5:mode==='mantle'?.52:1
      const motion={...s.receipt(),start,end:start+drive,mode,drive,metres:water?2:0}
      window.replayEffort=()=>{
        s.bind('carry-heavy-objects','load');s.bind(owner,channel)
        return [load.sample(heavy),handle.sample(motion)]
      }
      return [(water||mode==='climb')?load.sample(heavy):true,handle.sample(motion)]
    },mode)
    assert.deepEqual(start,[true,true])
    if(mode==='climb')near((await sample('set-down',1)).current,94)
    const value=await sample('injected',mode==='climb'?.5:mode==='mantle'?.525:1)
    near(value.current,{climb:88,normal:90,hang:94,mantle:93.76}[mode])
    assert.deepEqual(await page.evaluate(()=>replayEffort()),[false,false])
    near((await sample('replaced')).current,value.current)
  }
  for(const current of [14.999,15]){
    await reset('powered'+current,current)
    const result=await page.evaluate(()=>{
      const s=walk.staminaTest,h=s.bind('wall-scramble','powered')
      return h.spend('wall-kick',s.receipt())
    })
    const v=await sample('injected')
    if(current===15){assert.equal(result.amount,15);near(v.current,0);assert.deepEqual(v.events,['empty'])}
    else{assert.equal(result.reason,'denied');near(v.current,current)}
  }
  await page.evaluate(async()=>{
    walk.controllerTest.clear()
    await walk.mantleTest.reset({})
    walk.staminaTest.reset()
  })
  await down('Space')
  await page.evaluate(()=>walk.staminaTest.clock(3/120,120))
  await up('Space')
  const ledge=await page.evaluate(()=>{
    walk.staminaTest.clock(60/120,120)
    return {current:walk.staminaTest.read().current,grounded:walk.p.grounded,events:walk.mantleTest.trace().events}
  })
  save('real-ledge',ledge)
  assert(ledge.grounded);near(ledge.current,93.76)
  await page.evaluate(()=>walk.mantleTest.clear())
  for(const tired of [false,true]){
    await page.evaluate(async()=>{
      walk.controllerTest.clear();walk.controls.clear();walk.activityTest.isolate(false)
      await walk.go(1075.7175,397.1314,3.74279,.18)
      await walk.streaming.drain();await __take.drain()
      walk.staminaTest.isolate(true);walk.staminaTest.reset()
    })
    async function water(label,frames){
      const name=(tired?'tired-':'lake-')+label
      const v=await page.evaluate(async frames=>{
        const s=walk.staminaTest,offset=s.trace().length
        let swimming=0
        for(let i=0;i<frames;i++){
          __take.presentation((performance.now()+1000/60)*.06)
          walk.update(1/60)
          if(walk.p.swimming)swimming++
        }
        await __take.drain()
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        const events=s.trace().slice(offset),{current,gate,time}=s.read()
        const seconds=mode=>events.filter(e=>e.kind==='walker'&&e.mode===mode).reduce((n,e)=>n+e.drive,0)
        return {current,gate,time,swimming,speed:walk.p.speed,normal:seconds('normal'),fast:seconds('fast'),
          empty:events.filter(e=>e.kind==='empty').length}
      },frames)
      save(name,v)
      for(const wide of [false,true]){
        await page.evaluate(wide=>{
          const camera=walk.chase.camera,old=camera.clone()
          try{
            if(wide){camera.position.set(1090,5,411);camera.lookAt(1079,-7,402)}
            camera.fov=55;camera.updateProjectionMatrix();walk.render()
          }finally{camera.copy(old);camera.updateMatrixWorld()}
        },wide)
        await page.screenshot({path:resolve(out,name+(wide?'-wide':'-follow')+'.jpg'),quality:92})
      }
      return v
    }
    await water('reset',0)
    await down('w')
    const initial=await water('normal',138)
    assert(initial.normal>0);near(initial.current,100-initial.normal*4)
    if(tired)await page.evaluate(()=>walk.staminaTest.reset(5))
    await down('Shift')
    const mid=await water('half',30),fast=await water('fast',30)
    assert.equal(mid.swimming+fast.swimming,60)
    if(tired){
      near(mid.current,0);assert.equal(mid.empty,1);near(fast.normal,.5);near(fast.current,0)
    }else near(fast.current,initial.current-10)
    await up('w','Shift')
    const tread=await water('tread',130)
    near(tread.current,tired?5:fast.current);near(tread.normal+tread.fast,0)
  }
  const live=await page.evaluate(async()=>{
    walk.staminaTest.isolate(false)
    await walk.go(588.2,172.3,0,.18)
    await walk.streaming.drain();await __take.drain()
    walk.controls.clear()
    for(let i=0;i<36;i++)walk.update(1/60)
    const s=walk.staminaTest,m=walk.city.boundMelee
    s.reset()
    const events=[]
    const off=m.subscribe(e=>events.push(e.event))
    try{
      const accepted=m.tap({x:0,y:0,pad:0},0)
      for(let i=0;i<36;i++)walk.update(1/60)
      return {accepted,events,current:s.read().current}
    }finally{off()}
  })
  save('live-melee',live)
  assert(live.accepted);assert.equal(live.events.filter(e=>e==='swing').length,1);near(live.current,94)
}
