// node tools/things/frost-and-dew/check.mjs ../fresh-frames cold|warm [first [last]]
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const dir=resolve(process.argv[2]),cold=process.argv[3]==='cold'
assert(!dir.startsWith(process.cwd()+sep)&&dir!==process.cwd())
assert(['cold','warm'].includes(process.argv[3]))
mkdirSync(dir)
const c=select('design/specs/capture-harness.md','quad')
const views=[c.cameras[0],{id:'wide',type:'fixed',at:[46.24,11.4864,53.16],angles:[0,.5]},
  {id:'tips',type:'fixed',at:[49,6.35,42.5],angles:[0,.42]}]
Object.assign(c,{when:cold?'2026-10-06T07:45:00-04:00':'2026-07-08T06:15:00-04:00',sky:'Clear',
  ticks:1,inputs:[],stills:[0],level:'ground',cameras:views})
const close=(x,y,tol=.00001)=>assert.ok(Math.abs(x-y)<=tol,x+' != '+y)
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{
      if(m.type()==='error'||m.text().includes('surface-weather-layer')||m.text().includes('frost-and-dew')){
        console.error(m.text().slice(0,2200));errors.push(m.text())
      }
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:100000})
    console.log('ready')
    const pose=await page.evaluate(settle,c)
    assert.equal(pose.level,'ground');close(pose.y,5.4864,.01)
    const frame=await page.evaluate(async({cold,views})=>{
      const env=walk.environmentQA,qa=walk.morningQA
      env.replacePins('morning',{wind:[0,0],celsius:cold?-2:16,humidityPct:100,cloud:0,
        precipitation:'none',rateMmH:0,snowDepthM:0,ice:0,wetness:0})
      qa.reset({E:1,light:'split'})
      walk.update(0,true)
      await __take.drain();await capture.region();await __take.drain()
      __take.animations(0)
      const seed=__take.seed
      for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
      await __take.drain();await walk.surfaceWeatherQA.ready();await qa.ready()
      __take.seed=seed
      return {seed,views,weather:env.current(),eye:walk.chase.camera.position.toArray(),grass:walk.grass.mesh.count,
        people:walk.crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
        traffic:walk.traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
    },{cold,views})
    console.log('pose',pose.x,pose.y,pose.z,frame.grass)
    const times=cold?[-3600,-1800,0,1140,5400,16200]:[-3600,-1800,0,1500,3600,10800]
    let prior=-3600
    for(const [index,time] of times.entries()){
      const state=await page.evaluate(async seconds=>{
        const q=walk.morningQA,seed=__take.seed
        q.advance(seconds);await q.ready()
        const readings=[{x:49,y:5.57,z:40},{x:50,y:5.58,z:40}].map(p=>({
          sample:q.sample(p),gpu:q.readback(p),contact:walk.surfaceWeatherQA.probe(p)}))
        const blink=[1,0,1].map(l=>q.readback({x:50,z:40},l)[3])
        __take.seed=seed
        return {readings,blink,...q.record('Q')}
      },time-prior)
      prior=time
      console.log(time,state.readings.map(r=>[r.sample?.frost,r.sample?.dew,r.gpu]))
      writeFileSync(join(dir,index+'.json'),JSON.stringify({pose,frame,state},null,2)+'\n')
      for(const [i,{sample:s,gpu,contact}] of state.readings.entries()){
        const amount=time<0?1+time/3600:Math.max(0,1-(i?3:1)*time/(cold?16200:10800))
        assert.equal(s.class,1);close(s.frost,cold?amount:0);close(s.dew,cold?0:amount)
        close(contact.frost,s.frost);close(gpu[0],s.frost,.005);close(gpu[1],s.dew,.005)
        if(index<5){close(s.contactC,cold?-5:13);close(s.dewPointC,cold?-2:16)}
      }
      if(!cold&&index===3)state.blink.forEach((v,i)=>close(v,i===1?0:.35,.005))
      if(index<Number(process.argv[4]??0)||index>Number(process.argv[5]??5))continue
      const order=!cold&&index===3?[views[0],views[2],views[1],views[2]]:views
      let tips
      for(const [n,view] of order.entries()){
        const {png,...stats}=await page.evaluate(draw,{view,tick:0})
        const name=index+'-'+n+'-'+view.id
        console.log(name,stats)
        const bytes=png?Buffer.from(png,'base64'):await page.screenshot()
        writeFileSync(join(dir,name+'.png'),bytes)
        if(view.id==='tips'){if(tips)assert.ok(tips.equals(bytes),'Tips moved');tips=bytes}
      }
    }
    const boundaries=await page.evaluate(cold=>{
      const q=walk.morningQA,p={x:49,y:5.57,z:40}
      function hour(input){
        q.reset({E:1,light:1,...input});q.advance(3600)
        return q.sample(p)
      }
      const result=(cold?[{celsius:3,contactC:-.01},{celsius:3,contactC:0}]:
        [{celsius:3,contactC:0},{humidityPct:0},{cloud:.5},{wind:[5,0]},{E:0}]).map(hour)
      const sequence=[]
      if(cold){
        hour({light:'wall'})
        sequence.push(q.sample(p))
        q.advance(600);q.force({light:'glass'});sequence.push(q.sample(p))
        q.advance(600);q.force({light:1});sequence.push(q.sample(p))
        const snapshot=q.log()
        q.advance(600);sequence.push(q.sample(p))
        q.receive(snapshot);q.advance(600);q.advance(0);q.sample(p);sequence.push(q.sample(p))
        q.force({precipitation:'rain',rateMmH:4});q.advance(300);sequence.push(q.sample(p))
      }
      return {result,sequence}
    },cold)
    writeFileSync(join(dir,'boundaries.json'),JSON.stringify(boundaries,null,2)+'\n')
    assert.deepEqual(boundaries.result.map(s=>[s.frost,s.dew]),cold?[[1,0],[0,0]]:[[0,1],[0,0],[0,0],[0,0],[0,0]])
    if(cold){
      const rows=boundaries.sequence
      assert.deepEqual(rows.slice(0,3).map(s=>s.L),[0,.75,1])
      close(rows[3].frost,205/270);close(rows[4].frost,205/270);close(rows[5].frost,0)
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
