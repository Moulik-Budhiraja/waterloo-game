// Run from the source root with Node 24 and a new external output directory.
// Use the sound packer's staging path. Output is muted throughout.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {audit} from '../../../things/sound-asset-pipeline/pack.mjs'

const out=resolve(process.argv[2])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json'))
  .flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
  .filter(r=>r.deps?.includes('original-music-pipeline')).map(r=>r.id).sort()
const {manifest,blocked}=audit()
const rows=manifest.deliveries
const inventory={consumers,stations:consumers.filter(id=>id.startsWith('radio-station-')).length,
  tracks:rows.filter(d=>d.category==='music'||d.category==='radio').length,
  pending:blocked.map(d=>d.assetId),bytes:rows.reduce((n,d)=>n+d.bytes,0)}
console.log(inventory)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[],requests=[]
    page.setDefaultTimeout(120000)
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
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:300000})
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
    const snap=name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    await snap('follow')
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
    await snap('wide')
    console.log('wide',wide)
    assert.equal(requests.length,0)
    await page.evaluate(()=>{walk.chase.camera.copy(original);walk.render()})
    const frames=[],movie=[]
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
          beds:engine?[...engine.layers].filter(([,v])=>v.started).map(([k])=>k):[],
          stats:assets.stats()}
      },i))
      console.log('frame',i,frames[i].enabled,frames[i].state)
      movie.push(await page.screenshot({type:'jpeg',quality:85}))
    }
    const starts=await page.evaluate(()=>walk.audioQA.trace().filter(e=>e.phase==='start'))
    const proof={inventory,browser:browser.version(),pose,wide,requests,frames,starts,errors}
    writeFileSync(resolve(out,'proof.json'),JSON.stringify(proof,null,2))
    writeFileSync(resolve(out,'speaker.mjpeg'),Buffer.concat(movie))
    console.log(wide,requests,frames.map(f=>[f.i,f.enabled,f.state,f.beds.length]))
    assert.deepEqual(errors,[])
    assert.equal(requests.length,5)
    assert(frames[15].original)
    assert.deepEqual(frames.map(f=>f.enabled),frames.map(f=>f.i>=3&&f.i<10||f.i===15))
  }finally{await browser?.close();server.kill()}
})
