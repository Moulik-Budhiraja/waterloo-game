// Source-only game probe using the interaction check poses and tests/shifts-play.mjs request isolation.
import {build} from 'esbuild'
import {catalogPlugin} from '../feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {stock,candidate} from '../../../src/things/home-electronics/index.ts'
const value=k=>process.argv[process.argv.indexOf(k)+1]
const test=Number(value('--case'))
assert([1,2].includes(test))
const out=resolve(value('--out'))
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
if(!process.argv.includes('--diagnostic')){
  const base=join(out,'R')
  mkdirSync(base)
  execFileSync(process.execPath,['tools/world/findings/spec-living-and-family-rooms-generator/baseline.mjs',base],{stdio:'inherit'})
}
const url='http://127.0.0.1:54728/?qa'
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin()],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'lounge-'))
let browser
try{
  for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../'+name+'/pack.mjs')
    pack(scratch)
  }
  browser=await chromium.launch({channel:'chromium',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const group of test===1?['sets']:['TC','CT','mixed']){
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(360000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const item=outputFiles.find(f=>f.path===out+path)
      if(item)return r.fulfill({body:Buffer.from(item.contents),contentType:path.endsWith('.css')?'text/css':'text/javascript'})
      if(path==='/')return r.fulfill({path:'index.html',contentType:'text/html'})
      const match=path.match(/^\/assets\/([a-z-]+)-(\d+)\.woff2$/)
      if(match)return r.fulfill({path:'node_modules/@fontsource/'+match[1]+'/files/'+match[1]+'-latin-'+match[2]+'-normal.woff2'})
      if(existsSync(scratch+path))return r.fulfill({path:scratch+path})
      if(existsSync('public'+path))return r.fulfill({path:'public'+path})
      console.warn('missing',path)
      return r.abort()
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
     let seed=12345
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:360000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    await page.waitForFunction(()=>walk.things.ready&&walk.furnitureQA)
    const setup=await page.evaluate(async()=>{
      const w=walk
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-392,73,0,.3)
      const l=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
      return [l.b.id,r.level,r.y,w.waterloo.value.sky,w.waterloo.value.minute]
    })
    console.log(setup)
    assert.deepEqual(setup.slice(0,2),[440380006,1])
    assert.deepEqual(setup.slice(3),['Clear',720])
    assert(Math.abs(setup[2]-3.099)<.001)
    await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
    await page.evaluate(async()=>{await document.fonts.ready;await walk.materialQA.settled()})
    const save=(name,data)=>writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2))
    const key=(k,down)=>down?page.keyboard.down(k):page.keyboard.up(k)
    if(group==='CT'||group==='TC'){
      const trace=[]
      await page.evaluate(()=>{window.historyR=[];walk.controls.arbitration.service.subscribe(e=>historyR.push(e))})
      const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(.01)},n)
      for(const mark of group){
        await page.evaluate(t=>{
          const w=walk
          w.p.teleport(t?-379.511470:-382.503132,w.rooms.active.y,t?81.553753:79.524793,-.836163)
          w.chase.place(t?-.251163:-.836163,t?1.017:.54);w.update(0,true)
        },mark==='T')
        await tick(10)
        const before=await page.evaluate(()=>walk.furnitureQA.snapshot())
        await key('e',true);await tick(5);await key('e',false);await tick(85)
        if(mark==='C'){await key('w',true);await tick(5);await key('w',false);await tick(45)}
        const result=await page.evaluate(()=>({after:walk.furnitureQA.snapshot(),arbitration:historyR}))
        trace.push({mark,before,...result})
        console.log(group,mark,before.winner,result.arbitration.filter(e=>e.event!=='reject').map(e=>[e.event,e.reason]),result.after.trace.map(e=>[e.event,e.time]))
        save(group,trace)
        assert(before.winner)
        const attempts=result.arbitration.filter(e=>e.event==='begin')
        const failure=result.arbitration.some(e=>e.event==='failure'&&e.reason==='handler')
        if(trace.length===1)assert(!failure&&result.after.trace.some(e=>e.event==='commit'))
        else assert(failure||result.after.trace.filter(e=>e.event==='begin').length>=3)
        console.log('legacy',mark,{attempts:attempts.length,failure})
      }
    }else{
      let log=[],name=''
      const qa=(fn,...args)=>page.evaluate(([fn,args])=>electronicsQA[fn](...args),[fn,args])
      async function start(model,mode){
        name=model+'-'+mode;log=[]
        await qa('reset',model)
        console.log(name)
        return at(0,undefined,true)
      }
      async function at(ms,fault,photo=false){
        const state=await qa('advance',ms,fault)
        log.push(state)
        if(photo)for(const view of photo==='eyes'?['eyes']:name.endsWith('cycle')?['follow','wide','detail']:['follow','wide']){
          const frame=await page.evaluate(v=>electronicsQA.capture(walk.renderer,v),view)
          assert(frame.jpg.length>7000&&frame.triangles>0)
          writeFileSync(join(out,name+'-'+ms+'-'+view+'.jpg'),Buffer.from(frame.jpg,'base64'))
          delete frame.jpg
          state[view]=frame
          if(frame.rays)assert(frame.rays.length===5&&frame.rays.every(r=>r.clear&&r.ndc.every(n=>Math.abs(n)<1)))
        }
        save(name,log)
        return state
      }
      async function press(t,mode='key'){
        await at(t)
        if(mode==='touch')await qa('input')
        else{
          await key('e',true)
          if(mode==='hold'){
            await at(t+200);await key('e',true)
            assert.equal((await at(t+450,undefined,true)).state.channel,1)
            await at(t+600,undefined,true);await at(t+800)
          }
          else await at(t+50)
          await key('e',false)
        }
      }
      async function interrupt(t){
        await at(t+100);await key('w',true);await at(t+150);await key('w',false)
      }
      const count=(s,event)=>s.events.filter(e=>e.event===event).length
      if(test===1){
        assert.equal(candidate('tube',{depth:400,width:1600,rating:25000,vent:50,bend:25,cable:50,approved:true}),'support')
        for(const model of ['full','compact','tube','standing']){
          await start(model,'cycle')
          for(const [i,t] of [100,900,1700].entries()){
            await press(t)
            assert.equal((await at(t+449)).state.channel,i)
            const hit=await at(t+450,undefined,true)
            console.log(t,hit.winner,hit.state,hit.events.slice(-4))
            assert.equal(hit.state.channel,(i+1)%3)
            assert.deepEqual(hit.notes,[741,741,403].slice(0,i+1))
            assert.equal(hit.state.watts,i===2?0:stock[model].watts)
            assert.equal(hit.events.at(-1).time,t+450)
            assert.equal(hit.events.at(-1).event,'commit')
            const fit=hit.events.filter(e=>e.event==='fit').at(-1).detail
            assert(fit[0]==='fit'&&fit[1]<=.005&&fit[2]<=.05236)
            const done=await at(t+600,undefined,true)
            assert.equal(done.events.at(-1).event,'finish')
            assert.equal(done.events.at(-1).time,t+600)
          }
          for(const mode of ['hold','touch','glass','cut','late']){
            await start(model,mode)
            await press(100,mode)
            if(mode==='glass'||mode==='cut'){
              const failed=await at(mode==='glass'?500:550,mode,true)
              assert.equal(count(failed,'commit'),0);assert.equal(failed.notes.length,0)
              await at(800,mode==='glass'?'open':'restore')
              await press(900)
            }
            const t=mode==='hold'?900:mode==='glass'||mode==='cut'?1350:550
            const hit=await at(t,undefined,true)
            assert.deepEqual(hit.notes,[741]);assert.equal(hit.state.channel,1)
            if(mode==='late')assert.equal((await at(560,'cut',true)).state.channel,0)
            const done=await at(Math.max(1000,t+150),undefined,true)
            assert.equal(count(done,'commit'),1);assert.equal(done.notes.length,1)
          }
        }
        for(const part of ['pane','circuit','shell']){
          await start('full',part);await press(100);await at(550)
          const damaged=await at(560,part,true)
          assert.equal(damaged.state[part],false)
          assert.equal(damaged.state.channel,part==='pane'?1:0)
          assert.deepEqual(damaged.notes,[741])
        }
      }else for(const order of ['TC','CT'])for(const cancel of [false,true]){
        await start('full',order+(cancel?'-cancel':''))
        let t=100
        for(const mark of order+(cancel?order[0]:'')){
          await qa('pose',mark==='T'?'tv':'chair')
          await press(t)
          if(cancel&&t===100){
            await interrupt(t)
            assert.equal(count(await at(t+900),'commit'),0)
          }else{
            const hit=await at(t+(mark==='T'?450:550),undefined,true)
            assert.equal(hit.events.at(-1).event,'commit')
            const finish=await at(t+(mark==='T'?600:750),undefined,true)
            assert.equal(finish.events.at(-1).event,'finish')
            const state=await at(t+800,undefined,true)
            console.log(order,mark,state.events,state.winner,state.state.channel)
            if(mark==='C'){
              assert(state.seat)
              if(order==='TC'&&!cancel){
                await at(t+800,undefined,'eyes')
                const later=await at(t+900,undefined,'eyes')
                assert(later.stats.uploads>state.stats.uploads)
                assert(!readFileSync(join(out,name+'-'+(t+800)+'-eyes.jpg')).equals(readFileSync(join(out,name+'-'+(t+900)+'-eyes.jpg'))))
              }
              await key('w',true);await at(t+950);await key('w',false)
              assert(!(await at(t+1400,undefined,true)).seat)
            }else assert.equal(state.state.channel,1)
          }
          t+=1600
        }
        const end=await at(t)
        assert.equal(count(end,'vacated'),1);assert.equal(count(end,'occupied'),1)
        assert.equal(count(end,'commit'),3);assert.deepEqual(end.notes,[741]);assert.equal(end.state.channel,1)
        assert(!end.arbitration.some(e=>e.reason==='handler'))
      }
      await qa('dispose')
      const stats=await qa('stats')
      assert.equal(stats.instances+stats.claims+stats.loops+stats.allocations,0)
    }
    assert.deepEqual(errors,[])
    await page.context().close()
  }
}finally{await browser?.close();rmSync(scratch,{recursive:true,force:true})}
