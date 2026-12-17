import {chromium} from 'playwright-core'
import {stripTypeScriptTypes} from 'node:module'
import fs from 'node:fs'

fs.mkdirSync('../repair',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1200,height:770},hasTouch:true})
page.on('pageerror',e=>console.log('ERROR',e.message,e.stack))
page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,220))})
await page.route('**/*',async r=>{
 const name=new URL(r.request().url()).pathname.slice(1)||'index.html'
 if(name==='index.html')return r.fulfill({contentType:'text/html',body:fs.readFileSync(name,'utf8').replace('<head>','<head><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/":"/node_modules/three/","three/addons/":"/node_modules/three/examples/jsm/"}}</script>')})
 if(name==='main.js'||name.endsWith('.ts')){
   const raw=fs.readFileSync('src/'+(name==='main.js'?'main.ts':name),'utf8').replace(/^import .*\.css.*$/gm,'')
   return r.fulfill({contentType:'text/javascript',body:stripTypeScriptTypes(raw,{mode:'transform'})})
 }
 if(name==='main.css')return r.fulfill({contentType:'text/css',body:['main','conditions'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n')})
 const file=['public/'+name,name,'node_modules/@fontsource/'+(name.includes('barlow')?'barlow-condensed':'inter')+'/files/'+name.slice(7).replace(/-(\d+).woff2/,'-latin-$1-normal.woff2')].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile())
 if(name==='conditions')return r.fulfill({json:{report:null}});if(file)await r.fulfill({path:file});else await r.abort()
})
const {default:assert}=await import('node:assert/strict')
const touch=process.argv.includes('--touch'),prefix=touch?'touch':'held'
const ready=()=>page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:120000})
const shot=async n=>{await page.waitForTimeout(250);await page.screenshot({path:'../repair/'+prefix+n+'.jpg',quality:95})}
const state=()=>page.evaluate(()=>walk.city.state.data)
const press=async keys=>{for(const k of keys){
 if(touch)await page.getByRole('button',{name:new RegExp('^'+k.toUpperCase()+' ')}).tap({timeout:4000})
 else await page.keyboard.press(k)
 if(k==='b')await page.waitForFunction(()=>!walk.run.s.crossing)
}}
await page.goto('http://localhost/?qa#platform5')
await ready()
assert.equal((await state()).busDuty,undefined)
await shot('walk')
await press('j')
await page.waitForURL(/shift=1/)
await ready()
await press('g')
assert.equal((await state()).busDuty.driving,false)
await press('otafbta')
assert.equal((await state()).busDuty.residents[1].accepted,false)
await press('ra')
await shot('close')
await press('v');await shot('wide');await press('vv')
if(!touch)await press('b')
assert.equal((await state()).busDuty.residents[1].paid,0)
await press('f')
await shot('transfer')
if(!touch){
 await page.keyboard.press('b')
 await page.waitForFunction(()=>walk.run.s.crossing?.f>.08)
 await shot('ramp')
}
await page.reload();await ready()
if(touch)await press('b')
else await page.waitForFunction(()=>!walk.run.s.crossing)
await shot('bay');await press('rtafb')
assert.equal((await state()).busDuty.residents[1].paid,300)
if(!touch)await press('htafb')
await press('og')
await page.waitForTimeout(360)
await press('g')
await page.reload();await ready()
assert.equal((await state()).busDuty.rolling,false)
await press('g')
for(const [i,keys] of ['otafbog','obcog',touch?'g':'obog','orbrog','obog','g','obog'].entries()){
 const result=await page.evaluate(()=>{
  const {run,update,traffic,crowd}=walk,s=run.s
  let min=1e6,rail=[]
  for(let j=0;j<750&&s.driving;j++){
   update(.08)
   const {x,z,dx,dz}=traffic.bus
   const u=(x-65.175)*Math.cos(.48830654)-(z+438.66)*Math.sin(.48830654)
   const v=(x-65.175)*Math.sin(.48830654)+(z+438.66)*Math.cos(.48830654)
   if(Math.abs(u+42)<6&&Math.abs(v-11)<6)rail.push(run.coach.position.y-5.855-.0022*(v-11))
   for(const r of crowd.selected){
    if(!r.route||Math.abs(r.y-run.coach.position.y)>2.5)continue
    const l=(r.x-x)*dx+(r.z-z)*dz,w=(r.z-z)*dx-(r.x-x)*dz
    min=Math.min(min,Math.hypot(Math.max(Math.abs(l)-6.1,0),Math.max(Math.abs(w)-1.39,0))-.35)
   }
  }
  walk.render()
  return [s.stop,s.seconds,min,s.progress,s.residents[3].plan,rail]
 })
 console.log(result)
 await shot('stop'+i)
 assert.equal(result[0],i+1)
 assert.ok(result[2]>=0)
 if(i===0||i===6)assert.ok(result[5].length&&result[5].every(y=>Math.abs(y-.004)<.001))
 await press(keys)
}
const data=await state()
assert.equal(data.cash,52.86)
assert.equal(data.busDuty.owner,'relief')
await press('l')
await page.waitForURL(url=>!url.searchParams.has('shift')&&url.hash==='#platform5')
await ready()
const returned=await state()
assert.equal(returned.cash,52.86)
assert.equal(returned.keys.includes('cab key'),false)
assert.equal(returned.busDuty.owner,'relief')
assert.equal(returned.busDuty.residents[3].status,touch?'4221518':'arrived')
console.log(returned.cash,returned.busDuty.residents[3].plan)
await shot('return')
for(const [n,x,z,yaw] of [['east',160,-487,-2.06],['west',166,-491,1.08],['rails',29,-414,1.08],['ring',13,-399,-2.06]]){
 await page.evaluate(async xyz=>walk.go(...xyz),[x,z,yaw,.1])
 await page.keyboard.down('w');await page.waitForTimeout(550);await page.keyboard.up('w')
 await shot(n)
}
}finally{await browser.close()}
