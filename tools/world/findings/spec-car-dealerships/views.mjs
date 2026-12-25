// Run from source with an external capture directory. Use the official non-promoting view build.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {realpathSync, writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use an external directory')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try {
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    const epoch=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(new Date(epoch))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let s=413
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    })
    await page.goto(url+'?qa')
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
    console.log('Dealer pin accepted',await page.evaluate(async()=>{
      walk.freeze()
      return await walk.go(348.63,-1263.19,0,.1,true)
    }))
    for(const [name,eye] of [['Approach'],['Court',[382,49,-1193]],['Flight',[350,180,-1180]],['Rain']]){
      const {jpg,...row}=await page.evaluate(async({name,eye})=>{
        const w=walk,c=w.chase.camera,rain=name==='Rain'
        w.waterloo.set(rain?{sky:'Rain',minute:1260}:{sky:'Clear',minute:780})
        if(!await w.go(355,-1208,.115,.045,true))throw Error('Approach rejected')
        w.chase.distance=2.7
        w.chase.place(.115,.045)
        w.update(0,true)
        await w.groundQA.settled()
        if(eye){c.position.set(...eye);c.lookAt(350,14,-1253);c.updateMatrixWorld(true);w.gfx.sky.position.copy(c.position)}
        const gl=w.renderer.getContext(),buf=new Uint8Array(4),times=[]
        for(let i=0;i<15;i++){
          const t=performance.now()
          w.render()
          gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
          if(i>=5)times.push(performance.now()-t)
        }
        const {x,y,z,blocked,wet,calls,triangles}=w.info()
        const host=w.plan.layouts.find(l=>l.b.id===133953484)
        return {x,y,z,blocked,wet,calls,triangles,host:w.arch.live.has(host),eye:c.position.toArray(),fov:c.fov,
          sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,times,
          jpg:w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]}
      },{name,eye})
      console.log(name,JSON.stringify(row))
      writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg,'base64'))
      if(name==='Rain'||name==='Approach')console.log(name,'walk',await page.evaluate(()=>{
        const w=walk
        window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
        try{for(let i=0;i<240;i++)w.update(1/60)}
        finally{window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))}
        for(let i=0;i<30;i++)w.update(1/60)
        return [w.p.x,w.p.y,w.p.z]
      }))
    }
    if(errors.length)throw Error(errors.join('\n'))
  } finally {
    await browser?.close()
    server.kill()
  }
})
