// From source run node tools/things/email-and-notices/check.mjs 1 ../proof
// Name trials after the output path to run only those, and add --view=DIR to reuse a built view.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {trials} from './trials.mjs'

assert.equal(process.argv[2],'1','Only milestone 1 is built')
const out=resolve(process.argv[3]??'')
assert(process.argv[3]&&!(out+sep).startsWith(process.cwd()+sep),'Use an output directory outside the source')
mkdirSync(out,{recursive:true})
const options=process.argv.slice(4),view=options.find(o=>o.startsWith('--view='))?.slice(7)
const names=options.filter(o=>!o.startsWith('--'))
for(const name of names)assert(Object.hasOwn(trials,name),'Unknown trial '+name)
const U=1789678980000,report={trials:{}}

async function open(browser,url,name,before){
  // A context has its own storage, so no trial inherits another's save.
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA'})
  const page=await context.newPage(),errors=[]
  page.setDefaultTimeout(15000)
  let starting=true,sampler=0
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{
    if(m.type()!=='error')return
    if(starting&&m.text().includes('MAX_TEXTURE_IMAGE_UNITS(16)'))sampler++
    else errors.push(m.text())
  })
  await page.route('**/conditions',r=>r.fulfill({json:{clock:U,report:null}}))
  await page.addInitScript(t=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    Date.now=()=>t
    if(!localStorage.getItem('waterloo.atmosphere.v1'))localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    Object.defineProperty(window,'walk',{configurable:true,set(w){
      w.freeze();w.renderer.shadowMap.enabled=false;w.materialQA?.mode({legacy:true});Object.defineProperty(window,'walk',{value:w})
    }})
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
  },U)
  if(before)await page.addInitScript(before)
  async function load(reload){
    starting=true
    await (reload?page.reload():page.goto(url+'?qa'))
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
    await page.evaluate(async()=>{await walk.materialQA.mode({legacy:true});await walk.materialQA.settled();await document.fonts.ready})
    await page.waitForFunction(()=>walk.city.devices.mobile&&walk.phoneQA.phone&&walk.mailQA)
    starting=false
    await page.evaluate(async()=>{
      const w=walk,c=w.chase.camera
      w.residents.pin();w.controls.clear()
      if(!await w.go(57.8,58.1,1.438,.084))throw Error('Arts Quad')
      await w.streaming.drain();w.update(0,true)
      c.fov=56;c.updateProjectionMatrix();w.render()
    })
  }
  await load()
  const panel=page.locator('#phonePanel'),poses=[]
  const game={page,panel,errors,U,sampler:()=>sampler,reload:()=>load(true),
    run:(fn,arg)=>page.evaluate(fn,arg),
    async shot(label){
      const file=view=>resolve(out,name+'-'+label+view+'.jpg')
      const eye=()=>page.evaluate(()=>{const {p,chase}=walk;return {player:[p.x,p.y,p.z],eye:chase.camera.position.toArray()}})
      // The follow camera takes the player's lens setting on every update, so the lens is set as each picture is taken.
      await page.evaluate(()=>{const c=walk.chase.camera;c.fov=56;c.updateProjectionMatrix();walk.render()})
      poses.push([label,await eye()])
      await page.screenshot({path:file(''),type:'jpeg',quality:90})
      await page.evaluate(()=>{
        const c=walk.chase.camera,b=walk.p
        window.followed=c.clone(false)
        c.position.lerp({x:b.x,y:b.y+1.4,z:b.z},.2);c.position.y+=.35
        c.fov=76;c.lookAt(b.x,b.y+1.2,b.z);c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
      })
      poses.push([label+' wide',await eye()])
      await page.screenshot({path:file('-wide'),type:'jpeg',quality:90})
      await page.evaluate(()=>{const c=walk.chase.camera;c.copy(window.followed,false);c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()})
    },
    button:label=>panel.locator('div button').filter({hasText:label}).first(),
    async aim(target){
      await target.scrollIntoViewIfNeeded()
      const b=await target.boundingBox()
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    },
    async press(target){
      await game.aim(typeof target==='string'||target instanceof RegExp?game.button(target):target)
      await page.mouse.down();await page.mouse.up()
    },
    async phone(){
      if(await panel.isHidden())await page.keyboard.press('p')
      await page.evaluate(()=>walk.ui.seek(240))
      assert.equal(await panel.getAttribute('data-page'),'phone-home')
    },
    async hang(){await page.keyboard.press('Escape');assert(await panel.isHidden())},
    async email(){await game.phone();await game.press(/^Email/)},
    text:()=>panel.innerText(),
    on:()=>panel.getAttribute('data-page'),
    rows:()=>panel.locator('[data-letter]').evaluateAll(all=>all.map(b=>Number(b.dataset.letter))),
    row:n=>panel.locator(`[data-letter="${n}"]`),
    unread:async()=>Number((await game.text()).match(/(\d+) unread/)[1]),
    mail:()=>page.evaluate(()=>walk.mailQA.snapshot()),
    async settled(){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
  }
  return {game,poses,close:()=>context.close()}
}

async function play(root){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser,late=false
  // A page that never answers must not hold the machine. Whatever is left is reported as not run.
  const limit=setTimeout(()=>{late=true;console.error('Stopped after ten minutes');void browser?.close();setTimeout(()=>process.exit(1),20000).unref()},600000)
  try{
    const [line]=await once(server.stdout,'data'),url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
    report.chrome=browser.version()
    for(const name of names.length?names:Object.keys(trials)){
      if(late){report.trials[name]={passed:false,error:'Not run'};continue}
      const run=trials[name],{before,expected=[]}=run,result=report.trials[name]={passed:false,notes:[]}
      let session
      try{
        session=await open(browser,url,name,before)
        await run({...session.game,note(...facts){console.log(' ',...facts);result.notes.push(facts.map(f=>typeof f==='string'?f:JSON.stringify(f)).join(' '))}})
        const surprises=session.game.errors.filter(e=>!expected.some(pattern=>pattern.test(e)))
        assert.deepEqual(surprises,[])
        result.passed=true
      }catch(error){
        result.error=error.stack
        console.error(error)
        if(session){
          result.panel=await session.game.text().catch(()=>'')
          await session.game.page.screenshot({path:resolve(out,name+'-failed.jpg'),type:'jpeg'}).catch(()=>{})
        }
      }finally{
        if(session){
          Object.assign(result,{poses:session.poses,startupSamplerErrors:session.game.sampler(),errors:session.game.errors})
          await session.close()
        }
      }
      console.log(result.passed?'pass':'FAIL',name)
      writeFileSync(resolve(out,'report'+(names.length?'-'+names.join('-'):'')+'.json'),JSON.stringify(report,null,2))
    }
  }finally{
    clearTimeout(limit)
    await browser?.close()
    server.kill()
  }
}
await (view?play(resolve(view)):withViewBuild(out,play))
const failed=Object.entries(report.trials).filter(([,r])=>!r.passed).map(([name])=>name)
console.log(failed.length?'Failed: '+failed.join(', '):'All trials passed')
process.exitCode=failed.length?1:0
