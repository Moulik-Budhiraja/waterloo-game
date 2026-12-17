import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {stops} from '../src/fleet.ts'
const clean=process.argv.includes('--clean')
const alt=process.argv.includes('--alternate')
const source=process.cwd()
const output=resolve(process.argv[2]||'..')
fs.mkdirSync(output,{recursive:true})
import ts from 'typescript'
const cache=new Map()
function serve(r,path){
 if(path==='/main.js')path='/main.ts'
 if(path.endsWith('.css'))return r.fulfill({path:'src'+path})
 if(!cache.has(path)){
 const data=path.endsWith('.ts')?ts.transpileModule(fs.readFileSync('src'+path,'utf8'),{compilerOptions:{module:99,target:99}}).outputText:fs.readFileSync('node_modules/three'+path,'utf8')
 cache.set(path,data.replace(/import ['"].*?\.css['"];/g,'').replace(/(['"])three\1/g,"'/build/three.module.js'").replaceAll('three/addons/','/examples/jsm/').replaceAll('three/examples/','/examples/'))
 }
 return r.fulfill({contentType:'text/javascript',body:cache.get(path)})
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
const page=await browser.newPage({viewport:clean?{width:390,height:844}:{width:1280,height:800},hasTouch:alt})
page.setDefaultTimeout(120000)
page.on('pageerror',e=>console.log('ERROR',e))
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,260))})
await page.route('**/*',r=>{
 const url=new URL(r.request().url())
 if(url.hostname!=='127.0.0.1')return r.abort()
 const path=url.pathname
 if(path.startsWith('/examples/fonts/'))return r.fulfill({path:'node_modules/three'+path})
 if(/\.(ts|js|css)$/.test(path))return serve(r,path)
 if(path==='/conditions')return r.fulfill({json:{report:{time:Date.now(),wind:4,direction:90,code:0,rate:0,cloud:0,celsius:16}}})
 if(path.endsWith('.woff2')){
   const f=path.slice(8,-6),face=f.slice(0,-4)
   return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+f.slice(-3)+'-normal.woff2'})
 }
 const file=path==='/'?source+'/index.html':source+'/public'+path
 if(!fs.existsSync(file)){console.log('missing',path);return r.abort()}
 return r.fulfill({path:file})
})
const variant=process.argv.includes('--hatch')?'hatch':process.argv.includes('--utility')?'utility':'sedan'
const minute={sedan:760,utility:728,hatch:734}[variant]
await page.addInitScript(minute=>localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute,sky:'Clear'})),minute)
await page.goto('http://127.0.0.1/?qa')
const ready=()=>page.waitForFunction(()=>window.walk,undefined,{timeout:160000})
await ready()
const go=async k=>page.evaluate(async s=>{await walk.go(s[4],s[6],s[3]+Math.PI,.21)},stops[k])
await page.evaluate(()=>{walk.city.state.data.cash=25000;walk.city.state.save()})
await go('plaza')
const shot=async(name,k,u,v,h)=>{
 await page.evaluate(([s,u,v,h])=>{
 const [x,y,z,a]=s,w=walk
 w.freeze();w.update(0,true)
 const c=w.chase.camera
 c.position.set(x+Math.cos(a)*u+Math.sin(a)*v,y+h,z-Math.sin(a)*u+Math.cos(a)*v)
 c.lookAt(x,y+.75,z);c.updateMatrixWorld();w.render()
 },[stops[k],u,v,h])
 await page.waitForTimeout(300)
 await page.screenshot({path:output+'/run-'+name+'.jpg',quality:94})
 await page.evaluate(()=>walk.freeze(false))
}
const info=()=>page.evaluate(()=>[walk.fleet.read().stage,walk.info().x,walk.info().z,document.querySelector('#act').innerText,document.querySelector('#act').hidden,walk.info().blocked])
const check=async(k,solid=true)=>{
 const result=await page.evaluate(([k,s])=>{
  const [x,y,z,a,X,Y,Z]=s,phys=walk.phys
  const blocked=!!phys.vehicles.blocked(x,y+.2,z,.075,1.42)
  const step=k==='shell'||k==='petro'?[Math.sin(a),Math.cos(a)]:[Math.cos(a),-Math.sin(a)]
  const distances=[]
  for(const sign of [-1,1]){
    let u=X,v=Z
    for(let i=0;i<20;i++) [u,v]=phys.move(u,v,Y,sign*.1*step[0],sign*.1*step[1])
    distances.push(Math.hypot(u-X,v-Z))
  }
  return {k,blocked,distances}
 },[k,stops[k]])
 if(solid&&await page.evaluate(()=>walk.fleet.read().location)===k){
 const gaps=await page.evaluate(()=>{
   const car=walk.motors.group.children.find(o=>o.isInstancedMesh&&o.count===1&&!o.name.startsWith('visitor-')&&o.geometry.attributes._wheel)
   const m=car.instanceMatrix.array,p=car.geometry.attributes.position
   const gaps=[Infinity,Infinity,Infinity,Infinity]
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     if(y>.09||Math.abs(x)<.55||Math.abs(z)<1)continue
     const world=j=>x*m[j]+y*m[j+4]+z*m[j+8]+m[j+12]
     const k=Number(x>0)*2+Number(z>0)
     gaps[k]=Math.min(gaps[k],1000*(world(1)-walk.plan.terrain.at(world(0),world(2))))
   }
   return gaps
 })
 console.log(k,'tread clearance mm',gaps)
 assert.ok(gaps.every(mm=>Math.abs(mm)<.05))
 }
 console.log(result)
 assert.equal(result.blocked,solid)
 assert.ok(result.distances.every(v=>v>1.95))
}
const side=async()=>page.evaluate(async s=>walk.go(s[4]+1.65*Math.cos(.5),s[6]-1.65*Math.sin(.5),Math.PI+.5),stops.plaza)
const press=async()=>alt?await page.tap('#act',{timeout:15000}):await page.keyboard.press('e')
const until=async prop=>page.waitForFunction(prop=>walk.fleet.read()[prop],prop,{timeout:22000})
await check('plaza')
if(!alt){
 for(const key of ['a','d']){
   await page.keyboard.down(key)
   await page.waitForFunction(s=>Math.hypot(walk.p.x-s[4],walk.p.z-s[6])>1.96,stops.plaza,{timeout:20000})
   await page.keyboard.up(key)
   console.log('walked',key,await info())
   await go('plaza')
 }
}
await press();await until('asked')
if(alt){
 await side();await press();await until('refused');await go('plaza')
 console.log('refusal',await info())
 await page.screenshot({path:output+'/run-'+'refused.jpg'})
}
await press();await until('offered')
if(!alt&&!clean)await shot('demo','plaza',-1.62,-4.85,1.49)
if(!alt&&!clean)await shot('reverse','plaza',3.4,5,1.6)
for(let i=0;i<12;i++){
 await page.waitForTimeout(520)
 console.log(await info())
 if(i===2){await page.reload();await ready();await go('plaza')}
 if(alt&&i===1){
   await side()
   await page.tap('#act')
   await page.waitForFunction(()=>walk.fleet.read().disputed)
   await go('plaza')
   await page.screenshot({path:output+'/run-'+'dispute.jpg'})
   await page.keyboard.press('e')
   await page.waitForFunction(()=>!walk.fleet.read().disputed)
 }
 if(i===1&&!alt){
   await page.evaluate(()=>{walk.city.state.data.cash=45;walk.city.state.save()})
   await press()
   await page.waitForFunction(()=>document.querySelector('#act').textContent.includes('Insufficient'))
   assert.equal(await page.evaluate(()=>walk.fleet.read().owner),'seller')
   await page.evaluate(()=>{walk.city.state.data.cash=25000;walk.city.state.save()})
 }
 if(i===3&&alt)await side()
 if(i===3)await page.evaluate(()=>{walk.city.state.purchase('coffee');walk.life.product='coffee';walk.life.portions=3})
 if(i===4){
   const pump=alt?'petro':'shell'
   await page.waitForFunction(s=>Math.hypot(walk.p.x-s[4],walk.p.z-s[6])<.25,stops[pump])
   await check(pump)
   if(alt)assert.equal(await page.locator('h1').innerText(),'PETRO-CANADA')
   assert.deepEqual(await page.evaluate(()=>[walk.life.product,walk.life.portions,walk.life.vehicle.read().keys.resident]),['coffee',3,2])
   if(clean){
     await page.setViewportSize({width:1280,height:800})
     await shot('side',pump,4.25,-3.5,.78)
     await page.setViewportSize({width:390,height:844})
   }
   if(!clean)await shot(alt?'petro':'pump',pump,-5,6,2.8)
 }
 const bay=alt?'plaza':'return'
 if(i===6){
   await go('plaza')
   if(!alt)await check('plaza',false)
   await go('return')
   await check('return')
   await go(bay)
   await check(bay)
   if(!clean)await shot(alt?'other':'wide',bay,-6,8,3.5)
 }
 if(i===6&&alt&&!clean){
   const data=await page.evaluate(()=>{
     const mesh=walk.motors.group.children.find(o=>o.name.startsWith('visitor-')&&o.visible)
     const m=mesh.instanceMatrix.array,{position:p,_wheel:w}=mesh.geometry.attributes
     const gap=[Infinity,Infinity,Infinity,Infinity,Infinity]
     for(let i=0;i<p.count;i++){
       const world=j=>p.getX(i)*m[j]+p.getY(i)*m[j+4]+p.getZ(i)*m[j+8]+m[j+12]
       const k=w.getX(i)
       gap[k]=Math.min(gap[k],1000*(world(1)-walk.plan.terrain.at(world(0),world(2))))
     }
     return [mesh.name,gap]
   })
   console.log('visitor body and rubber mm',data)
   assert.equal(data[0],'visitor-'+variant)
   assert.ok(data[1][0]>80&&data[1].slice(1).every(n=>Math.abs(n)<.05))
   const prefix=variant==='sedan'?'':variant+'-'
   await shot(prefix+'visitor','return',-1.29,-4.64,.45)
   await shot(prefix+'front','return',.86,-4.45,.52)
   await shot(prefix+'visitor-back','return',1.58,4.84,.53)
   await shot(prefix+'context','return',-7.4,7.8,3.7)
 }
 if(i===6&&!clean){
   await press();await until('keyInside')
   await go('shell');await go(bay)
   assert.equal(await page.evaluate(()=>walk.fleet.read().missing),false)
   await press();await page.waitForFunction(()=>!walk.fleet.read().keyInside)
   await press();await until('keyInside')
   if(alt){
     await go('shell');await until('missing');await go(bay)
   }else{
     const walkAlong=async(key,condition)=>{
       await page.keyboard.down(key)
       try{await page.waitForFunction(condition,stops[bay],{timeout:15000})}
       finally{await page.keyboard.up(key)}
       console.log('free roam',key,await info())
     }
     await page.evaluate(s=>{
       const w=walk
       const [x,y,z,a]=s,X=x-1.41*Math.cos(a)-2*Math.sin(a),Z=z+1.41*Math.sin(a)-2*Math.cos(a)
       window.obstacle=w.phys.outdoor.line([X,Z],[X+.15,Z],.3,y-.4,y+2)
     },stops[bay])
     await walkAlong('d',s=>walk.p.x<s[4]-14)
     const obstruction=await page.evaluate(s=>{
       const w=walk;w.freeze()
       const wall=window.obstacle
       for(let j=0;j<80;j++)w.update(.1)
       const before=[w.fleet.approach.distance,w.fleet.read().missing,w.fleet.stranger.group.visible]
       for(const row of w.phys.outdoor.grid.cells.values())if(row.includes(wall))row.splice(row.indexOf(wall),1)
       for(let j=0;j<22;j++)w.update(.1)
       return [before,w.fleet.approach.distance,w.fleet.stranger.group.visible]
     },stops[bay])
     console.log('obstruction',obstruction)
     assert.equal(obstruction[0][1],false)
     assert.ok(obstruction[0][0]>0&&obstruction[0][0]<3&&obstruction[0][2])
     assert.ok(obstruction[1]>obstruction[0][0]&&obstruction[2])
     await shot('contact',bay,-2.45,-5,1.7)
     await page.evaluate(()=>walk.freeze(false))
     await page.screenshot({path:output+'/run-'+'away.jpg'})
     await until('missing')
     await walkAlong('a',s=>walk.p.x>s[4]-.55)
     await page.waitForTimeout(350)
     await page.screenshot({path:output+'/run-'+'returned.jpg'})
   }
   await check(bay,false)
   console.log('unattended',await info())
 }
 if(i===6&&clean){
   await page.evaluate(s=>walk.go(s[4]-1.65*Math.cos(.5),s[6]+1.65*Math.sin(.5),Math.PI+.5),stops[bay])
   await page.waitForTimeout(400)
   console.log(await info())
   await page.screenshot({path:output+'/run-'+'clean.jpg'})
   await page.tap('#act',{timeout:4000})
   await page.waitForFunction(()=>walk.fleet.read().stage===11,undefined,{timeout:4000})
   await go(bay)
   i=10
   continue
 }
 if(i===7){await check(bay,false);await shot(alt?'other-missing':'missing',bay,-6,8,3.5)}
 if(i===10)await check(bay)
 await press()
 if(i===3||i===5){
   await page.waitForFunction(()=>walk.fleet.moving)
   console.log('moving',await info())
   await page.evaluate(()=>{
      const w=walk;w.freeze()
      for(let n=0;n<1000&&w.fleet.moving&&(w.fleet.read().stage===3?w.p.z> -762:w.p.z< -340);n++)w.update(.1)
      w.render()
   })
   await page.evaluate(async()=>{const w=walk;await w.terrain.loadStart(w.p.x,w.p.z);w.update(0,true);w.render()})
   await page.screenshot({path:output+'/road'+i+'.jpg'})
   await page.evaluate(()=>{
     const w=walk,c=w.chase.camera
     c.position.set(w.p.x-8,w.p.y+64,w.p.z+4)
     c.lookAt(w.p.x,w.p.y,w.p.z);c.updateMatrixWorld();w.render()
   })
   await page.screenshot({path:output+'/junction'+i+'.jpg'})
   const trace=await page.evaluate(()=>{
     const w=walk;w.freeze()
     const samples=[]
     for(let i=0;i<1400&&w.fleet.moving;i++){
       w.update(.1)
       if(i%100===0)samples.push([w.p.x,w.p.z])
     }
     w.freeze(false);return samples
   })
   console.log('trace',trace)
 }
 await page.waitForFunction(n=>walk.fleet.read().stage===n,i+1,{timeout:15000})
}
await page.waitForTimeout(400)
console.log(await info())
assert.equal(await page.evaluate(()=>walk.fleet.read().cash.resident),clean?2249856:2160856)
}finally{await browser.close()}
