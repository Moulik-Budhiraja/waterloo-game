import {edition} from '../../../src/things/events-calendar/catalogue.ts'
import {load} from '../../world/wishlist.mjs'
import {cases,verify} from './scenarios.mjs'
import {pack} from '../world-streaming/pack.mjs'
import {chromium} from 'playwright-core'
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {resolve,relative} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
assert(relative('.',out).startsWith('../'))
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  pack(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,650))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
    const epoch=Date.parse('2026-06-26T18:29:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.clock.setFixedTime(new Date(epoch))
    await page.addInitScript(()=>{
      window.__take={}
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>!document.querySelector('#retry').hidden||window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(async t=>{
      if(!window.walk)throw Error(document.querySelector('#status').textContent)
      walk.freeze()
      if(!await walk.go(165.0124,-371.311,1.4,.16))throw Error('Arrival failed')
      await walk.terrain.loadStart(165.0124,-371.311,410)
      await walk.streaming?.drain()
      walk.clockQA.pin(t,'Clear')
      walk.update(0,true)
      walk.render()
    },epoch)
    const time=(day,h)=>Date.parse('2026-'+day+'T'+h+':00'+(day.startsWith('12')?'-05:00':'-04:00'))
    const july=h=>time('07-01',h),dec=(d,h)=>time('12-'+d,h)
    const query=(series,t,until)=>({op:'query',id:String(t),t,until,series})
    const opening=['14:30','17:29','17:30','21:30','23:00','23:00'].map(h=>({op:'skip',t:time('06-26',h),id:h}))
    const overlap=['16:00','21:59','22:00','23:00'].map(h=>query('event-canada-day',july(h)))
    overlap.push(query('event-canada-day',july('22:00'),july('22:00')),query('event-canada-day',july('22:00'),july('21:59')))
    const market=[dec(23,'09:59'),dec(23,'10:00'),dec(23,'18:00'),dec(26,'09:00'),Date.parse('2027-01-02T12:00Z')]
      .map(t=>query('activity-kitchener-market',t))
    market.push({op:'year',t:Date.parse('2026-01-01T05:00Z'),until:Date.parse('2027-01-01T05:00Z')},
      {op:'preview',id:'preview',t:market[4].t})
    const midnight={op:'skip',id:'clear',t:Date.parse('2027-01-01T06:30Z')}
    const noon={op:'skip',id:'noon',t:Date.parse('2026-06-13T16:00Z')}
    const coverage={inventory:[{op:'audit'}],willisRain:[{...noon,fail:'rain'}],willisClear:[noon],
      holiday:[dec('05','22:00'),dec('08','19:00'),dec('13','16:00')].map(t=>({op:'holiday',t})),
      midnight:[midnight],midnightRetry:[{op:'replace'},midnight,midnight],performance:[{op:'benchmark'},{op:'benchmark'}]}
    for(const [name,commands] of Object.entries(process.argv[3]==='coverage'?coverage:process.argv[3]==='dates'?{opening,overlaps:[...overlap,{op:'restart'},...overlap],exceptions:market}:cases)){
      const fixture={case:name,consumers:load().filter(t=>t.deps.includes('events-calendar')).map(t=>t.id),commands,catalogue:1,reports:[]}
      const binding=await page.evaluate(async fixture=>{
        const r=await capture.prepare({'events-calendar':fixture},12345)
        await capture.ready(['events-calendar/catalogue'])
        return r['events-calendar']
      },fixture)
      assert.equal(binding.now,epoch)
      assert.equal(binding.active[0].payload.id,binding.row.id)
      assert.equal(binding.row.open,time('06-26','17:30'))
      assert.equal(binding.row.open-binding.row.setup,180*60000)
      assert.equal(binding.row.release-binding.row.close,90*60000)
      assert.equal(binding.row.close-binding.row.open,240*60000)
      const records=[]
      for(let i=0;i<=(name==='performance'?1:commands.length);i++){
        const obs=await page.evaluate(async i=>{
          if(i)await capture.ready(['events-calendar/settled'])
          return capture.observe(i*60).observations['events-calendar']
        },name==='performance'?0:i)
        if(commands[i-1]?.op==='restart')await page.evaluate(()=>capture.ready(['events-calendar/restored']))
        records.push(obs)
        assert.equal(obs.pending,0)
        for(const mode of ['normal','wide']){
          const info=await page.evaluate(async ({mode,measure})=>{
            const c=walk.chase.camera,old=c.clone()
            if(mode==='wide'){
              c.fov=76;c.position.set(169.0124,9.002,-373.311);c.lookAt(165.0124,7.002,-371.311)
              c.updateProjectionMatrix();c.updateMatrixWorld()
            }
            walk.render()
            const before=walk.info()
            let batches=[]
            if(measure){
              await capture.ready(['events-calendar/settled'])
              batches=capture.observe(60).observations['events-calendar'].answer
              walk.render()
            }
            const result={before,batches,...walk.info(),fov:c.fov,eye:c.position.toArray(),clock:walk.clockQA.live().now().instant,sky:walk.waterloo.value.sky}
            c.copy(old);c.updateMatrixWorld()
            return result
          },{mode,measure:name==='performance'&&i===1})
          if(info.batches.length){
            for(const k of ['calls','triangles','textures'])assert.equal(info[k],info.before[k])
            assert(info.batches.every(b=>b.sum===105000000))
            const median=info.batches.map(b=>b.ms).sort((a,b)=>a-b)[5]
            assert(median<=50)
            console.log(mode,median,info.calls,info.triangles,info.textures)
            writeFileSync(resolve(out,mode+'.json'),JSON.stringify(info))
          }
          assert.deepEqual([info.x,info.y,info.z,info.yaw,info.pitch,info.clock,info.sky],[165.0124,6.002,-371.311,1.4,.16,epoch,'Clear'])
          assert(!info.blocked&&!info.wet&&!info.inside)
          assert.equal(info.fov,mode==='wide'?76:55)
          const eye=mode==='wide'?[169.0124,9.002,-373.311]:[169.730785,8.154693,-370.497188]
          assert(info.eye.every((v,j)=>Math.abs(v-eye[j])<.00001))
          await page.screenshot({path:resolve(out,name+'-'+i+'-'+mode+'.jpg'),quality:90})
        }
      }
      writeFileSync(resolve(out,name+'.json'),JSON.stringify({binding,records},null,2))
      const steps=records.slice(1),answers=steps.map(r=>r.answer)
      if(name==='inventory'){
        const a=answers[0]
        assert.equal(new Set(a.ids).size,a.ids.length)
        assert.deepEqual(a.ids.slice().sort(),edition(2026).map(r=>r.id).sort())
        assert(a.consumers.length>=94&&a.consumers.filter(([id])=>id.startsWith('event-')).length>=61)
        for(const [id,n] of a.consumers)assert(n||a.signals.some(s=>s.owner===id&&s.places===0),id)
        assert.deepEqual([2,5,0].map(d=>a.games.filter(x=>new Date(x).getUTCDay()===d).length),[7,22,5])
        assert(!a.games.includes('2026-09-19'))
        assert.deepEqual([a.movies.length,a.convocations.length,a.tradingHours,a.publicHours],[9,5,70,85])
        assert.deepEqual(a.homecoming,['2026-09-19','2026-09-26'])
        assert.deepEqual(a.march,['2026-03-14','2026-03-17'])
        console.log('Nonempty consumer filters',a.consumers.filter(([,n])=>n).length,'of',a.consumers.length)
      }else if(name.startsWith('willis')){
        assert.equal(answers[0].operations.admitting,name==='willisClear')
        assert.equal(answers[0].access.through,false)
        if(name==='willisRain')assert.equal(answers[0].operations.cancellation,'rain')
      }else if(name==='holiday'){
        assert(answers[0].includes('trading'))
        assert.deepEqual(answers.slice(1),[['entertainment'],[]])
      }else if(name.startsWith('midnight')){
        if(name==='midnightRetry')assert.deepEqual(answers[0],{invalid:true,late:true,retained:true})
        const a=answers.at(-1)
        assert.equal(a.operations.phase,'released')
        for(const key of ['final-countdown','clearing','released'])assert.equal(a.history.filter(e=>e.cue===key||e.after===key).length,1)
      }else if(name==='performance')assert.equal(records.length,2)
      else if(name in cases)verify(name,steps)
      else if(name==='opening'){
        assert.deepEqual(answers.map(r=>r.active),[0,0,1,0,0,0])
        assert.deepEqual(steps.map(r=>r.events.filter(e=>e.type==='phase').map(e=>e.after)),[['setting up'],[],['open'],['clearing'],['released'],[]])
        assert.equal(steps.at(-1).receipts.length,0)
      }else if(name==='overlaps'){
        assert.deepEqual(answers.slice(0,6).map(a=>Array.isArray(a)?a.length:a),[2,2,1,0,0,'RangeError'])
        assert.deepEqual(answers.slice(7),answers.slice(0,6))
        assert.equal(new Set(answers[0]).size,2)
      }else{
        assert.deepEqual(answers.slice(0,5).map(a=>a.length),[0,1,0,0,1])
        assert.deepEqual(answers[5],{sessions:52,hours:365})
        assert(answers[6].crossed>0)
        assert(steps.every(r=>r.cursor===epoch&&!r.visits&&!r.events.length&&!r.receipts.length))
      }
      console.log(name,records.length,'pairs passed')
    }
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
