import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {withViewBuild,withStagedViews} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
const capture=async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data'),url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({channel:'chrome',timeout:120000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const errors=[]
  async function arrive(g){
   const config={when:g?'2026-10-13T13:00:00-04:00':'2026-10-13T08:30:00-04:00',sky:'Clear',seed:73,wait:[],pose:g?[70,41,0,.12]:[-525.6,-84,0,.12]}
   const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
   page.setDefaultTimeout(240000)
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   page.on('console',m=>{if(m.type()==='error'||m.text().startsWith('QA '))console.log(m.text().slice(0,600))})
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(config.when),report:null}}))
   if(g){
    const reference=await build({entryPoints:['tools/things/animal-behaviour-framework/reference.mjs'],preserveSymlinks:true,bundle:true,write:false,format:'iife'})
    await page.addInitScript({content:reference.outputFiles[0].text})
   }
   await page.addInitScript(prime,config)
   await page.goto(url+'?qa')
   await page.waitForFunction(()=>{if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   })
   console.log(await page.evaluate(settle,config))
   await page.evaluate(()=>{
    const a=walk.animals
    window.fresh=()=>{a.reset(73);a.only(['player']);a.draw('wariness',1);a.draw('memory',1);a.draw('reaction',.15)}
    window.addBody=async(kind,x,z,opts={},yaw=Math.PI)=>{
     const h=a.spawn(kind,x,z,yaw,opts)
     await __take.drain()
     if(!await h.ready)throw Error('failed '+kind)
     walk.update(1/60);return h
    }
    window.shot=()=>{walk.render();return walk.renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]}
    fresh()
   })
   console.log('QA ready')
   return page
  }
  const evidence={}
  function save(result){
   for(const [key,image] of Object.entries(result.images??{}))writeFileSync(resolve(out,key+'.jpg'),Buffer.from(image,'base64'))
   delete result.images;Object.assign(evidence,result);console.log(JSON.stringify(result))
  }
  const g=await arrive(false)
  await g.evaluate(async()=>{
   walk.gaitTest.legacy(true)
   window.a=walk.animals
   window.step=n=>{for(let i=0;i<n;i++)a.step(1/60)}
   window.birds=async n=>{
    fresh()
    a.group({id:'V',home:{x:-525.6,z:-99},kind:'goose',spacing:1.2,members:[]})
    const cols=n===12?4:5
    window.rows=Array.from({length:n},(_,i)=>a.spawn('goose',-525.6+(i%cols-(cols-1)/2)*1.6,-99+(Math.floor(i/cols)-(n/cols-1)/2)*1.6,n===12?Math.PI:0,{group:'V',hunger:.8}))
    await Promise.all(rows.map(b=>b.ready));await __take.drain()
   }
   window.events=type=>rows.flatMap(b=>a.trace(b.id).filter(e=>e.type===type)).sort((x,y)=>x.time-y.time)
   await birds(12)
  })
  save(await g.evaluate(()=>{
   let up=0,min=100,gap=0,longest=0
   for(let i=0;i<7200;i++){
    step(1)
    const list=rows.map(b=>b.read()),heads=list.filter(b=>!['feed','headDown'].includes(b.state)).length
    up+=heads;gap=heads?0:gap+1;longest=Math.max(gap,longest)
    for(const b of list)for(const c of list)if(b!==c)min=Math.min(min,Math.hypot(b.x-c.x,b.z-c.z))
   }
   return {up:up/86400,min,gap:longest/60,images:{lawn:shot()},states:rows.map(h=>h.read().state)}
  }))
  await g.keyboard.down('w')
  save(await g.evaluate(()=>{
   const images={}
   for(let i=0;i<780;i++){
    walk.update(1/60)
    if(!images.close&&rows.some(b=>b.read().state==='walk'&&b.read().phase==='walk'))images.close=shot()
    if(rows.some(b=>b.read().state==='load'))break
   }
   return {images,walk:events('walk')[0],load:events('load')[0]}
  }))
  await g.keyboard.up('w')
  save(await g.evaluate(async()=>{
   await birds(20);a.only(['dog'])
   a.threat('dog','looseDog',[[0,-525.6,-140],[5,-525.6,-100]],{looking:true})
   a.view([-503,9,-124],[-526,.5,-99])
   const images={}
   for(let i=0;i<300;i++){
    step(1)
    if(!images.wide&&events('flee').length===20&&i>115)images.wide=shot()
   }
   const load=events('load')[0],depart=events('flee'),land=events('hide')
   const positions=()=>rows.map(b=>b.read()).map(({x,z,state})=>[x,z,state])
   const away=positions()
   a.only([])
   for(let i=0;i<1800;i++){
    step(6)
    if(rows.every(b=>b.read().state==='hide'&&Math.hypot(b.read().x+525.6,b.read().z+99)<5))break
   }
   return {images,first:load,depart:depart.length,lag:depart.at(-1)?.time-load?.time,land:land.length,away,back:positions(),returned:events('hide').at(-1)?.time-5}
  }))
  save(await g.evaluate(async()=>{
   fresh();a.only([]);a.sun(-20)
   const h=await addBody('goose',-525.6,-99,{tiredness:.8})
   a.food({id:'fruit',class:'fruit',bites:30,x:-522,z:-99})
   const r=await addBody('raccoon',-522,-99,{hunger:.8})
   step(3600)
   const night=[h.read(),r.read(),a.trace(r.id).filter(e=>e.type==='feed').length]
   a.only(['person'])
   a.threat('person','adult',[[0,-525.6,-91]],{speed:1.93})
   step(60);night.push(h.read())
   a.threat('person','adult',[[0,-525.6,-98.6]],{speed:1.93})
   step(9);night.push(h.read());step(36);night.push(h.read())
   const wake=a.trace(h.id).filter(e=>e.type)
   fresh();a.only([])
   const p=await addBody('pigeon',-526,-99,{hunger:.8}),b=await addBody('goose',-524.6,-99,{hunger:.8})
   a.food({id:'grain',class:'food',bites:8,x:-525.6,z:-99})
   step(240)
   const food=[p.read(),b.read()]
   fresh();a.only(['person']);a.draw('bluff',1)
   const young=['a','b','c','d']
   a.nest({id:'n',parents:['parent'],young,species:'goose',eggs:0,x:-525.6,z:-99,y:0})
   const parent=await addBody('goose',-525.6,-99,{id:'parent'})
   const kids=await Promise.all(young.map((id,i)=>addBody('duck',-527+i,-98,{id})))
   a.threat('person','adult',[[0,-525.6,-87],[6,-525.6,-98.58]],{looking:true})
   for(let i=0;i<360&&parent.read().phase!=='charge';i++)step(1)
   return {night,wake,food,parent:parent.read(),kids:kids.map(h=>h.read())}
  }))
  assert.deepEqual(errors,[])
  const {up,min,gap,walk,load,first,depart,lag,land,away,back,returned,night,wake,food,parent,kids}=evidence
  assert.ok(up>=.08&&up<=.18&&min>=.9&&gap<=1.2)
  assert.ok(Math.abs(walk.F-6.38)<.05&&walk.d<=walk.F&&load.d<=3.19)
  assert.ok(Math.abs(first.F-26)<.15&&depart===20&&lag<=.13&&land===20)
  const x=away.reduce((s,b)=>s+b[0],0)/20,z=away.reduce((s,b)=>s+b[1],0)/20
  const range=Math.hypot(x+525.6,z+99)
  assert.ok(range>=20&&range<=60&&away.every(([u,v])=>Math.hypot(x-u,z-v)<=15))
  assert.ok(returned>=60&&returned<=180&&back.every(([u,v,state])=>state==='hide'&&Math.hypot(u+525.6,v+99)<5))
  assert.equal(night[0].state,'sleep')
  assert.ok(night[2]>0)
  assert.equal(night[3].state,'sleep')
  const at=type=>wake.find(v=>v.type===type).time
  assert.ok(Math.abs(at('sleep')-60)<.02&&Math.abs(at('notice')-at('wake')-.6)<.017)
  assert.ok(Math.abs(food[0].x+525.6)>=1.5&&food[1].state==='feed')
  assert.ok(parent.phase==='charge'&&kids.every(k=>k.z<parent.z&&Math.hypot(k.x-parent.x,k.z-parent.z)<=.5))
 }finally{try{await browser?.close()}finally{server.kill()}}
}
if(process.argv[3])await withStagedViews(process.argv[3],()=>withViewBuild(out,capture))
else await withViewBuild(out,capture)
