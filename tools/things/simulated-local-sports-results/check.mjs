// node tools/things/simulated-local-sports-results/check.mjs 1 /absolute/output [1F 1W ...]
// node tools/things/simulated-local-sports-results/check.mjs 2 /absolute/output [4F 4W ...]
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {isAbsolute,resolve,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {finality} from './finality.mjs'

const [, ,milestone,out,...selected]=process.argv
const codes={1:['1F','1W','2W','2F','3F','3W'],2:['4F','4W','5F','5W','6W','6F']}[milestone]
assert(codes&&selected.every(c=>codes.includes(c)))
assert(isAbsolute(out)&&!resolve(out).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const kickoff=1791046800000
async function trial(browser,url,code){
  const context=await browser.newContext({viewport:{width:800,height:450},deviceScaleFactor:1})
  try{
    const page=await context.newPage()
    console.log('starting',code)
    page.on('crash',()=>console.error('page crashed',code))
    page.setDefaultTimeout(95000)
    page.on('pageerror',e=>console.error(e.message))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,350))})
    await page.clock.setFixedTime(kickoff)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:kickoff,report:null}}))
    await page.addInitScript(()=>{
      window.__take=true
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){walk.freeze();o.disconnect()}
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    console.log('world ready',code)
    await page.evaluate(async t=>{
      walk.freeze(true);walk.clockQA.pin(t,'Clear');walk.chase.distance=2.7
      if(!await walk.go(-612.273,-451.815,.45477,.09))throw Error('Field unavailable')
      walk.update(0,true);walk.render();await document.fonts.ready
    },kickoff)
    await page.waitForFunction(()=>walk.resultsQA?.ready&&walk.resultsQA.edition().version===1)
    console.log('field ready',code)
    const timing=await page.evaluate(()=>walk.clockQA.live().now().instant)
    assert.equal(timing,kickoff)
    const tick=async n=>page.evaluate(({n,wide})=>{
      for(let j=0;j<n;j++)walk.update(1/60)
      const c=walk.chase.camera,copy=c.clone()
      try{
        if(wide){c.position.set(-600,48,-421);c.lookAt(-622.376,16.271,-472.477);c.updateMatrixWorld(true)}
        walk.render()
      }finally{c.copy(copy,false);c.updateMatrixWorld(true)}
    },{n,wide:code.endsWith('W')})
    if(milestone==='2'){
      const shoot=name=>page.screenshot({path:out+'/'+code+'-'+name+'.jpg',type:'jpeg',quality:93})
      const result=await finality(page,code,tick,async name=>{await tick(1);await shoot(name)})
      await page.screenshot({path:out+'/'+code+'.jpg',type:'jpeg',quality:93})
      writeFileSync(out+'/'+code+'.json',JSON.stringify({result,trace:await page.evaluate(()=>walk.resultsQA.trace())})+'\n')
      console.log('passed',code)
      return result
    }
    const data=await page.evaluate(({code,kickoff})=>{
      const q=walk.resultsQA
      if(code[0]==='1')return {edition:q.edition(),generation:q.reset('schools',kickoff)}
      if(code[0]==='2')return {generation:q.reset('ohl',Date.parse('2026-09-18T22:59:59.999Z'))}
      return {generation:q.reset('legacy',kickoff-1000)}
    },{code,kickoff})
    console.log('detached ready',code)
    let result
    if(code[0]==='1'){
      await tick(6)
      const first=await page.evaluate(()=>{
        const q=walk.resultsQA,id='warriors-9409',row=q.live.fixture(id)
        return {id:row.id,dated:q.live.fixture(id+'/2026-10-03').id,start:row.start,s:q.live.snapshot(id),
          strip:[...document.querySelectorAll('.readout-extra')].map(x=>x.innerText).filter(Boolean)}
      })
      await page.screenshot({path:out+'/'+code+'.jpg',type:'jpeg',quality:93})
      const {rows,warriors,laurier,matches,local}=data.edition.coverage
      assert.deepEqual([rows,warriors,laurier,matches,local,matches-local],[249,132,117,246,187,59])
      assert.equal(first.id,first.dated);assert.equal(first.start,kickoff)
      assert.deepEqual(first.s.score,[0,0]);assert.equal(first.s.winner,null)
      assert.equal(first.s.period,1);assert.equal(first.s.remaining,900000)
      assert.equal(first.strip.filter(x=>/15:00/.test(x)&&/0\s*[–-]\s*0/.test(x)).length,1)
      await tick(54)
      const copy=await page.evaluate(async()=>{
        const q=walk.resultsQA,id='warriors-9409',other='laurier-reciprocal'
        const accepted=q.feed(id,{alias:other}),again=q.feed(id,{alias:other})
        const {plays}=await q.drain(other)
        return {accepted,again,id:q.service.fixture(other).id,starts:plays.filter(p=>p.type==='start').length}
      })
      assert.deepEqual(copy,{accepted:true,again:false,id:first.id,starts:1})
      // Opening the starter handset hides the HUD, but cannot pause the match
      // or make the watcher request another kickoff when returning to play.
      await page.keyboard.down('p')
      await page.evaluate(()=>walk.ui.seek(40))
      await page.keyboard.up('p')
      await page.evaluate(()=>walk.ui.seek(200))
      await page.keyboard.press('Escape')
      await tick(6)
      const restored=await page.evaluate(()=>({
        clock:walk.clockQA.live().now().instant,
        plays:walk.resultsQA.live.plays('warriors-9409').map(p=>p.id),
        strip:[...document.querySelectorAll('.readout-extra')].map(x=>x.innerText).filter(Boolean)
      }))
      assert.deepEqual(restored.strip,first.strip)
      assert.equal(restored.clock,kickoff)
      result={first,copy,restored,coverage:data.edition.coverage}
    }else if(code[0]==='2'){
      await tick(60)
      const row=await page.evaluate(()=>walk.resultsQA.service.fixture('kitchener-rangers-fans.2026-09-27.aud.main'))
      assert.equal(row.start-row.scheduled,14400000);assert.equal(row.start,Date.parse('2026-09-27T22:00Z'))
      await tick(60)
      const start=await page.evaluate(async()=>{
        const q=walk.resultsQA,id='ohl-2026-5',prior=(await q.drain(id)).snapshot
        q.advanceTo(prior.fixture.start)
        const active=(await q.drain(id)).snapshot,reverse=q.service.fixture('ohl-2026-13')
        return {prior,active,reverse}
      })
      assert.equal(start.prior.phase,'scheduled');assert.equal(start.prior.score,null)
      assert.deepEqual(start.active.score,[0,0]);assert.equal(start.active.fixture.venue,'The Aud')
      assert.equal(start.reverse.home,start.active.fixture.away);assert.equal(start.reverse.away,start.active.fixture.home)
      await tick(60)
      assert.equal(await page.evaluate(g=>walk.resultsQA.feed('ohl-2026-38',{generation:g-1}),data.generation),false)
      assert.equal(await page.evaluate(()=>walk.resultsQA.service.fixture('ohl-2026-38').start),row.start)
      result={row,start}
    }else{
      const read=()=>page.evaluate(()=>walk.resultsQA.drain('warriors-9409'))
      for(const elapsed of [0,60000,14400000]){
        await tick(60)
        await page.evaluate(t=>walk.resultsQA.advanceTo(t),kickoff+elapsed)
        if(elapsed<14400000)assert.deepEqual((await read()).snapshot.score,[0,0])
      }
      result=await read()
      assert.deepEqual(result.snapshot.score,[3,6]);assert.equal(result.finals.length,1)
      assert.equal(result.finals[0].at,kickoff+3606003)
      for(const reload of [false,true]){
        await page.evaluate(({t,reload})=>{
          const q=walk.resultsQA
          q.reset('legacy',t-1000)
          if(reload){q.advanceTo(t+60000);q.reload()}
          q.advanceTo(t+14400000)
        },{t:kickoff,reload})
        const replay=await read()
        assert.deepEqual(replay.plays,result.plays);assert.deepEqual(replay.finals,result.finals)
      }
      assert.equal(await page.evaluate(()=>walk.resultsQA.fault('checksum')),false)
      await page.evaluate(async()=>{const q=walk.resultsQA;await q.fault('late');q.reload()})
      assert.deepEqual((await read()).finals,result.finals)
      assert.equal(await page.evaluate(()=>walk.resultsQA.trace().find(x=>x.type==='late').value),false)
    }
    if(code[0]!=='1')await page.screenshot({path:out+'/'+code+'.jpg',type:'jpeg',quality:93})
    const trace=await page.evaluate(()=>walk.resultsQA.trace())
    writeFileSync(out+'/'+code+'.json',JSON.stringify({result,trace})+'\n')
    console.log('passed',code)
    return result
  }finally{await context.close()}
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server exited')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
    const baseline={}
    for(const code of selected.length?selected:codes){
      const result=await trial(browser,url,code)
      baseline[code[0]]??=result
      assert.deepEqual(result,baseline[code[0]])
    }
  }finally{await browser?.close();server.kill()}
})
