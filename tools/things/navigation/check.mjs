import {city} from './city.mjs'
import {interiors} from './interiors.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
const [flag,n,opt,path]=process.argv.slice(2)
assert(flag==='--through'&&['1','2','3'].includes(n)&&opt==='--out'&&path)
const out=resolve(path)
assert(!out.startsWith(resolve('.')+sep))
mkdirSync(out)
const near=(a,b,t=.001)=>assert(Math.abs(a-b)<=t,a+' expected '+b)
const when='2026-10-06T13:00:00-04:00'
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa&legacySignals'
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  for(const scene of n==='3'?['street','path','steps','lift']:n==='2'?['steps','lift','path','street']:['path','street']){
   const street=scene==='street'
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',reducedMotion:'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   const c={when,seed:421,sky:'Clear',wait:[],pose:street?[492,-259,2.22,.14]:[46.24,44.16,.693,.22]}
   let fixed=street?[508,22,-265,2.08,.45]:[53,15,53,.693,.62]
   if(scene==='steps'){c.pose=[-6.496,60.899,.46342,.16];fixed=[-2,14,70,.46342,.45]}
   if(scene==='lift'){c.pose=[-6.496,60.899,.46342,.16];fixed=[-21.850079,9.338,32.412479,2.034216,.32]}
   await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
   await page.addInitScript(prime,c)
   page.setDefaultTimeout(90000)
   await page.goto(url)
   await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk?.things.ready&&walk.navigation?.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
   })
   async function evaluate(fn,arg){
    let timer
    try{return await Promise.race([page.evaluate(fn,arg),new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Replay timeout')),90000))])}
    finally{clearTimeout(timer)}
   }
   console.log(await evaluate(settle,c))
   async function snapshot(name,label,t,result,frames){
     for(const wide of [false,true]){
      const view=await evaluate(({wide,fixed})=>{
       const {chase,renderer}=walk,cam=chase.camera,save=cam.clone(),seed=__take.seed
       try{
        if(wide){cam.position.fromArray(fixed);cam.rotation.set(-fixed[4],fixed[3],0,'YXZ')}
        walk.render()
        const {calls,triangles}=renderer.info.render
        return {calls,triangles,jpg:renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]}
       }finally{cam.copy(save);__take.seed=seed}
      },{wide,fixed})
      const file=name+'-'+label+(wide?'-wide':'-close')+'.jpg'
      writeFileSync(join(out,file),Buffer.from(view.jpg,'base64'))
      frames.push({t,file,calls:view.calls,triangles:view.triangles,result})
     }
     assert.deepEqual(errors,[])
   }
   if(n==='3')await city({scene,evaluate,snapshot,out,near,fixed,root})
   if(scene==='steps'||scene==='lift'){
    await interiors({scene,page,evaluate,snapshot,out,near,fixed,third:n==='3'})
    await page.close();continue
   }
   const baseline=await evaluate(async()=>{
    await Promise.all([...walk.rooms.live.values()].map(r=>r.ready));await __take.drain()
    walk.update(0,true);walk.render();await __take.drain()
    return {seed:__take.seed,people:walk.crowd.selected.map(({id,x,y,z,a,action,route})=>({id,x,y,z,a,action,route}))}
   })
   const actor=baseline.people.find(r=>r.route).id
   const pose=([x,z])=>({x,z,support:'ground'})
   const start=pose(street?[468.41,-244.42]:[43.16,38.32])
   const goal=pose(street?[478.41,-220.64]:[43.16-218.2/Math.hypot(21.82,28.72),38.32-287.2/Math.hypot(21.82,28.72)])
   for(const cancel of [false,true]){
    const name=(street?'street':'path')+(cancel?'-cancel':'')
    const request={actor:String(actor),trip:name,start,goal,profile:{mode:'walk',pace:1.25},departure:0}
    const route=await evaluate(async({actor,request,baseline,street})=>{
     const nav=walk.navigation
     __take.seed=baseline.seed
     walk.motors.group.visible=false;walk.cabins.group.visible=false
     nav.setCase(actor,baseline)
     if(street){
      const e=await nav.service.quote(request)
      if(!e?.sections[0].gate)throw Error('No ladder crossing '+JSON.stringify(e))
      nav.gate(e.sections[0].gate,{walk:false,conflict:true,exit:true})
     }
     return nav.request(request)
    },{actor,request,baseline,street})
    console.log(name,route.metres,route.sections.map(e=>e.id))
    const frames=[]
    async function frame(t,label){
     const result=await evaluate(t=>walk.navigation.advance(t),t)
     await snapshot(name,label,t,result,frames)
     return result
    }
    const count=(v,key)=>v.events.filter(e=>e.event===key).length
    const grant=(walk,conflict)=>evaluate(value=>window.walk.navigation.acknowledge(value),{walk,conflict,exit:true})
    await frame(0,'start')
    let end
    if(!street){
     assert.deepEqual(await evaluate(()=>[.599,.6,.601].map(walk.navigation.fits)),[false,false,true])
     assert(route.sections.every(e=>e.surface==='paving_stones'&&e.name==='Two Row Path'))
     near(route.metres,10);near(route.seconds,8)
     const mid=await frame(240,'mid')
     near(mid.x,40.135216);near(mid.z,34.338708)
     if(cancel)await evaluate(()=>walk.navigation.reject())
     end=await frame(cancel?241:480,'end')
     near(end.x,cancel?mid.x:37.110433);near(end.z,cancel?mid.z:30.357417)
    }else{
     const wait=await frame(1,'wait')
     assert.equal(count(wait,'waiting'),1)
     if(cancel){
      await frame(60,'before');await evaluate(()=>walk.navigation.reject())
      await frame(180,'late');await grant(true,false)
      end=await frame(181,'end')
     }else{
      await frame(120,'walk');await grant(true,true)
      near((await frame(180,'release')).metres,0);await grant(true,false)
      assert((await frame(181,'enter')).occupied)
      await frame(240,'revoke');await grant(false,false)
      await frame(720,'crossing')
      const far=await frame(1242,'far')
      near(far.metres,22.124613);near(far.x,478.12);near(far.z,-224.54);assert(far.occupied)
      const clear=await frame(1257,'clear')
      assert(!clear.occupied)
      end=await frame(Math.ceil((3+route.metres/1.25)*60),'end')
      near(end.x,goal.x);near(end.z,goal.z)
      assert.equal(count(end,'cleared'),1)
     }
     assert.equal(count(end,'waiting'),1)
    }
    assert.equal(count(end,'entered'),street&&!cancel?1:0)
    assert.equal(count(end,'cancelled'),+cancel)
    assert.equal(count(end,'arrived'),+!cancel)
    assert.equal(end.stats.reservations,0)
    const trace=await evaluate(()=>walk.navigation.trace())
    for(const p of trace.progress){
     if(!street)near(Math.hypot(p.x-start.x,p.z-start.z),Math.min(p.tick/48,cancel?5:10))
     else if(cancel)near(p.metres,0)
     else if(p.tick>180&&p.metres<=22.424613)assert(p.occupied&&!p.turnAllowed)
    }
    writeFileSync(join(out,name+'.json'),JSON.stringify({baseline,frames,trace}))
   }
   if(n==='3'&&scene==='path'){
    const frames=[]
    await snapshot('comparison','enabled',0,await evaluate(()=>walk.navigation.stats()),frames)
    await evaluate(()=>{walk.navigation.service.stop();walk.traffic.pedestrianLimit=undefined})
    await snapshot('comparison','disabled',0,await evaluate(()=>walk.navigation.stats()),frames)
    for(let i=0;i<2;i++)for(const field of ['calls','triangles'])assert.equal(frames[i][field],frames[i+2][field])
    writeFileSync(join(out,'comparison.json'),JSON.stringify(frames))
   }
   await page.close()
  }
 }finally{try{await browser?.close()}finally{server.kill()}}
})
