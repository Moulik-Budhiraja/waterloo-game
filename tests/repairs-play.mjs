import {isCatalog,catalogSource} from '../tools/things/feature-modules/catalog.mjs'
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
const output=process.argv[2]
if(output)mkdirSync(output,{recursive:true})
import {stripTypeScriptTypes} from 'node:module'
const read=f=>readFileSync(f,'utf8')
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,240))})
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
page.setDefaultTimeout(6000)
// Start on bare ground, whatever fell in this world's forecast.
await page.addInitScript(()=>{localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'})
async function boot(){
await page.goto('http://127.0.0.1/?qa',{timeout:90000})
await page.waitForSelector('body.ready',{timeout:90000})
await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:1140,sky:'Clear'})})
}
await boot()
const advance=async(n=5)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/30);walk.render()},n)
const press=async(k='e')=>{await page.keyboard.press(k);await advance()}
const tap=async(sel='#act')=>{await page.locator(sel).tap();await advance()}
const pick=async name=>{await page.getByRole('button',{name,exact:true}).tap();await advance()}
const status=()=>page.evaluate(()=>{const {p,rooms,city,crowd,waterloo}=walk,d=city.state.data
 return [rooms.active?.l.b.id,p.x,p.z,d.cash,d.lester?.phase,d.lester?.step,document.querySelector('#act').innerText,city.message,d.item?.type,waterloo.value.minute,crowd.selected.filter(n=>n.id===312941944880||n.id===312941944881).map(n=>[n.id,n.x,n.z,n.y,n.action]),city.open?city.panel.innerText:'']})
async function snap(name){
 await advance()
 await page.evaluate(async()=>{
   for(const r of walk.rooms.live.values())if(r.repair)await r.ready
   walk.render()
 })
 console.log(name,JSON.stringify(await status()))
 if(output)await page.screenshot({path:join(output,name+'.jpg'),quality:90})
}
const go=async(x,z,a,p=.14)=>{await page.evaluate(async v=>{await walk.go(...v);walk.update(0,true)},[x,z,a,p]);await advance()}
const buyer=()=>go(502.4886,-633.3394,Math.atan2(-.8778,-.2386))
const outside=()=>go(498.7158,-640.2009,-2.648)
const meet=()=>go(501.46,-642.24,-1.075)
const work=()=>go(501.3462,-634.7029,-1.077,.32)
async function move(k,n){
 await page.keyboard.down(k);await advance(n);await page.keyboard.up(k);await advance(6)
}
const verify=async expected=>{
 const got=await status()
 for(const [i,v] of Object.entries(expected))assert.equal(got[i],v,JSON.stringify(got))
}
const roles=()=>page.evaluate(()=>walk.crowd.selected.filter(n=>[312941944880,312941944881].includes(n.id)).map(n=>[n.id,n.actor.role]).sort())
await outside();await move('w',43);await snap('entered');await verify({0:2100280112})
await buyer();await snap('before');const original=await roles();assert.equal(original.length,2);await press();await snap('fire');await verify({3:45,4:'fire'})
await page.evaluate(()=>walk.chase.place(-2.648,.14))
await move('s',60);await snap('wide')
await move('s',65);await snap('exited');await verify({0:undefined})
await advance(275);await outside();await snap('closed')
await move('w',45);await snap('blocked');await verify({0:undefined,4:'secured'})
await go(498.2,-643.8,-2.57,.06);await snap('front')
await go(501.4,-641.3,-2.82,.08);await snap('side')
await advance(195);await meet();await snap('met');await press();await snap('talk')
await pick('Offer to work');await pick('Accept kit')
await outside();await move('w',43);await snap('allowed');await verify({0:2100280112,4:'helper'})
await work();await snap('work');await press();await snap('measured')
await go(495.4898,-638.4653,-2.648);await move('w',43);await snap('cafe');await verify({0:2100280111,5:1})
await go(500.85665,-632.16613,2.9421);await snap('other')
assert.match((await status())[6],/açaí/)
await boot();await page.evaluate(()=>walk.waterloo.set({minute:1160,sky:'Clear'}))
await work();assert.deepEqual(await roles(),original);await verify({4:'helper',5:1,3:45});await tap();await snap('fitted');await press();await snap('paid')
await press();await verify({3:75,4:'inspection',9:1200})
await page.evaluate(()=>walk.chase.place(-2.648,.14));await move('s',85);await verify({0:undefined})
await advance(180);await snap('reopen')
await buyer();await tap();await snap('sale');assert.deepEqual(await roles(),original);await verify({3:63,4:'open',8:'bowl'})
await boot();await buyer();await verify({3:63,4:'open',8:'bowl'})
await page.addInitScript(()=>{localStorage.clear();localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'});await boot()
await buyer();await tap();await verify({3:45,4:'fire'})
await outside();await advance(580);await meet();await tap();await pick('Offer to work');await pick('Decline')
await snap('declined');await verify({4:'contractor',3:45})
await outside();await advance(550);await buyer();await press();await snap('fallback');await verify({3:33,8:'bowl',4:'open'})
await boot();await buyer();await press()
await go(500.85665,-632.16613,2.9421);await press();await verify({0:2100280111,3:33,8:'bowl'})
await advance(580);await meet();await press();await pick('Offer to work')
await snap('refusal');await verify({3:33,4:'offer',8:'bowl'})
assert.match((await status())[7],/free hands/)
assert.deepEqual(errors,[])
}finally{await browser.close()}
