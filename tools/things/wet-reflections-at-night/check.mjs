// node tools/things/wet-reflections-at-night/check.mjs --case 1 --out ../ring-1
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {parseArgs} from 'node:util'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {checks} from './checks.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'}}})
const cases=values.case.split(',').map(Number),base=resolve(values.out)
let out=base
assert(cases.every(n=>[1,2,3,4,5,6,7].includes(n))&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const id='wet-reflections-at-night'
const views=[{id:'C',type:'player'},{id:'W',type:'fixed',at:[293,20,-86],angles:[.68,.53]},
  {id:'H',type:'fixed',at:[280.32,202,-101.35],angles:[0,Math.PI/2]}]
const c=Object.assign(select('design/specs/capture-harness.md','quad'),{
  seed:138,sky:'Clear',when:'2026-06-21T23:00:00-04:00',viewport:[960,600],ticks:1,inputs:[],stills:[0],
  level:'ground',pose:[280.32,-101.35,.67,.16],cameras:views})
c.wait.push('environment-state/published','surface-weather-layer/committed','night-light-rendering/applied',
  'ambient-light-and-occlusion/applied',id+'/applied')
function fixtures({records,wetness=1,snowDepthM=0,day=false,layers=[]}={}){
  const isolate=!!records,instant=Date.parse(day?c.when.replace('23:00','13:24'):c.when)
  return {'game-clock':{instant},'environment-state':{global:{sky:'Clear',cloud:0,storm:false,
    precipitation:'none',rateMmH:0,wind:[0,0],wetness,ice:0,snowDepthM}},
    'night-light-rendering':isolate?{isolate,records,barriers:layers}:{},
    [id]:{isolate,views:views.map(v=>v.id)}}
}
const save=(name,v)=>writeFileSync(join(out,name+'.json'),JSON.stringify(v,null,2)+'\n')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>console.error(e.message))
    page.on('console',m=>{
      if(m.text().startsWith('Wet boot'))console.log(m.text())
      if(m.type()==='error')console.error(m.text().slice(0,2400))
      if(/Shader Error|VALIDATE_STATUS|GL_INVALID/.test(m.text()))errors.push(m.text())
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(()=>{window.realTimers=[window.setTimeout,window.clearTimeout]})
    await page.addInitScript(prime,c)
    await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
      const status=document.querySelector('#status')
      if(status)new MutationObserver(()=>console.info('Wet boot',status.textContent)).observe(status,{childList:true,subtree:true})
    }))
    await page.addInitScript({content:'window.drawWet=('+draw+')'})
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:120000})
    console.log('Game ready')
    const start=await page.evaluate(settle,{...c,fixtures:fixtures()})
    save('start',start)
    console.log('Ring Road',start.y)
    assert(Math.abs(start.y-2.9486)<.01)
    async function step(label,settings={},names=['C','W']){
      const data=await page.evaluate(async({fixtures,seed,wait,views,id})=>{
        const qa=wetReflectionQA
        await capture.prepare(fixtures,seed)
        walk.clockQA.pin(fixtures['game-clock'].instant,'Clear')
        walk.update(0,true)
        await walk.skyQA.settled()
        const failed=qa.status('player').failure
        await capture.ready(failed?wait.map(v=>v===id+'/applied'?id+'/failed':v):wait)
        await __take.drain()
        const {p,crowd,traffic,renderer,chase}=walk
        const snapshot=()=>JSON.stringify({seed:__take.seed,player:[p.x,p.y,p.z,p.heading,p.elapsed],
          people:crowd.selected.map(a=>[a.id,a.x,a.y,a.z,a.a,a.action,a.route?.tag,a.route?.phase,a.route?.time]),
          traffic:traffic.visible.map(a=>[a.id,a.x,a.z,a.segment,a.s,a.velocity])})
        const frames=[],actors=snapshot(),random=__take.seed
        for(const view of views)if(view.at)await __take.region(view.id,view.at[0],view.at[2])
        await __take.drain()
        __take.seed=random
        for(const view of views){
          const before=snapshot()
          const cam=chase.camera.clone()
          if(view.at){
            cam.position.fromArray(view.at)
            cam.rotation.set(-view.angles[1],view.angles[0],0,'YXZ')
            Object.assign(cam,{fov:56,near:.052,far:1250,zoom:1})
            cam.updateProjectionMatrix()
          }
          cam.updateMatrixWorld()
          // Camera.clone allocates a UUID. It must not advance the simulation RNG.
          __take.seed=random
          for(const mode of ['control','active']){
            qa.prepare({...fixtures[id],mode})
            const {calls,triangles}=drawWet({view,tick:0,control:true})
            const jpg=renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]
            const gl=renderer.getContext().getError()
            const changed=Object.keys(JSON.parse(before)).filter(k=>JSON.stringify(JSON.parse(before)[k])!==JSON.stringify(JSON.parse(snapshot())[k]))
            frames.push({changed,mode,view:view.id,jpg,calls,triangles,gl,status:qa.status(view.id),
              matrix:cam.matrixWorld.toArray(),projection:cam.projectionMatrix.toArray()})
          }
        }
        return {actors:JSON.parse(actors),frames,ground:qa.ground(277.99889,-105.89009)}
      },{fixtures:fixtures(settings),seed:c.seed,wait:c.wait,views:names.map(k=>views.find(v=>v.id===k)),id})
      for(const frame of data.frames){
        writeFileSync(join(out,label+'-'+frame.view+'-'+frame.mode+'.jpg'),Buffer.from(frame.jpg,'base64'))
        delete frame.jpg
      }
      save(label,data)
      console.log(label,data.frames[0].status,data.ground.wetness,data.ground.snowDepthM)
      assert.equal(errors.length,0)
      for(const frame of data.frames)assert.deepEqual(frame.changed,[])
      assert(data.frames.every(f=>!f.gl&&(settings.failure?f.status.failure:f.status.bound>0&&!f.status.failure)))
      return data
    }
    const failures=[]
    let travelled=false
    for(const n of cases){
      if(travelled){
        await page.emulateMedia({reducedMotion:'reduce'})
        await page.evaluate(settle,{...c,fixtures:fixtures()})
      }
      travelled=n===6
      if(cases.length>1){out=join(base,String(n));mkdirSync(out)}
      try{await checks({n,page,save,step,out,views})}
      catch(error){
        console.error('Check',n,error)
        failures.push(error)
        if(page.isClosed()||errors.length)break
        await page.evaluate(()=>{wetReflectionQA.fault('restart');wetReflectionQA.dispose()})
      }
    }
    await page.evaluate(async()=>{await capture.prepare({'night-light-rendering':{}},138);wetReflectionQA.dispose()})
    if(failures.length)throw new AggregateError(failures,'Wet reflection checks failed')
  }finally{await browser?.close();server.kill()}
})
