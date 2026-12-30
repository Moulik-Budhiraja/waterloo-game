import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {meter,sample,totals} from './measure.mjs'
import {setup} from './pair.mjs'
import assert from 'node:assert/strict'

export async function city(root,dir,phone,n,full=false){
  mkdirSync(dir)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser,proxy
  const save=(name,data)=>writeFileSync(dir+'/'+name+'.json',JSON.stringify(data))
  try{
    proxy=await meter((await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0])
    const linux=process.platform==='linux'
    browser=await chromium.launch(linux?{executablePath:chromium.executablePath(),args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=gl-egl']}:
      {channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1})
    page.setDefaultTimeout(240000)
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',route=>route.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let seed=37
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      window.randomState=()=>seed
      Object.defineProperty(window,'walk',{configurable:true,set(value){
        value.freeze();Object.defineProperty(window,'walk',{value,configurable:true})
      }})
    })
    const headers=[],errors=[],reduced=new Set()
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500))}})
    page.on('response',r=>{
      if(r.url()!==proxy.url+'conditions'&&r.url().startsWith(proxy.url)&&r.status()===200&&r.headers()['content-length'])
        headers.push([r.url().slice(proxy.url.length-1),Number(r.headers()['content-length'])])
    })
    await page.goto(proxy.url+'?qa&quality=high'+(full?'&detail=source':''))
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    console.log(dir,await page.evaluate(setup,phone))
    const normal=await page.evaluate(()=>window.normalDetailShot)
    if(normal)writeFileSync(dir+"/normal.png",Buffer.from(normal,"base64"))
    await page.evaluate(()=>detailQA.lockWorld(37))
    let ms
    const capture=async(id,name=id,count=1)=>{
      const {png,...trace}=await page.evaluate(sample,{full,id,count})
      if(name==='W')ms=trace.median
      save(name,trace)
      writeFileSync(dir+'/'+name+'.png',Buffer.from(png,'base64'))
      console.log(name,trace.gpu,trace.buffer,trace.samplers,trace.median,trace.samples[0],trace.selection.filter(([,l])=>l).length)
      if(n===6&&name!=='C'||name==='facade'){
        const {isolate}=await import('./inventory.mjs')
        const comparison=await page.evaluate(isolate)
        save(name+'-families',comparison)
        for(const [family,r] of Object.entries(comparison))if(r.max<=1&&(r.triangles>0||r.calls>0))reduced.add(family)
        if(Object.values(comparison).some(r=>r.max>1))errors.push(name+' family image mismatch')
      }
      return png
    }
    await page.evaluate(()=>{window.detailStart=walk.chase.camera.clone()})
    await capture('C')
    const wide=await capture('W','W',21)
    const rows=structuredClone(proxy.rows)
    save('cold',{...totals(rows),rows,headers})
    for(const [path,length] of headers)assert(rows.some(r=>r.path===path&&r.length===length),path)
    await capture('F')
    await page.evaluate(()=>{
      walk.chase.camera.copy(window.detailStart)
      walk.gfx.sky.position.copy(walk.chase.camera.position)
    })
    await capture('C','return-C')
    {
      const start=proxy.rows.length
      const repeat=await capture('W','repeat')
      const repeated=totals(proxy.rows.slice(start))
      save('repeat-bytes',{...repeated,same:wide===repeat})
      if(repeated.bytes||wide!==repeat)errors.push('Resident W changed or downloaded new bodies')
    }
    if(n===7&&!full){
      const {facade}=await import('./inventory.mjs')
      const probe=await page.evaluate(facade)
      save('facade-search',probe)
      if(probe.match)await capture('facade')
    }
    if(n===6)await (await import('./inventory.mjs')).inventory(page,root,save,capture)
    if(n===6)for(const family of ['prop','ground','person','tree','building'])if(!reduced.has(family))errors.push('No demonstrated reduction for '+family)
    if(n===5)await (await import('./flight.mjs')).flight(page,dir,save)
    save('errors',errors)
    assert.equal(errors.length,0,errors[0])
    return {ms,...totals(rows)}
  }finally{
    await browser?.close()
    proxy?.close()
    server.kill()
  }
}
