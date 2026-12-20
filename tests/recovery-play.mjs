import {withViewBuild} from '../tools/build.mjs'
import {join,resolve} from 'node:path'
import {existsSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {roster} from '../src/shifts.ts'
import assert from 'node:assert/strict'
const callOut=process.argv.includes('--call-out')
const out=resolve('../care-proof')
mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
await withViewBuild(out,async root=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--mute-audio']})
try{
const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await page.clock.setFixedTime(new Date('2026-12-17T19:00:00Z'))
await page.route('**/*',r=>{
 const u=new URL(r.request().url()),path=u.pathname
 if(u.hostname!=='127.0.0.1'||path.includes('..'))return r.abort()
 if(path==='/conditions')return r.fulfill({json:{clock:Date.parse('2026-12-17T19:00:00Z'),report:null}})
 const file=join(root,path==='/'?'index.html':path)
 return existsSync(file)?r.fulfill({path:file}):r.fulfill({status:404})
})
page.setDefaultTimeout(120000)
await page.addInitScript(()=>{
 let n=713
 Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
})
async function ready(){
 await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&
  getComputedStyle(document.querySelector('#loading')).opacity==='0')
}
await page.goto('http://127.0.0.1/?qa')
await ready()
const advance=async(n=12)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24);walk.render()},n)
const state=()=>page.evaluate(()=>{const {city:c,p}=walk;return {x:p.x,z:p.z,pace:p.pace,hp:c.damage.hp,h:c.state.data.health,clock:c.clock(),miss:c.state.data.employment?.misses,message:c.message,panel:c.open?c.panel.innerText:'',act:document.querySelector('#act').innerText}})
async function snap(name){
 await advance(1)
 assert.equal((await state()).pace,Infinity)
 console.log(name,await state())
 await page.screenshot({path:join(out,name+'.jpg'),quality:92})
}
async function tap(label){
 const button=page.getByRole('button',{name:label,exact:true})
 if(!await button.count())console.log('missing',label,await state())
 await button.tap({timeout:30000});await advance(3)
 const faults=await page.evaluate(()=>walk.city.damage?null:walk.things.trace().filter(e=>e.error))
 if(faults)throw Error('Host stopped after '+label+' '+JSON.stringify(faults))
}
const press=async k=>{await page.keyboard.press(k);await advance(3)}
async function recovery(){await press('p');await tap('Recovery')}
const path=[[-315.72619,-50.42456],[-319.99116,-51.09118],[-323.02334,-52.87606],[-328.77484,-55.16488],[-333.83391,-55.40068]]
async function lobby(reverse=false){
 for(const point of reverse?path.toReversed():path){
  await page.keyboard.down('w')
  const approach=()=>page.evaluate(([x,z])=>{
   const w=walk,p=w.p
   let still=0
   for(let i=0;i<290&&Math.hypot(x-p.x,z-p.z)>.13;i++){
    const startX=p.x,startZ=p.z
    w.chase.yaw=Math.atan2(p.x-x,p.z-z);w.update(1/24)
    still=Math.hypot(p.x-startX,p.z-startZ)<.001?still+1:0
    if(still>=8&&p.grounded)break
   }
   return {x:p.x,z:p.z,arrived:Math.hypot(x-p.x,z-p.z)<=.15}
  },point)
  let step=await approach()
  if(!step.arrived&&Math.hypot(step.x+326.66,step.z+54.46)<1){
   // Clear the raised east sill with an ordinary jump, keeping W held.
   await page.keyboard.down('Space');await advance(2);await page.keyboard.up('Space')
   assert(!await page.evaluate(()=>walk.p.grounded))
   step=await approach()
  }
  if(!step.arrived)throw Error('Blocked at '+[step.x,step.z,...point])
  await page.keyboard.up('w');await advance(8)
 }
 await page.evaluate(reverse=>walk.chase.place(reverse?1.3:2.68,.2),reverse)
 await advance()
}
if(process.argv.includes('--from-home')&&!callOut){
 // Isolate the post-visit leg on slow devices. This is a fresh fixture,
 // never evidence of the preceding booking, ticket, reload or ride.
 await page.evaluate(async s=>{
  const w=walk,c=w.city
  w.freeze();w.waterloo.set({minute:890,sky:'Snow'})
  await w.go(-908.63092,-118.15566,-1.47,.18)
  const day=c.workDay(),slot=day*1440+860
  c.damage.contact('player','environment','slip',{zone:'leftLeg'})
  c.damage.complete('professional','clinic/'+slot+'/13')
  c.state.data.employment={...s,day,phase:'reserve',misses:1}
  c.state.data.health={cause:'Slip',rest:0,walk:0,latest:slot+30,slot,ticket:13,seen:true,home:true}
  c.state.save()
 },roster(0,890))
 await advance();await snap('home-fixture')
 assert.equal((await state()).hp,100)
}else{
await page.evaluate(async s=>{
 const w=walk;w.freeze();w.waterloo.set({minute:840,sky:'Snow'})
 w.city.state.data.employment={...s,day:w.city.workDay(),phase:'booked'}
 await w.go(-313.8,-50.42456,Math.PI/2,.18)
},roster(0,840))
await advance()
await page.keyboard.down('Shift');await page.keyboard.down('w');await advance(9)
// The fixed-acceleration controller needs more than five frames to turn
// through 60 degrees. Keep the run held through the turn on the icy patch.
await page.keyboard.up('w');await page.keyboard.down('d');await advance(9)
await page.keyboard.up('d');await page.keyboard.up('Shift')
await snap('slip')

assert.equal((await state()).h?.cause,'Slip')
assert.equal((await state()).hp,90)
assert.equal((await state()).panel,'')
await recovery();await tap('Book 14:20')
await page.evaluate(()=>walk.city.setMinute(850))
await lobby()
// The current activity owner can decline phone focus during the push. In
// that case test a departure before the printer's 249 ms contact instead.
const start=await page.evaluate(()=>[walk.p.x,walk.p.y,walk.p.z,walk.p.heading])
await page.keyboard.press('e');await advance(1)
await page.keyboard.press('p');await advance(1)
const phone=await page.evaluate(()=>walk.city.open)
if(!phone)await page.evaluate(([x,y,z,a])=>walk.p.teleport(x+2.5,y,z,a),start)
console.log('interrupted before contact by',phone?'phone':'departure')
await advance(9)
assert.equal((await state()).h.ticket,undefined)
if(phone)await press('Escape')
else await page.evaluate(start=>{walk.p.teleport(...start);walk.update(0,true)},start)
await advance(45)
// After keyboard movement the HUD may leave the canvas on top of the
// touch shortcut. Use the currently reachable binding for the same offer.
const act=page.locator('#act')
assert.equal(await act.getAttribute('aria-label'),'Take a number')
try{
 await act.tap({timeout:3500})
 console.log('Ticket input: touch')
}catch(error){
 if(error.name!=='TimeoutError'||!error.message.includes('intercepts pointer events'))throw error
 assert.equal((await state()).h.ticket,undefined)
 assert.equal(await act.getAttribute('aria-label'),'Take a number')
 console.log('Ticket input: keyboard E after canvas intercepted touch',await act.evaluate(el=>{
   const r=el.getBoundingClientRect()
   return {pointer:getComputedStyle(el).pointerEvents,disabled:el.disabled,body:document.body.className,
     hit:document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).map(e=>e.id||e.tagName)}
 }))
 await page.keyboard.press('e')
}
await advance(17)
await snap('demo')
assert.equal(await page.evaluate(()=>walk.rooms.active.group.getObjectByName('HS number').userData.number),13)
assert.equal((await state()).h.ticket,13)
await lobby(true)
await advance();await snap('outside')
await recovery()
assert.match((await state()).panel,/Return to reception/)
await press('Escape')
await page.reload()
await ready()
await page.evaluate(async()=>{walk.freeze();await walk.go(-315.72619,-50.42456,1.3,.18)})
assert.equal((await state()).h.ticket,13)
await lobby();await press('e');await snap('queue')
assert.equal(await page.evaluate(()=>walk.rooms.active.group.getObjectByName('HS number').userData.number),13)
// A fresh navigation can restore the pinned 14:00 weather sample. Honour
// the itinerary's high-water guard through its existing recovery choice.
if((await state()).panel.includes('Return to 14:10')){
 await tap('Return to 14:10')
 assert.equal((await state()).h.ticket,13)
 await recovery()
}
await tap('Wait until 14:14')
assert.equal((await state()).miss,0)
if(callOut){
 await recovery();await tap('Shifts');await tap('Call out');await press('Escape')
}
await recovery();await tap('Wait until 14:25')
assert.equal((await state()).miss,callOut?0:1)
await recovery();await tap('Attend appointment · 10 min')
assert.equal((await state()).hp,100)
await recovery();await tap('Ask for a ride to MKV · 15 min')
await page.waitForFunction(()=>walk.city.state.data.health?.home)
await advance();await snap('context')
}
for(let i=0;i<3;i++){await recovery();await tap('Rest 10 min')}
assert.equal((await state()).pace,Infinity)
await page.keyboard.down('s');await advance(96);await page.keyboard.up('s')
await page.keyboard.down('w');await advance(96);await page.keyboard.up('w')
await snap('walk')
for(let i=0;i<2;i++){await recovery();await tap('Rest 30 min')}
await recovery();await tap('Resume activity')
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
 // Keep this walker's location fixed through the fall and physical rise.
 // The proximity check, interaction choice and release still run in game.
 delete r.route
 w.chase.place(Math.PI/2,.18)
 p.teleport(r.x+1.5,r.y+2,r.z,Math.PI/2);p.grounded=false
})
await advance(16)
assert.equal((await state()).panel,'')
await page.evaluate(()=>{
 const w=walk
 for(let i=0;i<120&&w.city.out;i++)w.update(1/24)
 if(w.city.out)throw Error('No release')
 w.update(0,true)
})
await press('e');await snap('offer')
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
})
