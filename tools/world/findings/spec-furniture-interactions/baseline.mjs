import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Run from source with an existing output directory outside source.
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'

const read=f=>readFileSync(f,'utf8')
const out=resolve(process.argv[2])
const url='http://127.0.0.1/?qa'
let browser
try{
    browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    // Use the raw module loader from tests/shifts-play.mjs so the probe needs no server.
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
      if(path==='/'){
        const imports={three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/','three/':'/three/'}
        const map='<script type="importmap">'+JSON.stringify({imports})+'</script>'
        return send(read('index.html').replace('<script type="module"',map+'<script type="module"'),'text/html')
      }
      if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css')+read('src/handset.css'),'text/css')
      if(path==='/main.js'||path.endsWith('.ts')){
        const file=path==='/main.js'?'src/main.ts':'src'+path
        return send(stripTypeScriptTypes((isCatalog(file)?catalogSource():read(file)).replace(/import '.+\.css'/g,''),{mode:'transform'}))
      }
      if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
      if(path.endsWith('.woff2')){
        const [,face,wt]=path.match(/assets\/(.+)-(\d+)/)
        return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'})
      }
      return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
    })
    await page.route(url.split('?')[0]+'conditions',r=>r.fulfill({json:{clock,report:null}}))
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
    },clock)
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-392,73,0,.3)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='RSH'),1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
    })
    await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate'))
    for(const name of ['sink','chair','tv','queue','wait']){
      const result=await page.evaluate(async name=>{
        const w=walk,r=w.rooms.active,cam=w.chase.camera
        const {alongResidence:q,residenceAngle:a}=await import('/west-jerome-residence.ts')
        const [u,v,yaw,pitch,eye,target]={
         queue:[41.43,-2.521692,Math.PI/2,.52,[41.97,2.36,-5.48],[40.55,1,-3.42]],
         wait:[57.638,-7.45,0,.23,[54.45,2.4,-5.68],[56.438,1.46,-8.45]],
         sink:[41.43,-3.421692,Math.PI/2,.52,[41.97,2.36,-5.48],[40.55,1,-3.42]],
         chair:[52.927,-6.59,0,.54,[55,2.45,-5.55],[53.2,.8,-7.44]],
         tv:[56.438,-7.45,0,.23,[54.45,2.4,-5.68],[56.438,1.46,-8.45]]
        }[name]
        const [x,z]=r.world(...q(u,v)),angle=r.yaw+a+yaw
        const vec=([u,y,v])=>{const [x,z]=r.world(...q(u,v));return [x,r.y+y,z]}
        w.p.teleport(x,r.y,z,angle)
        w.chase.place(angle,pitch)
        w.update(0,true)
        w.render()
        const step=[0,.1,.2,.3,.38].map(d=>w.phys.blocked(x-d*Math.sin(angle),r.y+.11,z-d*Math.cos(angle)))
        const info=w.info(),old=cam.clone(),png=()=>w.renderer.domElement.toDataURL('image/png')
        const close=png(),offer=()=>w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.label
        const labels=new Set(),samples=[]
        for(let b=0;b<110;b++){
          let label
          const start=performance.now()
          for(let j=0;j<1000;j++)label=offer()
          samples.push(performance.now()-start)
          labels.add(label)
        }
        cam.position.set(...vec(eye));cam.lookAt(...vec(target));cam.updateMatrixWorld()
        w.render()
        const wide=png()
        cam.copy(old)
        return {name,x,z,angle,pitch,step,info,eye:vec(eye),target:vec(target),labels:[...labels],p95:samples.slice(10).sort((a,b)=>a-b)[94],close,wide,weather:w.waterloo.value}
      },name)
      for(const key of ['close','wide']){
        writeFileSync(join(out,name+'-'+key+'.png'),Buffer.from(result[key].split(',')[1],'base64'))
        delete result[key]
      }
      console.log(JSON.stringify(result))
      assert.equal(result.info.blocked,false)
      assert.deepEqual(result.step.slice(0,name==='chair'?3:5).filter(Boolean),[])
      const {year,month,day,minute,sky}=result.weather
      assert.deepEqual([year,month,day,minute,sky],[2026,10,6,720,'Clear'])
      assert.ok(Math.abs(result.info.y-3.099)<.001)
      assert.equal(result.info.wet,false)
    }
    if(errors.length)throw Error(errors.join('\n'))
}finally{await browser?.close()}
