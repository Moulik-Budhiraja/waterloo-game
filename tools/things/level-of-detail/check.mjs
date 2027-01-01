import {engineering,damage} from './street.mjs'
import {runPolicy,lifecycle} from './controls.mjs'
import {withViewBuild,withStagedViews} from '../../build.mjs'
import {baseline} from './baseline.mjs'
import {setup,pair,compare,sweep} from './pair.mjs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const [flag,num,output,path]=process.argv.slice(2),n=Number(num)
assert(flag==='--case'&&[1,2,3,4,5,6,7].includes(n)&&output==='--out'&&path)
const out=resolve(path)
assert(!out.startsWith(realpathSync('.')+sep))
mkdirSync(out)
await withViewBuild(out,root=>withStagedViews(root,async()=>{
  for(const phone of [false,true]){
    const device=phone?'phone':'desktop',viewport=phone?[390,844]:[1440,900],dir=out+'/'+device
    if(n>=5){
      const {city}=await import('./city.mjs')
      try{
        if(n!==7)await city(root,dir,phone,n)
        else {
          const pairs=[{},{},{}]
          for(let i=0;i<3;i++)for(const full of i===1?[false,true]:[true,false]){
            const mode=full?'full':'auto'
            pairs[i][mode]=await city(root,dir+'-'+i+'-'+mode,phone,n,full)
          }
          const summary=(await import('./measure.mjs')).summarize(pairs)
          writeFileSync(dir+'.json',JSON.stringify({summary,pairs}))
          if(!summary.ok)process.exitCode=1
        }
      }catch(error){
        // Preserve the failed gate and still collect the other profile.
        console.error(device,error)
        process.exitCode=1
      }
      continue
    }
    mkdirSync(dir)
    const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
    let browser
    try{
      const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
      browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
      const page=await browser.newPage({viewport:{width:viewport[0],height:viewport[1]},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1,reducedMotion:'no-preference'})
      page.setDefaultTimeout(90000)
      const clock=Date.parse('2026-10-06T17:00:00Z')
      await page.clock.setFixedTime(new Date(clock))
      await page.route('**/conditions',route=>route.fulfill({json:{clock,report:null,stale:false}}))
      await page.addInitScript(()=>{
        performance.setResourceTimingBufferSize(2000)
        let seed=37
        Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
        window.randomState=()=>seed
        Object.defineProperty(window,'walk',{configurable:true,set(value){
          value.freeze();Object.defineProperty(window,'walk',{value,configurable:true})
        }})
      })
      await page.addInitScript({content:'window.compareDetail='+compare.toString()})
      page.on('pageerror',e=>console.error(e))
      await page.goto(url)
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      console.log(device,await page.evaluate(setup,phone))
      await page.evaluate(async()=>{detailQA.lockWorld(37);await detailQA.ready('settled')})
      let saved=false
      const contributions=new Set()
      const sequence=['C','W','F','C',...n===1?['C','W']:n===3?['G',30,10,60,30,30]:n===4?['C','W','F','C','C','F','F']:[]]
      for(const [i,id] of sequence.entries()){
        if(n===3&&i===4){
          const result=await page.evaluate(engineering)
          console.log('PSE',result)
          assert.deepEqual(result[2],['idle','prepare','prepare','required'])
        }
        if(n===4&&[4,7,8].includes(i))console.log('seats',await page.evaluate(damage,i===4?4:i-2))
        if(n===1&&i===4){
          console.log('chooser',runPolicy())
          await page.evaluate(()=>{
            detailQA.forceProfile('uncertified');walk.render()
            if(courtDetail.snapshot().some(([,s])=>s.level))throw Error('Unsupported profile')
            detailQA.forceProfile()
          })
        }
        const {images,trace}=await page.evaluate(pair,{id,n,i})
        const prefix=dir+'/'+i+id
        for(const [k,v] of Object.entries(images))writeFileSync(prefix+'-'+k+'.png',Buffer.from(v,'base64'))
        writeFileSync(prefix+'.json',JSON.stringify(trace))
        console.log(id,trace.w,trace.h,trace.full,trace.auto,trace.reduced,trace.coverage,trace.max,trace.change)
        console.log(trace.subjects,trace.edges)
        assert(trace.ok)
        for(const [name,count] of Object.entries(trace.subjects))if(count)contributions.add(name)
        if(n===4&&i===1)assert.equal(contributions.size,5)
        if(n===3&&i===8)assert(trace.rejected)
        if(n===4&&i>=9)assert(trace.edges.valid&&trace.edges.reject&&trace.edges.levels.join()===(i===9?'1,0':'0,1'))
        if(id==='W'&&n===2)assert.deepEqual(trace.probes,[true,false,false,false])
        if(id!=='C'&&trace.reduced&&trace.auto.triangles<trace.full.triangles)saved=true
      }
      assert(saved)
      if(n===1){
        const {frames,image}=await page.evaluate(sweep)
        assert(frames.some(f=>f.auto<f.full))
        writeFileSync(dir+'/motion.png',Buffer.from(image,'base64'))
        writeFileSync(dir+'/motion.json',JSON.stringify(frames))
      }
      if(n===2){
        const result=await page.evaluate(lifecycle)
        console.log(result)
        writeFileSync(dir+'/lifecycle.json',JSON.stringify(result))
        const recovery=await page.evaluate(pair,{id:'F',n})
        assert(recovery.trace.ok&&recovery.trace.reduced>0)
      }
    }finally{
      try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
    }
    await baseline(dir,n,device,viewport)
  }
}),{compressed:true})
