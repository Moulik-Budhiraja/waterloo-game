import {catalogPlugin} from '../tools/things/feature-modules/catalog.mjs'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
// Run from the project root with a separate evidence directory.
const output=resolve(process.argv[2])
import assert from 'node:assert/strict'

await build({plugins:[catalogPlugin()],preserveSymlinks:true,entryPoints:['src/main.ts'],bundle:true,external:['/assets/*'],format:'esm',outdir:output+'/bundle'})
const b=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
const page=await b.newPage({viewport:{width:1120,height:700},hasTouch:true})
page.on('pageerror',e=>console.log('ERROR',e))
page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.route('**/*',r=>{
 const f=new URL(r.request().url()).pathname.slice(1)||'index.html'
 if(f==='conditions')return r.fulfill({json:{clock:Date.now(),report:null,stale:true}})
 const file=[f,output+'/bundle/'+f,'public/'+f,f.replace(/^assets\/(.*)-(\d+).woff2$/,'node_modules/@fontsource/$1/files/$1-latin-$2-normal.woff2')].find(x=>existsSync(x))
 if(!file){console.log('missing',f);return r.abort()}
 return r.fulfill({path:file})
})
// Start on bare ground, whatever fell in this world's forecast.
await page.addInitScript(()=>{localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'})
await page.goto('http://localhost/?qa',{timeout:90000})
await page.waitForFunction(()=>window.walk,null,{timeout:120000})
const run=(fn,arg)=>page.evaluate(fn,arg)
const shot=async name=>{await page.screenshot({path:output+'/'+name+'.jpg',quality:92})}
await run(async()=>{walk.freeze();walk.waterloo.set({minute:690,sky:'Clear'});await walk.go(696.05,447.5,-.95,.17)})
await page.waitForFunction(()=>walk.pets.slots[0],null,{timeout:15000})
const status=async()=>console.log(await run(()=>{walk.update(0,true);walk.render();return [walk.pets.s.phase,walk.pets.s.t,walk.pets.s.mina,document.querySelector('#act').innerText,walk.info().x]}))
const act=async(touch=false)=>{await status();if(touch)await page.locator('#act').tap({timeout:2500});else await page.keyboard.press('e');await status()}
const probe=async()=>run(()=>{
 const {pets:w,p}=walk,s=w.s,q=w.at(s.t),m=w.at(s.mina),[model,line]=w.slots[s.index].root.children
 const paws=[]
 model.traverse(o=>{if(o.name.startsWith('Paw'))paws.push(o.getWorldPosition(o.position.clone()).y-model.position.y-.031*(s.index?.6:1))})
 const points=line.geometry.attributes.position
 const palm=(s.pets[s.index].handler==='player'?walk.avatar:w.owner).bones.HandL
 const hand=palm.localToWorld(model.position.clone().set(0,-.064,-.018))
 const ring=model.getObjectByName('Lead_loop').getWorldPosition(model.position.clone())
 const ends=[hand,ring].map((v,i)=>v.distanceTo(v.clone().fromBufferAttribute(points,i*12)))
 return {ends,paws,lead:line.visible,dist:Math.hypot(q.x-p.x,q.z-p.z),mina:Math.hypot(m.hx-q.hx,m.hz-q.hz),handler:s.pets[s.index].handler,phase:s.phase}
})
const held=async()=>{
 const q=await probe();console.log(q)
 assert.equal(q.handler,'player');assert(q.ends.every(e=>e<.001)&&q.lead&&q.dist<.91&&q.paws.length===4&&q.paws.every(y=>Math.abs(y)<.001))
}
const talk=async()=>{await act();await act(true)}
const initial=await run(()=>walk.pets.s)
const move=async n=>run(n=>{for(let i=0;i<Math.round(n*10);i++)walk.update(.1);walk.step(0)},n)
const phase=async expected=>assert.equal(await run(()=>walk.pets.s.phase),expected)
const close=async(name,angle,dist)=>{await run(([angle,dist])=>{
 const w=walk,q=w.pets.at(w.pets.s.t),y=w.phys.plan.floor(q.x,q.z),c=w.chase.camera
 c.position.set(q.x+dist*Math.sin(angle),y+1.36,q.z+dist*Math.cos(angle));c.lookAt(q.hx,y+.83,q.hz);c.updateMatrixWorld();w.render()
},[angle,dist]);await shot(name)}
const frames=async(n,handler)=>{
 const result=await run(n=>{
  const w=walk.pets,s=w.s,line=w.slots[s.index].root.children[1]
  const sample=()=>[...line.geometry.attributes.position.array.slice(0,3),walk.p.x,walk.p.z,...w.owner.group.position.toArray()]
  let last=sample(),max=[0,0,0],swap=[],who=s.pets[s.index].handler
  for(let i=0;i<n;i++){
   const contact=w.contact
   walk.update(.01)
   const a=sample()
   for(const [j,start,end] of [[0,0,3],[1,3,5],[2,5,8]])max[j]=Math.max(max[j],Math.hypot(...a.slice(start,end).map((x,k)=>x-last[start+k])))
   if(who!==s.pets[s.index].handler){who=s.pets[s.index].handler;swap.push([i,contact,who])}
   last=a
  }
  walk.render()
  return {max,swap,who,phase:s.phase,t:s.t,mina:s.mina,reach:s.reach,contact:w.contact}
 },n)
 console.log(result)
 if(result.who!==handler){console.log(await run(()=>[walk.avatar,walk.pets.owner].map(o=>["ArmL","ForeL","HandL"].map(k=>walk.avatar.group.worldToLocal(o.bones[k].localToWorld(o.group.position.clone().set(0,k==="HandL"?-.064:0,k==="HandL"?-.018:0))).toArray()))));await close("fail",1.2,3)}
 assert.equal(result.who,handler);assert(result.max.every(x=>x<.06));assert(result.swap.every(x=>x[1]))
}
const startWalk=async(touch=false)=>{
 await talk();await act();await act(touch)
 await frames(440,'player');await phase('walking')
}
const walkTo=async target=>run(target=>{
 for(let i=0;i<2000&&walk.pets.s.t<target-1e-6;i++)walk.update(Math.min(.1,target-walk.pets.s.t))
 walk.step(0)
},target)
await startWalk();await act()
await page.keyboard.down('w');await walkTo(25/1.28);await status();await act()
await move(1.5);await held();await shot('pause')
await move(17.9);await frames(155,'player');await held()
await close('grip',2.25,2.7);await close('reverseGrip',-1.9,3.8)
await frames(22,'Mina');await close('handover',2.6,2.6);await close('wideTransfer',-0.53,5.2)
await frames(70,'Mina');await phase('covered');await page.keyboard.up('w')
const start=await run(()=>walk.info())
await page.keyboard.down('d');await move(1);await page.keyboard.up('d');await shot('free2')
assert(await run(a=>Math.hypot(walk.p.x-a.x,walk.p.z-a.z)>1,start))
const fresh=async()=>{
 await run(async initial=>{walk.pets.s=initial;walk.pets.stopForward=false;await walk.go(696.05,447.5,-.95,.17)},initial)
}
await fresh();await startWalk(true);await act()
await page.keyboard.down('w');await walkTo(42);await act()
await walkTo(55);await shot('junctionOut');await walkTo(81);await shot('turnOut');await walkTo(110);await shot('junctionIn')
await walkTo(163);await page.keyboard.up('w');await status();await act(true)
await frames(142,'player');await held();await close('homeGrip',-1.55,3)
await frames(15,'Mina');await close('returnWide',-1.44,5.2);await frames(65,'Mina');await phase('covered');await shot('homeTransfer');await move(5);await phase('returned')
await act();await act(true);await phase('exercise')
assert(await run(()=>walk.pets.s.pets[0].meal==='due'))
await act();await run(()=>walk.go(50,50,1));await move(15)
assert(await run(()=>walk.pets.s.pets[0].left<550))
await run(()=>walk.go(696.05,447.5,-.95,.17));await status();await shot('remaining')
await run(()=>walk.go(50,50,1));await move(720);await run(()=>walk.go(696.05,447.5,-.95,.17));await status()
await phase('closed');assert.equal(await run(()=>walk.pets.s.pets[0].left),0)
await act();await page.waitForFunction(()=>walk.pets.slots[1]);await startWalk(true);await act(true)
const cdp=await page.context().newCDPSession(page)
const box=await page.locator('#stick').boundingBox()
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+12}]})
await move(5);await act(true);await move(1.5);await held();await shot('mossHold')
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
await move(3.4);await frames(185,'Mina');await phase('covered')
const bend=()=>run(()=>walk.go(754.33,419.31,-.7,.18))
const fit=async(touch,name)=>{
 await act(touch)
 const result=await run(()=>{
  const w=walk.pets,s=w.s,dog=s.pets[s.index],root=w.slots[s.index].root
  const ring=root.getObjectByName('Lead_loop'),hand=w.owner.bones.HandL,clip=root.getObjectByName('SpareClip')
  const palm=()=>hand.localToWorld(root.position.clone().set(0,-.064,-.018))
  let prev=palm(),maxStep=0
  for(let frame=0;frame<=150;frame++){
   const gap=palm().distanceTo(ring.getWorldPosition(root.position.clone()))
   maxStep=Math.max(maxStep,palm().distanceTo(prev));prev=palm()
   const state=[s.inventory.spare,dog.handler,s.people.Mina.trust,dog.trust]
   if(s.phase==='secured')return {frame,gap,maxStep,state,lead:root.children[1].visible,clipGap:clip.getWorldPosition(root.position.clone()).distanceTo(prev)}
   if(!s.fitting||state.join()!=='2,,50,44'||root.children[1].visible)throw Error('premature transfer '+state)
   walk.update(.01)
  }
 })
 console.log(name,result)
 assert(result&&result.frame>=140&&result.gap<.015&&result.clipGap<.001&&result.lead&&result.maxStep<.06)
 assert.deepEqual(result.state,[1,'Mina',56,48])
 await close(name,.19,2.4);await close(name+'Wide',2.13,4.4)
 await move(2);await phase('secured')
}
for(const touch of [false,true]){
 await fresh();await startWalk();await page.keyboard.down('w');await move(45);await act()
 await move(8);await page.keyboard.up('w');await phase('missing')
 await act(true);await move(6);await bend();await act();await move(56)
 await act(!touch);await move(touch?1.05:.73);await phase('missing')
 await close('approach',.19,2.4)
 if(touch)await run(()=>walk.go(696.05,447.5,-.95,.17))
 else{
  await page.keyboard.down('a');await move(1);await page.keyboard.up('a')
  assert(await run(()=>!walk.pets.near(walk.p,walk.pets.s.t)&&!walk.pets.s.fitting))
 }
 await move(2)
 await bend();await move(7)
 assert.deepEqual(await run(()=>{const s=walk.pets.s;return [s.fitting,s.inventory.spare,s.pets[0].handler,s.people.Mina.trust,s.pets[0].trust,!!walk.pets.offer(walk.p)]}),[false,2,'',50,44,false])
 await move(1.1)
 await fit(touch,touch?'tap':'keyboard')
 assert.match(await run(()=>walk.pets.status(walk.p)),/Mina 56 · Fern 48/);await shot('found')
}
await fresh();await run(()=>{walk.pets.s.index=1;walk.step(0)})
await startWalk(true);await page.keyboard.down('w');await move(75);await act()
await move(14);await page.keyboard.up('w');await phase('missing')
await act();await move(8);await bend();await act(true);await move(99)
await fit(true,'mossFit')
await fresh();await talk();await act();await move(62);await phase('covered');await shot('refused')
const cash=await run(()=>walk.city.state.data.cash)
await act(true);assert.equal(await run(()=>walk.city.state.data.cash),cash-6.5)
await fresh();await startWalk();await act()
await page.keyboard.down('w');await walkTo(42);await act();await walkTo(143.325)
await page.keyboard.up('w');await act()
await move(19.4);await frames(220,'Mina');await phase('covered')
await fresh();await startWalk();await act()
await page.keyboard.down('w');await walkTo(42);await act();await walkTo(165.66)
await frames(220,'Mina');await phase('returned');await page.keyboard.up('w')
await act();await act();await act();await phase('exercise')
assert.equal(await run(()=>walk.pets.s.people.Mina.trust),63)
assert.equal(await run(()=>walk.pets.s.pets[0].trust),52)
await fresh();await startWalk();await page.keyboard.down('w');await move(45);await act()
await move(8);await page.keyboard.up('w');await phase('missing');await act()
await run(()=>walk.go(696.05,447.5,-.95,.17));await move(122);await act(true);await phase('held')
await act();await phase('held');await act();await phase('transit');await move(13);await phase('returned')
console.log('PASS')
}finally{await b.close()}
