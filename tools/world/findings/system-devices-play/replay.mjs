import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'

import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--disable-breakpad']})
try {
const page=await browser.newPage({hasTouch:true,viewport:process.env.ALTERNATE?{width:390,height:844}:{width:1152,height:720}})
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150),m.location().url)});page.on('pageerror',e=>console.log('error',e))
await page.route('**/*',r=>{
 const u=new URL(r.request().url()),path=u.pathname
 if(u.hostname!=='127.0.0.1'||path.includes('..'))return r.abort()
 const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
 if(path==='/')return send(read('index.html').replace('<script type="module"',`<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/","three/":"/three/"}}</script><script type="module"`),'text/html')
 if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css')+read('src/handset.css'),'text/css')
 if(path==='/main.js'||path.endsWith('.ts')){
  const f=path==='/main.js'?'src/main.ts':'src'+path
  return send(stripTypeScriptTypes((isCatalog(f)?catalogSource():read(f)).replace(/import '.+\.css'/g,''),{mode:'transform'}))
 }
 if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
 if(path.endsWith('.woff2')){
  const [,face,wt]=path.match(/assets\/(.+)-(\d+)/)
  return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'})
 }
 return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
})
const go=async(...args)=>page.evaluate(args=>walk.go(...args),args)

const init=async()=>{
 await page.goto('http://127.0.0.1/?qa')
 await page.waitForSelector('body.ready',{timeout:125000})
 await page.evaluate(()=>{walk.freeze();walk.waterloo.set({...walk.waterloo.choice,minute:780})})
 await go(...sender)
 await page.waitForTimeout(700)
}
const snap=async(name,view)=>{const state=await page.evaluate(view=>{
 const {p,chase:{camera:cam}}=walk
 if(view){const [x,y,z,tx,ty,tz]=view;cam.position.set(x,p.y+y,z);cam.lookAt(tx,p.y+ty,tz);cam.updateMatrixWorld()}
 walk.render()
 return {time:p.elapsed,x:p.x,z:p.z,action:document.querySelector('#act').innerText,devices:walk.city.state.data.devices}
 },view)
 console.log(name,JSON.stringify(state))
 if(process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/'+name+'.jpg',quality:93})
 return state
}
const step=(n=3)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24)},n)
const key=async(n=3)=>{await page.keyboard.press('e');await step(n)}
const hold=async(k,n)=>{await page.keyboard.down(k);await step(n);await page.keyboard.up(k);await step(9)}
const data=()=>page.evaluate(()=>walk.city.state.data)
const panel=async()=>{assert(await page.locator('#phonePanel').isVisible());const t=await page.locator('#phonePanel').innerText();console.log(t);return t}
const press=k=>page.keyboard.press(k)
const btn=async name=>{await page.evaluate(()=>document.exitPointerLock());await page.getByRole('button',{name,exact:true}).tap({timeout:2500})}
const sender=[46.24,44.16,.644,.19],buyer=[246.29,-244.25,-1.15,.16]
const close=()=>press('Escape')
const meet=async(pose=buyer)=>{await go(...pose);await step(12);await key();await panel()}
const side=[247.55,1.64,-242.7,246.7,1.12,-244.45]
const inspect=()=>btn('Inspect EliteBook laptop')
const offer=()=>btn('Offer $50')
const pay=()=>btn('Pay $50')
const laptop=async()=>{await press('p');await panel();await btn('Open laptop')}
const desk=async()=>{
console.log('desk',await page.evaluate(async()=>{
 const w=walk,r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='LIB'),2)
 await w.go(...r.world(0,21),r.yaw,.13)
 await r.ready
 const [x,z]=r.world(13.432,11.937)
 w.p.teleport(x,r.y,z,r.yaw+Math.PI)
 w.chase.place(r.yaw+Math.PI,.142)
 w.update(0,true);w.render()
 return {yaw:r.yaw,centre:r.world(13.432,13.237),x,z,y:r.y}
}))
await step(12)
}
const pc=async()=>{
console.log('computer',await page.evaluate(()=>{
 const w=walk,r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='LIB'),2)
 const [x,z]=r.world(-6.741,14.702)
 w.p.teleport(x,r.y,z,r.yaw-Math.PI/2)
 w.chase.place(r.yaw-Math.PI/2,.19)
 w.update(0,true);w.render()
 return {centre:r.world(-5.241,14.702),x,z,y:r.y}
}))
await step(12);await key(50);assert(await page.evaluate(()=>!!walk.life.seat))
}
await init()
// RIVAL=1 exercises the plaza. Add ALTERNATE=1 for portrait touch,
// ARTS=1 for the neighbouring 128 GB listing. PROOF selects a JPEG folder.
if(process.env.RIVAL){
  const arts=!!process.env.ARTS
  const pose=arts?sender:buyer
  const arrange=async(name,category)=>{
    await press('p');await btn('Local listings');await btn(category);await btn(name)
    await page.getByRole('button',{name:/^Message /}).tap();await close()
  }
  if(!arts)await arrange('EliteBook laptop · $50','Used laptops')
  await arrange((arts?'128':'512')+' GB phone · $44','Used phones')
  for(const model of arts?['compact']:['fold','large']){
    const label=model==='fold'?'EliteBook laptop':(arts?'128':'512')+' GB phone'
    const pass=async()=>{
      await meet(pose);await btn('Inspect '+label);await step(8)
      if(process.env.ALTERNATE)await btn('Pass')
      else await press('2')
      assert.equal((await data()).devices.offers[model].buyer,undefined,'Pass cannot transfer ownership')
    }
    await pass();await step(10)
    if(process.env.ALTERNATE)await btn('Leave')
    else await close()
    await step(55)
    await hold('s',12)
    assert(await page.evaluate(([x,z])=>Math.hypot(walk.p.x-x,walk.p.z-z)>.4,pose))
    assert.equal((await data()).devices.offers[model].buyer,undefined)
    await pass()
    const frames=await page.evaluate(model=>{
      const frames=[],{city}=walk
      for(let i=1;i<=27;i++){
        walk.update(1/24)
        const sale=city.state.data.devices.offers[model]
        const get=id=>city.crowd.selected.find(r=>r.id===id)
        const seller=get(sale.seller.id),buyer=get(sale.seller.id+1)
        const item=model==='fold'?city.devices.notebook:city.devices.mobile
        const palm=r=>{
          const point=r.actor.person.bones.HandR.localToWorld(item.position.clone().set(0,-.09,-.009))
          return item.worldToLocal(point).toArray()
        }
        frames.push({i,owner:sale.buyer,cash:city.state.data.cash,visible:item.visible,
          gap:Math.hypot(seller.x-buyer.x,seller.z-buyer.z),seller:palm(seller),buyer:palm(buyer)})
      }
      return frames
    },model)
    console.log(model,frames[0],frames[14],frames.at(-1))
    assert(frames.slice(0,-1).every(f=>f.owner===undefined&&f.cash===45&&f.visible))
    const contact=frames.at(-1)
    assert(contact.visible&&frames[0].gap-contact.gap>.4&&contact.gap<.9)
    assert(frames.slice(1).every((f,i)=>Math.abs(f.gap-frames[i].gap)<.036))
    assert.equal(contact.owner,(await data()).devices.offers[model].seller.id+1)
    for(const [x,y,z] of [contact.seller,contact.buyer]){
      assert(Math.abs(x)<(model==='fold' ? .153 : .0375)&&Math.abs(z)<(model==='fold' ? .103 : .0755)&&Math.abs(y)<.052)
    }
    await snap(model+'-contact')
    await step(10);await snap(model+'-held')
    assert.doesNotMatch(await panel(),/H\.\./)
    await step(35)
    const d=await data()
    assert.equal(typeof d.devices.offers[model].buyer,'number')
    assert.equal(d.cash,45)
    assert.equal(d.devices.inbox.filter(m=>m.text===label+' sold to another buyer.').length,1)
  }
  await page.reload();await page.waitForSelector('body.ready',{timeout:125000});await page.evaluate(()=>walk.freeze())
  const restored=await data()
  for(const key of arts?['compact']:['fold','large']){
    const sale=restored.devices.offers[key]
    assert.equal(sale.buyer,sale.seller.id+1)
  }
  assert.equal(restored.devices.phone,'original')
  await meet(pose);assert.doesNotMatch(await panel(),/Inspect (EliteBook|512 GB|128 GB)/)
  assert.equal((await data()).cash,45)
  console.log('PASS rival')
}else if(process.env.ALTERNATE){
  await desk();await pc();await page.locator('#phone').tap();await btn('Leave phone on desk');await key(50)
  await page.locator('#phone').tap();assert.match(await panel(),/Phone left/);await close()
  await desk();await key();await panel()
  console.log(await page.evaluate(()=>walk.city.crowd.selected.filter(r=>r.id===walk.city.crowd.hold).map(r=>[r.id,r.x,r.y,r.z,r.action])))
  await btn('Ask about access');assert.match(await panel(),/signed your phone out/);await close()
  await pc();await press('p');await panel();await btn('Use computer');await panel()
  await btn('Check phone');await btn('Pick up phone');await btn('Use computer');await btn('Pair phone');await close()
  await key(50)
  assert.equal(await page.evaluate(()=>walk.city.devices.terminal),false)
  assert.equal((await data()).devices.revoked,false)
  await go(...sender);await step(12);await press('p');await btn('Local listings');await btn('Used laptops');await btn('EliteBook laptop · $50');await btn('Message Morgan H.');await close()
  await meet();await inspect();await step(8);await btn('Pass')
  assert.equal((await data()).devices.offers.fold.buyer,undefined);await step(65)
  console.log('rival',JSON.stringify((await data()).devices))
  assert.equal(typeof (await data()).devices.offers.fold.buyer,'number')
  assert.equal((await data()).cash,45)
  console.log('PASS alternate')
}else{
await go(...sender);await step(12);await press('p');await press('3');await btn('Used laptops');await btn('EliteBook laptop · $50')
assert.match(await panel(),/5 short/)
await btn('Message Morgan H.');await btn('Back');await btn('Find work');await btn('Carry a message');await btn('Track job')
await key();await btn('Collect message')
await meet();await inspect();await offer();assert.match(await panel(),/short/)
await btn('Pass on message');await step(55)
assert.equal((await data()).cash,53)
await meet([245.85,-244.05,-1.15,.16]);await inspect();await offer();assert.match(await panel(),/Step closer/);await close()
await meet();await inspect();await step(8);await snap('demo',side);await offer();await pay();await step(10);await btn('Leave');await step(45)
assert.equal((await data()).cash,53)
await meet([248.11,-245.05,1.985,.16]);await inspect();await offer();await pay();await step(34);await snap('player-contact');assert.equal((await data()).cash,53);await step(16)
assert.equal((await data()).cash,3)
await laptop();await btn('Local listings');await btn('Search by location');await press('1');assert.match(await panel(),/512 GB phone/);await btn('Back');await btn('Back');assert.match(await panel(),/LAPTOP/);await btn('Messages · New');assert.match(await panel(),/50 paid/);await btn('Back');await btn('Find work');await btn('Carry a message');await btn('Track job')
assert.equal((await data()).work.fee,7)
await desk();await pc()
await press('p');await panel();await btn('Leave phone on desk');await key(50)
await hold('s',48);const away=await snap('away');assert(Math.hypot(away.x+19.936,away.z-47.16)>4)
await laptop();await btn('Sign out phone');assert.equal((await data()).devices.revoked,true);await close()
await pc();await laptop();await step(6);await snap('wide',[-21.7,2.24,46.18,-19.62,.93,47.51]);await close();await press('p');await btn('Pick up phone');assert.match(await panel(),/signed out/);await btn('Open laptop');await btn('Pair phone')
assert.match(await panel(),/Current job/i);await close()
await laptop();await snap('context');await btn('Current job');await close()
await page.reload();await page.waitForSelector('body.ready',{timeout:125000});await page.evaluate(()=>walk.freeze())
await meet();assert.doesNotMatch(await panel(),/Inspect EliteBook/);await close()
assert.equal((await data()).cash,3);assert.equal((await data()).work.fee,7)
assert.equal((await data()).devices.inbox.filter(m=>m.text.includes('$50 paid')).length,1)
assert.equal((await data()).devices.revoked,false)
console.log('PASS')
}
} finally {await browser.close()}
