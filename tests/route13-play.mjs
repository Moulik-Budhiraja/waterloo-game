import {isCatalog,catalogSource} from '../tools/things/feature-modules/catalog.mjs'
// node tests/route13-play.mjs free|exit|foreign|full /absolute/output/directory
// QA positions the player once on the platform. All boarding and alighting
// uses movement through real doors. Only the full coach uses an ION scenario.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
const which=process.argv[2]||'free',src=resolve('.'),out=resolve(process.argv[3])
assert.ok(['free','exit','foreign','full'].includes(which))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
const page=await browser.newPage({viewport:{width:1180,height:720},hasTouch:true})
page.on('pageerror',e=>console.log(e.message))
page.on('console',e=>{if(e.type()==='error'||/HIT|EVENT/.test(e.text()))console.log(e.text().slice(0,200))})
await page.route('**/*',r=>{
 const u=new URL(r.request().url());if(u.hostname!=='127.0.0.1')return r.abort()
 const f=u.pathname.slice(1)
 if(f==='conditions')return r.fulfill({status:204})
 if(!f)return r.fulfill({contentType:'text/html',body:readFileSync(src+'/index.html','utf8').replace('<head>','<head><script type="importmap">'+JSON.stringify({imports:{three:'/node_modules/three/build/three.module.js','three/addons/':'/node_modules/three/examples/jsm/','three/':'/node_modules/three/'}})+'</script>')})
 if(f.endsWith('.ts')||f==='main.js'){
 const body=stripTypeScriptTypes((isCatalog(f)?catalogSource(src):readFileSync(src+'/src/'+(f==='main.js'?'main.ts':f),'utf8')).replace(/import '.+?\.css'/g,''),{mode:'transform'})
 return r.fulfill({contentType:'text/javascript',body})}
 let path=src+'/'+(f==='main.css'?'src/main.css':f.startsWith('node_modules/')?f:'public/'+f)
 if(!existsSync(path)&&f.endsWith('.woff2'))path=src+'/node_modules/@fontsource/'+(f.includes('inter')?'inter':'barlow-condensed')+'/files/'+f.split('/').pop().replace(/-(\d+).woff2/,'-latin-$1-normal.woff2')
 if(!existsSync(path)){console.log("missing",path);return r.abort()}
 return r.fulfill({path})
})
if(which==='foreign')await page.addInitScript(()=>localStorage.setItem('waterloo.city.1',JSON.stringify({cash:45,jobs:0,history:[],people:{},keys:[],taken:[],reports:0,owed:0,transitPass:{owner:'other',valid:true}})))
await page.goto('http://127.0.0.1/?qa'+(which==='full'?'&ion=full':''),{timeout:90000})
await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:90000})
await page.evaluate(()=>{
 walk.freeze()
 window.obs=()=>{
   const {p,transit,city}=walk,s=transit.shift
   return {now:s.now,rider:[p.x,p.y,p.z],coach:[coach.x,coach.y,coach.z],
     stage:s.resident.stage,ticket:s.resident.ticket,aboard:s.aboard,
     cash:city.state.data.cash,history:city.state.data.history.slice(),
     seats:[4235941,4235942].map(id=>s.passengers.get(id)?.size??0),
     title:s.title(),offer:s.offer(p)}
 }
})
await page.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
const frames={}
const shot=async name=>{
 const frame=frames[name]=await page.evaluate(()=>{walk.render();return obs()})
 console.log(name,JSON.stringify(frame))
 await page.screenshot({path:out+'/'+which+'-'+name+'.jpg',quality:93})
}
const advance=async(sec,yaw,absolute=false)=>{if(yaw!=null){await page.evaluate(a=>walk.chase.yaw=a,yaw);await page.keyboard.down('w')}
 const result=await page.evaluate(([t,abs])=>{const n=Math.round((abs?t-walk.transit.shift.now:t)*20);for(let i=0;i<n;i++)walk.update(.05);return obs()},[sec,absolute])
 if(yaw!=null){await page.keyboard.up('w');await page.evaluate(()=>{for(let i=0;i<6;i++)walk.update(.05)})}
 console.log('tick',JSON.stringify(result))}
