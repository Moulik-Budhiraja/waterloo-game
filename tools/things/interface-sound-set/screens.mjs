import assert from 'node:assert/strict'
const state=page=>page.evaluate(()=>interfaceQA.current.state())
export async function quad({page,at,key,reset,send,pair,save,starts,out}){
  const tap=id=>page.locator('#'+id).tap({timeout:4000})
  const minute=()=>page.evaluate(()=>Math.floor(walk.waterloo.value.minute))
  await reset()
  await key('m')
  assert.equal(await page.locator('nav button').count(),10)
  await at(200);await page.locator('nav button').nth(1).hover()
  assert.equal(await page.locator('[data-place="1"].highlight').count(),2)
  await at(400)
  const cdp=await page.context().newCDPSession(page),b=await page.locator('#conditions').boundingBox()
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
  await at(480);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await page.locator('#timeOfDay').focus()
  await at(700);await key('ArrowRight');assert.equal(await minute(),721)
  await at(900);await tap('autoClock');assert.equal(await minute(),720)
  await at(1100);await tap('returnMap')
  const chart=await page.locator('#full').boundingBox()
  const pin=async(x,y)=>{
    await page.touchscreen.tap(chart.x+x,chart.y+y)
    await page.waitForSelector('#clearPin',{timeout:6000})
  }
  await at(1300);await pin(5,5);assert(await page.locator('#depart').isHidden())
  await pair('miss')
  await at(1500);await tap('clearPin')
  await page.evaluate(()=>{
    const h=walk.hud,mark=h.mark
    h.mark=(x,z)=>{
      h.mark=mark
      const result=mark(x,z)
      window.landingProof={x,z,result}
      return result
    }
  })
  await at(1700);await pin(chart.width*.81,chart.height*.644)
  assert(await page.locator('#depart').isVisible())
  const landing=await page.evaluate(()=>landingProof),{x,z,result}=landing
  save('landing',landing)
  assert(Math.abs(Math.hypot(x-result.x,z-result.z)-result.offset)<.001)
  assert((await page.locator('#pinMeta').innerText()).includes(String(result.offset)))
  console.log('Landing',result.offset)
  await pair('accepted')
  await at(2000);await tap('resume')
  const map=await state(page)
  save('map',map)
  const decisions=map.trace.filter(e=>e.decision)
  console.log(decisions)
  assert.deepEqual(decisions.map(e=>e.decision),['map-open','hover','select','slider','toggle','back','error','back','waypoint','map-close'])
  assert.deepEqual(starts(map),['map-close'])
  await reset()
  for(const e of decisions)await send(e.decision,e.ms)
  assert.deepEqual(starts(await state(page)),decisions.map(e=>e.decision))
  await reset();await key('m')
  await page.evaluate(async()=>{
    const h=walk.hud,r=h.full.getBoundingClientRect()
    const q=h.dropPin(r.x+r.width*.81,r.y+r.height*.644)
    h.cancelPreview();await q
  })
  await key('Escape')
  assert(!(await state(page)).trace.some(e=>e.decision==='waypoint'))
  for(const mode of ['keyboard','touch','muted']){
    await reset({percent:mode==='muted'?0:100})
    if(mode==='touch')await tap('phone')
    else await key('p')
    for(const ms of [120,240]){
      await at(ms);await page.evaluate(t=>walk.ui.seek(t),ms)
      if(mode==='keyboard')await pair('rise-'+ms)
    }
    await at(320)
    if(mode==='touch')await page.locator('#phonePanel [data-app="1"]').tap()
    else await key('2')
    assert.equal(await page.locator('#phonePanel').getAttribute('data-page'),'Wallet')
    if(mode==='muted'){await at(500);await page.evaluate(()=>interfaceQA.current.volume(1))}
    await at(600)
    if(mode==='touch')await page.locator('#phonePanel > button').tap()
    else await key('Escape')
    const phone=await state(page)
    save('phone-'+mode,phone)
    assert.deepEqual(starts(phone),mode==='muted'?['phone-lower']:['phone-raise','select','phone-lower'])
  }
  await reset()
  for(const [ms,d,cash] of [[0,1,46],[300,-1,45]]){
    await at(ms)
    assert.equal(await page.evaluate(d=>{
      if(!walk.city.state.record('QA',d))throw Error('receipt')
      walk.city.notify('QA receipt',true);walk.city.refreshHint()
      return walk.city.state.data.cash
    },d),cash)
    await pair('cash-'+cash)
  }
  await send('error',900)
  const receipts=await state(page)
  save('receipts',receipts)
  assert.deepEqual(starts(receipts),['money-in','money-out','error'])
  await reset()
  await page.evaluate(()=>{walk.city.notify('QA notice');walk.city.refreshHint()})
  await at(100);await page.evaluate(()=>walk.city.refreshHint())
  assert.deepEqual(starts(await state(page)),['notification'])
  await pair('notice')
  await reset();await key('p');await at(40)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await at(80);await page.keyboard.up('p');await at(300)
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  const blur=await state(page)
  save('blur',blur)
  assert.deepEqual(starts(blur),['phone-raise'])
  assert.equal(blur.active,0)
  await key('Escape')
  await contracts(page,save)
  const faults=await page.evaluate(async()=>{
    const reports=[]
    for(const mode of ['cold','throw']){
      interfaceQA.reset({cold:mode==='cold',fault:mode==='throw'})
      const old=interfaceQA.current
      await old.send('select',0)
      reports.push(old.state())
      old.gate(true)
      await old.at(200)
      for(let i=0;i<2;i++)interfaceQA.restart()
      const fresh=interfaceQA.current
      await fresh.send('select',300);await fresh.at(600)
      reports.push(fresh.state())
    }
    return reports
  })
  save('faults',faults)
  for(const [i,s] of faults.entries()){
    assert.deepEqual(starts(s),i%2?['select']:[])
    assert.equal(s.nodes+s.active+s.pool.handles,0)
  }
  await surfaces(page,save)
  await longRun(page,out,save,reset,'hover')
  await at(500)
  await page.evaluate(()=>{
    const ui=interfaceProbe.ui,owner='retired-command'
    const remove=ui.register(owner,{id:owner,title:owner,slot:'menu',kind:'menu',capture:'blocking'})
    ui.present(owner,owner,{revision:1,title:owner,items:[{id:'pending',label:'Pending',command:()=>new Promise(done=>window.completeOld=done)}]})
    ui.dispatch('pending','down','keyboard')
    remove()
    walk.waterloo.set({minute:720,sky:'Clear'})
  })
  await at(600)
}
export async function library({page,reset,key,at,starts,pair,save,out}){
  await at(900);await page.evaluate(()=>completeOld())
  assert.deepEqual(starts(await state(page)),[])
  await at(1200)
  await longRun(page,out,save,reset,'slider')
  await page.evaluate(()=>{walk.city.devices.a.revoked=true})
  await key('p');await pair('revoked')
  await at(300);await key('Escape')
  await at(500);await page.evaluate(()=>{walk.city.devices.a.revoked=false})
  await at(600);await key('p');await page.evaluate(()=>walk.ui.seek(240));await pair('restored')
  const s=await state(page);save('access',s)
  assert.deepEqual(starts(s),['error','back','phone-raise'])
  await at(900);await key('Escape')
}

