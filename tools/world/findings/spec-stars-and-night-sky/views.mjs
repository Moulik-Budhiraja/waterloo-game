// Run from source with an empty, new output path outside the checkout.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
mkdirSync(out)
const epoch=Date.parse('2026-12-10T05:00Z')
const cases=[['winter',epoch,'Clear'],['cloud',epoch,'Overcast'],
  ['noon',epoch+43200000,'Clear'],['summer',Date.parse('2026-07-14T04:00Z'),'Clear']]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(url+'?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.ephemerisQA&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(async()=>{
      await document.fonts.ready
      walk.controls.clear()
      walk.clockQA.live()
      if(!await walk.go(57.8,58.1,-2.85,-.36))throw Error('Rejected pose')
      await walk.streaming.drain()
    })
    for(const [label,t,sky] of cases){
      const result=await page.evaluate(async({t,sky})=>{
        const w=walk,c=w.chase.camera,s=w.ephemerisQA.service()
        w.clockQA.pin(t,sky)
        w.update(0,true)
        await w.skyQA.settled()
        c.fov=56
        c.updateProjectionMatrix()
        w.render()
        const {x,y,z,blocked,wet,inside,yaw,pitch}=w.info()
        const {instant,cloud,visibilityM}=w.environmentQA.current()
        if(instant!==t||w.waterloo.value.sky!==sky||blocked||wet||inside)throw Error(JSON.stringify(w.info()))
        const gl=w.renderer.getContext(),data=new Uint8Array(4),info=w.renderer.info
        const draw=()=>{
          let calls=0,triangles=0
          const reset=info.reset
          info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset.call(info)}
          try{
            reset.call(info)
            w.render()
            gl.readPixels(480,440,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
            return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles,
              eye:c.position.toArray(),fov:c.fov,rgba:[...data],error:gl.getError(),png:gl.canvas.toDataURL()}
          }finally{info.reset=reset}
        }
        const normal=draw(),ms=[]
        let sum=0
        for(let i=0;i<6;i++){
          const start=performance.now()
          for(let j=0;j<100000;j++)sum+=s.current().localSiderealDeg
          ms.push(performance.now()-start)
        }
        const saved=c.clone()
        c.position.set(57.8,160,58.1)
        c.fov=82
        c.lookAt(57.8,161,59.1)
        c.updateProjectionMatrix()
        c.updateMatrixWorld()
        const wide=draw()
        c.copy(saved)
        c.updateProjectionMatrix()
        c.updateMatrixWorld()
        w.render()
        const probes=[[1585.2228,683.3265],[4012.272544,2026.768621],[588.2,172.3]]
        return {x,y,z,blocked,wet,inside,yaw,pitch,instant,cloud,visibilityM,sky,orbit:s.current(),normal,wide,ms,sum,
          queries:probes.map(([x,z])=>s.at({x,z},t)),tiles:w.terrain.all.size}
      },{t,sky})
      for(const name of ['normal','wide']){
        const view=result[name]
        if(view.error||view.png.length<1000)throw Error('Bad frame')
        writeFileSync(resolve(out,label+'-'+name+'.png'),Buffer.from(view.png.split(',')[1],'base64'))
        delete view.png
      }
      writeFileSync(resolve(out,label+'.json'),JSON.stringify(result,null,2)+'\n')
      console.log(label,result.normal,result.wide,result.orbit.localSiderealDeg,result.ms)
    }
    if(errors.length)throw Error(errors.join('\n'))
  }finally{await browser?.close();server.kill()}
})
