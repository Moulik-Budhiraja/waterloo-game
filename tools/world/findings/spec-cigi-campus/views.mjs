// Replay the existing approaches, before construction. Pass an unused external directory.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const target=resolve(process.argv[2]||'.')
const root=realpathSync(process.cwd())
const parent=realpathSync(resolve(target,'..'))
assert(parent!==root&&!parent.startsWith(root+sep))
mkdirSync(target)
const poses={A:[1297,668,-2.61,-.12],B:[1329,644,-2.60,-.23],C:[1303.37,678.04,-2.68,.04],D:[1303,723,.28,-.12]}
const utc=Date.UTC(2026,8,19,17)
await withViewBuild(target,async dir=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',dir],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().split('\n')[0])})
    page.setDefaultTimeout(90000)
    await page.clock.setFixedTime(utc)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:utc,report:null}}))
    await page.addInitScript(()=>{
      let s=37
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    })
    await page.goto(url+'?qa')
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      Number(getComputedStyle(document.querySelector('#loading')).opacity)===0)
    await page.evaluate(async instant=>{
      walk.freeze()
      await document.fonts.ready
      walk.controls.clear()
      walk.clockQA.pin(instant,'Clear')
      walk.waterloo.set({sky:'Clear',minute:780})
      walk.chase.distance=2.7
    },utc)
    for(const [key,pose] of Object.entries(poses)){
      const frames=await page.evaluate(async pose=>{
        if(!await walk.go(...pose))throw Error('Travel rejected')
        walk.update(0,true)
        await Promise.all(walk.terrain.pending.values())
        await walk.streaming?.drain()
        walk.update(0,true)
        const camera=walk.chase.camera,original=camera.clone(),frames=[]
        try{
          for(const name of ['player','wide','overhead']){
            if(name==='wide'){camera.position.set(1250,58,601);camera.lookAt(1317,-1,702)}
            if(name==='overhead'){camera.position.set(1317,175,702);camera.rotation.set(-Math.PI/2,0,0,'YXZ')}
            camera.updateMatrixWorld(true)
            walk.render()
            walk.render()
            const {x,y,z,blocked,wet,inside,calls,triangles,textures}=walk.info()
            const ids=[...walk.arch.live.keys()].map(l=>l.b.id).filter(id=>id===-4009933||id===67691611)
            frames.push({name,x,y,z,blocked,wet,inside,ids,calls,triangles,textures,sky:walk.waterloo.value.sky,
              minute:walk.waterloo.value.minute,eye:camera.position.toArray(),fov:camera.fov,
              data:walk.renderer.domElement.toDataURL('image/png')})
          }
        }finally{camera.copy(original);camera.updateMatrixWorld(true)}
        return frames
      },pose)
      for(const {name,data,...info} of frames){
        console.log(key,name,JSON.stringify(info))
        writeFileSync(resolve(target,key+'-'+name+'.png'),Buffer.from(data.split(',')[1],'base64'),{flag:'wx'})
      }
    }
    await page.evaluate(async pose=>{if(!await walk.go(...pose))throw Error('Entry reset failed')},poses.C)
    for(const key of ['w','s']){
      await page.keyboard.down(key)
      await page.evaluate(()=>{for(let i=0;i<240;i++)walk.update(1/60)})
      await page.keyboard.up(key)
      console.log(key,await page.evaluate(()=>{walk.update(0,true);return walk.info()}))
    }
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
