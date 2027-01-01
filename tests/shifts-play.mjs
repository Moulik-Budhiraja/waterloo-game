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
 if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css')+read('src/handset.css'),'text/css')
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
page.setDefaultTimeout(4000)
// Start on bare ground, whatever fell in this world's forecast.
await page.addInitScript(()=>{localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'})
await page.goto('http://127.0.0.1/?qa')
await page.waitForSelector('body.ready',{timeout:125000})
await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:660,sky:'Clear'})})
const till=[382.68852,-245.32957,-1.29234,.14],other=[385.63236,-240.62903,-1.22334,.14]
const advance=async(n=12)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24);walk.render()},n)
async function pose(pose){
 await page.evaluate(async ([x,z,yaw,pitch])=>{
  const w=walk,r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===39606010),1)
  await r.ready
  w.rooms.enter(r);w.p.teleport(x,r.y,z,yaw);w.chase.place(yaw,pitch);w.update(0,true)
 },pose)
 await advance()
}
const press=async k=>{await page.keyboard.press(k);await advance(3)}
const readout=()=>page.evaluate(()=>{const w=walk,d=w.city.state.data
 return [d.cash,d.item?.type,d.employment?.phase,w.city.message,w.city.atTill(),w.crowd.cashier(),document.querySelector('#act').innerText,w.city.open?w.city.panel.innerText:'']})
async function snap(name){
 await advance()
 console.log(name,await readout())
 await page.screenshot({path:'../'+name+'.jpg',quality:92})
}
async function choose(...labels){
 for(const label of labels){
  const button=page.getByRole('button',{name:label,exact:true})
  if(!await button.count())console.log('missing',label,await readout())
  await button.tap()
  await advance(3)
 }
}
const shifts=async()=>{await press('p');await press('1');await choose('Shifts')}
await page.evaluate(()=>walk.go(376.5,-244.87,-1.1088,.16))
await advance()
await snap('outside')
async function walkFor(key,frames){
 await page.keyboard.down(key)
 await advance(frames)
 await page.keyboard.up(key)
 await advance(9)
}
await walkFor('w',45)
assert.equal(await page.evaluate(()=>walk.rooms.active?.l.b.id),39606010)
await snap('inside')
await walkFor('s',45)
assert.equal(await page.evaluate(()=>walk.rooms.active?.l.b.id),undefined)
await walkFor('w',45)
await pose(till)
for(const minute of [180,181,659]){
 await page.evaluate(minute=>walk.waterloo.set({minute,sky:'Clear'}),minute)
 await advance()
 await press('e')
 assert.match((await readout())[3],/Closed/)
 assert.equal((await readout())[0],45)
}
await page.evaluate(()=>walk.waterloo.set({minute:660,sky:'Clear'}))
await advance()
await shifts()
await choose('Call shift lead','Leave at 17:00','Send résumé')
assert.match((await readout())[7],/closing handoff/)
await choose('Available until 22:00','Send résumé','Promise a substitute')
assert.match((await readout())[7],/can’t hire/)
await choose('Ask the cook','Leave')
await press('e')
await choose('Attend lesson','Attend lesson','Attend lesson')
await snap('vacancy')
assert.equal((await readout())[0],99)
await choose('Offer to cover','Leave')
await page.evaluate(()=>walk.go(45.34,42.96,0,.15))
await advance()
await press('p');await press('1');await choose('Food delivery','Shifts','Accept shift')
assert.match((await readout())[7],/conflicts/)
await choose('Leave')
await press('p');await press('1');await choose('Cancel job')
await press('Escape')
await shifts()
await choose('Accept shift','Sign in')
assert.match((await readout())[7],/Face the biryani till/)
await choose('Leave')
await pose(till)
await press('e')
await choose('Sign in','Leave')
await walkFor('s',28)
assert.equal((await readout())[2],'booked')
await page.evaluate(()=>walk.go(376.5,-244.87,-1.1088,.16))
await advance()
assert.equal((await readout())[2],'booked')
await walkFor('w',45)
await pose(till)
await press('e')
await choose('Sign in','Ask for order')
await snap('order')
await page.evaluate(()=>{walk.chase.zoom(-500);walk.update(0,true)})
await snap('close')
await page.evaluate(()=>{walk.chase.zoom(500);walk.update(0,true)})
await choose('Ring up order','Work until 18:00','Take meal break','Resume shift','Ask for order','Ring up order','Work until 22:00')
await snap('paid')
assert.equal((await readout())[0],234)
await choose('Check tomorrow’s roster','Decline','Wait until 14:00','Leave')
await page.reload()
await page.waitForSelector('body.ready',{timeout:125000})
await page.evaluate(()=>walk.freeze())
await pose(till)
await press('e')
await snap('paused')
assert.equal((await readout())[0],234)
assert.match((await readout())[3],/14:20/)
await pose(other)
await press('e')
await advance(45)
await snap('waffles')
assert.equal((await readout())[0],223)
for(let i=0;i<4;i++){await press('e');await advance(42)}
await pose(till)
await shifts()
await choose('Wait until 14:20','Leave')
await advance(35)
await snap('returned')
await pose([383.73354,-244.44236,-.40972,.14])
await snap('reverse')
await press('e')
await advance(45)
assert.equal((await readout())[0],211)
await snap('served')
}finally{await browser.close()}
