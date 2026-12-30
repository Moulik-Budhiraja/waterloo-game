// Run from the synchronized source with Node 24 and an external output directory.
// Record the existing world only. No traversal service or synthetic scenery.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {porterPoint,porterYaw} from '../../../../src/porter-plan.ts'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T16:00:00Z',errors=[],records=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,timeout:150000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.setDefaultTimeout(420000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,200))})
    await page.goto(url,{waitUntil:'domcontentloaded'})
    console.log('page loaded')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&walk.avatar.body&&walk.site.furniture.group.getObjectByName('Arts BackedTimber')&&
        document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    for(const [place,pose,eye,target] of [
      ['court',[17.65,66.70,2.45,.38],[28,20.6905,55],[19,6.1905,73]],
      ['steps',[...porterPoint(0,35),porterYaw,.23],[1,16,64],[-8,6,58]],
      ['lester',[435,-736,-1.17,.20],[424,23,-732],[442.25,12,-739.09]]
    ]){
      console.log('ready for',place)
      const setup=await page.evaluate(async pose=>{
        await document.fonts.ready
        walk.freeze()
        walk.waterloo.set({sky:'Clear',minute:720})
        if(!await walk.go(...pose))throw Error('travel')
        walk.update(0,true)
        const {year,month,day,minute,sky}=walk.waterloo.value
        const {x,y,z,yaw,pitch,blocked,wet}=walk.info()
        const items=walk.site.furniture.items
        const f=items[0]
        return {date:[year,month,day],minute,sky,x,y,z,yaw,pitch,blocked,wet,
          models:Object.fromEntries(Object.entries(Object.groupBy(items,q=>q.model)).map(([k,v])=>[k,v.length])),
          seats:items.flatMap(q=>q.seats).length,matrix:f.matrix.elements,
          contacts:[-.6,0,.6].map(k=>
            walk.chase.camera.position.clone().set(k,.4572,.165).applyMatrix4(f.matrix).toArray())}
      },pose)
      records.push({place,...setup})
      console.log(place,setup)
      writeFileSync(resolve(out,'baseline.json'),JSON.stringify({records,errors},null,2)+'\n')
      for(const state of place==='court'?['full','stripped','absent','restored']:['full']){
        for(const wide of [false,true]){
          const row=await page.evaluate(({place,eye,target,wide,state})=>{
            const w=walk,c=w.chase.camera,old=c.clone(),f=w.site.furniture,b=f.items[0]
            if(place==='court'&&!wide&&state!=='full'){
              f.set(0,{present:state!=='absent',timber:state==='restored'})
              f.update(w.p.x,w.p.z)
            }
            try{
              if(wide){
                c.position.set(...eye);c.lookAt(...target);c.fov=55
                c.updateProjectionMatrix();c.updateMatrixWorld()
              }
              const counts=()=>{
                w.render()
                const {calls,triangles,textures}=w.info()
                return [calls,triangles,textures]
              }
              counts()
              return {eye:c.position.toArray(),fov:c.fov,first:counts(),second:counts(),
                seats:b.seats.map(s=>s.y),tops:b.barriers.map(s=>Number.isFinite(s.top)?s.top:'inactive'),
                png:w.renderer.domElement.toDataURL()}
            }finally{c.copy(old);c.updateMatrixWorld()}
          },{place,eye,target,wide,state})
          const {png,...data}=row,label=place+'-'+state+(wide?'-wide':'')
          records.push({label,...data})
          console.log(label,data.first,data.second)
          writeFileSync(resolve(out,label+'.png'),Buffer.from(png.split(',')[1],'base64'))
        }
      }
    }
    for(const setup of records.filter(r=>r.place)){
      assert.deepEqual(setup.date,[2026,10,6])
      assert.equal(setup.minute,720)
      assert.equal(setup.sky,'Clear')
      assert(!setup.blocked&&!setup.wet)
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{
      server.kill()
      writeFileSync(resolve(out,'baseline.json'),JSON.stringify({records,errors},null,2)+'\n')
    }
  }
})
