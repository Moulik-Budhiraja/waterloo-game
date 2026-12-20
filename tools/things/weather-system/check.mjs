// node tools/things/weather-system/check.mjs 2 ../proof-2
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {verify} from './cases.mjs'
import {baseline,live,take} from './live.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const milestone=Number(process.argv[2])
assert([1,2].includes(milestone))
const dir=resolve(process.argv[3])
assert(!dir.startsWith(process.cwd()+sep))
mkdirSync(dir)
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{ticks:2,inputs:[],stills:[0],level:'ground'})
c.wait.push('environment-state/published')
const save=(name,data)=>writeFileSync(join(dir,name+'.json'),JSON.stringify(data,null,2))
const skies=['Clear','Rain','Snow','Fog','Partly cloudy','Overcast']
function cachedReads(){
  const s=walk.weatherQA.service,t=walk.terrain,first=s.current()
  if(first.effective!==walk.environmentQA.current()||!Object.isFrozen(first))throw Error('Inconsistent environment')
  const stats=()=>[s.stats(),t.pending.size,t.ground.pages.size,__take.seed,walk.things.trace().filter(e=>e.phase==='save').length]
  let delivered=0
  const off=s.subscribe('weather-read-audit',()=>delivered++)
  const before=stats(),original=Storage.prototype.setItem,load=t.loadStart
  let writes=0,loads=0
  try{
    Storage.prototype.setItem=function(...args){writes++;return original.apply(this,args)}
    t.loadStart=function(...args){loads++;return load.apply(this,args)}
    for(let i=0;i<1000;i++)if(s.current()!==first)throw Error('Weather pair was rebuilt')
    return {before,after:stats(),writes,loads,delivered,first}
  }finally{off();Storage.prototype.setItem=original;t.loadStart=load}
}
async function run(browser,url,mode){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
  const errors=[],rows=[]
  try{
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:1791306000000,report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(url+'?qa',{timeout:180000})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:180000})
    // Record residency with the same catalogue still installed in both contexts.
    const boot=await page.evaluate(async()=>{
      walk.freeze()
      await __take.drain()
      return {textures:walk.renderer.info.memory.textures,seed:__take.seed}
    })
    console.log(mode,'before selection',boot)
    if(mode==='base'){
      await page.evaluate(()=>walk.weatherQA.service.stop())
      if(milestone===2)await baseline(page)
    }
    if(['take1','take2','cancel'].includes(mode)){
      await take(page,c,mode,pair)
      await page.evaluate(()=>__take.close?.())
      assert.deepEqual(errors,[])
      return rows
    }
    const start=await page.evaluate(settle,c)
    console.log(mode,start)
    assert.equal(start.minute,780)
    assert.equal(start.offset,-240)
    assert(Math.abs(start.y-5.4864)<1e-6)
    async function pair(label,sky='Clear',source='manual',viewsToDraw=c.cameras,reverse=false){
      const {actors,player,held,cameras,observations}=await page.evaluate(boundary,{views:viewsToDraw,tick:0})
      const env=observations['environment-state'].current
      assert.equal(env.sky,sky)
      assert.equal(env.instant,1791306000000)
      if(source==='manual')assert.equal(env.source,'manual')
      let plan
      if(mode!=='base'){
        const actual=await page.evaluate(()=>{
          const q=walk.weatherQA.service,p=q.current()
          const button=document.querySelector('#autoWeather')
          return {pair:[p.effective===walk.environmentQA.current(),p.overridden,p.natural.instant,p.effective.sky,p.source],
            plan:q.plan(p.natural.date),label:button.textContent,pressed:button.getAttribute('aria-pressed'),
            summary:document.querySelector('#summary').textContent,hidden:document.querySelector('#source').hidden}
        })
        assert.deepEqual(actual.pair,[true,source!=='provider',1791306000000,sky,source])
        plan=actual.plan
        const manual=source==='manual'
        assert.equal(actual.label,manual?'Use game weather':'Game weather')
        assert.equal(actual.pressed,String(!manual))
        assert(actual.summary.includes('1:00 PM')&&actual.summary.includes(sky)&&!actual.summary.includes('°'),actual.summary)
        assert(actual.hidden)
      }
      if(source==='manual'){
        const i=skies.indexOf(sky)
        assert.equal(env.celsius,[19,9,-3,19,19,19][i])
        assert(Math.abs(env.rain-(i===1?.86:0))<1e-6&&Math.abs(env.snow-(i===2?.86:0))<1e-6)
      }
      assert.deepEqual(held,[])
      assert.equal(player.swimming,false)
      const local=await page.evaluate(()=>{
        const {wet,inside,blocked}=walk.info()
        const drops=walk.atmosphere.drops,u=drops.material.uniforms
        return {wet,inside,blocked,drops:drops.visible,rain:u.wetness.value,snow:u.snowpack.value}
      })
      assert(!local.wet&&!local.inside&&!local.blocked)
      assert.equal(local.drops,sky==='Rain'||sky==='Snow')
      const views={}
      assert.deepEqual([local.rain>0,local.snow>0],[sky==='Rain',sky==='Snow'])
      for(const view of reverse?[...viewsToDraw].reverse():viewsToDraw){
        const {png,...metrics}=await page.evaluate(draw,{view,tick:0})
        views[view.id]={...metrics,textures:await page.evaluate(()=>walk.renderer.info.memory.textures)}
        const path=join(dir,mode+'-'+label+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
      }
      console.log(mode,label,JSON.stringify(views))
      rows.push({label,sky,views,actors,player,cameras,local,env,plan,capture:observations['weather-system']})
      save(mode,rows)
      return rows.at(-1)
    }
    if(milestone===1)for(const n of [1,2,3,4]){
      const initial=await pair('check'+n)
      if(mode==='live'){
        const result=await page.evaluate(verify,n)
        save('check'+n,result)
        console.log('passed',n,result.runs?.map(r=>[r.seed,r.history.length])??result.conditionalChecks??result.samples.length)
      }
      const end=await pair('after'+n)
      assert.deepEqual(end.actors,initial.actors)
      assert.deepEqual(end.player,initial.player)
      assert.deepEqual(end.env,initial.env)
      assert.deepEqual(end.cameras,initial.cameras)
    }
    for(const sky of skies){
      if(sky!=='Clear')await page.evaluate(sky=>{walk.waterloo.set({sky,minute:780});walk.update(0,true)},sky)
      await pair(sky,sky)
    }
    async function checkReads(){
      const result=await page.evaluate(cachedReads)
      assert.deepEqual(result.before,result.after)
      assert.deepEqual([result.writes,result.loads,result.delivered],[0,0,0])
      save('reads',result)
      console.log('1000 reads',result.before)
    }
    if(milestone===2)await live(page,mode,c,pair,save,checkReads)
    else if(mode==='live')await checkReads()
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
    return rows
  }finally{await page.context().close()}
}
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    const base=await run(browser,url,'base'),rows=await run(browser,url,'live')
    for(const [i,row] of base.entries()){
      assert.deepEqual(row.actors,rows[i].actors)
      assert.deepEqual(row.views,rows[i].views)
      const actual=rows[i].env
      if(i<6||milestone===1)assert.deepEqual(row.env,actual)
      else for(const field of ['sky','precipitation','cloud','celsius','humidityPct','visibilityM','rateMmH','rain','mist','wetness']){
        assert.equal(row.env[field],actual[field])
      }
    }
    if(milestone===2){
      const [a]=await run(browser,url,'take1'),[b]=await run(browser,url,'take2')
      assert.deepEqual(a.capture,b.capture)
      assert.deepEqual(a.actors,b.actors)
      await run(browser,url,'cancel')
    }
    console.log('Passed',milestone===2?'5–9':'1–4 and 9','matched actors and renderer counters in both views')
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
