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
import {isDeepStrictEqual,parseArgs} from 'node:util'
import {chromium} from 'playwright-core'
import {withViewBuild} from './build.mjs'
import {chrome} from './things/capture-harness/chrome.mjs'
import {macCosts,withMacCounters} from './play-counters.mjs'

export function options(args){
  const {values:v}=parseArgs({args,options:{
    build:{type:'string'},baseline:{type:'string'},'timeout-ms':{type:'string'},
    phone:{type:'boolean'},night:{type:'boolean'},shops:{type:'boolean'},seed:{type:'string',default:'1'},
    rain:{type:'boolean'},'step-hz':{type:'string'},legacy:{type:'boolean'},'mac-counters':{type:'boolean'},
    frames:{type:'string',default:'120'},warmup:{type:'string',default:'36'},route:{type:'string',default:'idle'}
  }})
  if(v.baseline==='')throw Error('Expected a baseline build directory')
  if(v.legacy&&!v.build)throw Error('Specify a build without the lighting worker for --legacy')
  if(v['timeout-ms']!==undefined){
    const ms=v['timeout-ms']
    if(!/^\d+$/.test(ms)||+ms<1||+ms>2147483647)throw Error('Expected a positive timeout in milliseconds')
    v.timeoutMs=+ms
    delete v['timeout-ms']
  }
  if(!['idle','turn','walk'].includes(v.route))throw Error('Choose idle, walk or turn')
  if(!/^\d+$/.test(v.seed)||+v.seed>0xffffffff)throw Error('Expected an unsigned 32-bit weather seed')
  v.seed=+v.seed
  if(v['step-hz']!==undefined){
    const hz=v['step-hz']
    if(!/^\d+$/.test(hz)||+hz<12||+hz>240)throw Error('Expected 12 to 240 simulation steps per second')
    v.stepHz=+hz
    delete v['step-hz']
  }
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

// The map trip, warmup and play share endpoints. Check every interval
// so a browser process that exits during warmup cannot hide its CPU cost.
export function playCosts(before,after,frames,trip){
  const cpuMsPerFrame=cpuCosts(before,after,frames)
  if(!trip)return {cpuMsPerFrame}
  const {first,arrival,...times}=trip
  const cpuMs=cpuCosts(first,arrival,1)
  const warmup=cpuCosts(arrival,before,1)
  const tripCpuMs=cpuMs.total+warmup.total+cpuMsPerFrame.total*frames
  return {cpuMsPerFrame,travel:{...times,cpuMs},tripCpuMs}
}

// Only the game's scene canvas contributes draw counts. Include offscreen
// renders, shadow maps and all instances. Optionally advance by the same
// amount of simulated time per game frame on slow and fast builds. Keep
// performance.now(), process CPU times and browser pacing in real time.
export function observe(config=0){
  const {stepHz=0,legacy=false}=typeof config==='number'?{stepHz:config}:config
  let primary,origin,start,stamp,step=0,elapsed=0
  const clock=Date.now
  if(stepHz)Date.now=()=>start===undefined?clock():Math.floor(start+elapsed)
  const proto=HTMLCanvasElement.prototype,get=proto.getContext
  let installed=false,calls=0,triangles=0,cubeCalls=0,cubeTriangles=0,allocationBytes=0,updateBytes=0
  let trip,overlay,unsupported=false
  const atShops=({x,z})=>x<=268.4&&x+96>268.4&&z<=-239.2&&z+96> -239.2
  // A completed worker can still be superseded before its page is used.
  // Match the transferred buffer to the actual WebGL upload on the scene.
  const pages=new WeakMap()
  window.appliedFields=0
  if(!legacy)window.Worker=class extends Worker {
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
    // Source offsets and lengths count elements, unlike the destination
    // byte offset. A zero length selects the rest of the source view.
    const bytes=(data,start=0,length=0)=>{
      if(typeof data==='number'){
        if(!Number.isSafeInteger(data)||data<0)throw Error('Invalid buffer size')
        return data
      }
      const width=data.BYTES_PER_ELEMENT??1
      const remaining=data.byteLength-start*width
      const n=length?length*width:remaining
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(length)||start<0||n<0||n>remaining)throw Error('Invalid buffer range')
      return n
    }
    const allocate=gl.bufferData,update=gl.bufferSubData
    gl.bufferData=function(target,source,usage,start,length){
      allocationBytes+=bytes(source,start,length)
      return allocate.apply(this,arguments)
    }
    gl.bufferSubData=function(target,offset,source,start,length){
      updateBytes+=bytes(source,start,length)
      return update.apply(this,arguments)
    }
    if(!legacy)for(const key of ['texImage2D','texSubImage2D']){
      const upload=gl[key]
      gl[key]=function(...args){
        const result=upload.apply(this,args)
        for(const value of args)if(ArrayBuffer.isView(value)){
          const origin=pages.get(value.buffer)
          if(!origin)continue
          window.fieldOrigin=origin
          if(trip&&atShops(origin))trip.fieldMs??=performance.now()-trip.start
          pages.delete(value.buffer)
          window.appliedFields++
        }
        return result
      }
    }
    // Track the actual colour attachment, including a face first bound
    // during warmup. Copying the reflection background can bind different
    // read and draw targets. Never query the driver inside a frame.
    let read,draw
    const cubes=new WeakSet(),bind=gl.bindFramebuffer,dispose=gl.deleteFramebuffer
    gl.bindFramebuffer=function(target,buffer){
      if(target!==gl.READ_FRAMEBUFFER)draw=buffer
      if(target!==gl.DRAW_FRAMEBUFFER)read=buffer
      return bind.apply(this,arguments)
    }
    gl.deleteFramebuffer=function(buffer){
      if(read===buffer)read=null
      if(draw===buffer)draw=null
      cubes.delete(buffer)
      return dispose.apply(this,arguments)
    }
    for(const key of ['framebufferTexture2D','framebufferTextureLayer','framebufferRenderbuffer']){
      const attach=gl[key]
      gl[key]=function(target,slot,face,texture){
        const buffer=target===gl.READ_FRAMEBUFFER?read:draw
        if(buffer&&slot===gl.COLOR_ATTACHMENT0){
          if(key==='framebufferTexture2D'&&texture&&face>=gl.TEXTURE_CUBE_MAP_POSITIVE_X&&face<=gl.TEXTURE_CUBE_MAP_NEGATIVE_Z)cubes.add(buffer)
          else cubes.delete(buffer)
        }
        return attach.apply(this,arguments)
      }
    }
    const count=(mode,n,instances,indexed)=>{
      const before=triangles
      calls++
      if(mode===gl.TRIANGLES)triangles+=Math.floor(n/3)*instances
      if(mode===gl.TRIANGLE_FAN||mode===gl.TRIANGLE_STRIP){
        // Index counts alone don't tell us where primitive restarts occur.
        if(indexed)unsupported=true
        else triangles+=Math.max(0,n-2)*instances
      }
      if(cubes.has(draw)){cubeCalls++;cubeTriangles+=triangles-before}
    }
    for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements']){
      const fn=gl[key],slot=key==='drawRangeElements'?3:key.includes('Arrays')?2:1,instanced=key.endsWith('Instanced')
      const indexed=key.includes('Elements')
      gl[key]=function(...args){
        count(args[0],args[slot],instanced?args.at(-1):1,indexed)
        return fn.apply(this,args)
      }
    }
    const multi=gl.getExtension('WEBGL_multi_draw')
    if(multi)for(const kind of ['Elements','Arrays'])for(const instanced of [true,false]){
      const key='multiDraw'+kind+(instanced?'Instanced':'')+'WEBGL'
      const fn=multi[key],slot=kind==='Elements'?1:3
      multi[key]=function(...args){
        for(let j=0;j<args.at(-1);j++)count(args[0],args[slot][args[slot+1]+j],instanced?args.at(-3)[args.at(-2)+j]:1,kind==='Elements')
        return fn.apply(this,args)
      }
    }
    return gl
  }
  // The game schedules its next frame at the end of the drawing callback.
  // Hold that registration only at the two CPU sample boundaries. No draw
  // can slip in during a browser process query.
  const request=window.requestAnimationFrame.bind(window)
  let running,observeFrame
  window.requestAnimationFrame=function(fn){
    const run=time=>{
      running=fn
      allocationBytes=updateBytes=calls=triangles=cubeCalls=cubeTriangles=0
      if(stepHz&&primary===fn){
        elapsed=++step*1000/stepHz
        time=origin+elapsed
      }
      stamp=time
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
  // During descent the new lighting can be uploaded before the map closes.
  // Date both events independently. Stop at the first game draw with both,
  // before registering another frame or asking Playwright to poll the DOM.
  // The map consumes the shortcut in the capture phase. Register first.
  window.addEventListener('keydown',event=>{
    if(!overlay||trip||event.code!=='Digit2')return
    trip={start:performance.now()}
    const closed=new MutationObserver(()=>{
      if(!overlay.hidden)return
      trip.mapMs=performance.now()-trip.start
      closed.disconnect()
    })
    closed.observe(overlay,{attributes:true,attributeFilter:['hidden']})
  },true)
  window.beginShops=()=>{
    if(observeFrame)throw Error('Already measuring a game')
    overlay=document.getElementById('overlay')
    if(overlay.hidden)throw Error('Expected an open map')
    observeFrame=()=>{
      if(!triangles||trip?.mapMs==null)return
      if(!legacy&&(trip.fieldMs==null||!atShops(window.fieldOrigin)))return
      const {mapMs,fieldMs,start}=trip,readyMs=performance.now()-start
      overlay=trip=observeFrame=undefined
      return window.readProcesses().then(after=>{window.measuredTrip={mapMs,fieldMs,readyMs,after}},
        error=>{window.tripError=String(error)})
    }
  }
  window.measurePlay=async(frames,record=false)=>{
    if(!installed||window.walk||document.hidden)throw Error('Expected a visible game on its regular clock')
    if(!legacy&&!window.appliedFields)throw Error('No lighting field uploaded')
    if(observeFrame)throw Error('Already measuring a game')
    const rows=[]
    let loop,last,before,firstStep
    return new Promise((resolve,reject)=>{
      observeFrame=fn=>{
        if(unsupported){
          observeFrame=undefined
          reject(Error('Unsupported indexed strip or fan in triangle counts'))
          return
        }
        if(loop?loop!==fn:!triangles)return
        if(!triangles||document.hidden){
          observeFrame=undefined
          reject(Error('No rendered game frame at '+rows.length))
          return
        }
        const now=performance.now()
        if(!loop){
          if(stepHz){
            if(primary&&primary!==fn){
              observeFrame=undefined
              reject(Error('Game frame callback changed'))
              return
            }
            if(!primary){primary=fn;origin=stamp;start=clock()}
            firstStep=step
          }
          loop=fn;last=now
          if(record)return window.readProcesses().then(p=>{before=p;last=performance.now()},error=>{
            observeFrame=undefined
            reject(error)
          })
          return
        }
        rows.push({interval:now-last,calls,triangles,cubeCalls,cubeTriangles,
          allocationBytes,updateBytes,bufferBytes:allocationBytes+updateBytes})
        last=now
        if(rows.length===frames){
          observeFrame=undefined
          if(stepHz&&step-firstStep!==frames)return reject(Error('Unexpected simulation step count'))
          const simulation=stepHz?{stepHz,steps:frames,durationMs:frames*1000/stepHz}:undefined
          if(record)return window.readProcesses().then(after=>resolve({rows,before,after,simulation}),reject)
          resolve({rows})
        }
      }
    })
  }
}

export const failedMessage=(type,text)=>type==='error'||type==='warning'&&/ambient-light-and-occlusion|No surface progress/i.test(text)

async function measure(root,{frames,warmup,timeoutMs,phone=false,night=false,shops=false,rain=false,stepHz=0,seed,route,legacy=false},sampleMac){
  const bundle=readFileSync(join(root,'main.js'))
  if(legacy&&bundle.includes('ambient-light-and-occlusion'))throw Error('Cannot use --legacy with the lighting worker')
  const revision=createHash('sha256').update(bundle).digest('hex')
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
    const localStorage=[forecast]
    if(rain)localStorage.push({name:'waterloo.atmosphere.v1',value:JSON.stringify({sky:'Rain',minute:night?1320:960})})
    const context=await browser.newContext({viewport,isMobile:phone,hasTouch:phone,deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto',
      storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage}]}})
    const page=await context.newPage(),browserSession=await browser.newBrowserCDPSession()
    const cdp=await context.newCDPSession(page),errors=[]
    const samples=[]
    const processes=async()=>{
      const {processInfo}=await browserSession.send('SystemInfo.getProcessInfo')
      if(sampleMac)samples.push(sampleMac(processInfo))
      return processInfo
    }
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(failedMessage(m.type(),m.text()))errors.push(m.text())})
    page.on('response',r=>{if(!r.ok()&&r.status()>=400)errors.push(r.status()+' '+r.url())})
    const clock=Date.parse('2026-10-06T'+(night?'22':rain?'16':'13')+':00:00-04:00')
    let feeds=0
    await page.route('**/conditions',r=>{
      feeds++
      const weather=rain?{celsius:9,cloud:100,code:63,wind:18,rate:4}:{celsius:19,cloud:0,code:0,wind:9,rate:0}
      return r.fulfill({json:{clock,stale:false,report:{source:'CYKF',time:clock,...weather,direction:230}}})
    })
    await page.exposeFunction('readProcesses',processes)
    await page.addInitScript(observe,{stepHz,legacy})
    const start=performance.now()
    // Very slow reference builds can spend minutes compiling the first
    // scene. Only relax the test driver's wait, never the game's timers.
    const wait=ms=>Math.max(ms,timeoutMs??0)
    if(timeoutMs)page.setDefaultTimeout(wait(30000))
    await page.goto(url,{timeout:wait(120000)})
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').innerText)
      return document.body.classList.contains('ready')
    },undefined,{timeout:wait(120000)})
    const startupMs=performance.now()-start
    if(!legacy)await page.waitForFunction(()=>window.appliedFields>0,undefined,{timeout:wait(60000)})
      .catch(()=>{throw Error(errors.join('\n')||'No lighting field reached the scene')})
    const lightingMs=legacy?undefined:performance.now()-start
    let travel
    if(shops){
      await page.click('#map')
      await page.waitForSelector('body.paused')
      await page.evaluate(()=>window.beginShops())
      const first=await processes()
      await page.keyboard.press('Digit2')
      await page.waitForSelector('#overlay',{state:'hidden',timeout:wait(90000)})
      // The old field remains available until the new page is actually
      // uploaded. Wait for the 96 m field covering the Shops landing.
      // Older builds can spend over a minute restarting this bake.
      const done=await page.waitForFunction(()=>window.measuredTrip||window.tripError,undefined,{timeout:wait(180000)})
        .catch(()=>{throw Error(errors.join('\n')||(legacy?'No game frame at Shops':'No lighting field at Shops'))})
      const result=await done.jsonValue()
      if(typeof result==='string')throw Error(result)
      const {after,...times}=result
      travel={...times,first,arrival:after}
    }
    const buffer=()=>page.locator('#scene').evaluate(c=>[c.width,c.height])
    const size=await buffer()
    const sample=(n,record=false)=>page.evaluate(async({n,record,limit})=>{
      let timer
      const timeout=new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Game stopped drawing')),limit)
      })
      try{return await Promise.race([window.measurePlay(n,record),timeout])}
      finally{clearTimeout(timer)}
    },{n,record,limit:wait(Math.max(60000,n*1000))})
    await sample(warmup)
    if(!feeds||errors.length)throw Error(errors.join('\n')||'No weather input received')
    const key=route==='turn'?'ArrowLeft':route==='walk'?'w':null
    if(key)await page.keyboard.down(key)
    const {before,rows,after,simulation}=await sample(frames,true)
    if(key)await page.keyboard.up(key)
    if(sampleMac&&samples.length!==(shops?4:2))throw Error('Missing process sample')
    const mac=sampleMac?macCosts(samples.at(-2),samples.at(-1),frames):undefined
    const heap=await cdp.send('Runtime.getHeapUsage')
    await cdp.send('HeapProfiler.collectGarbage')
    const retained=await cdp.send('Runtime.getHeapUsage')
    if(errors.length)throw Error(errors.join('\n'))
    const end=await buffer()
    if(!size[0]||!size[1]||end.some((v,i)=>v!==size[i]))throw Error('Drawing buffer changed during measurement')
    const graphics=await page.locator('#scene').evaluate(canvas=>{
      const gl=canvas.getContext('webgl2')
      if(!gl||gl.isContextLost())throw Error('Scene graphics context lost')
      const debug=gl.getExtension('WEBGL_debug_renderer_info')
      return {renderer:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),
        astc:gl.getSupportedExtensions()?.includes('WEBGL_compressed_texture_astc')??false}
    })
    const fields=['interval','calls','triangles','cubeCalls','cubeTriangles','allocationBytes','updateBytes','bufferBytes']
    const summary=Object.fromEntries(fields.map(k=>[k,distribution(rows.map(r=>r[k]))]))
    return {revision,browser:browser.version(),graphics,viewport,buffer:size,phone,night,shops,rain,seed,route,frames,warmup,simulation,legacy,startupMs,lightingMs,
      ...playCosts(before,after,frames,travel),...summary,heap,retained,mac}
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
// Compare equal numbers of frames in fresh browsers, reversing the run
// order once. Keep all four readings so a slow run remains visible.
export async function compare(baseline,candidate,opts,run=measure){
  const runs=[]
  for(const root of [baseline,candidate,candidate,baseline]){
    const result=await run(root,opts)
    if(runs.length){
      for(const key of ['browser','graphics','viewport','buffer','phone','night','shops','rain','seed','route','frames','warmup','simulation','legacy'])
        if(!isDeepStrictEqual(result[key],runs[0][key]))throw Error('Changed '+key+' during comparison')
    }
    runs.push(result)
  }
  if(runs[0].revision!==runs[3].revision||runs[1].revision!==runs[2].revision)
    throw Error('Build changed during comparison')
  function pair(read){
    const [a,b,c,d]=runs.map(read)
    if(![a,b,c,d].every(n=>Number.isFinite(n)&&n>=0))throw Error('Missing comparison measurement')
    const before=(a+d)/2,after=(b+c)/2
    return {before,after,ratio:after?before/after:null}
  }
  const summary={
    cpuMsPerFrame:pair(r=>r.cpuMsPerFrame.total),frameMs:pair(r=>r.interval.mean),
    calls:pair(r=>r.calls.mean),triangles:pair(r=>r.triangles.mean),
    allocationBytes:pair(r=>r.allocationBytes.mean),updateBytes:pair(r=>r.updateBytes.mean),bufferBytes:pair(r=>r.bufferBytes.mean),
    retainedPageBytes:pair(r=>r.retained.usedSize+r.retained.backingStorageSize)
  }
  if(opts.shops){
    summary.travelCpuMs=pair(r=>r.travel.cpuMs.total)
    summary.travelMs=pair(r=>r.travel.readyMs)
    summary.tripCpuMs=pair(r=>r.tripCpuMs)
  }
  if(opts['mac-counters']){
    for(const key of ['instructionsPerFrame','cyclesPerFrame','footprintBytes'])summary[key]=pair(r=>r.mac?.[key])
  }
  return {summary,runs}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const opts=options(process.argv.slice(2))
  const launch=sampleMac=>{
    const play=root=>measure(root,opts,sampleMac)
    const run=root=>opts.baseline?compare(realpathSync(opts.baseline),root,opts,play):play(root)
    return opts.build?run(realpathSync(opts.build)):withViewBuild(tmpdir(),run,{compressed:true})
  }
  const result=opts['mac-counters']?await withMacCounters(launch):await launch()
  console.log(JSON.stringify(result))
}
