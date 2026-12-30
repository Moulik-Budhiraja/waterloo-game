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
   const config={when:g?'2026-10-13T13:00:00-04:00':'2027-04-20T10:00:00-04:00',sky:'Clear',seed:73,wait:[],pose:g?[70,41,0,.12]:[-251.3,-309.6,0,.12]}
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
  await g.evaluate(()=>{
   walk.gaitTest.legacy(true)
   window.a=walk.animals
   window.events=()=>a.trace(h.id).filter(v=>v.type)
   window.step=(n=1,game=false)=>{for(let i=0;i<n;i++)game?walk.update(1/60):a.step(1/60)}
   window.begin=async(script=false)=>{
    fresh();await walk.go(-251.3,-309.6,0,.12);await __take.drain();walk.update(0,true)
    a.draw('bluff',1)
    if(script)a.only(['person'])
    a.nest({id:'n',parents:['bird'],species:'goose',eggs:1,laidAt:Date.parse('2027-04-20T10:00:00-04:00'),hatchAt:Date.parse('2027-05-20T10:00:00-04:00'),x:-251.3,y:0,z:-321.6})
    window.h=await addBody('goose',-251.3,-321.6,{id:'bird'})
   }
   window.dist=()=>Math.hypot(walk.p.x-h.read().x,walk.p.z-h.read().z)
  })
  for(const kind of ['contact','stand','back','run','walk']){
   await g.evaluate(()=>begin())
   await g.keyboard.down('w')
   save(await g.evaluate(kind=>{
    const images={}
    for(let i=0;i<400;i++){
     step(1,true)
     if(kind==='contact'){
      if(h.read().P>=35&&!images.low)images.low=shot()
      if(h.read().P>=65&&!images.half)images.half=shot()
      if(h.read().phase==='charge'){images.close=shot();break}
     }else if(dist()<=6.2)break
    }
    return {images,[kind+'In']:[dist(),h.read(),events()]}
   },kind))
   await g.keyboard.up('w')
   if(['run','walk'].includes(kind))await g.evaluate(()=>{walk.chase.yaw=Math.PI})
   if(kind==='run')await g.keyboard.down('Shift')
   const key=kind==='back'?'s':['run','walk'].includes(kind)?'w':null
   if(key)await g.keyboard.down(key)
   save(await g.evaluate(kind=>{
    const images={},start=h.read().P
    let min=Infinity,peak=start,zero,point,at,leaving,prev=dist()
    for(let i=0;i<(kind==='stand'?600:kind==='contact'?270:kind==='back'?480:210);i++){
     step(1,i<20||(['back','walk','run'].includes(kind)&&i<180))
     const b=h.read()
     if(leaving===undefined&&(dist()-prev)*60>.2)leaving=i/60
     prev=dist()
     min=Math.min(min,dist());peak=Math.max(peak,b.P)
     if(!b.P&&!zero)zero=dist()
     if(i===19)point=[walk.p.x,walk.p.z,b.P]
     if(i===59&&kind==='contact')images.attack=shot()
     if(i===35&&kind==='run'){a.view([-236,9,-306],[-251,.5,-321]);images.wide=shot()}
     if(b.phase==='charge'&&at===undefined)at=i/60
    }
    return {images,[kind]:{min,peak,zero,at,leaving,point,start,end:h.read(),player:[walk.p.x,walk.p.z],events:events().slice(0,12)}}
   },kind))
   if(key)await g.keyboard.up(key)
   if(kind==='run')await g.keyboard.up('Shift')
  }
  save(await g.evaluate(async()=>{
   const cases={}
   for(const kind of ['wall','door','pane','miss','bluff','early','late','disable','high','livePane']){
    await begin(true)
    const place=(d,y)=>a.threat('person','adult',[[0,-251.3,-321.6+d]],{looking:true,...(y===undefined?{}:{y})})
    place(3.8)
    if(['wall','door','pane'].includes(kind))a.panel(kind,'z',-319.6)
    if(kind==='early'||kind==='late'){
     a.draw('P',0);a.draw('incubation',Number(kind==='late'))
     a.threat('person','adult',[[0,-251.3,-317.8],[4,-251.3,-321.5]],{looking:true})
    }else if(kind==='bluff'){a.draw('bluff',0);a.draw('P',100)}
    else a.charge('bird','person')
    for(let i=0;i<240;i++){
     step()
     if(h.read().phase==='strike'){
      step(6)
      if(kind==='miss')place(5.8)
      if(kind==='high')place(3.8,h.read().y+1)
      if(kind==='livePane')a.panel('pane','z',h.read().z+.45)
      if(kind==='disable'){a.enable(false);step(90);cases.disable=[h.read(),a.cost()];a.enable(true)}
      else step(50)
      break
     }
     if(events().some(e=>e.type==='charge')&&h.read().phase!=='charge')break
    }
    if(kind!=='disable')cases[kind]=[h.read(),events()]
   }
   return {cases}
  }))
  writeFileSync(resolve(out,'results.json'),JSON.stringify(evidence,null,2))
  assert.deepEqual(errors,[])
  const {contact:c,stand:s,run:r,walk:w,back:b,cases:q}=evidence
  const ev=(k,type)=>k.events.find(e=>e.type===type)
  const near=(v,n,t)=>{console.log(v,n,t);assert.ok(Math.abs(v-n)<=t)}
  near(ev(c,'display').d,7.85,.3)
  near(ev(c,'charge').d,3.8,.3)
  near(ev(c,'hit').time-ev(c,'charge').time,1.32,.2)
  assert.deepEqual(c.events.filter(e=>e.type==='hit').map(e=>e.damage),[5])
  near(c.events.at(-1).time-ev(c,'standoff').time,2,.01)
  assert.ok(c.min-.266-.3>=.33)
  assert.deepEqual(c.player,c.point.slice(0,2))
  near((s.point[2]-s.end.P)/(580/60),2,.3)
  near(b.zero,10.5,.5)
  assert.equal(b.end.state,'calm')
  near(w.peak,90,5)
  for(const k of [s,b,w])assert.ok(!ev(k,'charge'))
  console.log(r.at,r.leaving)
  assert.ok(r.at-r.leaving<=.2&&!ev(r,'hit')&&Math.abs(r.end.z+321.6)<=15.5)
  for(const k of ['wall','door','pane','high','livePane','miss'])assert.ok(!q[k][1].some(v=>v.type==='hit'))
  for(const k of ['wall','door','pane'])assert.ok(q[k][0].z+.912<=-319.6)
  near(q.miss[1][2].time-q.miss[1][1].time,.9,.01)
  near(q.bluff[1][1].distance,1.5,.2)
  near(q.early[1][0].d,3,.03);near(q.late[1][0].d,1.5,.03)
  assert.equal(q.disable[0],null);assert.equal(q.disable[1].bodies,0)
 }finally{try{await browser?.close()}finally{server.kill()}}
}
if(process.argv[3])await withStagedViews(process.argv[3],()=>withViewBuild(out,capture))
else await withViewBuild(out,capture)
