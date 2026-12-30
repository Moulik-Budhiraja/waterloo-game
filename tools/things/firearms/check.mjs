// Run from source with Node 24. A local staged game may be reused across device batches.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {keys,service} from '../../../src/things/firearms/index.ts'

const arg=name=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:undefined
const n=Number(arg('--case')),out=resolve(arg('--out'))
assert([1,2].includes(n))
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep)&&!readdirSync(out).length)
const json=(file,x)=>writeFileSync(resolve(out,file+'.json'),JSON.stringify(x,null,2)+'\n')
const png=(file,x)=>writeFileSync(resolve(out,file+'.png'),Buffer.from(x.split(',')[1],'base64'))
const only=arg('--only')?.split(',')
const utc='2026-10-06T17:00:00Z'
async function run(root){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    const backend=process.argv.includes('--vulkan')?
      ['--use-angle=vulkan','--enable-features=Vulkan','--use-vulkan=native','--disable-vulkan-surface']:
      process.argv.includes('--gl')?['--use-angle=gl','--ozone-platform=x11']:[]
    browser=await chromium.launch({channel:process.env.FIREARMS_BROWSER??'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist',...backend]})
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      if(/WebGL.*(ERROR|INVALID|lost)|Shader Error/i.test(m.text())){
        const error=m.text().slice(0,500)
        if(!errors.includes(error)){errors.push(error);console.error(error)}
      }
    })
    page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())})
    page.setDefaultTimeout(105000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/*',r=>{
      const u=new URL(r.request().url())
      if(u.hostname!=='127.0.0.1')return r.abort()
      if(u.pathname==='/conditions')return r.fulfill({json:{clock:Date.parse(utc),report:null,stale:false}})
      return r.continue()
    })
    await page.addInitScript(()=>{
      let s=37
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    console.log('Local document ready')
    const device=await page.evaluate(()=>{
      const gl=document.createElement('canvas').getContext('webgl2')
      return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL)
    })
    console.log('Device',device)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    const court=await page.evaluate(async()=>{
      await document.fonts.ready
      walk.freeze()
      walk.waterloo.set({minute:780,sky:'Clear'})
      if(!await walk.go(17.65,66.70,2.45,.38))throw Error('Travel refused')
      walk.update(0,true)
      await Promise.all(walk.terrain.pending.values())
      walk.render()
      const {year,month,day,minute,sky}=walk.waterloo.value
      const {x,y,z,model}=walk.site.furniture.items[0]
      return {info:walk.info(),date:[year,month,day,minute,sky],bench:{x,y,z,model},keys:window.firearmsQA?.keys,
        events:walk.things.trace().filter(e=>e.id==='firearms')}
    })
    json('court',{...court,device})
    assert.deepEqual(errors,[])
    console.log(court.info,court.date,court.events)
    assert.deepEqual(court.keys,keys)
    assert.deepEqual(court.date,[2026,10,6,780,'Clear'])
    assert(Math.abs(court.info.y-5.6905)<.001&&!court.info.blocked&&!court.info.wet)
    assert.equal(court.bench.model,'Backed')
    const stage=pose=>page.evaluate(p=>firearmsQA.stage(p),pose)
    const draw=(v,mode)=>page.evaluate(([v,m])=>firearmsQA.draw(v,walk.render,m),[v,mode])
    const results=[]
    let inspected=false
    if(n===2){
      await stage({key:'field',level:0})
      const retry=await page.evaluate(()=>firearmsQA.stall())
      json('retry',retry)
      assert.deepEqual(retry,{trace:['start','timeout','retry','failed','start','ready'],current:1,stale:false})
    }
    const order=n===1?keys:['field',...keys.filter(k=>k!=='field')]
    for(const key of order){
      if(only&&!only.includes(key))continue
      const gun=service.describe(key)
      const poses=[{}]
      if(gun?.magazine)poses.push({missing:true})
      if(key.endsWith('-case'))poses.push({open:true})
      if(n===2&&gun)poses.push({wear:0},{wear:99},...gun.magazine?[{wear:0,missing:true},{wear:99,missing:true}]:[])
      for(const pose of poses){
        const name=key+(pose.open?'-open':pose.missing?'-missing':'')+'-'+(pose.wear??37)
        const model=await stage({key,...pose,level:0})
        if(gun){
          assert(Math.abs(model.length*1000-gun.length)<=1)
          assert.equal(model.active.includes('magazine'),!pose.missing)
          assert.equal(model.contacts.some(c=>c.part==='magazine'),!pose.missing)
        }
        console.log(name,model.cost.triangles)
        if(n===1){
          json(name,model)
          for(const [i,view] of ['C','W','F','C','close'].entries())png(name+'-'+i+view,await draw(view))
          if(key==='field')await assert.rejects(stage({key,level:0,missing:true}),/Unsupported/)
        }else{
          if(process.argv.includes('--close')&&pose.wear===undefined){
            png(name+'-close',await draw('close'))
            if((key==='ridge'||key==='field')&&!pose.missing)png(name+'-wide',await draw('W'))
          }
          for(const view of ['C','W','F'])await draw(view,'base')
          for(const level of [1,2]){
            const candidate=await stage({key,...pose,level})
            for(const view of ['C','W','F']){
              const diff=await draw(view,'compare')
              results.push({name,level,view,full:model.cost.triangles,reduced:candidate.cost.triangles,...diff})
            }
          }
          assert.deepEqual(errors,[])
          json('pairs',results)
          const sample=results.find(r=>r.name===name&&r.match&&r.view!=='C'&&r.full>r.reduced)
          if(!inspected&&sample){
            const {view,level}=sample
            await stage({key,...pose,level:0})
            png(name+'-'+view+'-full',await draw(view))
            await stage({key,...pose,level})
            png(name+'-'+view+'-level'+level,await draw(view))
            inspected=true
          }
        }
      }
    }
    if(n===2){
      const passing=results.filter(r=>r.match&&r.view!=='C'&&r.full>r.reduced)
      console.log('pairs',results.length,'wide or flight reductions',passing.length)
      if(!only)assert(passing.length)
    }
    await page.evaluate(()=>firearmsQA.dispose())
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
}
if(arg('--root'))await run(resolve(arg('--root')))
else await withViewBuild(out,run)
