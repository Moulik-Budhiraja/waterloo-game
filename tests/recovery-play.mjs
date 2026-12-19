import {chromium} from 'playwright-core'
import {stripTypeScriptTypes} from 'node:module'
const read=f=>readFileSync(f,'utf8')
import {readFileSync,existsSync} from 'node:fs'
import {roster} from '../src/shifts.ts'
import assert from 'node:assert/strict'
const callOut=process.argv.includes('--call-out')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--mute-audio']})
try{
const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.clock.setFixedTime(new Date('2026-12-17T19:00:00Z'))
if(!process.env.VERIFY_URL)await page.route('**/*',r=>{
 const u=new URL(r.request().url()),path=u.pathname
 if(u.hostname!=='127.0.0.1'||path.includes('..'))return r.abort()
 const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
 if(path==='/')return send(read('index.html').replace('<script type="module"',`<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/","three/":"/three/"}}</script><script type="module"`),'text/html')
 if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css')+read('src/handset.css'),'text/css')
 if(path==='/main.js'||path.endsWith('.ts')){
  const f=path==='/main.js'?'src/main.ts':'src'+path
  const source=f
  return send(stripTypeScriptTypes(read(source).replace(/import '.+\.css'/g,''),{mode:'transform'}))
 }
 if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
 if(path.endsWith('.woff2')){
  const [,face,wt]=path.match(/assets\/(.+)-(\d+)/)
  return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'})
 }
 return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
})
await page.route('**/conditions',r=>r.fulfill({status:204}))
page.setDefaultTimeout(6000)
await page.goto(new URL('/?qa',process.env.VERIFY_URL||'http://127.0.0.1').href)
await page.waitForSelector('body.ready',{timeout:120000})
const advance=async(n=12)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24);walk.render()},n)
const state=()=>page.evaluate(()=>{const {city:c,p}=walk;return {x:p.x,z:p.z,speed:p.speed,h:c.state.data.health,clock:c.clock(),miss:c.state.data.employment?.misses,message:c.message,panel:c.open?c.panel.innerText:'',act:document.querySelector('#act').innerText}})
async function snap(name){
 await advance(1)
 console.log(name,await state())
 if(process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/'+name+'.jpg',quality:92})
}
async function tap(label){
 const button=page.getByRole('button',{name:label,exact:true})
 if(!await button.count())console.log('missing',label,await state())
 await button.tap();await advance(3)
}
const press=async k=>{await page.keyboard.press(k);await advance(3)}
async function recovery(){await press('p');await tap('Recovery')}
const path=[[-315.72619,-50.42456],[-319.99116,-51.09118],[-323.02334,-52.87606],[-328.77484,-55.16488],[-333.83391,-55.40068]]
async function lobby(reverse=false){
 for(const point of reverse?path.toReversed():path){
  await page.keyboard.down('w')
  await page.evaluate(([x,z])=>{
   const w=walk,p=w.p
   for(let i=0;i<290&&Math.hypot(x-p.x,z-p.z)>.13;i++){
    w.chase.yaw=Math.atan2(p.x-x,p.z-z);w.update(1/24)
   }
   if(Math.hypot(x-p.x,z-p.z)>.15)throw Error('Blocked at '+[p.x,p.z,x,z])
  },point)
  await page.keyboard.up('w');await advance(8)
 }
 await page.evaluate(reverse=>walk.chase.place(reverse?1.3:2.68,.2),reverse)
 await advance()
}
await page.evaluate(async s=>{
 const w=walk;w.freeze();w.waterloo.set({minute:840,sky:'Snow'})
 w.city.state.data.employment={...s,day:w.city.workDay(),phase:'booked'}
 await w.go(-313.8,-50.42456,Math.PI/2,.18)
},roster(0,840))
await advance()
await page.keyboard.down('Shift');await page.keyboard.down('w');await advance(9)
await page.keyboard.up('w');await page.keyboard.down('d');await advance(5)
await page.keyboard.up('d');await page.keyboard.up('Shift')
await snap('slip')

assert.equal((await state()).h?.cause,'Slip')
if((await state()).panel)await tap('No thanks')
assert.ok(await page.evaluate(()=>walk.city.canDrive()&&walk.cycles.enabled()))
await page.keyboard.down('w')
for(const expected of [1.93,5.8]){
 if(expected===5.8)await page.keyboard.down('Shift')
 await advance(14)
 const before=await state()
 await advance(6)
 const after=await state()
 const speed=Math.hypot(after.x-before.x,after.z-before.z)*4
 console.log('Speed after slip (m/s)',speed)
 assert.equal(after.h.cause,'Slip')
 assert.ok(Math.abs(speed-expected)<.02)
}
await page.keyboard.up('Shift');await page.keyboard.up('w')
await advance(12)
await press('Space')
assert.ok(await page.evaluate(()=>!walk.p.grounded))
await advance(24)
await recovery();await tap('Book 14:20')
await page.evaluate(()=>walk.city.setMinute(850))
await lobby()
await press('e');await press('p');await advance(7)
assert.equal((await state()).h.ticket,undefined)
await press('Escape');await advance(45)
await page.locator('#act').tap();await advance(17)
await snap('demo')
assert.equal(await page.evaluate(()=>walk.rooms.active.group.getObjectByName('HS number').userData.number),13)
assert.equal((await state()).h.ticket,13)
await lobby(true)
await advance();await snap('outside')
await recovery()
assert.match((await state()).panel,/Return to reception/)
await press('Escape')
await page.reload({timeout:30000})
await page.waitForSelector('body.ready',{timeout:120000})
await page.evaluate(async()=>{walk.freeze();await walk.go(-315.72619,-50.42456,1.3,.18)})
assert.equal((await state()).h.ticket,13)
assert.ok(await page.evaluate(()=>walk.city.canDrive()&&walk.cycles.enabled()))
await lobby();await press('e');await snap('queue')
assert.equal(await page.evaluate(()=>walk.rooms.active.group.getObjectByName('HS number').userData.number),13)
await tap('Wait until 14:14')
assert.equal((await state()).miss,0)
if(callOut){
 await recovery();await tap('Shifts');await tap('Call out');await press('Escape')
}
await recovery();await tap('Wait until 14:25')
assert.equal((await state()).miss,callOut?0:1)
await recovery();await tap('Attend appointment · 10 min')
await recovery();await tap('Ask for a ride to MKV · 15 min')
await page.waitForFunction(()=>walk.city.state.data.health?.home)
await advance();await snap('context')
for(let i=0;i<3;i++){await recovery();await tap('Rest 10 min')}
assert.ok((await state()).h.lightAt)
await page.keyboard.down('s');await advance(96);await page.keyboard.up('s')
await page.keyboard.down('w');await advance(96);await page.keyboard.up('w')
await snap('walk')
for(let i=0;i<2;i++){await recovery();await tap('Rest 30 min')}
await recovery();await tap('Finish recovery')
assert.equal((await state()).h,undefined)
assert.equal((await state()).miss,callOut?0:1)
await snap('restored')
await page.keyboard.down('Shift');await page.keyboard.down('s');await advance(7)
assert.ok(await page.evaluate(()=>walk.p.speed>3))
await press('Space');assert.ok(await page.evaluate(()=>!walk.p.grounded))
await page.keyboard.up('s');await page.keyboard.up('Shift');await advance(24)
assert.equal((await state()).h,undefined)
await page.evaluate(async()=>{
 const w=walk
 w.waterloo.set({minute:840,sky:'Clear'})
 await w.go(-315.72619,-50.42456,1.3,.18)
})
await advance()
await page.evaluate(()=>{
 const w=walk,p=w.p
 const r=w.crowd.selected.find(r=>r.action==='walk'&&r.actor?.person.group.visible&&r.route&&!w.phys.blocked(r.x+1.5,r.y+.15,r.z,.32,1.75)&&!w.phys.wet(r.x+1.5,r.z))
 if(!r)throw Error('No passerby')
 p.teleport(r.x+1.5,r.y+2,r.z,Math.PI/2);p.grounded=false
})
await advance(16);await snap('offer')
if(callOut){
 await tap('Yes, please')
 assert.match((await state()).panel,/is staying with you/)
 await press('Escape')
}else await tap('No thanks')
assert.equal((await state()).h.cause,'Fall')
assert.equal(await page.evaluate(()=>walk.crowd.hold),undefined)
await page.evaluate(()=>walk.city.setMinute(1260))
await recovery()
assert.match((await state()).panel,/Booking closed/)
await press('Escape')
assert.deepEqual(errors,[])
}finally{await browser.close()}
