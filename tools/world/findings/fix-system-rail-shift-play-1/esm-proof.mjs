import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
const delayed=process.argv.includes('delay'),live=process.argv.includes('live')
const extra=delayed?480:0
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
 const page=await browser.newPage({viewport:{width:1180,height:720},hasTouch:true})
 page.on('pageerror',e=>console.log(e.message))
 page.on('console',e=>{if(e.type()==='error'||e.text().startsWith('emergency'))console.log(e.text())})
 await page.route('**/*',r=>{
 const u=new URL(r.request().url())
 if(u.hostname!=='127.0.0.1')return r.abort()
 const f=u.pathname.slice(1)
 if(!f)return r.fulfill({contentType:'text/html',body:readFileSync('index.html','utf8').replace('<head>','<head><script type="importmap">'+JSON.stringify({imports:{three:'/node_modules/three/build/three.module.js','three/addons/':'/node_modules/three/examples/jsm/','three/':'/node_modules/three/'}})+'</script>')})
 if(f.endsWith('.ts')||f==='main.js'){
 const body=stripTypeScriptTypes((isCatalog(f)?catalogSource():readFileSync('src/'+(f==='main.js'?'main.ts':f),'utf8')).replace(/import '.+?\.css'/g,''),{mode:'transform'})
 return r.fulfill({contentType:'text/javascript',body})
 }
 let path=resolve(f==='main.css'?'src/main.css':f.startsWith('assets/')||f==='mark.svg'||f==='cycles.glb'?'public/'+f:f)
 if(!existsSync(path)&&f.endsWith('woff2'))path=resolve('node_modules/@fontsource/'+(f.includes('inter')?'inter':'barlow-condensed')+'/files/'+f.split('/')[1].replace(/-(\d+).woff2/,'-latin-$1-normal.woff2'))
 if(!existsSync(path)){console.log('missing',f);return r.abort()}
 return r.fulfill({path})
 })
 await page.goto('http://127.0.0.1/?qa&ion='+(delayed?'delay':''),{timeout:180000})
 await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:180000})
 await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:620})})
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
 const shot=async(name,x,z,yaw,pitch=.18)=>{
 console.log(name,await page.evaluate(async([x,z,yaw,pitch])=>{if(x)await walk.go(x,z,yaw,pitch);walk.render();return [walk.info(),walk.transit.trains.map(t=>[t.state,t.boarded])]},[x,z,yaw,pitch]))
 await page.screenshot({path:'../run-'+(delayed?'late-':'')+name+'.jpg',quality:92})
 }
 await page.evaluate(()=>{for(let i=0;i<360;i++)walk.transit.tick(.05,walk.p,walk.chase);walk.update(0,true)})
 await shot('demo',57.6,-371.4,.96,.14)
 await shot('wide',46,-390,-2.59,.14)
 await shot('start',53.933,-376.45,2.18)
 await page.evaluate(()=>{
 const {p,chase,phys,transit:t,controls}=walk
 window.drive=(count,moving=false)=>{
 for(let i=0;i<count;i++){
 if(window.live&&t.shift.now<29601){walk.update(.05);continue}
 if(window.live){
   t.shift.people=[p,...walk.traffic.cars,...walk.crowd.crossingUsers(t,p.elapsed,.05)]
   walk.traffic.tick(.05,p,t,walk.crowd.selected)
 }
 const input=controls.tick(.05,chase)
 for(let j=0;j<4;j++)p.tick(.0125,input,chase.yaw,phys)
 t.tick(.05,p,chase)
 }
 walk.update(0,true)
 return [p.x,p.z,p.y,t.shift.now,t.shift.resident.stage,t.trains.map(a=>[a.state.at,a.boarded,a.state.d,a.state.open])]
 }
 })
 await page.evaluate(v=>window.live=v,live)
 const move=async(yaw,n)=>{
 await page.evaluate(a=>walk.chase.yaw=a,yaw)
 await page.keyboard.down('w')
 console.log('move',await page.evaluate(n=>drive(n),n))
 await page.keyboard.up('w')
 console.log('stop',await page.evaluate(()=>drive(6)))
 }
 const until=async(time)=>console.log('wait',await page.evaluate(time=>drive(Math.round((time-walk.transit.shift.now)*20)),time))
 await move(2.18,20)
 await until(28891)
 await shot('laurier')
 await move(-.67,36)
 await until(28985)
 await shot('return')

 await move(-.67,40)
 if(delayed){
   await until(29158)
   await shot('hold')
 }
 await until(29098+extra)
 await shot('home')
 await move(2.18,35)
 await shot('exit')
 await until(29120+extra)
 console.log('path',await page.evaluate(()=>{
 const {p,phys,transit:t,chase}=walk
 const result=[]
 for(const [x,z] of [[56.465,-378.239],[44.82,-392.02],[36.6,-403.78],[44.02,-407.72],[65.2,-419.42],[67.8,-420.92],[78.0,-423.05],[132.75,-452.13],[139.19,-454.71],[137.06,-458.73],[132.37,-467.56],[130.68,-470.74],[124.85,-467.0],[87.29,-447.01]]){
 for(let i=0;i<800&&Math.hypot(p.x-x,p.z-z)>.12;i++){
 const yaw=Math.atan2(p.x-x,p.z-z)
 if(window.live){
   chase.yaw=yaw
   walk.controls.keys.add('KeyW')
   walk.update(.05)
   walk.controls.keys.delete('KeyW')
   continue
 }
 for(let j=0;j<4;j++)p.tick(.0125,{forward:1,right:0,run:false,jump:false},yaw,phys)
 t.tick(.05,p,chase)
 }
 result.push([x,z,p.x,p.z])
 if(Math.hypot(x-p.x,z-p.z)>.2)throw Error('Path stopped at '+p.x+' '+p.z)
 }
 return result
 }))
 await until(delayed?31707:29787)
 await move(-2.653,21)
 await shot('ticket')
 console.log('offer',await page.evaluate(()=>walk.transit.shift.offer(walk.p)))
 const cash=await page.evaluate(()=>{walk.city.state.data.transitPass.owner='another rider';return walk.city.state.data.cash})
 await page.keyboard.press('e')
 assert.equal(await page.evaluate(()=>walk.transit.shift.resident.ticket),0)
 console.log('Refused pass belonging to another rider')
 await page.evaluate(()=>walk.city.state.data.transitPass.owner='rider')
 if(delayed)await page.keyboard.press('e')
 else await page.locator('#act').tap({timeout:2500})
 console.log('ticket',await page.evaluate(()=>walk.transit.shift.resident))
 assert.equal(await page.evaluate(()=>walk.transit.shift.resident.ticket),delayed?4235942:4235941)
 await shot('reverse',85,-337,.6,.12)
 await shot('bay',83,-445,-1.52,.17)
 await shot('next',119,-292,-2.56,.12)
 await shot('junction',40,-416,1.1,.15)
 await shot('revisit',83,-445,-1.52,.17)
 assert.equal(await page.evaluate(()=>walk.life.commute.resident.stage),5)
 assert.equal(await page.evaluate(()=>walk.transit.shift.emergency),false)
 assert.equal(await page.evaluate(()=>walk.city.state.data.cash),cash)
 console.log('Trip and revisit passed without emergency braking')
}finally{await browser.close()}
