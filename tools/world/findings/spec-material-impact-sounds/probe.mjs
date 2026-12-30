// Run with Node 24 from the checkout root, passing an external directory.
// F, prime and settle follow tools/things/physics-and-ragdoll/check.mjs.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {equipProduct} from '../../../things/physics-and-ragdoll/throws.mjs'
import {load} from '../../wishlist.mjs'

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
    console.log('arrived',result.arrival)
    try{
      await page.click('#audio',{timeout:15000})
      await page.waitForFunction(()=>walk.sound.engine?.active&&walk.sound.engine.ctx.state==='running',null,{timeout:30000})
      result.rate=await page.evaluate(()=>walk.sound.engine.ctx.sampleRate)
      console.log('audio',result.rate)
    }catch(error){
      console.error('Audio failed',error.message)
      result.audioError=await page.evaluate(()=>walk.sound.failure??'gate closed')
    }
    for(const mode of ['impact','slide','roll']){
      console.log('recording',mode)
      const {frames,wide,data}=await page.evaluate(async mode=>{
        const l=walk.bodyLab,origin=await l.reset('F',138)
        await __take.drain()
        if(!l.ready||!walk.p.grounded||l.tick)throw Error('fixture not ready')
        const starts=[]
        const off=walk.sound.service.observe(e=>{if(e.phase==='start'&&e.active)starts.push([e.owner,e.kind])})
        const shape={kind:'sphere',radius:.2}
        const place=d=>{const r=l.place(d);if(!r.ok)throw Error(r.reason)}
        l.service.surface('hard','hard',{restitution:mode==='impact'?.5:0,friction:0})
        if(mode==='impact'){
          for(const id of ['A','B'])place({id,mass:2,position:[id==='A'?-1.4:0,1,-3],gravity:false,parts:[{id:'ball',shape}]})
          l.command(0,{id:'A',kind:'impulse',vector:[8,0,0]})
        }else{
          place({id:'plate',position:[0,.3,-3],mode:'static',parts:[{id:'top',shape:{kind:'box',half:[3,.1,.7]}}]})
          place({id:'A',mass:2,position:[-1,.6,-3],resistance:0,spin:[0,0,mode==='roll'?-10:0],parts:[{id:'ball',shape}]})
          l.command(0,{id:'A',kind:'impulse',vector:[4,0,0]})
          l.command(.75,{id:'A',kind:'remove'})
        }
        const frames=[],data={origin,sky:walk.waterloo.value.sky,views:{},events:{}}
        let wide
        for(let i=0;i<=30;i++){
          if(i)l.advance(1/30,60)
          frames.push(l.record('normal'))
          if(i===9){
            for(const view of ['normal','wide']){
              if(view==='wide')wide=l.record(view)
              const {calls,triangles}=walk.info()
              data.views[view]={calls,triangles}
            }
          }
        }
        for(const e of l.trace().events){
          const r=data.events[e.kind]??={count:0,first:e}
          r.count++;r.lastStep=e.step
        }
        off()
        data.starts=starts
        data.end=l.trace().states.map(b=>[b.id,b.position,b.velocity])
        if(mode==='impact'){
          const batches=[]
          for(let i=0;i<21;i++){
            const t=wallClock()
            for(let j=0;j<30;j++)walk.update(1/60)
            if(i)batches.push((wallClock()-t)/30)
          }
          batches.sort((a,b)=>a-b)
          data.updateMs={median:batches[9],p95:batches[18],tick:l.tick}
        }
        return {frames,wide,data}
      },mode)
      const bytes=s=>Buffer.from(s.split(',')[1],'base64')
      writeFileSync(resolve(out,mode+'.mjpeg'),Buffer.concat(frames.map(bytes)))
      writeFileSync(resolve(out,mode+'-wide.jpg'),bytes(wide))
      result.cases[mode]=data
      console.log(mode,data.views,data.updateMs,Object.keys(data.events))
      writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
    }
    await page.evaluate(async()=>{await walk.bodyLab.reset('F',138);await __take.drain()})
    console.log('recording coffee')
    const held=await equipProduct(page)
    await page.evaluate(()=>{
      const ticket=walk.bodyLab.service.throws.reserve()
      ticket.cancel()
      if(ticket.release())throw Error('cancel failed')
    })
    await page.keyboard.down('t')
    await page.evaluate(()=>walk.bodyLab.advance(.1))
    await page.keyboard.down('t')
    await page.evaluate(()=>walk.bodyLab.advance(.1))
    await page.keyboard.up('t')
    await page.evaluate(()=>walk.bodyLab.advance(.8))
    const shot=await page.evaluate(()=>{
      const l=walk.bodyLab,{events}=l.trace()
      return {releases:events.filter(e=>e.kind==='release').length,hit:events.find(e=>e.kind==='impact'),
        normal:l.record('normal'),wide:l.record('wide')}
    })
    for(const key of ['normal','wide'])writeFileSync(resolve(out,'throw-'+key+'.jpg'),Buffer.from(shot[key].split(',')[1],'base64'))
    result.thrown={visible:held.visible,releases:shot.releases,hit:shot.hit}
    if(result.audioError||!shot.hit||shot.releases!==1)process.exitCode=1
    console.log('coffee',held.visible,shot.releases,shot.hit?.materials,shot.hit?.time)
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
