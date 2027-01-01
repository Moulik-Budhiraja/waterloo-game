import {original,compare as compareRuns,entry} from './compare.mjs'
import {movie,initialize,encode,stageFrame} from './movie.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {readdirSync,readFileSync,realpathSync,existsSync,mkdtempSync,rmSync,renameSync,mkdirSync,writeFileSync,appendFileSync} from 'node:fs'
import {join,resolve,dirname,basename,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {chrome} from './chrome.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {withViewBuild} from '../../build.mjs'
import {select,validate} from './schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'

const hash=data=>createHash('sha256').update(data).digest('hex')
const serialize=x=>JSON.stringify(x,(_,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v)
function digest(root,files){
 const h=createHash('sha256')
 for(const file of files.sort())h.update(file).update(hash(readFileSync(join(root,file))))
 return h.digest('hex')
}
async function pixels(buffer,width,height){
 const image=await loadImage(buffer)
 if(image.width!==width||image.height!==height)throw Error('Incorrect PNG dimensions')
 const ctx=createCanvas(width,height).getContext('2d')
 ctx.drawImage(image,0,0)
 return hash(ctx.getImageData(0,0,width,height).data)
}
function input(page,session){
 let contactId=0
 const downKeys=new Set(),downButtons=new Set(),contacts=new Map(),buttons=['left','middle','right']
 return async ([,op,k,x,y])=>{
  if(op==='clear'){
   if(contacts.size)await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
   contacts.clear()
   for(const key of downKeys)await page.keyboard.up(key)
   for(const button of downButtons)await page.mouse.up({button})
   downKeys.clear();downButtons.clear()
   await page.evaluate(()=>walk.controls.clear())
  }else if(op==='look')await page.evaluate(([x,y])=>walk.controls.relative(x,y),[k,x])
  else if(op==='wheel')await page.mouse.wheel(0,k)
  else if(op==='down'||op==='up'){
   if(op==='down')downKeys.add(k)
   else downKeys.delete(k)
   await page.keyboard[op](k)
  }
  else if(op.startsWith('button')){
   if(op==='buttonDown')downButtons.add(buttons[k])
   else downButtons.delete(buttons[k])
   await page.mouse.move(x,y)
   await page.mouse[op==='buttonDown'?'down':'up']({button:buttons[k]})
  }else{
   if(op==='touchEnd'||op==='touchCancel')contacts.delete(k)
   else contacts.set(k,{id:contacts.get(k)?.id??++contactId,x,y})
   await session.send('Input.dispatchTouchEvent',{type:op,touchPoints:[...contacts.values()]})
  }
 }
}

export async function record(caseData,out){
 return run(caseData,out,{})
}
// Test controls are supplied by the runner, never by the case.
export async function run(caseData,out,{control=false,rejectGround=false,hold=false,failAt,flip,late,onStart,stallAt,detail=false,compare}){
 const c=validate(caseData),[width,height]=c.viewport,phone=c.device==='phone'
 const parent=realpathSync(dirname(resolve(out))),dest=join(parent,basename(resolve(out)))
 const source=realpathSync('.')
 if(existsSync(dest)||dest===source||dest.startsWith(source+sep))throw Error('Expected a new destination outside source')
 const tmp=mkdtempSync(join(parent,'.take-'))
 let codec,browser,server,page,timer,stage='build',tick=0,view='',abort
 let fatal
 const failure=new Promise((_,reject)=>{abort=reason=>{fatal??=Error(String(reason));reject(fatal)}})
 failure.catch(()=>{})
 const cancel=()=>abort('Cancelled')
 process.on('SIGINT',cancel);process.on('SIGTERM',cancel)
 function progress(){
  clearTimeout(timer)
  timer=setTimeout(()=>abort('Timeout after 90 seconds'),90000)
 }
 function gate(name,job){
  stage=name
  progress()
  return Promise.race([job,failure])
 }
 let closing=false
 async function close(){
  closing=true
  clearTimeout(timer)
  try{
   if(codec&&!codec.isClosed())await codec.evaluate(()=>{
    for(const frame of window.framesPending?.values()??[])frame.close()
    for(const {encoder} of window.streams?.values()??[])if(encoder.state!=='closed')encoder.close()
   }).catch(()=>{})
   if(page&&!page.isClosed()){
    const cleanup=page.evaluate(()=>{window.walk?.controls.clear();window.__take?.close?.();window.capture?.dispose()})
    let limit
    try{await Promise.race([cleanup,new Promise((_,reject)=>{limit=setTimeout(()=>reject(Error('Shutdown timeout')),90000)})])}
    finally{clearTimeout(limit)}
   }
  }finally{
   try{await browser?.close()}finally{
    if(server&&server.exitCode===null&&!server.signalCode){
     const done=once(server,'exit')
     server.kill()
     await done
    }
   }
  }
 }
 try{
  // The first gate starts the watchdog. Building and queueing for a browser
  // slot take as long as the machine's other checks make them take.
  const manifest=await withViewBuild(tmp,async root=>{
   try{
    if(fatal)throw fatal
    server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
    server.once('exit',()=>{if(!closing)abort('Server exited')})
    const [line]=await gate('server',once(server.stdout,'data'))
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({...chrome(),headless:true,timeout:90000,args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const context=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page=await context.newPage()
    const bitrate=Math.round(4000000*width*height/(960*540))
    const movies=new Map(),queue=[]
    const stats={peakFrames:0,peakBytes:0,encoded:0,samples:0}
    const elapsed={update:0,draw:0,readback:0,encode:0}
    async function measure(name,fn){
     const before=performance.now()
     try{return await fn()}finally{elapsed[name]+=performance.now()-before}
    }
    let active=true
    function receive(id,chunks){
     if(!active||closing)return
     for(const chunk of chunks){movies.get(id).append(chunk);stats.encoded++}
    }
    async function consume(){
     const item=queue.shift()
     if(stallAt===item.serial)await gate('stalled encoder',new Promise(()=>{}))
     if(failAt===item.serial){
      active=false
      late?.(()=>receive(item.id,[{}]))
      throw Error('Injected encoder failure')
     }
     receive(item.id,await measure('encode',()=>gate('encode',codec.evaluate(encode,item))))
    }
    if(c.video){
     codec=await page.context().newPage()
     await codec.exposeFunction('verifiedBatch',()=>{if(!closing)progress()})
     await codec.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
     await codec.goto(url)
     await gate('VP8 support',codec.evaluate(initialize,{width,height,bitrate,ids:c.cameras.map(v=>v.id)}))
     for(const v of c.cameras)movies.set(v.id,movie(join(tmp,v.id+'.webm'),c.viewport,c.ticks/2))
    }
    const dispatch=input(page,await page.context().newCDPSession(page))
    page.setDefaultTimeout(90000)
    let navigated=false
    page.on('framenavigated',frame=>{if(frame===page.mainFrame()){if(navigated)abort('Unexpected navigation');navigated=true}})
    page.on('pageerror',abort)
    page.on('crash',()=>abort('Page crashed'))
    page.on('requestfailed',r=>{if(!closing)abort('Request failed '+r.url())})
    page.on('response',r=>{if(r.status()>=400)abort(r.status()+' '+r.url())})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    if(rejectGround)await page.route(/\/(ground\.bin|world-streaming\/start\.json)(\?.*)?$/,r=>r.abort())
    await page.addInitScript(prime,c)
    await gate('open',page.goto(url))
    await gate('game',page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    }))
    const start=await gate('settle',page.evaluate(settle,c))
    onStart?.()
    const traceHash=createHash('sha256')
    let traceSize=0
    const files=[],trace=join(tmp,'trace.jsonl'),samples=new Set(c.stills)
    const inventory=(path,bytes)=>files.push({path,bytes:bytes.length,sha256:hash(bytes)})
    for(const v of c.cameras)mkdirSync(join(tmp,v.id))
    let index=0,initial,serial=0
    for(tick=0;tick<=c.ticks;tick++){
     view=''
     const row=await measure('update',()=>gate('update',page.evaluate(boundary,{tick,views:c.cameras})))
     if(!tick)initial=JSON.parse(serialize(row.actors))
     row.actorDigest=hash(serialize(row.actors))
     delete row.actors
     const video=c.video&&tick<c.ticks&&tick%2===0
     if(samples.has(tick)||video)for(const v of c.cameras){
      view=v.id
      const camera=row.cameras[view]
      const resolved=v.type==='player'?v:{...v,at:camera.at,angles:camera.angles}
      const {calls,triangles,draws,png}=await measure('draw',()=>gate('draw',page.evaluate(draw,{view:resolved,tick,control})))
      const sample={calls,triangles,draws}
      camera.sample=sample
      stats.samples++
      if(control)continue
      const buffer=await measure('readback',async()=>{
       let bytes=png?Buffer.from(png,'base64'):await gate('compositor',page.screenshot({type:'png'}))
       if(flip?.tick===tick&&flip.view===view){
        const ctx=createCanvas(width,height).getContext('2d')
        ctx.drawImage(await loadImage(bytes),0,0)
        const pixel=ctx.getImageData(0,0,1,1)
        pixel.data[0]^=1
        ctx.putImageData(pixel,0,0)
        bytes=ctx.canvas.toBuffer('image/png')
       }
       sample.rgba=await gate('verify PNG',pixels(bytes,width,height))
       return bytes
      })
      if(detail&&tick===0&&view==='wide'){
       const meshes=await page.evaluate(([w,h])=>{
        const {renderer,lens,scene}=walk
        const refs=[]
        scene.traverse(o=>{if(o.isMesh)refs.push([o,o.geometry,o.material])})
        window.checkBindings=()=>refs.every(([o,g,m])=>o.geometry===g&&o.material===m)
        renderer.setPixelRatio(1)
        renderer.setSize(w,h,false)
        lens.resize(renderer)
        if(lens.screen.width!==w||lens.screen.height!==h||!refs.length)throw Error('Reduced detail')
        return refs.length
       },c.viewport)
       const full=await gate('detail',page.evaluate(draw,{view:resolved,tick}))
       const raw=Buffer.from(full.png,'base64')
       if(!await page.evaluate(()=>checkBindings())||await pixels(raw,width,height)!==sample.rgba)throw Error('Detail mismatch')
       stats.detail={meshes,pixels:width*height,changed:0}
       detail(raw)
      }
      if(samples.has(tick)){
       const path=view+'/'+tick+'.png'
       writeFileSync(join(tmp,path),buffer)
       sample.path=path
       inventory(path,buffer)
      }
      if(video){
       sample.movie=view+'.webm'
       sample.timestamp=Math.round(tick*1e6/60)
       const item={id:view,index:tick/2,serial:++serial}
       const pending=await measure('encode',()=>gate('stage frame',codec.evaluate(stageFrame,{...item,png:buffer.toString('base64')})))
       queue.push(item)
       if(pending!==queue.length)throw Error('Raw frame accounting mismatch')
       stats.peakFrames=Math.max(stats.peakFrames,pending)
       stats.peakBytes=stats.peakFrames*width*height*4
       if(!hold||queue.length===2)await consume()
      }
      await gate('rooms',page.evaluate(()=>__take.rooms()))
     }
     row.inputs=[]
     while(c.inputs[index]?.[0]===tick)row.inputs.push(c.inputs[index++])
     const line=Buffer.from(serialize(row)+'\n')
     appendFileSync(trace,line)
     traceSize+=line.length
     traceHash.update(line)
     for(const edge of row.inputs)await gate('input',dispatch(edge))
    }
    files.push({path:'trace.jsonl',bytes:traceSize,sha256:traceHash.digest('hex')})
    if(files.length!==1+(control?0:c.cameras.length*c.stills.length))throw Error('Incomplete samples')
    while(queue.length)await consume()
    for(const [id,stream] of movies){
     view=id
     receive(id,await gate('flush',codec.evaluate(encode,{id})))
     await gate('verify WebM',stream.finish(codec))
     files.push(await gate('inventory',entry(tmp,id+'.webm')))
    }
    active=false
    const assets=readdirSync(join(root,'assets'),{recursive:true,withFileTypes:true}).filter(d=>d.isFile()).map(d=>join(d.parentPath,d.name).slice(root.length+1))
    return {version:1,case:c,start,initial,control,stats,elapsed,settings:{bitrate,fps:30,codec:"vp8"},profile:{canvas:'software',graphics:start.graphics,browser:browser.version(),platform:process.platform,locale:'en-CA',timezone:'America/Toronto',scale:1},
      build:digest(root,['index.html','main.js','main.css']),assets:digest(root,assets),files,timebase:60,
      expected:{rows:c.ticks+1,stills:control?0:c.stills.length*c.cameras.length,movies:movies.size,frames:movies.size*c.ticks/2},complete:true}
   }catch(error){
    // Preserve the original asset or page error if a crashed page cannot dispose.
    try{await close()}catch{}
    throw error
   }finally{if(!closing)await close()}
  })
  stage='publish'
  if(fatal)throw fatal
  if(compare)await compare(tmp,manifest,dest)
  if(fatal)throw fatal
  writeFileSync(join(tmp,'manifest.json'),JSON.stringify(manifest,null,2))
  if(existsSync(dest))throw Error('Destination already exists')
  renameSync(tmp,dest)
  return join(dest,'manifest.json')
 }catch(e){throw Error(c.id+' '+stage+' tick '+tick+' '+view+' '+e.message)}
 finally{
  clearTimeout(timer)
  process.off('SIGINT',cancel);process.off('SIGTERM',cancel)
  rmSync(tmp,{recursive:true,force:true})
 }
}
export async function replay(path,out,options={}){
 const baseline=await original(path)
 let report
 const manifest=await run(baseline.c,out,{...options,compare:async(...args)=>{report=await compareRuns(baseline,...args)}})
 return {manifest,comparison:join(dirname(manifest),'comparison.json'),exact:report.exact}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [mode,file,flag,id,output,out,...extra]=process.argv.slice(2)
  if(mode==='replay'&&flag==='--out'&&id&&process.argv.length===6){
   const result=await replay(file,id)
   console.log(result.comparison)
   if(!result.exact)process.exitCode=2
  }else{
   if(mode!=='record'||flag!=='--case'||output!=='--out'||!out||extra.length)throw Error('record SPEC --case ID --out DIR or replay DIR/manifest.json --out NEW')
   console.log(await record(select(file,id),out))
  }
 }catch(e){console.error(e.message);process.exitCode=1}
}
