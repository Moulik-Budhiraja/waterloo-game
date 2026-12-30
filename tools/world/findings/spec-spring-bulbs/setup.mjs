// Run from source with a fresh output path outside it. Adapted from the seasonal calendar audit.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {lotAt,lotGround} from '../../../../src/tatham-lot.ts'
import {driveGround} from '../../../../src/tatham-drive.ts'
import {load} from '../../wishlist.mjs'
import {surveyed} from '../../../../src/campus-lamps.ts'
import {beds} from '../../../../src/park-flora-plan.ts'
import {boundary,calendarBook} from '../../../../src/things/game-clock/calendar.ts'
import {createWeather} from '../../../../src/things/weather-system/index.ts'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
survey()
const grid=[]
for(let j=0;j<4;j++)for(let i=0;i<10;i++){
  const p=lotAt(6.9+i*.3,29.25+j*.3).map(x=>Math.round(x*100)/100)
  assert.equal(driveGround(...p)??lotGround(...p),'bed')
  grid.push(p)
}
assert.equal(lotGround(106.69,150.48),'concrete')
console.log('Bed centres',grid.length,grid[0],grid.at(-1))
const nearest=Math.min(...grid.flatMap(([x,z])=>surveyed.map(([a,b])=>Math.hypot(x-a,z-b))))
console.log('Closest surveyed lamp',nearest)
assert(nearest>=.30+.10+.20)
const west=grid.filter(([x])=>x<106.16).length
const excluded=grid.filter(([x,z])=>Math.hypot(x-grid[0][0],z-grid[0][1])<.31).length
console.log('Half-open split and excluded centres',west,grid.length-west,excluded)
assert.deepEqual([west,grid.length-west,excluded],[20,20,3])
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    const wall=Date.UTC(2026,6,15,20)
    await page.addInitScript(time=>{
      Date.now=()=>time
      let seed=17
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    },wall)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:wall,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    await page.evaluate(async()=>{
      walk.controls.clear()
      await document.fonts.ready
      walk.clockQA.live()
      if(!await walk.go(106.69,150.48,-2.69,.46))throw Error('Travel failed')
      await walk.streaming.drain()
      while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
      walk.weatherQA.bind({'*':{1:.99}})
      walk.phenologyQA.setDepartures(0,0)
    })
    for(const [date,depth] of [['03-29',.02],['04-01',.02],['04-20',0],['05-08',0],['06-25',0]]){
      for(const view of ['follow','wide','close','flight']){
        if(date!=='05-08'&&['close','flight'].includes(view))continue
        const name=date+'-'+view
        const {jpg,...data}=await page.evaluate(({view,date,depth,grid})=>{
          const instant=Date.parse('2026-'+date+'T12:00:00-04:00')
          walk.clockQA.pin(instant,undefined)
          walk.environmentQA.replacePins('season-check',{wind:[0,0],celsius:depth?2:15,humidityPct:60,
            sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false,snowDepthM:depth})
          walk.update(0,true)
          const cam=walk.chase.camera
          if(view!=='follow'){
            cam.position.set(...({wide:[99,15,145],close:[105.48,5.15,152.06],flight:[115,104,158]})[view])
            cam.lookAt(106.16,4.3,153.40)
            cam.updateMatrixWorld(true)
            walk.gfx.sky.position.copy(cam.position)
            walk.woods.update(cam.position.x,cam.position.z,cam)
            walk.atmosphere.view(walk.renderer,cam,true)
          }
          const e=walk.environmentQA.current(),s=walk.phenologyQA.service
          if(e.instant!==instant||s.current().instant!==instant||e.sky!=='Clear'||e.snowDepthM!==depth||
            e.wind.some(Boolean)||e.celsius!==(depth?2:15)||e.humidityPct!==60||e.precipitation!=='none')throw Error('Pins failed')
          const samples=['crocus','daffodil','tulip'].map(key=>s.plant(key))
          const heights=grid.map(([x,z])=>walk.terrain.ground.at(x,z))
          if(!heights.every(Number.isFinite))throw Error('Unresolved ground')
          walk.render()
          walk.render()
          const info=walk.info(),gl=walk.renderer.getContext()
          return {jpg:gl.canvas.toDataURL('image/jpeg',.94),info,position:cam.position.toArray(),fov:cam.fov,
            range:[Math.min(...heights),Math.max(...heights)],samples,depth,instant,error:gl.getError()}
        },{view,date,depth,grid})
        writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
        writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2)+'\n')
        const {calls,triangles,x,y,z,blocked,inside,wet}=data.info
        console.log(name,calls,triangles,[x,y,z],data.position,data.range,data.samples.map(p=>p.flower),data.fov)
        const expected={'03-29':[4/7,0,0],'04-01':[1,0,0],'04-20':[0,1,0],'05-08':[0,0,1],'06-25':[0,0,0]}
        assert.deepEqual(data.samples.map(p=>p.flower),expected[date])
        assert(!blocked&&!inside&&!wet&&!data.error&&Math.hypot(x-106.69,z-150.48)<.01)
      }
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM')}
  }
})

function survey(){
  const map=JSON.parse(readFileSync('public/assets/campus.json'))
  console.log('Map',map.date,new Set(map.tiles).size,map.areas.filter(a=>a.type==='garden').length,
    beds.length,JSON.stringify(map).match(/crocus|daffodil|tulip/gi)?.length??0)
  console.log('Dependent items',load().filter(r=>r.deps.includes('spring-bulbs')).map(r=>r.id))
  const subscribe=()=>()=>{}
  const w=createWeather({at:calendarBook().at,boundary,subscribe},{subscribe},17)
  for(let year=2026;year<=2035;year++){
    const storms=[]
    for(let t=boundary(year+'-03-26',720);t<boundary(year+'-05-15',720);t+=86400000){
      const cm=w.totals(t-86400000,t).newSnowCm
      if(cm>=5)storms.push([new Date(t).toISOString().slice(0,10),cm])
    }
    console.log(year,storms)
  }
  w.stop()
}
