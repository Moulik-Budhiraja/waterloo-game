import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {chrome} from '../tools/things/capture-harness/chrome.mjs'
const executablePath=chromium.executablePath()
const launch=fs.existsSync(executablePath)?{executablePath}:chrome()
const browser=await chromium.launch({...launch,headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
try{
const page=await browser.newPage({hasTouch:true,viewport:{width:1120,height:720}})
page.on('console',msg=>{if(msg.text().startsWith('travel'))console.log(msg.text())})
const errors=[]
page.on('pageerror',e=>errors.push(String(e)))
await page.route('**/*',route=>{
 const path=new URL(route.request().url()).pathname
 const file=(process.env.CYCLE_DIST||'dist')+(path==='/'?'/index.html':path)
 return fs.existsSync(file)?route.fulfill({path:file}):route.fulfill({status:404})
})
// Start on bare ground, whatever fell in this world's forecast.
await page.addInitScript(()=>{localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'})
await page.goto('http://localhost/?qa')
await page.waitForFunction(()=>window.walk,null,{timeout:120000})
await page.evaluate(async()=>{walk.freeze();await walk.go(273.649,-254.881,-2.64)})
await page.keyboard.press('r')
assert.ok(await page.evaluate(()=>walk.city.state.data.cash===45&&!walk.cycles.resident.title&&walk.cycles.message==='Sale declined'))
const aisle=[[273.649,-254.881],[276.531,-249.606],[257.034,-238.955],[254.153,-244.229]]
async function walkAisle(path){
 await page.keyboard.down('w')
 try{
  await page.evaluate(points=>{
   const {p,chase,cycles:c}=walk
   for(const [x,z] of points.slice(1)){
    for(let j=0;j<320&&Math.hypot(x-p.x,z-p.z)>.14;j++){
     chase.yaw=Math.atan2(p.x-x,p.z-z);walk.update(.05)
     if(c.near()<0&&c.message)throw Error(c.message)
    }
    if(Math.hypot(x-p.x,z-p.z)>.2)throw Error('Walk stopped at '+[p.x,p.z,x,z])
   }
  },path)
 }finally{await page.keyboard.up('w')}
 await page.evaluate(()=>{for(let j=0;j<6;j++)walk.update(.05)})
 console.log('walk',await page.evaluate(()=>walk.cycles.panel.textContent))
}
await walkAisle(aisle)
assert.ok(await page.evaluate(()=>walk.cycles.panel.textContent.startsWith('R · Rent')))
await page.keyboard.press('r');await page.keyboard.press('r')
await page.evaluate(()=>walk.update(.05))
assert.ok(await page.evaluate(()=>walk.cycles.panel.textContent.startsWith('R · Mount')))
await page.keyboard.press('f')
assert.ok(await page.evaluate(()=>walk.cycles.message.startsWith('Returned')))
await walkAisle([...aisle].reverse())
assert.ok(await page.evaluate(()=>walk.cycles.panel.textContent.startsWith('R · Buy')))
await page.evaluate(()=>{walk.city.state.money.adjust(6000*100);walk.cycles.save()})
await page.reload()
await page.waitForFunction(()=>window.walk,null,{timeout:120000})
await page.evaluate(async()=>{walk.freeze();walk.waterloo.set({minute:780,sky:"Clear"});await walk.go(254.153,-244.229,-2.64)})
await (await import("./cycle-contact.mjs")).contact(page)
async function photo(name,yaw,arm,pitch=.18){
 await page.evaluate(([yaw,arm,pitch])=>{const w=walk;w.chase.distance=arm;w.chase.place(yaw,pitch);w.update(0,true)
 if(arm>10){
  const camera=w.chase.camera
  camera.position.set(w.p.x,w.p.y+74,w.p.z+5)
  camera.lookAt(w.p.x,w.p.y,w.p.z);camera.updateMatrixWorld()
 }
 w.render()},[yaw,arm,pitch])
 await page.screenshot({path:(process.env.CYCLE_OUT||'.')+'/'+name+'.jpg',quality:91})
}
const key=async(k='r')=>{await page.keyboard.press(k);await page.evaluate(()=>walk.update(0,true))}
const tap=async(extra=false)=>{const [x,y]=await page.evaluate(e=>{let b=(e?walk.cycles.extra:walk.cycles.panel).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]},extra);await page.touchscreen.tap(x,y);await page.evaluate(()=>walk.update(0,true))}
const state=()=>page.evaluate(()=>{let c=walk.cycles;return [c.active,c.resident.cents,c.fuel,c.passenger,c.distance,c.message,c.leg,c.helmet,walk.p.x,walk.p.z]})
const check=async (fn)=>assert.ok(await page.evaluate(fn),fn.toString())
const survey=JSON.parse(fs.readFileSync('tools/world/findings/fix-system-cycles-play-1/walking.json','utf8'))
// Approach the relocated cycle stalls along the open aisle.
survey.walking.walkToBike.path=[[265,-240],[262,-241],[257.034,-238.955],[254.153,-244.229]]
survey.walking.walkToSeller.path=[[255.908,-245.188],[258.79,-239.914],[276.531,-249.606],[273.649,-254.881]]
const walks=async names=>{
 for(const name of names){
  const path=survey.walking[name].path
  for(const order of [path,[...path].reverse()]){
   const blocked=await page.evaluate(pts=>{
    const phys=walk.phys
    for(let i=1;i<pts.length;i++){
     const [x,z]=pts[i-1],[u,v]=pts[i],n=Math.ceil(Math.hypot(u-x,v-z)/.08)
     for(let k=0;k<=n;k++){
      const a=x+(u-x)*k/n,b=z+(v-z)*k/n
      if(phys.blocked(a,phys.height(a,b)+.04,b,.30,1.74))return [a,b]
     }
    }
   },order)
   assert.equal(!!blocked,name==='blockedShortcut',name+JSON.stringify(blocked))
  }
 }
}
await walks(['walkToBike','walkToSeller','blockedShortcut'])
await page.evaluate(()=>{const c=walk.cycles;window.originalPeople=c.people;c.people=()=>[{x:255.031,y:walk.p.y,z:-244.709}]})
await key()
await check(()=>!walk.cycles.resident.lease&&walk.cycles.resident.cents===600000)
await page.evaluate(()=>{walk.cycles.people=window.originalPeople})
await key()
for(let j=0;j<20&&!await page.evaluate(()=>walk.cycles.resident.lease);j++){
 await page.evaluate(()=>{for(let k=0;k<8;k++)walk.update(.08)})
 await key()
}
await tap();await key();console.log('bike',await state())
await check(()=>walk.cycles.active===0&&walk.avatar.model.visible&&walk.avatar.group.visible&&walk.avatar.bones.Head.getObjectByName('PlayerHelmet').visible)
await check(()=>walk.cycles.root.getObjectByName('PedalRight').parent.name==='bike')
await page.keyboard.down('w')
await page.evaluate(()=>{for(let i=0;i<15;i++)walk.update(.08)})
await page.keyboard.up('w')
await check(()=>walk.cycles.distance>1)
await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
await check(()=>walk.cycles.speed>0)
await page.evaluate(()=>{for(let i=0;i<10;i++)walk.update(.08)})
await check(()=>walk.cycles.speed===0)
await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
await key()
await check(()=>!walk.cycles.mounted&&walk.cycles.resident.lease)
await key();await key()
// Follow the aisle out and make a three-arc turn back onto the same line.
// Each change of lock includes the 15 tick ramp through centre.
async function returnBike(){
 const cdp=await page.context().newCDPSession(page)
 const pt=await page.evaluate(()=>{const r=document.querySelector('#stick').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.14}})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]})
 await page.evaluate(()=>{for(let i=0;i<11;i++)walk.update(.08)})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await check(()=>walk.cycles.speed>1)
 await photo('bike',.56,4.2,.2)
 await page.keyboard.down('w')
 for(const [key,metres] of [['a',2.10],['d',10.45],['a',2.10],['',12]]){
  if(key)await page.keyboard.down(key)
  const result=await page.evaluate(([key,metres])=>{
   const c=walk.cycles
   let rail=Infinity
   const start=c.distance
   for(let i=0;i<2400&&c.distance-start<metres;){
    const left=c.vehicles[0].at.distanceTo({x:255.031,y:-244.709})
    if(!key&&left<=Math.max(.15,c.speed**2/12.24))break
    const n=key&&metres-(c.distance-start)>.2?8:1
    walk.update(n/120);i+=n
    if(!c.speed)throw Error('Blocked on '+key+' at '+c.vehicles[0].at.toArray())
    for(const {path} of walk.transit.trains){
     const q=path.sample(path.nearest(walk.p.x,walk.p.z))
     rail=Math.min(rail,Math.hypot(q.x-walk.p.x,q.z-walk.p.z))
    }
   }
   return [rail,c.vehicles[0].at.toArray()]
  },[key,metres])
  assert(result[0]>60)
  if(key)await page.keyboard.up(key)
 }
 await page.keyboard.up('w');await page.keyboard.down('s')
 await page.evaluate(()=>{for(let i=0;i<10;i++)walk.update(.08)})
 await page.keyboard.up('s')
 await check(()=>walk.cycles.arrived)
 await page.evaluate(()=>{walk.cycles.resident.started=walk.p.elapsed-270})
}
await returnBike()
async function followRoute({leg,grade}){
 const {cycles:c,p}=walk
 let waiting=0,clearance=Infinity,start=performance.now()
 for(let j=0;j<(grade?4500:6000)&&!c.arrived;j++){
  if(grade&&j%250===0)console.log("travel",j,c.distance,c.message)
  // Crossing a streaming boundary can pause the entire simulation.
  // Give the load a turn and count only steps that actually ran.
  const previous=p.elapsed
  walk.update(.1)
  if(previous===p.elapsed){
   const deadline=performance.now()+15000
   while(previous===p.elapsed){
    if(performance.now()>deadline)throw Error('Ride stalled at '+[p.x,p.z,c.segment])
    await new Promise(requestAnimationFrame)
    walk.update(.1)
   }
  }
  for(const {path} of walk.transit.trains){
   const q=path.sample(path.nearest(p.x,p.z))
   clearance=Math.min(clearance,Math.hypot(q.x-p.x,q.z-p.z))
  }
  if(grade&&Math.hypot(p.x-(leg?345:382),p.z+(leg?292.74:544.72))<.65){
   await walk.terrain.loadStart(p.x,p.z)
   return [p.x,p.z,c.vehicles[leg].yaw,clearance]
  }
  if(!grade&&c.message==='Yield'){
   if(++waiting>300)break
  }else waiting=0
  if(performance.now()-start>=100){
   await new Promise(resolve=>setTimeout(resolve,0))
   start=performance.now()
  }
 }
 if(grade)throw Error('Missed the grade on leg '+leg)
 if(clearance<60)throw Error('Check rail approach '+clearance)
 return {segment:c.segment,elapsed:p.elapsed,clearance}
}
async function ride(){
 await page.keyboard.down('w')
 const leg=await page.evaluate(()=>walk.cycles.active?walk.cycles.leg:0)
 if(leg!==2){
  const found=await page.evaluate(followRoute,{leg,grade:true})
  console.log('grade',found)
  assert.ok(found&&found[3]>60)
  await photo(leg?'demo':'bikeGrade',found[2]+Math.PI/2,3.55,.16)
  await photo(leg?'wide':'bikeWide',found[2]-.75,7,.25)
 }
 console.log(await page.evaluate(followRoute,{leg,grade:false}),await state())
 await page.keyboard.up('w')
}
await check(()=>walk.cycles.arrived)
await key()
await check(()=>!walk.cycles.mounted)
await key('f')
await check(()=>!walk.cycles.resident.lease&&walk.cycles.available)
const paid=(await state())[1]
assert.equal(paid,599725)
await key('f');assert.equal((await state())[1],paid)
await page.evaluate(()=>walk.go(273.649,-254.881,-2.64))
await key('f')
await check(()=>!walk.cycles.resident.title&&walk.cycles.message==='Sale declined')
await tap()
await page.evaluate(()=>walk.update(.18))
await key()
await check(()=>!walk.cycles.buying&&!walk.cycles.resident.title&&walk.cycles.resident.cents===599725)
await tap()
await page.evaluate(()=>{for(let j=0;j<7;j++)walk.update(.08)})
console.log('sale',await state())
await check(()=>walk.cycles.resident.title&&walk.cycles.resident.cents===49725&&walk.city.state.data.keys.filter(k=>k==='plaza-motorcycle').length===1)
await check(()=>{
 const {cycles:c,avatar:a}=walk
 return c.key.visible&&a.bones.HandR.localToWorld(c.key.position.clone().set(0,-.09,0)).distanceTo(c.key.position)<.001&&c.key.position.distanceTo(c.keyPoint())<.045
})
await photo('contact',.25,2.7,.24)
await page.evaluate(()=>walk.update(.26))
await check(()=>{
 const {cycles:c,avatar:a}=walk
 return c.key.visible&&c.key.position.distanceTo(c.keyPoint())>.15&&a.bones.HandR.localToWorld(c.key.position.clone().set(0,-.09,0)).distanceTo(c.key.position)<.001
})
await photo('transfer',.25,2.7,.24)
await page.evaluate(()=>{for(let j=0;j<7;j++)walk.update(.08)})
await key()
const sameRider=()=>check(()=>walk.avatar.group.visible&&walk.avatar.model.visible&&walk.avatar.bones.Head.getObjectByName('PlayerHelmet').visible&&!walk.cycles.root.getObjectByName('motoDriver'))
console.log('avatar',await page.evaluate(()=>[walk.avatar.group.visible,walk.avatar.model.visible,walk.cycles.helmet,walk.chase.arm]));await sameRider()
await photo('foot',.15,4.9,.24)
await tap()
console.log('avatar',await page.evaluate(()=>[walk.avatar.group.visible,walk.avatar.model.visible,walk.cycles.helmet,walk.chase.arm]));await sameRider()
await photo('mounted',.15,4.9,.24)
async function turn(k){
 await page.keyboard.down(k);await page.keyboard.down('w')
 await page.evaluate(()=>{for(let j=0;j<5;j++)walk.update(.08)})
 await page.keyboard.up(k);await page.keyboard.up('w')
 return page.evaluate(()=>[walk.cycles.lateral,walk.cycles.speed,walk.p.x,walk.p.z])
}
const solo=await turn('a')
await key();await key();await key();await key()
await key('f')
await check(()=>walk.cycles.met&&!walk.cycles.passenger)
const tick=async n=>page.evaluate(n=>{for(let j=0;j<n;j++)walk.update(.08)},n)
await key('f')
await check(()=>walk.cycles.offered&&!walk.cycles.passenger)
await key()
await check(()=>!walk.cycles.offered&&walk.cycles.message.includes('without')&&walk.cycles.resident.inventory.spare)
await key('f');await tap(true);await tick(4)
await check(()=>walk.cycles.exchange>0&&walk.cycles.resident.inventory.spare&&!walk.cycles.hasHelmet)
await key()
await check(()=>!walk.cycles.exchange&&walk.cycles.resident.inventory.spare)
await key('f');await tick(8)
await check(()=>walk.cycles.hasHelmet&&!walk.cycles.resident.inventory.spare&&!walk.cycles.passenger)
await check(()=>{
 const root=walk.cycles.root
 root.updateMatrixWorld(true)
 const pos=name=>{const obj=root.getObjectByName(name);return obj.getWorldPosition(obj.position.clone())}
 const helmet=root.getObjectByName('WaitingHelmet').children[0]
 const centre=helmet.getWorldPosition(helmet.position.clone())
 const palm=walk.avatar.bones.HandL.localToWorld(centre.clone().set(0,-.09,0))
 console.log('travel hand contact',palm.distanceTo(centre))
 return Math.abs(palm.distanceTo(centre)-.14)<.012&&['RiderPalm','WaitPalmR'].every(name=>Math.abs(pos(name).distanceTo(centre)-.14)<.005)
})
await photo('handoff',.35,3.35,.18)
await tick(11)
await check(()=>!walk.cycles.transition&&!walk.cycles.passenger&&walk.cycles.root.getObjectByName('WaitingHelmet').visible)
await key('f');await tick(4)
await check(()=>walk.cycles.transition>0&&!walk.cycles.passenger)
await tap()
await check(()=>!walk.cycles.transition&&!walk.cycles.passenger&&walk.cycles.hasHelmet)
await tap(true);await tick(6)
await photo('boarding',.35,4.6,.24)
await tick(7)
await check(()=>walk.cycles.passenger&&!walk.cycles.resident.inventory.spare)
const paired=await turn('d')
console.log({solo,paired})
assert.ok(solo[0]<0&&paired[0]>0&&solo[1]>paired[1]&&paired[1]>0)
await page.keyboard.down('w')
await page.evaluate(()=>{for(let i=0;i<50;i++)walk.update(.08)})
await page.keyboard.up('w')
await key('f');await key('f')
await check(()=>walk.cycles.passenger&&walk.cycles.message==='Stop at the bay')
await photo('plaza',.35,4.2,.24)
await photo('reverse',-2.85,7,.34)
await ride()
await check(()=>walk.cycles.arrived&&walk.cycles.passenger)
await key();await check(()=>walk.cycles.mounted)
await key('f')
await check(()=>walk.cycles.mounted&&!walk.cycles.passenger&&walk.cycles.guest===2)
await page.evaluate(()=>{for(let j=0;j<12;j++)walk.update(.08)})
await photo('dropoff',1.3,5,.24)
await key()
await check(()=>walk.cycles.leg===2&&!walk.cycles.mounted)
await page.evaluate(async()=>{await walk.go(265,-240,0);await walk.go(203.266,-774.187,1)})
await check(()=>walk.cycles.resident.title&&walk.cycles.near()===1)
await walks(['walkAroundFuelBike'])
await photo('pump',1.5,5,.24)
await page.evaluate(()=>walk.cycles.resident.licensed=false)
await key()
await check(()=>!walk.cycles.mounted&&!walk.cycles.helmet)
await page.evaluate(()=>walk.cycles.resident.licensed=true)
const before=await state()
await key('f');await photo('take',1.2,3.3,.35);await tap(true)
assert.equal((await state())[2],before[2])
await key('f')
await page.evaluate(()=>{for(let j=0;j<20;j++)walk.update(.08)})
await photo('dispense',1.2,3.3,.35)
await check(()=>walk.cycles.delivered>700&&walk.cycles.delivered<900)
await page.evaluate(()=>{for(let j=0;j<35;j++)walk.update(.08)})
await check(()=>walk.cycles.nozzle===4);await tap(true);console.log('fuel',await state())
assert.equal((await state())[1],before[1]-320)
assert.ok(Math.abs((await state())[2]-before[2]-2)<.00001)
async function reload(){
 const old=await state()
 await page.reload();await page.waitForFunction(()=>window.walk,null,{timeout:120000})
 await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:780,sky:'Clear'})})
 await check(()=>walk.cycles.resident.title&&walk.cycles.resident.inventory.keys&&walk.city.state.data.keys.includes('plaza-motorcycle'))
 await check(()=>walk.cycles.hasHelmet&&!walk.cycles.resident.inventory.spare&&walk.cycles.guest===2&&walk.city.state.data.keys.filter(k=>k==='plaza-motorcycle').length===1)
 const now=await state();console.log('reload',now)
 for(const n of [1,2,6])assert.equal(now[n],old[n])
}
await reload()
await page.evaluate(()=>walk.go(203.266,-774.187,1))
await key('f');await tap(true);await key('f');await tick(15)
await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
const partial=await state()
await tick(10)
assert.equal((await state())[2],partial[2])
assert.equal(partial[1],before[1]-416)
assert.ok(Math.abs(partial[2]-before[2]-2.6)<.00001)
await key('f')
await reload()
await page.evaluate(()=>walk.go(203.266,-774.187,1))
await key();await key();await ride()
await check(()=>walk.cycles.arrived)
await key();await reload()
await check(()=>walk.cycles.leg===1&&!walk.cycles.mounted&&walk.cycles.resident.title)
for(const [name,x,z,yaw,arm,pitch] of [
 ['junction',408.61,-328.84,-.49,17,.99],
 ['phillip-north',410.769,-336.059,.49,3,.12],
 ['phillip-south',410.769,-336.059,.49-Math.PI,3,.12],
 ['columbia',169,-767,.49,18,.95],
 ['nextNorth',157.37,-801.96,.49,3,.12],
 ['nextSouth',175.24,-752.83,.49-Math.PI,3,.12]
]){
 await page.evaluate(([x,z,yaw])=>walk.go(x,z,yaw),[x,z,yaw])
 await photo(name,yaw,arm,pitch)
}
await page.setViewportSize({width:390,height:844})
await page.evaluate(()=>walk.go(273.649,-254.881,.6))
await photo('mobile',.6,5,.22)
await check(()=>walk.cycles.resident.title&&walk.cycles.near()===1)

await key('p')
await check(()=>walk.city.open)
await key('p')
await check(()=>!walk.city.open)
assert.deepEqual(errors,[])
console.log("PASS")
}finally{await browser.close()}
