// Run from the claim source with a new external output directory.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {join,resolve,sep,dirname} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import {kinds} from '../../../../src/things/ground-material-behaviour/kinds.ts'
import {sprite} from '../../../../src/things/sound-asset-pipeline/variations.ts'

const out=resolve(process.argv[2])
assert(!((realpathSync(dirname(out))+sep).startsWith(process.cwd()+sep)))
mkdirSync(out)
const report={downstream:load().filter(i=>i.deps.includes('surface-footstep-foley')).map(i=>i.id),
  kinds,slots:[false,true].map(s=>sprite(s,true).ready.length),views:{},errors:[]}
const epoch=Date.parse('2026-06-16T16:00:00Z')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chromium',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    page.setDefaultTimeout(300000)
    page.on('pageerror',e=>{console.error(e.message);report.errors.push(e.message)})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=138
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(()=>{walk.audioQA.fixture(true);walk.waterloo.set({sky:'Clear',minute:720})})
    await page.click('#audio')
    await page.evaluate(()=>walk.sound.engine.ready)
    await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
    for(const [id,pose] of Object.entries({Q:[57.8,58.1,1.438,.35],G:[244,-482,0,.18]})){
      const row=report.views[id]=await page.evaluate(async pose=>{
        const w=walk,q=w.groundFeel
        await q.reset(pose,138)
        await w.materialQA.settled()
        w.update(0,true);w.render()
        const {x,y,z}=w.p
        const at=(x,z)=>[x,z,w.phys.height(x,z),q.at({x,z,y:w.phys.height(x,z)}).kind,w.phys.blocked(x,y+.2,z)]
        return {info:w.info(),feel:q.at(),sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,
          eye:w.chase.camera.position.toArray(),grid:Array.from({length:9},(_,i)=>[at(x-i,z-1),at(x-i,z),at(x-i,z+1)])}
      },pose)
      console.log(id,row.info,row.feel)
      const shot=name=>page.screenshot({path:join(out,id+name+'.jpg'),quality:85})
      await shot('-follow')
      row.cost=await page.evaluate(()=>{
        const w=walk,{x,y,z}=w.p
        w.groundFeel.view([x+2,y+11,z+8],[x-3,y,z],55)
        w.update(0,true);w.render()
        const times=[]
        for(let i=0;i<6;i++){
          const start=performance.now()
          for(let j=0;j<20;j++)w.update(1/60)
          times.push((performance.now()-start)/20)
        }
        w.render()
        return {times,median:times.slice(1).sort((a,b)=>a-b)[2]}
      })
      await shot('-wide')
      for(const [name,cues] of Object.entries({
        walk:[{t:0,forward:1},{t:2}],run:[{t:0,forward:1,run:true},{t:1}],
        jump:[{t:0,jump:true},{t:1/60}],idle:[]})){
        row[name]=await page.evaluate(async({pose,cues})=>{
          const w=walk,q=w.groundFeel,marks=[],voices=[]
          await q.reset(pose,138)
          const marker=e=>marks.push([e.type,e.time,e.side,e.cause,e.landing,e.position])
          w.avatar.body?.listeners.add(marker)
          const off=w.sound.service.observe(e=>{if(e.phase==='start')voices.push([e.owner,e.kind,e.time])})
          try{
            q.script(cues);q.advance(2.5);w.render()
            return {trace:q.trace(),marks,voices}
          }finally{off();w.avatar.body?.listeners.delete(marker)}
        },{pose,cues})
        console.log(name,row[name].trace.steps.map(e=>[e.frame,e.kind,e.landing]),row[name].marks.length)
      }
      writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2))
      assert(!row.info.blocked&&!row.info.wet&&row.sky==='Clear'&&row.minute===720)
    }
    assert.deepEqual(report.errors,[])
  }finally{await browser?.close();server.kill()}
})
