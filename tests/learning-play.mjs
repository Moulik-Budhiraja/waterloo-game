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
page.on('requestfailed',r=>console.log('request failed',r.url().slice(0,85)))
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))});page.on('pageerror',e=>console.log('error',e))
await page.route('**/*',r=>{
 const u=new URL(r.request().url()),path=u.pathname
 if(u.hostname!=='127.0.0.1'||path.includes('..'))return r.abort()
 const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
 if(path==='/reset')return send('<body></body>','text/html')
 if(path==='/conditions')return r.fulfill({status:204})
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
const places=JSON.parse(read('tools/world/findings/system-learning/baseline.json')).places
const advance=async(n=12)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24);walk.render()},n)
const state=()=>page.evaluate(()=>{const w=walk,c=w.city
 return {hint:document.querySelector('#act').innerText,note:c.message,panel:c.open?c.panel.innerText:'',term:c.state.data.learning,cash:c.state.data.cash,book:w.life.reading?.id,seat:!!w.life.seat}})
async function pose(name){
 await page.evaluate(async ({building,level,pose:[x,y,z,yaw,pitch]})=>{
  const w=walk
  await w.go(x,z,yaw,pitch)
  const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===building),level)
  await r.ready
  w.rooms.enter(r);w.p.teleport(x,y,z,yaw);w.chase.place(yaw,pitch);w.update(0,true)
 },places[name])
 await advance()
 console.log(name,(await state()).hint)
}
async function press(k){await page.keyboard.press(k);await advance(12)}
async function choose(...labels){
 for(const label of labels){
  const button=page.getByRole('button',{name:label,exact:true})
  if(!await button.count())console.log('missing',label,await state())
  await button.tap()
  await advance(3)
 }
}
async function timetable(){await press('p');await choose('Timetable')}
async function snap(name){
 await advance()
 console.log(name,await state())
 await page.screenshot({path:'../'+name+'.jpg',quality:94})
}
await pose('MC 2054')
await press('e')
await timetable()
await choose('Enrol','Check in')
assert.match((await state()).panel,/Room change/)
await press('Escape')
await pose('MC 2065')
await press('e')
await timetable()
await choose('Check in')
assert.ok((await state()).term.attended)
await choose('Call Jin','Offer to study')
assert.match((await state()).panel,/need the course copy/)
await press('Escape')
await pose('shelf')
await press('e')
assert.equal((await state()).book,5)
await snap('borrow')
await page.reload()
await page.waitForSelector('body.ready',{timeout:125000})
await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:660,sky:'Clear'})})
await pose('shelf')
assert.equal((await state()).hint,'Return course copy')
await pose('group')
await press('e')
await timetable()
await choose('Call Jin','Offer to study')
await advance(18)
await snap('call')
await page.keyboard.down('w');await advance(10);await page.keyboard.up('w')
assert.equal((await state()).term.peer.interruptions,1)
// Repeat the same approach at the next table in the row.
const next=structuredClone(places.group1)
next.pose[0]+=3.962*Math.sin(.463022251)
next.pose[2]+=3.962*Math.cos(.463022251)
places.next=next
await pose('next')
await press('e')
await timetable()
await choose('Call Jin','Offer to study')
await advance(156)
await snap('wide')
assert.ok((await state()).term.studied)
await timetable()
await choose('It stays the same','It doubles','Apply to graduate','Wait until noon')
assert.equal((await state()).term.request,'p0269')
await choose('Wait to tomorrow · 10:00','Wait to tomorrow · 10:00')
await page.getByRole('button',{name:/Documents held/}).tap();await advance()
assert.match((await state()).panel,/lost copy/)
await press('Escape')
await pose('other')
await page.locator('#act').tap();await advance()
assert.equal((await state()).term.owner,'p0269')
await pose('shelf')
await press('e')
assert.equal((await state()).term.request,'player')
await timetable()
await choose('Wait to tomorrow · 10:00')
assert.equal((await state()).term.owner,'p0269')
await choose('Wait for return')
assert.ok((await state()).term.pickup)
await press('Escape')
await press('e')
assert.equal((await state()).term.owner,'player')
await press('e')
await pose('till')
await timetable()
await choose('Open referral','Call shift lead','Leave at 17:00','Send résumé')
assert.match((await state()).panel,/closing handoff/)
await choose('Available until 22:00','Send résumé','Ask the cook','Attend lesson')
assert.equal((await state()).cash,63)
await snap('pay')
assert.equal((await state()).term.now%1440,720)
// A second save takes the competing reader path on a narrow touch viewport.
await page.goto('http://127.0.0.1/reset')
await page.evaluate(()=>{localStorage.removeItem('waterloo.city.1');localStorage.removeItem('waterloo.thing.1.economy')})
await page.setViewportSize({width:430,height:820})
await page.goto('http://127.0.0.1/?qa')
await page.waitForSelector('body.ready',{timeout:125000})
await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:600,sky:'Clear'})})
await pose('shelf')
assert.match((await state()).hint,/Take a book/)
await press('p')
const shortcut=await page.locator('#phonePanel div button').evaluateAll(buttons=>buttons.findIndex(b=>b.textContent==='Timetable')+1)
assert.ok(shortcut>0&&shortcut<=9)
await press(String(shortcut))
assert.match((await state()).panel,/Final elective/)
await press('1')
await choose('Wait until noon')
await press('Escape')
await page.locator('#act').tap()
await advance()
assert.equal((await state()).term.request,'player')
await page.locator('#act').tap()
await advance()
assert.match((await state()).note,/still has/)
await timetable()
await snap('hold')
await choose('Wait for return')
await press('Escape')
await page.locator('#act').tap()
await advance()
assert.equal((await state()).term.owner,'player')
const position=()=>page.evaluate(()=>[walk.p.x,walk.p.z])
const start=await position()
await page.keyboard.down('s');await advance(10);await page.keyboard.up('s')
const away=await position()
await page.keyboard.down('w');await advance(10);await page.keyboard.up('w')
await advance()
const back=await position()
console.log({start,away,back})
assert.ok(Math.hypot(start[0]-away[0],start[1]-away[1])>.1)
assert.ok(Math.hypot(back[0]-away[0],back[1]-away[1])>.1)
assert.equal((await state()).term.owner,'player')
}finally{await browser.close()}
