// node tools/things/audio-mix-and-priorities/check.mjs 1 ../proof
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {load} from '../../world/wishlist.mjs'
import {audit} from '../subtitles-and-captions/inventory.mjs'
import {preferences} from './preferences.mjs'
import {porter,routes,recover} from './routes.mjs'
import {measure} from './measure.mjs'

import {milestone,conversation,registry} from './milestone.mjs'
const second=process.argv[2]==='2'
assert(second||process.argv[2]==='1')
const out=resolve(process.argv[3])
const outside=path=>assert(path!==process.cwd()&&!path.startsWith(process.cwd()+sep))
outside(out);outside(realpathSync(resolve(out,'..')))
mkdirSync(out,{recursive:true});outside(realpathSync(out))
const save=(name,data)=>writeFileSync(resolve(out,name),data)
const {rows,cities}=audit([])
const report={consumers:load().filter(i=>i.deps.includes('audio-mix-and-priorities')).map(i=>i.id),
  entrances:[cities.Waterloo.entrances,cities.Kitchener.entrances],sites:rows.length,
  sound:rows.filter(r=>r.channel==='sound').length,speech:rows.filter(r=>r.channel==='speech').length,
  views:{},errors:[]}
const O=[-13.771073584,49.693757157,.46342,.146],P=[-22.71,39.35,1.54,.14]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser,page
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true})
    page.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{
      if(m.type()!=='error')return
      const message=m.text().slice(0,700)
      ;(report.consoleErrors??=[]).push(message)
      console.error(message)
    })
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    const epoch=Date.parse('2026-12-19T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
      const Native=window.AudioContext
      window.starts=0
      window.AudioContext=class extends Native{constructor(...args){super(...args);window.starts++}}
    },epoch)
    const ready=async()=>{
      await page.waitForFunction(()=>window.walk?.things.ready&&walk.mixQA&&document.body.classList.contains('ready')&&
        getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
      await page.evaluate(async()=>{await document.fonts.ready;walk.audioQA.fixture(true)})
    }
    const pose=async at=>{
      const info=await page.evaluate(async at=>{
        await walk.mixQA.pose(...at)
        const {blocked,wet,x,y,z}=walk.info()
        return {blocked,wet,x,y,z,ear:walk.sound.service.pose.ear.y,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute}
      },at)
      console.log('Pose',info.x,info.z,info.ear)
      assert(!info.blocked&&!info.wet&&info.sky==='Clear'&&info.minute===720)
      return info
    }
    const running=()=>page.waitForFunction(()=>walk.sound.engine?.ctx.state==='running'&&walk.sound.engine.active,null,{timeout:2000})
    const enable=async()=>{
      await page.click('#audio')
      await page.evaluate(()=>walk.sound.engine.ready)
      await running()
      assert.equal(await page.evaluate(()=>[...walk.sound.engine.layers.values()].filter(l=>l.started).length),4)
    }
    const snap=async name=>save(name+'.jpg',await page.screenshot({type:'jpeg',quality:90}))
    const fixture={page,ready,pose,running,enable,snap,report,O,P,second}
    await page.goto(url,{timeout:120000});await ready()
    await preferences(fixture)
    await measure(fixture)
    await porter(fixture)
    await routes(fixture)
    await recover(fixture)
    assert.deepEqual(report.errors,[])
    console.log('Passed milestone 1')
    if(second){
      // Start the pressure probes with dry actors and fresh producer state,
      // independent of the lake dive and startup fault sequence.
      await page.evaluate(()=>walk.things.flush())
      await page.reload({timeout:120000});await ready()
      report.registry=registry(report.entrances)
      await milestone(fixture)
      await page.close()
      for(const spoken of [false,true])await conversation(browser,url,report,spoken,save)
      assert.deepEqual(report.errors,[])
      console.log('Passed milestone 2')
    }
  }catch(error){
    if(page&&!page.isClosed())await page.screenshot({path:resolve(out,'failure.jpg')}).catch(()=>{})
    throw error
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null&&server.signalCode===null){const done=once(server,'exit');server.kill();await done}
      save('proof.json',JSON.stringify(report,null,2))
    }
  }
})