import {writeFileSync} from 'node:fs'
async function longRun(page,out,save,reset,cue){
  const result=await page.evaluate(id=>endurance(id),cue)
  console.log(cue,result)
  save(cue+'-duration',result)
  assert.deepEqual([result.starts,result.last,result.state.drops.rate,result.state.active],[55385,7199920,664615,0])
  const {log,slots}=await page.evaluate(()=>contacts)
  save(cue+'-trace',{log,slots})
  const peaks=[]
  for(const base of [0,7190000]){
    const data=Buffer.from(await page.evaluate(t=>clip(t),base),'base64')
    writeFileSync(out+'/'+cue+'-'+base+'.f32',data)
    const samples=new Float32Array(data.buffer,data.byteOffset,480000)
    for(const [i,t] of log.entries()){
      if(t<base||t>=base+9968)continue
      const start=(t-base)*48,peak=Math.max(...samples.slice(start,start+1536))
      assert(peak>0)
      peaks[slots[i]]??=peak
      assert(Math.abs(peak-peaks[slots[i]])<.0001)
      assert(samples.slice(start+1536,start+6240).every(x=>x===0))
    }
  }
  await reset()
}

// Present absent owners through the public attachment, sealing mirrors with
// the same token. Keep all fixture state out of the shipped catalogue.
async function contracts(page,save){
  const cases=await page.evaluate(async()=>{
    const cases={}
    async function run(name,events){
      interfaceQA.reset()
      const q=interfaceQA.current,p=q.producer
      let token,id=0
      for(const [ms,outcome,mode] of events){
        await q.at(ms)
        if(mode!=='mirror')token=p.begin(++id)
        if(mode==='reserved')q.service.reserve(token)
        p.result({token,outcome,revision:1,control:name,device:'fixture',phase:'confirmed',
          visible:mode!=='hidden',dedicated:false})
        p.end(id)
        await Promise.resolve()
      }
      await q.at(events.at(-1)[0]+216)
      cases[name]=q.state()
    }
    await run('lock',[[0,'error'],[300,'unlock'],[600,'unlock','mirror']])
    await run('click',[[0,'error'],[300,'unlock','reserved']])
    await run('notice',[[0,'notification'],[100,'notification','mirror'],[1499,'notification'],[1500,'notification'],[1510,'urgent']])
    await run('quiet',[[0,'notification','hidden'],[1510,'urgent','reserved']])
    return cases
  })
  save('contracts',cases)
  for(const [name,expected] of Object.entries({lock:['error','unlock'],click:['error'],notice:['notification','notification','urgent'],quiet:[]})){
    const s=cases[name]
    assert.deepEqual(s.trace.filter(e=>e.phase==='start').map(e=>e.kind),expected)
    assert.equal(s.active+s.pool.handles+s.nodes,0)
  }
  assert.equal(cases.notice.trace.filter(e=>e.phase==='end').at(-1).ms,1726)
}

