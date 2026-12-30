// Run from the source root with Node 24 and a new external output directory.
// Use the sound packer's staging path. Output is muted throughout.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {audit,verify} from '../sound-asset-pipeline/pack.mjs'
import {sha} from '../sound-asset-pipeline/rights.mjs'
import {exercise,faults} from './qa.mjs'

import {control,scenarios} from './controls.mjs'
import {cases,setup} from './replay.mjs'
const third=process.argv[2]==='3'
const second=process.argv[2]==='2'
assert(third||second||process.argv[2]==='1')
const out=resolve(process.argv[3])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json'))
  .flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
  .filter(r=>r.deps?.includes('original-music-pipeline')).map(r=>r.id).sort()
const release=audit()
verify('public',release)
assert.deepEqual(release.products,audit('public',{reverse:true}).products)
const {manifest,blocked}=release
const rows=manifest.deliveries
const inventory={credits:sha(release.credits),creditBytes:Buffer.byteLength(release.credits),
  dials:readFileSync('design/specs/radio-broadcast-system.md','utf8').match(/^\| [0-9].*radio-station-/gm).length,consumers,stations:consumers.filter(id=>id.startsWith('radio-station-')).length,
  tracks:rows.filter(d=>d.category==='music'||d.category==='radio').length,
  pending:blocked.map(d=>d.assetId),bytes:rows.reduce((n,d)=>n+d.bytes,0)}
console.log(inventory)
assert.throws(()=>audit('public',{view:false}),/Production promotion refused/)
writeFileSync(resolve(out,'pending.json'),JSON.stringify(blocked,null,2))
const run=third&&await setup(out,consumers)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const scenario of third?cases:second?scenarios:['speaker','outside','cancel',...Object.keys(faults)]){
      await replay(scenario)
    }
    async function replay(scenario){
      const folder=resolve(out,scenario)
      mkdirSync(folder,{recursive:true})
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:scenario==='cancel'})
      const errors=[],requests=[]
      page.setDefaultTimeout(600000)
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
      page.on('request',r=>{if(/\.(mp3|ogg)$/.test(r.url()))requests.push(new URL(r.url()).pathname)})
      const epoch=Date.parse('2026-12-19T17:00:00Z')
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.addInitScript(t=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
        Date.now=()=>t
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
      },epoch)
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:600000})
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
        getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:600000})
      const pose=await page.evaluate(async()=>{
        walk.audioQA.fixture(true)
        const {ear}=await walk.audioQA.pose(-13.771073584,49.693757157,.46342,.146)
        const {blocked,wet}=walk.info(),{sky,minute}=walk.waterloo.value
        const panels=[...walk.arch.live].find(([l])=>l.b.ref==='LIB')?.[1].panels.map(d=>d.open)
        walk.audioQA.record()
        return {ear,blocked,wet,sky,minute,panels}
      })
      console.log(pose)
      assert(!pose.blocked&&!pose.wet&&pose.sky==='Clear'&&pose.minute===720)
      const snap=name=>page.screenshot({path:resolve(folder,name+'.jpg'),quality:90})
      assert.deepEqual(pose.panels,[0,0])
      async function capture(prefix){
        await snap(prefix+'follow')
        const wide=await page.evaluate(()=>{
          const c=walk.chase.camera
          window.original=c.clone()
          c.fov=76
          c.position.set(-10.193976,9.763,52.377853)
          c.lookAt(-13.771074,7.763,49.693757)
          c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
          const {calls,triangles}=walk.info()
          return {calls,triangles,field:walk.audioQA.bench(),stats:walk.sound.assets.stats()}
        })
        await snap(prefix+'wide')
        console.log('wide',wide)
        await page.evaluate(()=>{walk.chase.camera.copy(original);walk.render()})
        return wide
      }
      const wide=await capture('')
      assert.equal(requests.length,0)
      const frames=[]
      if(third){
        frames.push(await run(page,scenario,requests))
      }else if(second){
        frames.push(scenario==='loops'?await (await import('./trial.mjs')).trial(page,folder):control(scenario))
      }else if(scenario==='speaker'){
        await page.locator('#audio').hover()
        for(let i=0;i<=15;i++){
          if(i===1||i===8||i===13)await page.mouse.down()
          if(i===3||i===10||i===15)await page.mouse.up()
          if(i===3||i===15){
            await page.evaluate(()=>walk.sound.engine.ready)
            await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
          }
          if(i===11)await page.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
          frames.push(await page.evaluate(i=>{
            if(i)walk.audioQA.step(1/30)
            const {engine,enabled,assets}=walk.sound
            if(i===3)window.first=engine
            return {i,enabled,state:engine?.ctx.state,original:!!engine&&engine===window.first,
              sprite:engine?.steps?.length,beds:engine?[...engine.layers].filter(([,v])=>v.started).map(([k])=>k):[],
              stats:assets.stats()}
          },i))
          console.log('frame',i,frames[i].enabled,frames[i].state)
        }
        assert.equal(requests.length,5)
        assert.deepEqual(requests.sort(),rows.map(d=>'/'+d.path).sort())
        assert.equal(frames[3].sprite,288000)
        assert.equal(frames[3].beds.length,4)
        assert(frames[15].original)
        assert.deepEqual(frames.map(f=>f.enabled),frames.map(f=>f.i>=3&&f.i<10||f.i===15))
      }else if(scenario==='outside'||scenario==='cancel'){
        const button=page.locator('#audio')
        const {x,y,width,height}=await button.boundingBox()
        const point={x:x+width/2,y:y+height/2}
        const session=await page.context().newCDPSession(page)
        await page.evaluate(()=>{
          window.contacts=[]
          for(const key of ['pointerdown','pointerup','pointercancel','click'])
            document.addEventListener(key,e=>contacts.push([key,e.target.closest('#audio')!==null]),true)
        })
        if(scenario==='outside'){await button.hover();await page.mouse.down()}
        else await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
        await page.evaluate(()=>{for(let i=0;i<2;i++)walk.audioQA.step(1/30)})
        if(scenario==='outside'){await page.mouse.move(400,300);await page.mouse.up()}
        else await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
        frames.push(...await page.evaluate(()=>{
          for(let i=0;i<30;i++)walk.audioQA.step(1/30)
          return contacts
        }))
        assert.deepEqual(frames.slice(0,2),[['pointerdown',true],scenario==='outside'?['pointerup',false]:['pointercancel',true]])
        await page.waitForTimeout(1000)
      }else{
        frames.push(await exercise(scenario,folder,()=>page.evaluate(()=>{
          walk.waterloo.set({sky:'Clear',minute:900})
          return walk.waterloo.value.minute
        })))
      }
      const after=await capture('after-')
      const starts=await page.evaluate(()=>walk.audioQA.trace().filter(e=>e.phase==='start'))
      const proof={inventory,browser:browser.version(),pose,wide,after,requests,frames,starts,errors}
      writeFileSync(resolve(folder,'proof.json'),JSON.stringify(proof,null,2))
      assert.deepEqual(errors,[])
      assert(!starts.some(e=>['music','radio'].includes(e.bus)))
      if(!third&&scenario!=='speaker'){
        assert.equal(requests.length,0)
        assert(await page.evaluate(()=>!walk.sound.enabled&&!walk.sound.engine))
      }
      await page.close()
      console.log(scenario,'passed')
    }
  }finally{await browser?.close();server.kill()}
})
