// Measure the regular game loop in a fresh Chrome process. Compare identical
// commands across builds, reversing their order on the second run. Use the
// deterministic movement and budget checks for frame and input parity.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {chromium} from 'playwright-core'
import {withViewBuild} from './build.mjs'
import {chrome} from './things/capture-harness/chrome.mjs'

export function options(args){
  const {values:v}=parseArgs({args,options:{
    build:{type:'string'},phone:{type:'boolean'},night:{type:'boolean'},shops:{type:'boolean'},seed:{type:'string',default:'1'},
    frames:{type:'string',default:'120'},warmup:{type:'string',default:'36'},route:{type:'string',default:'idle'}
  }})
  if(!['idle','turn','walk'].includes(v.route))throw Error('Choose idle, walk or turn')
  if(!/^\d+$/.test(v.seed)||+v.seed>0xffffffff)throw Error('Expected an unsigned 32-bit weather seed')
  v.seed=+v.seed
  for(const key of ['frames','warmup']){
    if(!/^\d+$/.test(v[key])||+v[key]<1||+v[key]>3600)throw Error('Expected 1 to 3600 frames for '+key)
    v[key]=+v[key]
  }
  return v
}

export function distribution(samples){
  if(!samples.length||!samples.every(Number.isFinite))throw Error('Incomplete frame data')
  const a=samples.toSorted((x,y)=>x-y)
  return {mean:a.reduce((s,n)=>s+n,0)/a.length,p50:a[Math.ceil(a.length/2)-1],p95:a[Math.ceil(a.length*.95)-1]}
}

// CPU seconds accumulated across threads of each browser process. Don't
// count the lifetime of an unrelated process created before the sample.
export function cpuCosts(before,after,frames){
  if(!Number.isSafeInteger(frames)||frames<1||!before.length)throw Error('No process sample')
  const byId=new Map(after.map(p=>[p.id,p]))
  const totals={}
  for(const p of before){
    const q=byId.get(p.id)
    if(!q||p.type!==q.type||q.cpuTime<p.cpuTime)throw Error('Browser process changed during measurement')
    const type=p.type.toLowerCase()
    totals[type]=(totals[type]??0)+1000*(q.cpuTime-p.cpuTime)/frames
    byId.delete(p.id)
  }
  for(const p of byId.values()){
    const type=p.type.toLowerCase()
    totals[type]=(totals[type]??0)+1000*p.cpuTime/frames
  }
  return {total:Object.values(totals).reduce((a,b)=>a+b,0),byProcessType:totals}
}

