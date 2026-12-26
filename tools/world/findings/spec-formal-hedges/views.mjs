// Frozen observations of the current scene, without any fixture plants.
// Adapted from the placement and seasonal-phenology audits. Pass a new sibling directory.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Game server exited')})])
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    const time=Date.UTC(2026,6,15,16)
    await page.clock.setFixedTime(new Date(time))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:time,report:null}}))
    await page.addInitScript(()=>{
      let seed=12345
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:120000})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:180000})
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      w.controls.clear()
      await document.fonts.ready
      w.clockQA.live()
      if(!await w.go(17.5,67.67,-2.98147,.29))throw Error('Travel failed')
      await w.streaming.drain()
      w.update(0,true)
      await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
      while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
      await w.groundQA?.settled()
      w.phenologyQA.setDepartures(0,0)
      w.phenologyQA.setWater(20)
    })
    for(const day of ['07-15','10-15','11-10','01-15']){
      const instant=Date.parse('2026-'+day+'T12:00:00'+(day<'03'||day>'11-01'?'-05:00':'-04:00'))
      for(const view of day==='07-15'?['player','wide','flight']:['player','wide']){
        const {png,...data}=await page.evaluate(({instant,view})=>{
          const w=walk,s=w.phenologyQA.service,c=w.chase.camera
          w.clockQA.pin(instant,undefined)
          w.environmentQA.replacePins('hedge-check',{wind:[0,0],celsius:15,humidityPct:60,
            sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
          w.update(0,true)
          const env=w.environmentQA.current(),old=c.clone()
          if(s.current().instant!==instant||env.instant!==instant||env.sky!=='Clear'||env.celsius!==15||
             env.wind.some(Boolean)||env.rateMmH!==0)throw Error('Pin mismatch')
          if(view!=='player'){
            c.fov=76
            if(view==='wide')c.position.set(21,28,90)
            else c.position.set(21,125,90)
            c.lookAt(18,5.5,70)
            c.updateProjectionMatrix()
            c.updateMatrixWorld(true)
            w.gfx.sky.position.copy(c.position)
            w.woods.update(c.position.x,c.position.z,c)
            w.atmosphere.view(w.renderer,c,true)
          }
          w.render()
          const {x,y,z,inside,wet,blocked,calls,triangles,textures}=w.info()
          if(inside||blocked||wet||Math.hypot(x-17.5,z-67.67)>.001)throw Error('Bad arrival')
          const png=w.renderer.domElement.toDataURL('image/png')
          const plants=['boxwood','yew','privet','burning-bush','shrub'].map(key=>{
            const {state,green,coloured,cover}=s.plant(key)
            return [key,state,green,coloured,cover]
          })
          const result={instant,x,y,z,code:w.terrain.ground.surface(x,z),eye:c.position.toArray(),fov:c.fov,calls,triangles,textures,plants,png}
          c.copy(old)
          return result
        },{instant,view})
        console.log(day,view,JSON.stringify(data))
        writeFileSync(join(out,day+'-'+view+'.png'),Buffer.from(png.split(',')[1],'base64'))
      }
    }
    // Inspect the return approach after the fixed seasonal sequence.
    const {png,...north}=await page.evaluate(async()=>{
      const w=walk
      if(!await w.go(19.40905,79.51407,.16012,.29))throw Error('Reverse travel failed')
      await w.streaming.drain()
      while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
      await w.groundQA?.settled()
      w.update(0,true)
      w.render()
      const {x,y,z,inside,blocked,wet}=w.info()
      if(inside||blocked||wet||Math.hypot(x-19.40905,z-79.51407)>.001)throw Error('Bad reverse arrival '+JSON.stringify({x,y,z,inside,blocked,wet}))
      return {x,y,z,eye:w.chase.camera.position.toArray(),instant:w.environmentQA.current().instant,
        png:w.renderer.domElement.toDataURL('image/png')}
    })
    console.log('return',JSON.stringify(north))
    writeFileSync(join(out,'return.png'),Buffer.from(png.split(',')[1],'base64'))
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
