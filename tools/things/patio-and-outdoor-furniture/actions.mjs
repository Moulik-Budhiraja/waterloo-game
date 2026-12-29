import assert from 'node:assert/strict'
import {resolve,sep} from 'node:path'
import {writeFileSync,realpathSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'

// The isolated pad uses the same GLB loader, inventory, condition, interaction
// resolver, material library, rendering and QA operations as the world Thing.
export async function actions(out,mode){
 const root=realpathSync('public'),file=resolve(out,'pad.js')
 await build({entryPoints:['tools/things/patio-and-outdoor-furniture/pad.ts'],bundle:true,format:'esm',target:'chrome109',outfile:file})
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
   args:['--mute-audio','--ignore-gpu-blocklist',process.platform==='darwin'?'--use-angle=metal':'--use-angle=swiftshader']})
 const runs=[]
 try{for(const pass of [0,1]){
   const page=await browser.newPage({viewport:{width:1060,height:648},deviceScaleFactor:1,timezoneId:'America/Toronto'})
   page.setDefaultTimeout(90000)
   page.on('pageerror',e=>console.error(e));page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,400))})
   await page.clock.setFixedTime(new Date('2026-09-17T21:03:00Z'))
   await page.addInitScript(()=>{let seed=12345;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)})
   await page.route('**/*',async route=>{
     const path=new URL(route.request().url()).pathname
     if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><body><script type="module" src="/pad.js"></script>'})
     if(path==='/pad.js')return route.fulfill({contentType:'text/javascript',path:file})
     const name=resolve(root,'.'+path)
     if(!name.startsWith(root+sep))return route.abort()
     try{await route.fulfill({path:name})}catch{console.error('Missing asset',path);await route.abort()}
   })
   await page.goto('http://127.0.0.1/?qa');await page.waitForFunction(()=>!!window.patioQA)
   const rows=[]
   async function stage(u){
     await page.evaluate(async u=>{
       const {chase,p}=walk,c=chase.camera
       if(u)p.set(-341.005843,5.148810,226.424950);else p.set(278.168462,7.698778,-276.965538)
       const a=chase.yaw=u?2.085528:2.070796327
       c.rotation.set(-.42,a,0,'YXZ');c.position.copy(p);c.position.y+=1.25;c.translateZ(4.5);c.updateMatrixWorld()
       await patioQA.reset()
     },u)
   }
   async function run(name,point,opts,markers){
     console.log('case',pass,name,point)
     const win=await page.evaluate(({name,point,opts})=>{patioQA.actor(name,{point,...opts});patioQA.advanceTo(100);return patioQA.aim()},{name,point,opts})
     assert.ok(win?.includes('/'+point+'/'),win)
     await page.keyboard.down('e');await page.evaluate(()=>patioQA.advanceTo(150));await page.keyboard.up('e')
     for(const ms of markers){
       const state=await page.evaluate(ms=>{
         if(ms===10550){patioQA.advanceTo(1000);walk.p.set(-341.005843,5.148810,226.42495)}
         const sample=patioQA.advanceTo(ms)
         if(ms===10550){patioQA.advanceTo(11000);walk.p.set(278.168462,7.698778,-276.965538)}
         return sample
       },ms)
       if(ms===650)assert.deepEqual(state.occupants,[point])
       if(ms===750)assert.equal(state.fraction,.5)
       if(ms===950)assert.equal(state.fraction,1)
       if(ms===10550)assert.equal(state.grams,opts.grams/2)
       if(ms===20550){assert.equal(state.grams,0);assert.equal(state.active.length,0);assert.equal(state.hot,true)}
       if(ms===140550)assert.equal(state.hot,false)
       if(ms===4870)assert.equal(state.meals,1)
       rows.push({name,point,ms,...state,trace:state.trace.map(({serial,...event})=>event)})
       if(!pass){
         const frames=await page.evaluate(()=>patioQA.frame())
         for(const [view,jpg] of Object.entries(frames))writeFileSync(resolve(out,`${name}-${point}-${ms}-${view}.jpg`),Buffer.from(jpg.split(',')[1],'base64'))
       }
     }
   }
   if(['actions','3'].includes(mode)){
     await stage(true)
     for(const name of ['shell','sling','muskoka','wicker'])for(const point of name==='wicker'?['seat-1','seat-2','seat-3']:['seat'])await run(name,point,{},[650,850])
   }
   if(mode!=='3')await stage(false)
   if(['actions','4'].includes(mode))for(const name of ['gas','kettle','shade'])await run(name,name==='shade'?'button':'handle',{},[550,750,950,1250])
   if(['actions','5'].includes(mode))for(const name of ['gas','tower'])await run(name,name==='gas'?'knob-0':'knob',{open:1,grams:name==='gas'?2:4},[550,10550,20550,140550])
   if(['actions','6'].includes(mode))await run('gas','cook-0',{open:1,grams:10,pan:true},[550,4870,5020])
   const branches=await page.evaluate(mode=>{
     const q=patioQA,results=[]
     function expect(ok,msg){if(!ok)throw Error(msg)}
     function start(name,point,cause,opts={}){
       q.actor(name,{point,...opts});results.push({name,point,cause,markers:[]})
     }
     function at(ms,before){
       const s=q.advanceTo(ms,before)
       results.at(-1).markers.push({...s,trace:s.trace.map(({serial,...e})=>e)})
       return s
     }
     function press(ms=100,allowed=true){at(ms);expect(!!q.key('KeyE')===allowed,'winner '+JSON.stringify(results.at(-1)));at(ms+50);q.key('KeyE',false)}
     if(['3','actions'].includes(mode))for(const name of ['shell','sling','muskoka','wicker'])for(const point of name==='wicker'?['seat-1','seat-2','seat-3']:['seat']){
       for(const cause of ['hold','touch','resident','glass','walk','break','returns']){
         start(name,point,cause,{resident:cause==='resident'})
         if(cause==='hold'){
           at(100);expect(q.key('KeyE'),'seat winner');at(200);q.key('KeyE',true,true);expect(!q.key('resident'),'contested')
         }else if(cause==='touch'||cause==='resident'){at(100);expect(q.key(cause),cause)}else press()
         if(['glass','walk','break'].includes(cause)){
           at(500);if(cause==='walk')q.key('KeyW');if(cause==='glass')q.block('glass',true)
           const s=at(650,cause==='break'?'break':undefined)
           expect(!s.jobs.length&&!s.occupants.length&&!s.trace.some(e=>e.event==='commit'),'leaked claim')
           if(cause==='break'){expect(s.grade===0,'impact');q.force('repair')}else q.block('glass',false)
           press(1200);expect(at(1750).occupants.includes(point),'retry');continue
         }
         const s=at(650);expect(s.occupants.includes(point)&&s.traversal.some(m=>m.id===point&&m.busy&&(name!=='wicker'||m.y===.375)),'contact')
         expect(at(850).trace.filter(e=>e.event==='finish').length===1,'finish')
         if(cause==='hold'){at(1000);q.key('KeyE',false)}
         if(cause==='returns'){at(1100);q.block('returns',true)}
         at(1200);q.key('Space');at(1250);q.key('Space',false)
         if(cause==='returns'){
           expect(at(1700).occupants.includes(point),'retained');q.block('returns',false);at(1800);q.key('Space');expect(!at(2150).occupants.length,'cleared')
         }else expect(!at(1550).occupants.length,'stood')
       }
     }
     if(['4','actions'].includes(mode))for(const name of ['gas','kettle','shade']){
       const k=name==='shade'?'button':'handle';start(name,k,'obstructed');press();at(750);q.block('stop',true)
       expect(at(1400).fraction===.5,'last clear');const saved=JSON.parse(JSON.stringify(q.joint()));q.block('stop',false);press(1500);expect(at(2150).fraction===1,'remaining travel')
       start(name,k,'reload',{open:saved.fraction,target:saved.target});expect(at(100).fraction===.5&&!at(200).trace.length,'reload')
       if(name==='shade')for(const wind of [9.99,10]){start(name,k,'wind '+wind,{wind});press(100,wind<10);expect(at(950).fraction===+(wind<10),'wind')}
     }
     if(['5','actions'].includes(mode)){
       for(const [name,k,opts,lit] of [['gas','knob-0',{open:1},false],['gas','knob-0',{grams:2},false],['tower','knob',{},false],['tower','knob',{grams:4,clearance:.999},false],['tower','knob',{grams:4,clearance:1},true],['kettle','vent',{grams:2},false],['kettle','vent',{grams:2,lit:true},true]]){
         start(name,k,JSON.stringify(opts),opts);press(100,lit||name==='kettle');const s=at(550);expect(s.hot===lit&&(name!=='kettle'||s.vent),'ignition')
       }
     }
     if(['6','actions'].includes(mode))for(const cause of ['cancel','loss','resident']){
       start('gas','cook-0',cause,{open:1,grams:10,pan:true,resident:cause==='resident'})
       if(cause==='resident'){at(100);q.key('resident')}else press()
       at(4869);if(cause==='cancel')q.key('KeyW')
       const s=at(4870,cause==='loss'?'loss':undefined)
       if(cause==='resident'){
         const receipt=s.trace.find(e=>e.event==='commit').serial
         expect(q.replay(receipt)&&q.replay(receipt)&&at(5020).meals===1,'duplicate meal')
         const tipped=at(5100,'tip');expect(!tipped.upright&&!tipped.active.length&&tipped.source===s.source,'tip')
       }else expect(!s.meals&&s.portions.length===1,'cancelled cook')
     }
     return results
   },mode)
   rows.push(...branches)
   await page.evaluate(()=>patioQA.dispose());await page.close()
   writeFileSync(resolve(out,`actions-${pass}.json`),JSON.stringify(rows,null,2));runs.push(rows)
 }}finally{await browser.close()}
 assert.deepEqual(runs[0],runs[1]);console.log('repeat agreed',runs[0].length)
}
