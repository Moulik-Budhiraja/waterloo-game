import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Node 24, run at the repository root. Optional PROOF is an external JPEG directory.
// Local module routing follows tests/shifts-play.mjs. No network server or save injection.
import {stripTypeScriptTypes} from 'node:module'
import {existsSync,readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const read=f=>readFileSync(f,'utf8')
const errors=[]
const browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:[...(process.platform==='darwin'?['--use-angle=metal']:[]),'--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--disable-breakpad']})
try {
  const page=await browser.newPage({hasTouch:true,viewport:{width:850,height:530}})
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))});page.on('pageerror',e=>errors.push(e.message))
  page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
  await page.route('**/*',r=>{
   const u=new URL(r.request().url()),path=u.pathname
   if(u.hostname!=='127.0.0.1'||path.includes('..'))return r.abort()
   const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
   if(path==='/conditions')return send(JSON.stringify({clock:Date.UTC(2026,11,18,17),report:null,stale:true}),'application/json')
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
  page.setDefaultTimeout(15000)
  await page.goto('http://127.0.0.1/?qa')
  await page.waitForSelector('body.ready',{timeout:125000})
  await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:1200,sky:'Clear'})})
  const step=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24);walk.render()},n)
  const readout=async name=>{
   const s=await page.evaluate(()=>{const {p,rooms,city,life,chase}=walk,act=document.querySelector('#act')
   return {xz:[p.x,p.z].map(n=>+n.toFixed(3)),yaw:+chase.yaw.toFixed(3),shop:rooms.active?.l.b.shop,act:act.getBoundingClientRect().width?act.innerText:null,cash:city.state.data.cash,item:city.state.data.item,held:life.product,parts:life.portions,msg:city.message,open:city.open}})
   console.log(name,JSON.stringify(s))
   return s
  }
  const move=async(k,n)=>{await page.keyboard.down(k);await step(n);await page.keyboard.up(k);await step(10);return readout(k+n)}
  const snap=async name=>{if(process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/'+name+'.jpg',quality:85})}
  const pos=async(x,z,a,d=1.7)=>{await page.evaluate(async p=>walk.go(...p),[x+Math.sin(a)*d,z+Math.cos(a)*d,a,.13]);await step(12);await readout('start')}
  const press=async(k='e',n=45)=>{await page.keyboard.press(k);await step(n);return readout(k)}
  const click=async name=>{await page.getByRole('button',{name,exact:true}).click();await step(3)}
  const target=async()=>{const t=await page.evaluate(()=>walk.city.target());console.log('job',t);return t}
  const check=async label=>{
   const s=await page.evaluate(()=>{const d=walk.city.state.data,id=walk.city.stops[1].id
   return {cash:d.cash,item:d.item?.type,jobs:d.jobs,work:d.work?.customer.id,received:d.people[id]?.lunchReceived,trust:d.people[id]?.trust}})
   console.log(label,JSON.stringify(s))
   return s
  }
  const panel=()=>page.locator('#phonePanel').innerText()
  const meet=async()=>{await page.evaluate(()=>walk.go(246.28,-244.24,-1.15,.19));await step(10)}
  const talk=async()=>{
   for(let i=0;i<6;i++){
    await page.keyboard.press('e')
    if((await panel()).toUpperCase().startsWith('MORGAN H.'))return
    if(await page.getByRole('button',{name:'Leave',exact:true}).count())await click('Leave')
    await step(18)
   }
   assert.fail(await panel())
  }
  const ask=async()=>{await talk();await click('What are you up to?');console.log((await panel()).replaceAll('\n',' '))}
  const deliver=async()=>{await talk();await click('Deliver order')}
  // Same inputs on the tight line and wider passing line.
  await pos(248.08188,-211.03032,2.454,.95)
  await move('w',50)
  await move('s',50)
  await move('d',107)
  const tight=await move('w',50)
  assert.equal(tight.shop,undefined)
  assert.ok(Math.hypot(tight.xz[0]-242.687,tight.xz[1]+215.985)<.1)
  await snap('west-tight')
  for(const minute of [660,1200]){
   console.log('west',minute)
   await page.evaluate(minute=>walk.waterloo.set({minute,sky:'Clear'}),minute)
   await pos(248.08188,-211.03032,2.454,2.4)
   const pharmacy=await move('w',50)
   assert.equal(pharmacy.shop,'Pharmasave')
   assert.equal(pharmacy.act,null)
   await snap('pharmacy-'+minute)
   await move('s',50)
   await move('d',107)
   const c=await move('w',50)
   assert.equal(c.shop,'Waterloo Walk-in Clinic')
   assert.match(c.act,/Sit down/)
   await snap('clinic-'+minute)
  }

  // Ask first. Declining or arriving empty must never pay.
  await meet()
  for(const option of ['Maybe another time','I’ll bring it back here']){
   await ask()
   assert.match(await panel(),/skipped lunch/)
   await click('I could pick something up')
   await click(option)
   assert.equal(!!(await check(option)).work,option.startsWith('I'))
  }
  await deliver()
  console.log('refusal',await panel())
  assert.match(await panel(),/untouched order/)
  await snap('refusal')
  await click('Leave')

  // Repeat the approach with a slice, then walk to the next storefront.
  await pos(319.12786,-240.03004,.462)
  const empty=await move('w',46)
  assert.match(empty.act,/Get a slice/)
  await snap('pizza-empty')
  const slice=await press()
  assert.equal(slice.cash,41)
  assert.equal(slice.item.left,3)
  assert.match(await target(),/Morgan/)
  await move('s',46)
  const held=await move('w',46)
  assert.deepEqual(held.xz,empty.xz)
  assert.match(held.act,/Take a bite/)
  await snap('pizza-held')
  const bitten=await press()
  assert.equal(bitten.cash,41)
  assert.equal(bitten.item.left,2)
  assert.match(await target(),/unopened/)
  await move('s',46)
  await move('a',61)
  const neighbour=await move('w',68)
  assert.equal(neighbour.shop,'Chungchun')
  await snap('chung-held')
  assert.equal((await press()).item.left,1)
  const finished=await press()
  assert.match(finished.act,/Pick up lunch/)
  assert.deepEqual(finished.xz,neighbour.xz)
  await snap('chung-empty')
  const lunch=await press()
  assert.equal(lunch.item.type,'meal')
  assert.equal(lunch.cash,30)
  assert.match(await target(),/Morgan/)

  // Travel stows the meal. Replicate the same snack attempt after delivery.
  const farah=async()=>{await pos(283.81428,-181.68341,2.454);const counter=await move('w',32);assert.match(counter.act,/Pick up a snack/);return press()}
  const packed=await farah()
  assert.match(packed.msg,/bag is full/)
  assert.equal(packed.cash,30)
  await snap('farah-packed')
  await meet()
  const before=await check('before')
  await deliver()
  await step(16)
  await snap('offered')
  await click('Leave')
  await step(40)
  assert.deepEqual(await check('interrupted'),before)
  await deliver()
  await step(50)
  const paid=await check('retried')
  await snap('paid')
  assert.equal(paid.received,'meal')
  assert.equal(paid.cash,49)
  assert.equal(paid.jobs,1)
  assert.equal(paid.trust,1)
  const snack=await farah()
  assert.deepEqual(snack.xz,packed.xz)
  assert.equal(snack.cash,46)
  assert.equal(snack.item.type,'snack')
  await snap('farah-empty-purchase')
  await meet()
  await ask()
  assert.match(await panel(),/Thanks for bringing the meal/)
  await snap('remembered')
  assert.equal((await check('returned')).jobs,1)
  assert.deepEqual(errors,[])
  console.log('PASS')
}finally{await browser.close()}
