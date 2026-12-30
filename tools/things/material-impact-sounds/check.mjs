import {coverage} from './coverage.mjs'
import {replay} from './replay.mjs'
import assert from 'node:assert/strict'
// Run with Node 24 from the checkout root, passing an external directory.
// F, prime and settle follow tools/things/physics-and-ragdoll/check.mjs.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {equipProduct} from '../physics-and-ragdoll/throws.mjs'
import {load} from '../../world/wishlist.mjs'

const out=resolve(process.argv[2])
if((out+sep).startsWith(resolve('.')+sep))throw Error('Use an external output directory')
const c={when:'2026-06-16T12:00:00-04:00',seed:138,sky:'Clear',viewport:[960,600],device:'desktop',
  pose:[588.2,172.3,0,.18],fixtures:{'physics-and-ragdoll':{pose:'F'}},wait:['physics-and-ragdoll/ready']}
const manifest=JSON.parse(readFileSync('public/assets/things/sound-asset-pipeline/manifest.json'))
const result={setup:c,consumers:load().filter(i=>i.deps.includes('material-impact-sounds')).map(i=>i.id),
  status:manifest.status,deliveries:manifest.deliveries.map(d=>d.assetId),cases:{}}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const executablePath=process.env.CHROME_PATH||chromium.executablePath()
    const engine=existsSync(executablePath)?{executablePath}:{channel:'chrome'}
    browser=await chromium.launch({...engine,headless:true,timeout:120000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const motion=process.argv.includes('--motion')
    const m3=process.argv.includes('--coverage')
    for(const mode of m3?(process.argv.slice(4).length?process.argv.slice(4):['throw','silent','ports','examples','burst','matrix','costOff','costOn']):motion?['slide','rollWide','rollNormal','transfer','mute','continuous','recover']:['glass','sheet','pipe','edge','retry','coffee']){
      console.log(mode)
      const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
      page.on('pageerror',e=>console.error(e.message))
      page.setDefaultTimeout(150000)
      await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
      await page.addInitScript({content:'window.wallClock=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(c)+')'})
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
      })
      result.arrival=await page.evaluate(settle,c)
      await page.click('#audio')
      await page.waitForFunction(()=>walk.sound.engine?.active&&walk.sound.engine.ctx.state==='running')
      await page.evaluate(()=>walk.sound.engine.ready)
      if(m3){
        await coverage(page,mode,out,result)
        writeFileSync(resolve(out,'coverage.json'),JSON.stringify(result,null,2))
        await page.close();continue
      }
      if(motion){await replay(page,mode,out,result);await page.close();continue}
      const data=await page.evaluate(async mode=>{
        const lab=walk.impactLab,l=walk.bodyLab,audio=walk.sound.service
        const ball=['glass','sheet','pipe'].includes(mode)
        const origin=await lab.reset(ball?'A':'empty',138,ball?[mode,mode==='glass'?'concrete':'fabric']:undefined)
        const frames=[]
        if(ball){
          for(let i=0;i<=30;i++){
            if(i)l.advance(1/30,60)
            frames.push(l.record(mode==='glass'?'normal':'wide'))
          }
        }else if(mode!=='coffee'){
          const retry=mode==='retry'
          const hit=(t,m,v,fail=false)=>{lab.clock(t);lab.feed(m,v,fail)}
          hit(0,1,.199);hit(1,.49,.2)
          if(retry)audio.gate(false)
          hit(2,.5,.2)
          if(retry){lab.clock(2.5);audio.gate(true)}
          hit(3,2,2)
          if(retry){hit(4,.5,.2);hit(5,.5,.2,true);hit(6,.5,.2)}
        }
        return {origin,frames,trace:lab.trace(),states:l.trace().states.map(s=>[s.id,s.velocity]),
          impacts:l.trace().events.filter(e=>e.kind==='impact'),levels:audio.levels().buses.effects}
      },mode)
      if(mode==='coffee'){
        const held=await equipProduct(page)
        assert(held.visible)
        await page.evaluate(()=>{
          const ticket=walk.bodyLab.service.throws.reserve()
          ticket.cancel()
          if(ticket.release())throw Error('cancel failed')
        })
        for(let i=0;i<2;i++){await page.keyboard.down('t');await page.evaluate(()=>walk.bodyLab.advance(.1))}
        await page.keyboard.up('t')
        Object.assign(data,await page.evaluate(()=>{
          const l=walk.bodyLab
          l.advance(.8)
          return {trace:walk.impactLab.trace(),impacts:l.trace().events.filter(e=>e.kind==='impact'),
            releases:l.trace().events.filter(e=>e.kind==='release').length,frames:[l.record(),l.record('wide')]}
        }))
      }
      const {frames,...summary}=data
      assert.deepEqual(data.levels,{user:1,policy:1,duck:1})
      for(const [i,url] of frames.entries())writeFileSync(resolve(out,mode+i+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
      result.cases[mode]=summary
      writeFileSync(resolve(out,'trace.json'),JSON.stringify(result,null,2))
      const starts=data.trace.filter(e=>e.phase==='admitted')
      console.log(data.trace.map(e=>[e.phase,e.time,e.take,e.gain,e.mixerGain,e.reason,e.pair]))
      if(frames.length===31){
        for(const side of [null,0,1]){
          const samples=await page.evaluate(i=>walk.impactLab.dry(i??undefined),side)
          assert(samples.every(Number.isFinite))
          writeFileSync(resolve(out,mode+(side??'pair')+'.f32'),new Float32Array(samples))
          const first=samples.findIndex(x=>x!==0)
          assert(Math.abs(first-12001)<=1)
        }
        assert.equal(starts.length,1)
        const [s]=starts,[e]=data.impacts
        assert.equal(s.take,2);assert(s.firm)
        assert.equal(s.step,30);assert.equal(s.pitch,1)
        assert.deepEqual(s.pair,[mode,mode==='glass'?'concrete':'fabric'])
        assert(e.point.every((v,i)=>Math.abs(v-data.origin[i]-[-.2,1,-3][i])<.0001))
        assert(Math.abs(s.time-.25)<1e-6&&Math.abs(s.gain-.59460)<.0001&&Math.abs(s.mixerGain-.38788)<.0001)
        assert(Math.abs(e.impulse-6)<1e-6&&Math.abs(e.energy-8)<1e-6)
        assert(data.states.length===2&&data.states.every(([,v],i)=>Math.abs(v[0]-[1,3][i])<.0001))
      }else if(mode==='coffee'){
        assert.equal(data.releases,1);assert(starts.length>0)
        assert.equal(starts[0].time,data.impacts[0].time)
        assert.deepEqual(starts[0].pair,['paper','soil'])
        assert.equal(starts.filter(s=>s.family==='hit').length,1)
        assert(starts.every(s=>s.time>=data.impacts[0].time))
      }else{
        assert.deepEqual(starts.map(s=>[s.time,s.take]),mode==='retry'?[[3,2],[4,2],[6,3]]:[[2,2],[3,2]])
        if(mode==='retry')assert(data.trace.some(e=>e.time===5&&e.reason==='instrument'&&e.take===3))
        for(const s of starts)assert(Math.abs(s.gain-(s.firm?.5:.11180))<.0001)
      }
      await page.waitForFunction(()=>walk.impactLab.trace().filter(e=>e.phase==='ended'&&e.family==='hit').length===
        walk.impactLab.trace().filter(e=>e.phase==='admitted'&&e.family==='hit').length,null,{timeout:5000})
      summary.trace=await page.evaluate(()=>walk.impactLab.trace())
      writeFileSync(resolve(out,'trace.json'),JSON.stringify(result,null,2))
      await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
