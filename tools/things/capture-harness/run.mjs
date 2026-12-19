import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {readdirSync,readFileSync,realpathSync,existsSync,mkdtempSync,rmSync,renameSync,mkdirSync,writeFileSync,appendFileSync} from 'node:fs'
import {join,resolve,dirname,basename,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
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
export async function run(caseData,out,{control=false,rejectGround=false}){
 const c=validate(caseData),[width,height]=c.viewport,phone=c.device==='phone'
 const parent=realpathSync(dirname(resolve(out))),dest=join(parent,basename(resolve(out)))
 const source=realpathSync('.')
 if(existsSync(dest)||dest===source||dest.startsWith(source+sep))throw Error('Expected a new destination outside source')
 const tmp=mkdtempSync(join(parent,'.take-'))
 let browser,server,page,timer,stage='build',tick=0,view='',abort
 let fatal
 const failure=new Promise((_,reject)=>{abort=reason=>{fatal??=Error(String(reason));reject(fatal)}})
 failure.catch(()=>{})
 const cancel=()=>abort('Cancelled')
 process.on('SIGINT',cancel);process.on('SIGTERM',cancel)
 function gate(name,job){
  stage=name
  clearTimeout(timer)
  timer=setTimeout(()=>abort('Timeout after 90 seconds'),90000)
  return Promise.race([job,failure])
 }
 let closing=false
 async function close(){
  closing=true
  clearTimeout(timer)
  try{
   if(page&&!page.isClosed()){
    const cleanup=page.evaluate(()=>{window.walk?.controls.clear();window.capture?.dispose()})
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
  const manifest=await withViewBuild(tmp,async root=>{
   try{
    server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
    server.once('exit',()=>{if(!closing)abort('Server exited')})
    const [line]=await gate('server',once(server.stdout,'data'))
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const dispatch=input(page,await page.context().newCDPSession(page))
    page.setDefaultTimeout(90000)
    let navigated=false
    page.on('framenavigated',frame=>{if(frame===page.mainFrame()){if(navigated)abort('Unexpected navigation');navigated=true}})
    page.on('pageerror',abort)
    page.on('crash',()=>abort('Page crashed'))
    page.on('requestfailed',r=>{if(!closing)abort('Request failed '+r.url())})
    page.on('response',r=>{if(r.status()>=400)abort(r.status()+' '+r.url())})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    if(rejectGround)await page.route('**/ground.bin*',r=>r.abort())
    await page.addInitScript(prime,c)
    await gate('open',page.goto(url))
    await gate('game',page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    }))
    const start=await gate('settle',page.evaluate(settle,c))
    const traceHash=createHash('sha256')
    let traceSize=0
    const files=[],trace=join(tmp,'trace.jsonl'),samples=new Set(c.stills)
    const inventory=(path,bytes)=>files.push({path,bytes:bytes.length,sha256:hash(bytes)})
    for(const v of c.cameras)mkdirSync(join(tmp,v.id))
    let index=0,initial
    for(tick=0;tick<=c.ticks;tick++){
     view=''
     const row=await gate('update',page.evaluate(boundary,{tick,views:c.cameras}))
     if(!tick)initial=row.actors
     row.actorDigest=hash(serialize(row.actors))
     delete row.actors
     if(samples.has(tick))for(const v of c.cameras){
      view=v.id
      const {calls,triangles,draws,png}=await gate('draw',page.evaluate(draw,{view:v,tick,control}))
      const sample={calls,triangles,draws}
      row.cameras[view].sample=sample
      if(control)continue
      const buffer=png?Buffer.from(png,'base64'):await gate('compositor',page.screenshot({type:'png'}))
      const path=view+'/'+tick+'.png'
      writeFileSync(join(tmp,path),buffer)
      sample.path=path
      sample.rgba=await gate('verify PNG',pixels(readFileSync(join(tmp,path)),width,height))
      inventory(path,buffer)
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
    const assets=readdirSync(join(root,'assets'),{recursive:true,withFileTypes:true}).filter(d=>d.isFile()).map(d=>join(d.parentPath,d.name).slice(root.length+1))
    return {version:1,case:c,start,initial,control,profile:{browser:browser.version(),platform:process.platform,locale:'en-CA',timezone:'America/Toronto',scale:1},
      build:digest(root,['index.html','main.js','main.css']),assets:digest(root,assets),files,timebase:60,
      expected:{rows:c.ticks+1,stills:control?0:c.stills.length*c.cameras.length,movies:0},complete:true}
   }catch(error){
    // Preserve the original asset or page error if a crashed page cannot dispose.
    try{await close()}catch{}
    throw error
   }finally{if(!closing)await close()}
  })
  stage='publish'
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
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [mode,file,flag,id,output,out,...extra]=process.argv.slice(2)
  if(mode!=='record'||flag!=='--case'||output!=='--out'||!out||extra.length)throw Error('record SPEC --case ID --out DIR')
  console.log(await record(select(file,id),out))
 }catch(e){console.error(e.message);process.exitCode=1}
}
