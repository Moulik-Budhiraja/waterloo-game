import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import {once} from 'node:events'
import {prime,settle,boundary,draw} from '../source-VoeJyu/src/things/capture-harness/browser.mjs'
import {select} from '../source-VoeJyu/tools/things/capture-harness/schema.mjs'
const require=createRequire(resolve('package.json'))
const {chromium}=require('playwright-core')
const server=spawn(process.execPath,['tools/server.mjs','--view-root',resolve(process.argv[2]||'../stage')],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser,watch,closing=false
function stop(code){
 clearInterval(watch);server.kill()
 if(code)console.error('Terminating private diagnostic:',code)
 spawnSync('taskkill.exe',['/PID',String(process.pid),'/T','/F'],{timeout:5000,stdio:'ignore'})
 process.exit(code)
}
const alarm=setTimeout(()=>stop(124),205000)
try {
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,args:['--mute-audio','--enable-gpu','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--disable-background-networking']})
 browser.on('disconnected',()=>{if(!closing)stop(2)})
 console.log('browser',browser.version())
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
 const c=select('design/specs/capture-harness.md','quad'),when='2026-07-16T13:00:00-04:00',sky='Clear'
 c.wait.push('environment-state/published','tree-framework/ready')
 Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose:[-727,-688,0,-.18],when,sky,
   fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}},'tree-framework':{row:3784}},
   cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at:[-729,34,-664],angles:[0,.43]}]})
 const pending=new Set();let last=0
 page.on('pageerror',console.error);page.on('console',m=>{if(!m.text().includes('GPU stall'))console.log('page',m.type(),m.text().slice(0,2400))})
 page.on('request',r=>{pending.add(r);if(++last%100===0)console.log('requests',last,r.url())});page.on('requestfinished',r=>pending.delete(r));page.on('requestfailed',r=>{pending.delete(r);console.log('failed',r.url(),r.failure())})
 page.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())})
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
 await page.addInitScript({path:'../stage/compat.js'})
 await page.addInitScript({content:`window.realTimer=setTimeout;window.realNow=performance.now.bind(performance);(${prime})(${JSON.stringify(c)});const fakeTimer=setTimeout;window.stacks=[];window.setTimeout=(fn,ms,...a)=>{if(stacks.length<150)stacks.push([ms,String(fn).slice(0,60),Error().stack.split('\\n').slice(2,4)]);return fakeTimer(fn,ms,...a)}`})
 const since=Date.now()
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:120000,waitUntil:'domcontentloaded'})
 watch=setInterval(async()=>{try{console.log('elapsed',Math.round((Date.now()-since)/1000),'requests',last,pending.size,[...pending].slice(-3).map(r=>r.url()),'state',await page.evaluate(()=>[document.querySelector('#status').textContent,!!window.capture,!!window.walk,document.body.className,stacks.length,stacks.at(-1)]))}catch{}},7000)
 const step=async(label,fn)=>{console.log('begin',label);const result=await Promise.race([fn(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout '+label)),100000).unref())]);console.log('end',label);return result}
 try{
 await step('ready',async()=>{while(!await page.evaluate(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent);return !!window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'}))await wait(500)})
 console.log(await step('settle',()=>page.evaluate(settle,c)))
 await step('boundary',()=>page.evaluate(boundary,{views:c.cameras,tick:0}))
 for(const view of c.cameras){const {png,...metrics}=await step(view.id,()=>page.evaluate(draw,{view,tick:0})); if(png)writeFileSync('../recovery/'+view.id+'.png',Buffer.from(png,'base64'));else await page.screenshot({path:'../recovery/'+view.id+'.png'});console.log(metrics)}
 console.log(await page.evaluate(()=>walk.treeQA.observe()))
 }catch(e){console.error(e);console.log('timers',JSON.stringify(await Promise.race([page.evaluate(()=>stacks.slice(-35)),wait(2000,'unresponsive')])));throw e}
}finally{clearInterval(watch);closing=true;server.kill();const end=setTimeout(()=>stop(124),5000);await browser?.close();clearTimeout(end);clearTimeout(alarm)}