async function surfaces(page,save){
  await page.evaluate(()=>interfaceQA.reset())
  await page.keyboard.press('m')
  await page.locator('#settings-open').tap({timeout:5000})
  await page.locator('#settings-back').tap({timeout:5000})
  await page.keyboard.press('Escape')
  const settings=await state(page)
  save('settings',settings)
  assert(settings.trace.some(e=>e.control==='open'&&e.decision==='select'))
  assert(settings.trace.some(e=>e.control==='close'&&e.decision==='back'))
  const report=await page.evaluate(async()=>{
    const ui=interfaceProbe.ui,inventory=ui.inventory()
    const body=[...document.querySelectorAll('[data-ui-body]')].map(n=>n.dataset.uiBody)
    const results=[]
    const legacy={
      phone:'handset',pause:'map',map:'map',resume:'map-close',conditions:'weather',returnMap:'back',
      autoClock:'toggle',autoWeather:'toggle',dawn:'time',dusk:'time',timeOfDay:'slider',
      depart:'travel owns departure',clearPin:'back',act:'prompt or physical use',closeLift:'back',
      audio:'speaker gesture',retry:'pre-ready',jump:'physical',primary:'physical',auxiliary:'physical',
      sprint:'physical',review:'touch review',credit:'external attribution',source:'external source'
    }
    const unknown=[...document.querySelectorAll('button,input,a[href]')].filter(n=>
      !n.closest('#settings-page,#phonePanel,[data-ui-body],#skies,#stops,nav,.ui-menu,.ui-display,.ui-value')&&
      n.dataset.place===undefined&&!Object.hasOwn(legacy,n.id)&&n.id!=='settings-open'&&!n.matches('.touch-resume'))
      .map(n=>n.outerHTML.slice(0,120))
    for(const kind of ['menu','wheel','handset','map','display','hud']){
      interfaceQA.reset()
      const q=interfaceQA.current
      const owner='surface-'+kind
      const off=ui.register(owner,{id:kind,title:kind,kind,slot:'menu',capture:kind==='display'||kind==='hud'?'controls':'blocking'})
      const show=(revision,command)=>ui.present(owner,kind,{title:kind,revision,items:[{id:owner,label:kind,command}]})
      const click=()=>document.querySelector('[data-control="'+owner+'"]').click()
      if(!show(1,()=>{}))throw Error('Missing '+kind)
      click();await Promise.resolve()
      await q.at(500)
      let finish
      show(2,()=>new Promise(done=>{finish=done}))
      click();off();finish();await Promise.resolve();await Promise.resolve()
      results.push([kind,q.state().trace.filter(e=>e.phase==='start').map(e=>e.kind)])
    }
    // Mirror the exact accepted outcome boundary for out-of-reach controls.
    // Their world actions (including starting a shift) must not run here.
    const adapters=[]
    for(const [owner,control,outcome] of [
      ['cycles','cycle','select'],['cycles','cycleExtra','error'],['desk','duty','select'],
      ['duty','view','select'],['duty','leave','back'],['touch-hud-layout','review','select'],
      ['choices','0','select'],['phone','close','back'],['phone','present','phone-raise'],
      ['map','open','map-open'],['conditions','autoClock','toggle'],['settings','open','select'],
      ['hud','hint','notification'],['lift','lift','select']
    ]){
      interfaceQA.reset()
      const q=interfaceQA.current
      ui.feedback(owner,control,outcome,false,true)
      await Promise.resolve()
      await q.at(500)
      ui.feedback(owner,control,'cancel')
      await q.at(800)
      adapters.push({owner,control,outcome,starts:q.state().trace.filter(e=>e.phase==='start').map(e=>[e.ms,e.kind])})
    }
    return {inventory,body,results,adapters,legacy,unknown}
  })
  save('surfaces',report)
  console.log('surfaces',report)
  for(const row of report.adapters)assert.deepEqual(row.starts,[[0,row.outcome]])
  assert.deepEqual(report.unknown,[])
  for(const item of report.inventory)assert(item.capture==='passive'||item.owner==='touch-hud-layout'&&item.id==='review',JSON.stringify(item))
  for(const name of report.body)assert(['cycle','cycleExtra','desk','duty'].includes(name),name)
  for(const [kind,list] of report.results)assert.deepEqual(list,['select'],kind)
}