// Only the game's scene canvas contributes draw counts. Include offscreen
// renders, shadow maps and all instances. No camera or clock hooks.
export function observe(){
  const proto=HTMLCanvasElement.prototype,get=proto.getContext
  let installed=false,calls=0,triangles=0
  // A completed worker can still be superseded before its page is used.
  // Match the transferred buffer to the actual WebGL upload on the scene.
  const pages=new WeakMap()
  window.appliedFields=0
  window.Worker=class extends Worker {
    constructor(url,options){
      super(url,options)
      if(new URL(url,location.href).pathname==='/assets/things/ambient-light-and-occlusion/worker.js'){
        this.addEventListener('message',({data})=>{
          const page=data.page
          if(page?.data?.buffer)pages.set(page.data.buffer,{x:page.x,z:page.z})
        })
      }
    }
  }
  proto.getContext=function(...args){
    const gl=get.apply(this,args)
    if(installed||this.id!=='scene'||!(gl instanceof WebGL2RenderingContext))return gl
    installed=true
    for(const key of ['texImage2D','texSubImage2D']){
      const upload=gl[key]
      gl[key]=function(...args){
        const result=upload.apply(this,args)
        for(const value of args)if(ArrayBuffer.isView(value)){
          const origin=pages.get(value.buffer)
          if(!origin)continue
          window.fieldOrigin=origin
          pages.delete(value.buffer)
          window.appliedFields++
        }
        return result
      }
    }
    const count=(mode,n,instances=1)=>{
      calls++
      if(mode===gl.TRIANGLES)triangles+=Math.floor(n/3)*instances
      if(mode===gl.TRIANGLE_FAN||mode===gl.TRIANGLE_STRIP)triangles+=Math.max(0,n-2)*instances
    }
    for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements']){
      const fn=gl[key],slot=key==='drawRangeElements'?3:key.includes('Arrays')?2:1,instanced=key.endsWith('Instanced')
      gl[key]=function(...args){
        count(args[0],args[slot],instanced?args.at(-1):1)
        return fn.apply(this,args)
      }
    }
    const multi=gl.getExtension('WEBGL_multi_draw')
    if(multi)for(const kind of ['Elements','Arrays'])for(const instanced of [true,false]){
      const key='multiDraw'+kind+(instanced?'Instanced':'')+'WEBGL'
      const fn=multi[key],slot=kind==='Elements'?1:3
      multi[key]=function(...args){
        for(let j=0;j<args.at(-1);j++)count(args[0],args[slot][args[slot+1]+j],instanced?args.at(-3)[args.at(-2)+j]:1)
        return fn.apply(this,args)
      }
    }
    return gl
  }
  // The game schedules its next frame at the end of the drawing callback.
  // Hold that registration only at the two CPU sample boundaries. No draw
  // can slip in during a browser process query. Every measured update still
  // uses the browser's own RAF timestamp and runs at the normal cadence.
  const request=window.requestAnimationFrame.bind(window)
  let running,observeFrame
  window.requestAnimationFrame=function(fn){
    const run=time=>{
      running=fn
      calls=triangles=0
      try{fn.call(window,time)}finally{running=undefined}
    }
    if(fn===running&&observeFrame){
      const wait=observeFrame(fn)
      if(wait){
        wait.finally(()=>request(run))
        return 0
      }
    }
    return request(run)
  }
  window.measurePlay=async(frames,record=false)=>{
    if(!installed||window.walk||document.hidden)throw Error('Expected a visible game on its regular clock')
    if(!window.appliedFields)throw Error('No lighting field uploaded')
    if(observeFrame)throw Error('Already measuring a game')
    const rows=[]
    let loop,last,before
    return new Promise((resolve,reject)=>{
      observeFrame=fn=>{
        if(loop?loop!==fn:!triangles)return
        if(!triangles||document.hidden){
          observeFrame=undefined
          reject(Error('No rendered game frame at '+rows.length))
          return
        }
        const now=performance.now()
        if(!loop){
          loop=fn;last=now
          if(record)return window.readProcesses().then(p=>{before=p},reject)
          return
        }
        rows.push({interval:now-last,calls,triangles})
        last=now
        if(rows.length===frames){
          observeFrame=undefined
          if(record)return window.readProcesses().then(after=>resolve({rows,before,after}),reject)
          resolve({rows})
        }
      }
    })
  }
}

export const failedMessage=(type,text)=>type==='error'||type==='warning'&&/ambient-light-and-occlusion|No surface progress/i.test(text)

