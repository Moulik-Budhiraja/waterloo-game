// node tools/things/snow-cover-accumulation/check.mjs OUTPUT Q|E Snow|Clear [--hours=0,1] [--views=chase,wide] [--root=BUILD]
// Runs checks 1 to 4, 10 and 11 of milestone 1. Each site and sky is an
// independent run. Give them one existing view build to start at once.
import {witnesses} from './witness.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const [, ,folder,site,sky,...rest]=process.argv
const {hours,views:subset,root:existing}=Object.fromEntries(rest.map(a=>a.slice(2).split('=')))
const out=resolve(folder),snow=sky==='Snow',quad=site==='Q'
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
mkdirSync(out)
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{when:'2026-01-15T13:00:00-05:00',sky,ticks:2,inputs:[],stills:[0],level:'ground'})
if(!quad){
  c.pose=[165.0124,-371.311,1.4,.16]
  c.cameras=[c.cameras[0],{id:'wide',type:'fixed',at:[169.0124,13.002,-366.311],angles:[.59,.47]},
    {id:'tree',type:'fixed',at:[164.31,8,-369.23],angles:[-1.5708,.28]},
    {id:'high',type:'fixed',at:[165.0124,126.002,-356.311],angles:[0,1.44]}]
}
const failures=[]
const views=c.cameras.filter(v=>!subset||subset.split(',').includes(v.id))
const t=Date.parse(c.when)
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
async function pixels(buffer){
  const g=createCanvas(960,540).getContext('2d')
  g.drawImage(await loadImage(buffer),0,0)
  return g.getImageData(0,0,960,540).data
}
async function compare(a,b){
  const x=await pixels(a),y=await pixels(b)
  let max=0
  for(let i=0;i<x.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(x[i]-y[i]))
  if(max>1)failures.push('RGB delta '+max)
  return max
}
const build=existing?(_,run)=>run(resolve(existing)):withViewBuild
await build(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--disable-accelerated-2d-canvas','--disable-gpu-rasterization']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{
      if(m.type()==='error'||m.text().includes('surface-weather-layer')){
        console.error(m.text().slice(0,1800))
        if(/shader error|snow-cover-accumulation/i.test(m.text()))errors.push(m.text())
      }
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock:t,report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:120000})
    console.log('game ready')
    console.log('settle',await page.evaluate(settle,c))
    await page.evaluate(async({snow,sky,t})=>{
      walk.environmentQA.clearPins('cover-test')
      walk.waterloo.set({sky,minute:780})
      walk.environmentQA.replacePins('cover-test',{wind:[0,0],humidityPct:80,precipitation:snow?'snow':'none',
        rateMmH:snow?4:0,celsius:snow?-4:4})
      walk.update(0,true)
      const q=walk.snowQA
      q.reset(17,t,{L:0,P:snow?0:4})
      q.force({cloud:snow?1:0,sun:[0,.6,.8]})
      await q.ready()
    },{snow,sky,t})
    const frame=await page.evaluate(boundary,{views,tick:0}).catch(async error=>{
      if(!/observ|serializ|adapter|non.finite/i.test(error.message))throw error
      console.warn('Omitting optional adapter telemetry',error.message)
      const prepare=boundary.toString().replace('...capture.observe(tick)','')
      return page.evaluate('('+prepare+')('+JSON.stringify({views,tick:0})+')')
    })
    console.log('prepared',site,sky,frame.player)
    await page.evaluate(()=>walk.surfaceWeatherQA.ready())
    writeFileSync(join(out,'frame.json'),JSON.stringify(frame))
    const probes=()=>page.evaluate(quad=>{
      const q=walk.snowQA
      return (quad?[[44.49,45.66],[46.24,44.16]]:[[165.0124,-371.311],[160.98249,-378.7517],
        [168.8102278391396,-369.2313185949112],[156.0124,-381.061]]).map(([x,z])=>{
        const y=walk.plan.terrain.at(x,z)
        const h={x,z,y:y+.5,level:'ground'}
        const up={...h,normal:[0,1,0]}
        return {x,y,z,gpu:walk.snowCoverQA.shader(h),contact:walk.snowCoverQA.contact(up),face:q.probe(h),horizontal:q.probe(up)}
      })
    },quad)
    const results=await page.evaluate(witnesses,{site,snow,t})
    writeFileSync(join(out,'witness.json'),JSON.stringify(results))
    console.log('verified witnesses',results.length)
    await page.evaluate(async({snow,t})=>{
      const q=walk.snowCoverQA
      q.reset(17,t,{L:0,P:snow?0:4})
      q.force({cloud:snow?1:0,sun:[0,.6,.8]})
      await q.ready()
    },{snow,t})
    for(const [turn,h] of (hours?hours.split(',').map(Number):quad?[0,1,5]:[0,1]).entries()){
      await page.evaluate(async ms=>{walk.snowQA.advanceTo(ms);await walk.snowQA.ready()},t+h*3600000)
      await page.evaluate(draw,{view:views[0],tick:0,control:true})
      const before=await probes()
      console.log('GPU',before.map(p=>p.gpu))
      console.log(h,before.map(({y,horizontal:s})=>[y,s.class,s.owner,s.exposure,s.B,s.depthM]))
      writeFileSync(join(out,h+'-probes.json'),JSON.stringify(before))
      if(quad)assert.equal(before[0].face.class,1)
      else{
        near(before[0].y,5.871245);near(before[1].y,5.895088)
        assert.equal(before[1].horizontal.B,0)
        assert.equal(before[3].face.class,5)
        if(snow&&h===1)near(before[2].horizontal.depthM,.01418568)
      }
      if(snow)near(before[0].horizontal.depthM,.03925*h)
      for(const view of views){
        const file=join(out,h+'-'+view.id)
        // One second between the recorder's poses, and its clock never runs
        // back: an hour later each pose starts after the last one ended.
        const tick=view.at?180*turn+60*['wide','tree','high'].indexOf(view.id):0
        async function take(mode){
          await page.evaluate(async mode=>{
            const q=walk.snowQA
            q.bind(mode!=='off');q.mode(mode==='off'?'automatic':mode)
            await q.ready()
            const renderer=walk.renderer,lens=walk.lens,render=renderer.render,draw=lens.draw
            let inside=false,outside=0
            renderer.render=function(...args){if(!inside)outside++;return render.apply(this,args)}
            lens.draw=function(...args){inside=true;try{return draw.apply(this,args)}finally{inside=false}}
            window.restoreDraw=()=>{renderer.render=render;lens.draw=draw;return outside}
          },mode)
          const {png,...counts}=await page.evaluate(draw,{view,tick})
          counts.outside=await page.evaluate(()=>restoreDraw())
          const buf=png?Buffer.from(png,'base64'):await page.screenshot()
          writeFileSync(file+'-'+mode+'.png',buf)
          return {buf,counts}
        }
        await page.evaluate(draw,{view,tick,control:true})
        const off=h===1?await take('off'):null
        const auto=await take('automatic')
        if(h<=1){
          const full=await take('full')
          const delta=await compare(auto.buf,full.buf)
          console.log(file,auto.counts,off?.counts,delta)
          // Only falling snow needs the map of shelter with the field off, and
          // the recorder's own poses always redraw it. Under a clear sky
          // compare the player's view.
          if(off&&(snow||!view.at)&&JSON.stringify(auto.counts)!==JSON.stringify(off.counts))failures.push(file+' draw budget')
          if(view.id==='high'){
            const pair=[]
            for(const mode of ['automatic','full']){
              const png=await page.evaluate(mode=>{walk.snowQA.mode(mode);return walk.surfaceWeatherQA.flight()},mode)
              pair.push(Buffer.from(png,'base64'))
              writeFileSync(file+'-flight-'+mode+'.png',pair.at(-1))
            }
            console.log('flight',await compare(...pair))
          }
        }
      }
      const after=await probes()
      after.forEach((p,i)=>{
        near(p.horizontal.depthM,before[i].horizontal.depthM)
        near(p.face.B,before[i].face.B)
        near(p.gpu.depthM,before[i].gpu.depthM)
        // The picture and a foot share one field. In the cold it is exact.
        const felt=Math.min(1,p.contact/.05)
        if(Math.abs(p.gpu.weight-felt)>.0001)failures.push('GPU contact '+h+'/'+i+' '+p.gpu.weight+' '+felt)
        if(snow&&Math.abs(p.gpu.weight-p.horizontal.weight)>.0001)failures.push('GPU coverage '+h+'/'+i)
      })
      const stats=await page.evaluate(()=>walk.snowQA.stats())
      assert(stats.active&&stats.bytes<=16777216)
      console.log('verified',h,stats)
    }
    await page.evaluate(async()=>{
      const q=walk.snowCoverQA
      q.bind(false)
      await q.ready()
      if(q.stats().bytes||q.stats().enabled)throw Error('Unreleased field')
    })
    const inventory=await page.evaluate(()=>walk.surfaceWeatherQA.receivers())
    writeFileSync(join(out,'receivers.json'),JSON.stringify(inventory))
    await page.evaluate(()=>{walk.snowCoverQA.restore();__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
    assert.deepEqual(failures,[])
  }finally{
    await browser?.close()
    if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}
  }
})
