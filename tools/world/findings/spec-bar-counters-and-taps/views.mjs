// Run from source with an existing output folder outside source. No listening socket.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {writeFileSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2]), origin='http://127.0.0.1:49387'
await withViewBuild(out, async dist=>{
  const browser=await chromium.launch({...(existsSync(chromium.executablePath())?{executablePath:chromium.executablePath()}:{channel:'chrome'}),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  try{
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.route('**/*',r=>{
      const u=new URL(r.request().url())
      if(u.origin!==origin||u.pathname.includes('..'))return r.abort()
      if(u.pathname==='/conditions')return r.fulfill({json:{clock,report:null,stale:false}})
      const file=join(dist,u.pathname==='/'?'index.html':u.pathname)
      return existsSync(file)?r.fulfill({path:file}):r.abort()
    })
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
    },clock)
    page.setDefaultTimeout(90000)
    await page.goto(origin+'/?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const result=await page.evaluate(async()=>{
      walk.freeze()
      await document.fonts.ready
      walk.waterloo.set({sky:'Clear',minute:780})
      if(!await walk.go(381.540406,-333.680734,-1.074096,.14))throw Error('travel')
      const r=walk.rooms.active
      await r.ready
      walk.controls.clear()
      walk.update(0,true)
      const c=walk.chase.camera,saved=c.clone()
      function take(eye,target){
        c.copy(saved)
        if(eye){
          const [u,v,h]=eye,[x,z]=r.world(u,v)
          c.position.set(x,r.y+h,z)
          const [a,b]=r.world(target[0],target[1])
          c.lookAt(a,r.y+target[2],b)
          c.updateMatrixWorld()
        }
        walk.render()
        return {info:walk.info(),camera:c.position.toArray(),fov:c.fov,png:walk.renderer.domElement.toDataURL()}
      }
      const poses={chase:[],wide:[[-3.9,.1,2.8],[3.861,.103,1.15]],
        detail:[[2.45,2.55,1.63],[3.861,1.734,1.16]],staff:[[5.34,.6,1.65],[3.861,1.734,1.17]]}
      for(const pose of Object.values(poses))take(...pose)
      const frames=Object.fromEntries(Object.entries(poses).map(([k,v])=>[k,take(...v)]))
      c.copy(saved)
      const {year,month,day,minute,sky}=walk.waterloo.value
      return {year,month,day,minute,sky,id:r.l.b.id,level:r.level,...frames}
    })
    for(const [k,v] of Object.entries(result))if(v?.png){
      writeFileSync(join(out,k+'.png'),Buffer.from(v.png.split(',')[1],'base64'))
      delete v.png
    }
    console.log(JSON.stringify(result))
    assert.deepEqual(errors,[])
    assert.deepEqual([result.year,result.month,result.day,result.minute,result.sky,result.id,result.level],[2026,10,6,780,'Clear',39606016,1])
    const {inside,y,blocked,wet}=result.chase.info
    assert.deepEqual([inside,blocked,wet],['Molly Bloom’s Irish Pub',false,false])
    assert(Math.abs(y-9.374)<.001)
  }finally{await browser.close()}
})