async function measure(root,{frames,warmup,phone=false,night=false,shops=false,seed,route}){
  const revision=createHash('sha256').update(readFileSync(join(root,'main.js'))).digest('hex')
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(15000)})
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0]
    if(!url)throw Error('Missing test server address')
    browser=await chromium.launch({...chrome(),headless:true,timeout:90000,args:[
      '--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization',
      ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const viewport=phone?{width:844,height:390}:{width:1280,height:720}
    // A new player gets a random forecast independent of the airport
    // report. Use the real saved setting so both builds see the same front.
    const forecast={name:'waterloo.thing.1.weather-system',value:JSON.stringify({version:1,data:{model:1,seed}})}
    const context=await browser.newContext({viewport,isMobile:phone,hasTouch:phone,deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto',
      storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[forecast]}]}})
    const page=await context.newPage(),browserSession=await browser.newBrowserCDPSession()
    const cdp=await context.newCDPSession(page),errors=[]
    const processes=async()=>(await browserSession.send('SystemInfo.getProcessInfo')).processInfo
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(failedMessage(m.type(),m.text()))errors.push(m.text())})
    page.on('response',r=>{if(!r.ok()&&r.status()>=400)errors.push(r.status()+' '+r.url())})
    const clock=Date.parse('2026-10-06T'+(night?'22':'13')+':00:00-04:00')
    let feeds=0
    await page.route('**/conditions',r=>{
      feeds++
      return r.fulfill({json:{clock,stale:false,report:{source:'CYKF',time:clock,celsius:19,cloud:0,code:0,wind:9,direction:230,rate:0}}})
    })
    await page.exposeFunction('readProcesses',processes)
    await page.addInitScript(observe)
    const start=performance.now()
    await page.goto(url,{timeout:120000})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').innerText)
      return document.body.classList.contains('ready')
    },undefined,{timeout:120000})
    const startupMs=performance.now()-start
    await page.waitForFunction(()=>window.appliedFields>0,undefined,{timeout:60000})
      .catch(()=>{throw Error(errors.join('\n')||'No lighting field reached the scene')})
    const lightingMs=performance.now()-start
    let travel
    if(shops){
      await page.click('#map')
      await page.waitForSelector('body.paused')
      const first=await processes(),depart=performance.now()
      await page.keyboard.press('Digit2')
      await page.waitForSelector('#overlay',{state:'hidden',timeout:90000})
      const mapMs=performance.now()-depart
      // The old field remains available until the new page is actually
      // uploaded. Wait for the 96 m field covering the Shops landing.
      // Older builds can spend over a minute restarting this bake.
      await page.waitForFunction(()=>{
        const {x,z}=window.fieldOrigin
        return x<=268.4&&x+96>268.4&&z<=-239.2&&z+96> -239.2
      },undefined,{timeout:180000}).catch(()=>{throw Error(errors.join('\n')||'No lighting field at Shops')})
      const readyMs=performance.now()-depart
      travel={mapMs,readyMs,cpuMs:cpuCosts(first,await processes(),1)}
    }
    const buffer=()=>page.locator('#scene').evaluate(c=>[c.width,c.height])
    const size=await buffer()
    const sample=(n,record=false)=>page.evaluate(async({n,record})=>{
      let timer
      const timeout=new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Game stopped drawing')),Math.max(60000,n*1000))
      })
      try{return await Promise.race([window.measurePlay(n,record),timeout])}
      finally{clearTimeout(timer)}
    },{n,record})
    await sample(warmup)
    if(!feeds||errors.length)throw Error(errors.join('\n')||'No weather input received')
    const key=route==='turn'?'ArrowLeft':route==='walk'?'w':null
    if(key)await page.keyboard.down(key)
    const {before,rows,after}=await sample(frames,true)
    if(key)await page.keyboard.up(key)
    const heap=await cdp.send('Runtime.getHeapUsage')
    await cdp.send('HeapProfiler.collectGarbage')
    const retained=await cdp.send('Runtime.getHeapUsage')
    if(errors.length)throw Error(errors.join('\n'))
    const end=await buffer()
    if(!size[0]||!size[1]||end.some((v,i)=>v!==size[i]))throw Error('Drawing buffer changed during measurement')
    const summary=Object.fromEntries(['interval','calls','triangles'].map(k=>[k,distribution(rows.map(r=>r[k]))]))
    return {revision,browser:browser.version(),viewport,buffer:size,phone,night,shops,seed,route,frames,warmup,startupMs,lightingMs,travel,
      cpuMsPerFrame:cpuCosts(before,after,frames),...summary,heap,retained}
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null&&server.signalCode===null){
        const closed=once(server,'exit')
        server.kill()
        await closed
      }
    }
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const opts=options(process.argv.slice(2))
  const result=opts.build?await measure(realpathSync(opts.build),opts):await withViewBuild(tmpdir(),root=>measure(root,opts))
  console.log(JSON.stringify(result))
}