const until=t=>advance(t,null,true)
await page.evaluate(async()=>window.coach=(await import('/terminal-plan.ts')).route13);await shot('start')
await page.evaluate(async()=>walk.go(53.933,-376.45,2.18))
const waitDoors=async(south,stop)=>{console.log('arrived',await page.evaluate(([south,stop])=>{
for(let i=0;i<5500;i++){
walk.update(.05)
if(walk.transit.trains.some(t=>t.path.south===south&&t.state.at===stop&&t.state.open>.98&&t.state.wait<15))return [i,obs()]
}
return ['timeout',obs()]},[south,stop]))}
await waitDoors(true,0);await advance(1,2.18);await shot('aboard')
await waitDoors(true,1);await advance(1.8,-.67);await shot('laurier')
await waitDoors(false,1);await advance(2,-.67);await shot('back')
await waitDoors(false,0);await advance(1.75,2.18);await shot('uw')
await advance(20)
await page.keyboard.down('w')
console.log('walk',await page.evaluate(()=>{
 const {p,chase}=walk,route=[]
 for(const [x,z] of [[56.465,-378.239],[44.82,-392.02],[36.6,-403.78],[44.02,-407.72],[65.2,-419.42],[67.8,-420.92],[78,-423.05],[132.75,-452.13],[139.19,-454.71],[137.06,-458.73],[132.37,-467.56],[130.68,-470.74],[124.85,-467],[87.29,-447.01]]){
 for(let i=0;i<1300&&Math.hypot(p.x-x,p.z-z)>.12;i++){chase.yaw=Math.atan2(p.x-x,p.z-z);walk.update(.05)}
 route.push([p.x,p.z])
 if(Math.hypot(x-p.x,z-p.z)>.2)break}
 return route}))
await page.keyboard.up('w');await advance(.3);await shot('bay')
await until(29787)
const enter=async()=>{await advance(1.05,-2.653);await advance(.3)}
const tap=async()=>{if(which==='exit'){
 const [x,y]=await page.evaluate(()=>{
   const el=document.querySelector('#act'),r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
   console.log('HIT',getComputedStyle(el).pointerEvents,document.elementFromPoint(x,y)?.id,document.body.className,x,y)
   for(const name of ['pointerdown','pointerup','click'])document.addEventListener(name,e=>console.log('EVENT',name,e.target.id,e.pointerType),true)
   return [x,y]
 })
 await page.touchscreen.tap(x,y)
 await page.waitForFunction(()=>walk.transit.shift.resident.ticket!==0,null,{timeout:3000})
}else await page.keyboard.press('e');await advance(.3)}
assert.deepEqual([frames.aboard.stage,frames.laurier.stage,frames.back.stage,frames.uw.stage],[1,2,3,4])
await enter();await shot('entry')
assert.equal(frames.entry.ticket,0)
assert.deepEqual(frames.entry.history,frames.bay.history)
if(which==='full'){
 await page.keyboard.press('e');await advance(.6);await shot('refused')
 await until(29825);await shot('pullout')
 await until(31713);await shot('retry')
 await enter();await shot('second')
}
const entry=frames.second??frames.entry,id=which==='full'?4235942:4235941
if(which==='full'){
 assert.equal(frames.refused.aboard,0)
 assert.equal(frames.refused.ticket,0)
 assert.equal(frames.refused.offer,undefined)
 assert.deepEqual(frames.refused.seats,[40,0])
 assert.deepEqual(frames.refused.history,frames.bay.history)
}
assert.equal(entry.aboard,id)
assert.equal(entry.ticket,0)
assert.equal(entry.offer,'Tap EasyGO on board')
assert.deepEqual(entry.seats,which==='full'?[40,1]:[1,0])
await tap();await shot('receipt')
const receipt=frames.receipt
assert.equal(receipt.cash,frames.start.cash)
assert.equal(receipt.ticket,which==='foreign'?0:id)
assert.deepEqual(receipt.history,which==='foreign'?entry.history:['Route 13 · Transfer with pass',...entry.history])
if(which==='foreign')assert.match(receipt.title,/Pass declined/)
if(which==='exit'||which==='foreign'){
 await advance(.65);await advance(1.8,.48859);await advance(.5);await shot('left')
 if(which==='exit'){
   await advance(1.8,-2.653);await advance(.4);await shot('reentry')
   assert.equal(frames.reentry.aboard,id)
   assert.equal(frames.reentry.offer,undefined)
   await page.keyboard.press('e');await advance(.8)
   await advance(1.8,.48859);await advance(.5);await shot('again')
   assert.equal(frames.again.aboard,0)
   assert.deepEqual(frames.again.history,receipt.history)
 }
 await page.evaluate(()=>{walk.chase.place(2.04,.21);walk.chase.zoom(1200)})
 assert.equal(frames.left.aboard,0)
 assert.deepEqual(frames.left.seats,[0,0])
 assert.equal(frames.left.ticket,receipt.ticket)
 await until(29826);await shot('wide')
 assert.deepEqual(frames.wide.history,receipt.history)
 assert.ok(Math.abs(frames.wide.rider[0]-(frames.again??frames.left).rider[0])<.01)
}else{
 const depart=which==='full'?31740:29820
 await until(depart+5);await shot('moving')
 await until(depart+70);await shot('arrived')
 for(const f of [frames.moving,frames.arrived]){
   assert.equal(f.aboard,id)
   assert.deepEqual(f.history,receipt.history)
   assert.ok(f.coach[0]<entry.coach[0]-9)
   f.rider.forEach((v,i)=>assert.ok(Math.abs(v-receipt.rider[i]-f.coach[i]+receipt.coach[i])<.02))
 }
}
}finally{await browser.close()}
