import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
import {chromium} from 'playwright-core'
import {stripTypeScriptTypes} from 'node:module'
import fs from 'node:fs'

fs.mkdirSync('../check19',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1200,height:770},hasTouch:true})
page.on('pageerror',e=>console.log('ERROR',e.message,e.stack))
page.on('console',m=>{if(['error','warning','log'].includes(m.type()))console.log(m.text().slice(0,220))})
await page.route('**/*',async r=>{
 const name=new URL(r.request().url()).pathname.slice(1)||'index.html'
 if(name==='index.html')return r.fulfill({contentType:'text/html',body:fs.readFileSync(name,'utf8').replace('<head>','<head><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/":"/node_modules/three/","three/addons/":"/node_modules/three/examples/jsm/"}}</script>')})
 if(name==='main.js'||name.endsWith('.ts')){
   const raw=(isCatalog(name)?catalogSource():fs.readFileSync('src/'+(name==='main.js'?'main.ts':name),'utf8')).replace(/^import .*\.css.*$/gm,'')
   return r.fulfill({contentType:'text/javascript',body:stripTypeScriptTypes(raw,{mode:'transform'})})
 }
 if(name==='main.css')return r.fulfill({contentType:'text/css',body:['main','conditions'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n')})
 const file=['public/'+name,name,'node_modules/@fontsource/'+(name.includes('barlow')?'barlow-condensed':'inter')+'/files/'+name.slice(7).replace(/-(\d+).woff2/,'-latin-$1-normal.woff2')].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile())
 if(name==='conditions')return r.fulfill({json:{report:null}});if(file)await r.fulfill({path:file});else await r.abort()
})
const {default:assert}=await import('node:assert/strict')
const touch=process.argv.includes('--touch'),hold=process.argv.includes('--hold'),prefix=(touch?'touch':'keys')+(hold?'held':'early')
const ready=()=>page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:120000})
const shot=async n=>{await page.waitForTimeout(250);await page.screenshot({path:'../check19/'+prefix+n+'.jpg',quality:95})}
const state=()=>page.evaluate(()=>walk.city.state.data)
const press=async keys=>{for(const k of keys){
 if(touch)await page.getByRole('button',{name:new RegExp('^'+k.toUpperCase()+' ')}).tap({timeout:4000})
 else await page.keyboard.press(k)
 if(k==='b'||k==='f')await page.evaluate(()=>{
  const {run,update,render}=walk
  for(let i=0;i<220&&run.s.crossing&&run.s.crossing.phase!=='contact';i++)update(.08)
  render()
 })
}}
const unsafe=async()=>{
 const url=page.url()
 const leave=page.getByRole('button',{name:/^L  *Leave/})
 assert.ok(await leave.isDisabled())
 const box=await leave.boundingBox()
 await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 await page.keyboard.press('l')
 await page.waitForTimeout(100)
 assert.equal(page.url(),url)
 assert.ok((await state()).keys.includes('cab key'))
}
const reload=async()=>{await page.reload();await ready()}
const trace=async()=>console.log('contact',await page.evaluate(async()=>{
 const T=await import('three')
 const {run,site,terrain}=walk,coach=run.coach
 coach.updateMatrixWorld(true)
 const mesh=coach.getObjectByName('Ramp').children[0],pos=mesh.geometry.attributes.position
 const result=[]
 for(let i=0;i<pos.count;i++){
  const p=mesh.localToWorld(new T.Vector3().fromBufferAttribute(pos,i)),q=coach.worldToLocal(p.clone())
  if(q.z<2.45)continue
  const hit=new T.Raycaster(p.clone().add(new T.Vector3(0,.1,0)),new T.Vector3(0,-1,0),0,.4).intersectObjects([site.group,terrain.group],true)[0]
  result.push([q.x,q.y,p.y-hit.point.y])
 }
 const top=result.filter(a=>Math.abs(a[2])<.00001)
 if(new Set(top.map(a=>a[0])).size!==2)throw Error('lip above or below pavement')
 return result.sort((a,b)=>b[2]-a[2]).slice(0,6)
}))
const wheels=async()=>console.log('wheel sweep',await page.evaluate(async()=>{
 const T=await import('three')
 const {run,site,terrain}=walk,{coach,chair,s}=run
 const ramp=coach.getObjectByName('Ramp')
 const saved=s.crossing.f,out=s.crossing.out
 let worst=0,count=0
 for(let j=0;j<=26;j++){
  const t=Math.max(.00001,(out?26-j:j)*.01)
  s.crossing.f=out?1-t:t
  run.tick(0)
  coach.updateMatrixWorld(true)
  for(const wheel of chair.children.filter(o=>/^(Rear|Front)/.test(o.name))){
   const tire=wheel.children.find(o=>o.name.startsWith('Torus'))||wheel.children[0]
   const p=tire.getWorldPosition(new T.Vector3())
   const q=coach.worldToLocal(p.clone())
   const bottom=p.y-(wheel.name.startsWith('Rear')?.30:.083)
   const ray=new T.Raycaster(p,new T.Vector3(0,-1,0),0,.6)
   if(j===0)console.log(wheel.name,tire.name,JSON.stringify(q))
   const floor=q.z>=2.46?ray.intersectObjects([site.group,terrain.group],true)[0].point.y:
     q.z<=1.24?coach.position.y+.259:ray.intersectObject(ramp.children[0])[0]?.point.y??(()=>{throw Error(JSON.stringify({j,q,w:wheel.name,t:tire.name}))})()
   worst=Math.max(worst,Math.abs(bottom-floor));count++
  }
 }
 s.crossing.f=saved;run.tick(0)
 if(count!==108||worst>.002)throw Error(JSON.stringify({count,worst}))
 return {out,count,worst}
}))
await page.goto('http://localhost/?qa#platform5')
await ready()
assert.equal((await state()).busDuty,undefined)
if(hold){
 for(const [x,z,yaw,key] of [[166,-489.84,2.06,'w'],[161,-487.2,-1.08,'w']]){
  await page.evaluate(async a=>walk.go(...a),[x,z,yaw])
  await page.keyboard.down(key)
  await page.evaluate(()=>{for(let i=0;i<33;i++)walk.update(.06);walk.render()})
  await page.keyboard.up(key)
  console.log('walk',await page.evaluate(()=>[walk.p.x,walk.p.z]))
  await shot(x===166?'east':'west')
  assert.equal(await page.getByText(/Sign on/).count(),0)
  assert.ok(!(await state()).keys.includes('cab key'))
 }
 await page.evaluate(()=>walk.go(162.86,-488.18,0))
}
await shot('walk')
await press('j')
assert.equal((await state()).busDuty,undefined)
await press('j')
await page.waitForURL(/shift=1/)
await ready()
await press('g')
assert.equal((await state()).busDuty.driving,false)
if(hold){
 await press('l')
 await page.waitForURL(url=>!url.searchParams.has('shift'));await ready()
 assert.ok((await state()).keys.includes('cab key'))
 await press('j');await page.waitForURL(/shift=1/);await ready()
}
await press('otafbta')
assert.equal((await state()).busDuty.residents[1].accepted,false)
await press('ra')
await shot('close')
await press('v');await shot('wide');await press('vv')
if(!touch)await press('b')
assert.equal((await state()).busDuty.residents[1].paid,0)
await trace()
if(!hold)await page.evaluate(()=>{walk.run.s.reader=false})
if(touch)await page.getByRole('button',{name:/^F /}).tap();else await page.keyboard.press('f')
await unsafe()
assert.equal((await state()).busDuty.residents[1].paid,0)
await page.evaluate(()=>{while(walk.run.s.crossing.f<.13)walk.update(.01);walk.render()})
await page.screenshot({path:'../check19/'+prefix+'ramp.jpg'})
if(hold&&!touch)await reload()
await page.evaluate(()=>{for(let i=0;i<90;i++)walk.update(.08);walk.render()})
if(hold&&!touch)await reload()
if(!hold){
 assert.equal((await state()).busDuty.residents[1].paid,0)
 await press('cf')
}
await wheels();await shot('transfer')
assert.equal((await state()).busDuty.residents[1].paid,300)
await press('b')
await shot('bay')
await press('rta')
if(!hold&&!touch){
 await page.keyboard.press('f')
 assert.equal((await state()).busDuty.residents[2].paid,0)
 await reload()
 await page.waitForFunction(()=>walk.run.s.crossing.phase==='contact')
}else await press('f')
await shot('cash')
if(hold&&touch)await reload()
assert.equal((await state()).busDuty.residents[2].paid,400)
await press('b')
assert.equal((await state()).busDuty.residents[1].paid,300)
if(hold)await press('htafb')
await press('og')
await unsafe()
await press('g')
await unsafe()
if(hold){
 const saved=(await state()).busDuty.progress
 await reload()
 assert.equal((await state()).busDuty.progress,saved)
 await unsafe()
}
await press('g')
for(const [i,keys] of ['otafbog','obcog',hold?'obog':'g','orbrog','obog','g','obog'].entries()){
 const result=await page.evaluate(()=>{
  const {run,update,traffic,crowd}=walk,s=run.s
  let min=1e6,rail=[],frames={}
  for(let j=0;j<750&&s.driving;j++){
   update(.08)
   const {x,z,dx,dz}=traffic.bus
   const u=(x-65.175)*Math.cos(.48830654)-(z+438.66)*Math.sin(.48830654)
   const v=(x-65.175)*Math.sin(.48830654)+(z+438.66)*Math.cos(.48830654)
   if(Math.abs(u+42)<6&&Math.abs(v-11)<6)rail.push(run.coach.position.y-5.855-.0022*(v-11))
   if(s.stop===0||s.stop===6){
    const capture=Math.abs(u+42)<2&&Math.abs(v-11)<6?'rails':Math.abs(x-13)<4&&Math.abs(z+383)<9?'ring':null
    if(capture&&!frames[capture]){
     walk.render()
     frames[capture]=walk.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
    }
   }
   for(const r of crowd.selected){
    if(!r.route||Math.abs(r.y-run.coach.position.y)>2.5)continue
    const l=(r.x-x)*dx+(r.z-z)*dz,w=(r.z-z)*dx-(r.x-x)*dz
    min=Math.min(min,Math.hypot(Math.max(Math.abs(l)-6.1,0),Math.max(Math.abs(w)-1.39,0))-.35)
   }
  }
  walk.render()
  return [s.stop,s.seconds,min,s.progress,s.residents[3].plan,rail,frames]
 })
 for(const [key,data] of Object.entries(result.pop()))fs.writeFileSync('../check19/'+prefix+key+i+'.jpg',Buffer.from(data,'base64'))
 console.log(result)
 await shot('stop'+i)
 assert.equal(result[0],i+1)
 assert.ok(result[2]>=0)
 if(i===0||i===6)assert.ok(result[5].length&&result[5].every(y=>Math.abs(y-.004)<.001))
 if(i===3){await press('or');await trace();await shot('alight')
 if(touch)await page.getByRole('button',{name:/^B /}).tap();else await page.keyboard.press('b')
 await wheels()
 await page.evaluate(()=>{for(let j=0;j<40;j++)walk.update(.08)})
 await press('rog')}
 else await press(keys)
}
const data=await state()
assert.equal(data.cash,52.86)
assert.deepEqual(data.busDuty.residents.map(r=>r.paid),[0,300,400,0,0])
assert.equal(data.busDuty.residents[3].status,hold?'arrived':'4221518')
assert.equal(data.busDuty.owner,'relief')
console.log(data.cash,data.busDuty.owner)
if(hold)await reload()
await page.keyboard.press('g')
await press('l');await page.waitForURL(url=>!url.searchParams.has('shift'));await ready()
assert.equal((await state()).cash,52.86)
assert.ok(!(await state()).keys.includes('cab key'))
}finally{await browser.close()}
