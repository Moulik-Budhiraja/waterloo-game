// Render several approaches from a single game launch. Use the normal chase
// camera so a wall between the player and the camera still affects the view.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {demo} from './demo.mjs'

export function views(args){
 const [out,...rest]=args
 const usage='node tools/world/views.mjs OUTPUT [--phone] X Z YAW PITCH [X Z YAW PITCH ...] or OUTPUT views.json'
 if(!out||!rest.length)throw Error(usage)
 const phone=rest[0]==='--phone'
 if(phone)rest.shift()
 const list=rest.length===1&&rest[0].endsWith('.json')?JSON.parse(readFileSync(rest[0],'utf8')):
  rest.length%4===0?Array.from({length:rest.length/4},(_,i)=>({phone,pose:rest.slice(4*i,4*i+4).map(Number)})):[]
 if(!Array.isArray(list)||!list.length||list.some(v=>typeof v?.phone!=='boolean'||!Array.isArray(v.pose)||v.pose.length!==4||
   !v.pose.every(Number.isFinite)||v.pose[3]<-.38||v.pose[3]>1.22))throw Error(usage)
 return {out:resolve(out),list:list.map(({phone,pose})=>({phone,pose}))}
}

async function capture({out,list}){
 mkdirSync(out,{recursive:true})
 const {withViewBuild}=await import('../build.mjs')
 await withViewBuild(out,root=>render(out,list,root))
}

async function render(out,list,root){
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Game server exited')})])
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  let page,last
  const errors=[]
  for(const [i,v] of list.entries()){
   if(!page||v.phone!==last){
    await page?.close()
    const phone=v.phone
    last=phone
    page=await browser.newPage({viewport:phone?{width:430,height:820}:{width:1440,height:900},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?1.5:1})
    page.setDefaultTimeout(90000)
    page.on('pageerror',err=>errors.push(err.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    // Loading lays down the weather of past days. Choose the sky before it, or
    // a winter capture shows the snow of a random forecast.
    await page.addInitScript(()=>{localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'})
    await page.goto(url,{timeout:90000})
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(()=>{walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})})
   }
   v.position=await page.evaluate(async pose=>{
    if(!await walk.go(...pose))throw Error('Destination rejected')
    walk.update(0,true);walk.render()
    const {x,y,z,inside,wet,blocked}=walk.info()
    if(Math.hypot(x-pose[0],z-pose[1])>.1)throw Error('Player moved away from requested position')
    return {x,y,z,inside,wet,blocked,camera:walk.chase.camera.position.toArray()}
   },v.pose)
   const file=join(out,(i+1)+'.jpg')
   await page.screenshot({path:file,type:'jpeg',quality:94})
   if(errors.length)throw Error(errors.join('\n'))
   writeFileSync(file,Buffer.from(await demo(file),'base64'))
   console.log(file,JSON.stringify(v.position))
  }
  writeFileSync(join(out,'views.json'),JSON.stringify(list,null,2)+'\n')
 }finally{
  try{await browser?.close()}finally{server.kill()}
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await capture(views(process.argv.slice(2)))
