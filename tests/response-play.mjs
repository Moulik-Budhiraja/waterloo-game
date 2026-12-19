import {isCatalog,catalogSource} from '../tools/things/feature-modules/catalog.mjs'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'

import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--disable-breakpad']})
try {
const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))});page.on('pageerror',e=>console.log('error',e))
await page.route('**/*',r=>{
 const u=new URL(r.request().url()),path=u.pathname
 if(u.hostname!=='127.0.0.1'||path.includes('..'))return r.abort()
 const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
 if(path==='/')return send(read('index.html').replace('<script type="module"',`<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/","three/":"/three/"}}</script><script type="module"`),'text/html')
 if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css'),'text/css')
 if(path==='/main.js'||path.endsWith('.ts')){
  const f=path==='/main.js'?'src/main.ts':'src'+path
  const source=f
  return send(stripTypeScriptTypes((isCatalog(source)?catalogSource():read(source)).replace(/import '.+\.css'/g,''),{mode:'transform'}))
 }
 if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
 if(path.endsWith('.woff2')){
  const [,face,wt]=path.match(/assets\/(.+)-(\d+)/)
  return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'})
 }
 return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
})
const go=async(...args)=>page.evaluate(args=>walk.go(...args),args)
const bay=[57.3758,-432.0258,1.25,.28],west=[44,-425,-.65,.19]
const init=async()=>{
 await page.goto('http://127.0.0.1/?qa')
 await page.waitForSelector('body.ready',{timeout:125000})
 await page.evaluate(()=>{walk.freeze();walk.waterloo.set({...walk.waterloo.choice,minute:780})})
 await go(...bay)
 await page.waitForTimeout(700)
}
const snap=async(name,view)=>{const state=await page.evaluate(view=>{
 const {response:w,p,chase:{camera:cam}}=walk
 if(view){const [x,y,z,tx,ty,tz]=view;cam.position.set(x,p.y+y,z);cam.lookAt(tx,p.y+ty,tz);cam.updateMatrixWorld()}
 walk.render()
 return {time:p.elapsed,x:p.x,z:p.z,action:document.querySelector('#act').innerText,status:w.status(p),cash:w.player.cash,items:[...w.player.inventory],cases:w.cases.map(c=>[c.state,c.holder.id,c.owner.cash,c.owner.trust,c.reports.map(r=>r.what),Math.hypot(c.owner.x-p.x,c.owner.z-p.z)])}
 },view)
 console.log(name,JSON.stringify(state))
 await page.screenshot({path:'../'+(process.env.PREFIX||'new-')+name+'.jpg',quality:93})
 return state
}
const step=(n=3)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24)},n)
const key=async(n=3)=>{await page.keyboard.press('e');await step(n)}
const tap=async()=>{
 await page.evaluate(()=>document.exitPointerLock())
 await page.waitForFunction(()=>!document.pointerLockElement)
 await page.locator('#act').tap({timeout:3000})
 await step()
}
const hold=async(k,n)=>{await page.keyboard.down(k);await step(n);await page.keyboard.up(k);await step(9)}
const reach=async(target,ix=1)=>{
 for(let j=0;j<40;j++){
 const [s,t]=await page.evaluate(([target,ix])=>{
 const {response:w,p}=walk
 for(let n=0;n<240&&w.cases[ix].state!==target;n++)walk.update(1/24)
 return [w.cases[ix].state,p.elapsed]
 },[target,ix]); console.log('progress',t,s)
 if(s===target)return
 if(s==='closed')break
 }
 throw Error('unreached '+target)
}
if(process.argv.includes('--custody')){
  const {replay}=await import('./custody-play.mjs')
  await replay({page,init,key,tap,hold,go,bay,west,reach,step,snap})
}else{
await init()
await key(24);await tap();await key()
await page.keyboard.down('w');await step(7);await key(3)
assert.deepEqual((await snap('interrupted')).items,['satchel12'])
await step(40);await page.keyboard.up('w');await step(9)
await snap('away')
await hold('s',50)
await snap('offer-again')
await reach('interview')
await snap('interview-bag',[53.25,1.72,-431.52,56.75,1,-431.35])
await snap('reverse',[59.7,2.42,-435.6,56.6,1,-431.65])
await reach('contact')
await snap('retained')
await key(18)
await page.keyboard.down('w');await step(41);await page.keyboard.up('w');await step(9)
await snap('further')
await reach('custody')
assert.equal((await snap('far-custody',[56,2.4,-436,55,1,-431.5])).cases[1][1],'unit')
// The old phone shortcut used to start paid work during arrest.
for(const k of ['p','1','2'])await page.keyboard.press(k)
assert.equal(await page.evaluate(()=>walk.city.state.data.work),undefined)
assert.match(await page.locator('#phonePanel').innerText(),/LEGAL AID/i)
await page.keyboard.press('Escape')
const held=await page.evaluate(()=>[walk.p.x,walk.p.z])
await hold('w',12)
assert.ok(await page.evaluate(([x,z])=>Math.hypot(walk.p.x-x,walk.p.z-z)<.001,held))
await tap()
await page.getByText('Wait for release',{exact:true}).tap()
await step()
assert.equal((await snap('far-resume',[56,2.4,-436,55,1,-431.5])).cases[1][1],'unit')
await step(22)
await snap('around',[52,2.1,-433.6,56,1,-431.3])
for(let i=0;i<144&&await page.evaluate(()=>walk.response.cases[1].holder===walk.response.officer);i++)await step(1)
await step(1)
const returned=await snap('handoff',[56.3,1.6,-433.25,57.57,1,-431.35])
assert.equal(returned.cases[1][1],'owner12')
assert.match(returned.status,/returned/)
await snap('close',[56.85,1.46,-432.88,57.6,1.05,-431.34])
await snap('side',[55.7,1.85,-432.1,57.55,1,-431.3])
await snap('wide',[53.35,2.12,-431.86,56.6,1,-431.35])
await snap('aisle',[56.1,1.91,-434.55,57.6,1,-431.3])
await step(9)
await snap('received',[59.8,1.7,-433.9,57.55,1,-431.3])
await snap('platform',[60,2.45,-435.7,56.4,1,-431.6])
await go(...west);await key(22);await snap('other-shove')
await reach('interview',0)
await snap('second-call')
await reach('contact',0)
await go(44,-423,0,.24);await step()
await snap('explain')
await key()
assert.equal((await snap('closed')).cases[0][0],'closed')
await go(...bay);await step(10)
assert.equal((await snap('revisit')).cases[1][1],'owner12')
await go(22,-409,-1.08,.16);await snap('eastbound')
await go(38.77,-418.01,2.06,.17);await snap('westbound')
await snap('junction',[30,109,-419,30,0,-419.01])
await init()
await key(22);await tap();await key()
await hold('w',23);await key()
const refused=await snap('refused')
assert.deepEqual(refused.items,['satchel12'])
assert.match(refused.status,/closer/)
await hold('s',23);await key(1)
const accepted=await snap('accepted')
assert.equal(accepted.cases[1][1],'owner12')
await tap()
const paid=await snap('paid')
assert.equal(paid.cash,accepted.cash-500)
assert.equal(paid.cases[1][2],1000)
await go(44,-423,0,.24);await step()
const fresh=await snap('untouched')
assert(!fresh.action.includes('Apologize'))
await key()
assert.equal((await snap('untouched-after')).cases[0][0],'quiet')
}
}finally{await browser.close()}
