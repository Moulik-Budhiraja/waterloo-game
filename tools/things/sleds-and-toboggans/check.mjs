import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
const arg=k=>process.argv[process.argv.indexOf('--'+k)+1]
const out=resolve(arg('out')),which=Number(arg('case'))
assert([1,2,3].includes(which)&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
const sequence=['ready','begin','fit','contact','commit','attach','finish','release','settled']
const times=[0,.1,.68,.68,.68,.68,1.22,2.10,2.44]
function verify(r,events=sequence,at=times){
  assert.equal(r.roots,1)
  assert.deepEqual(r.events.map(e=>e.type),events)
  for(const [i,e] of r.events.entries())assert(Math.abs(e.time-at[i])<=1/120+1e-8,e.type+' '+e.time)
}
async function run(root){
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'+(process.env.PLAIN?'&plain':'')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 async function trial(form,mode){
 const touch=mode==='touch',name=form+'-'+mode
 const page=await browser.newPage({viewport:{width:960,height:600},hasTouch:touch,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
 try{
 page.on('pageerror',e=>console.error(e.message.slice(0,400)))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,220))})
 const utc='2026-12-26T17:00:00Z'
 await page.clock.setFixedTime(new Date(utc))
 await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
 await page.addInitScript(()=>{
 let s=138
 Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
 })
 await page.goto(url)
 await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
 await page.evaluate(async()=>{
 walk.freeze();walk.controls.clear()
 if(!window.sledQA)throw Error(JSON.stringify(walk.things.trace().slice(-10)))
 await walk.go(588.2,172.3,0,.32)
 await walk.terrain.loadStart(588.2,172.3,410)
 if(new URL(location.href).searchParams.has('plain'))for(const {mesh,texture} of walk.terrain.tiles.values()){
   mesh.material=new mesh.material.constructor({color:0x859461})
 }
 Object.assign(walk.p,{heading:0,phase:0,elapsed:0})
 walk.update(0,true)
 })
 const qa=(n,...a)=>page.evaluate(([n,...a])=>sledQA[n](...a),[n,...a])
 if(which!==3)await qa('prepare',{form,glass:mode==='glass',late:mode==='late'})
 const advance=t=>page.evaluate(t=>{
 while(t-walk.p.elapsed>1e-9){
 const before=walk.p.elapsed
 walk.update(Math.min(1/120,t-before))
 if(walk.p.elapsed<=before)throw Error('Stopped clock')
 }
 return sledQA.observe()
 },t)
 const shot=async(tag,views=['C','W'])=>{
 for(const v of views){
 await qa('capture',v)
 await page.screenshot({path:resolve(out,name+'-'+tag+'-'+v+'.png')})
 }
 }
 if(which===3){
   const results=[]
   await advance(.1)
   await qa('prepare',{row:true})
   await shot('row',['C','W','F'])
   await advance(.2)
   for(const level of [2,1,0])await qa('prepare',{row:true,level})
   for(const wear of [0,128,384])for(const tint of [0,32,64,96]){
     const seed=wear+tint
     for(const level of [0,1]){
       const costs=await qa('detail',level)
       assert.equal(costs.filter(c=>c.level===1).length,level)
       assert.equal(costs[2].triangles,level?392:488)
       await qa('tint',seed)
       for(const v of ['C','W','F']){
         const frame=await page.evaluate(({v,level})=>{
           const canvas=document.querySelector('#scene')
           const tmp=document.createElement('canvas')
           tmp.width=canvas.width;tmp.height=canvas.height
           const g=tmp.getContext('2d',{willReadFrequently:true})
           function draw(hide){
             sledQA.capture(v,hide)
             g.drawImage(canvas,0,0)
             return g.getImageData(0,0,tmp.width,tmp.height).data
           }
           const base=draw(true),pixels=draw(false)
           const image=tmp.toDataURL()
           const mask=new Uint8ClampedArray(pixels.length)
           let count=0,max=0,changed=0
           window.refs??={}
           const prior=window.refs[v]
           for(let i=0;i<pixels.length;i+=4){
             const hit=pixels[i]!==base[i]||pixels[i+1]!==base[i+1]||pixels[i+2]!==base[i+2]
             if(hit)count++
             mask[i]=mask[i+1]=mask[i+2]=hit?255:0;mask[i+3]=255
             if(level){
               if(mask[i]!==prior.mask[i])changed++
               for(let k=0;k<3;k++)max=Math.max(max,Math.abs(pixels[i+k]-prior.pixels[i+k]))
             }
           }
           if(!level)window.refs[v]={pixels,mask}
           g.putImageData(new ImageData(mask,tmp.width,tmp.height),0,0)
           return {count,max,changed,image,coverage:tmp.toDataURL()}
         },{v,level})
         const {image,coverage,...stats}=frame
         for(const [suffix,data] of [['',image],['-mask',coverage]])writeFileSync(resolve(out,seed+'-'+level+'-'+v+suffix+'.png'),Buffer.from(data.split(',')[1],'base64'))
         results.push({seed,level,v,...stats})
         console.log('pair',seed,level,v,stats)
       }
     }
   }
   writeFileSync(resolve(out,'details.json'),JSON.stringify(results))
   if(results.some(r=>!r.count||r.max>2||r.changed))throw Error('Detail mismatch')
   return
 }
 await shot('start')
 await advance(.1);await qa('aim')
 console.log(name,JSON.stringify(await qa('observe')))
 if(touch)await page.tap('#act')
 else await page.keyboard.down('e')
 await advance(.15);await shot('begin')
 if(!touch&&mode!=='hold')await page.keyboard.up('e')
 if(mode==='move'){await advance(.4);await page.keyboard.down('w');await advance(.5);await page.keyboard.up('w')}
 if(mode==='miss'){await advance(.67);await qa('fault',.05)}
 console.log('contact',JSON.stringify(await advance(.68)))
 await shot('contact')
 if(mode==='miss'){await advance(.78);await shot('recovered')}
 await advance(1.22);await shot('finish')
 await advance(1.3);await shot('carry',['C','W','close'])
 if(which===2){
   if(mode==='reload'){
     await page.evaluate(async()=>{walk.things.flush();walk.things.stop();await walk.things.restart()})
     await page.waitForFunction(()=>window.sledQA&&sledQA.observe().roots===1)
     await page.evaluate(()=>walk.update(0,true))
     await shot('reload')
   }
   const result=await qa('observe')
   console.log('recovery',mode,JSON.stringify(result))
   writeFileSync(resolve(out,name+'.json'),JSON.stringify(result))
   if(mode==='glass')verify(result,['ready','refusal'],[0,.1])
   if(mode==='move')verify(result,['ready','begin','cancel','finish'],[0,.1,.4,.5])
   if(mode==='miss')verify(result,['ready','begin','miss','finish'],[0,.1,.68,.78])
   if(mode==='reload'){
     verify(result,['ready','attach'],[0,0])
     assert.equal(result.events[1].reason,'restored')
     assert.equal(result.unit.revision,1)
   }
   if(mode==='late')verify(result,sequence.slice(0,7))
   assert.equal(result.unit.grip,['reload','late'].includes(mode)?2:0)
   return
 }
 if(touch)await page.evaluate(()=>walk.controls.stickY=1)
 else await page.keyboard.down('w')
 if(mode==='hold'){await advance(1.4);await page.keyboard.up('e')}
 const walking=await advance(1.9)
 assert(walking.feet[2]<172.3&&walking.held?.hands===2)
 assert.equal(walking.fits.length,2)
 assert(walking.fits.every(f=>f.status==='fit'&&f.position<=.02),JSON.stringify(walking.fits))
 if(touch)await page.evaluate(()=>walk.controls.stickY=0)
 else await page.keyboard.up('w')
 await advance(2.1);await shot('walk')
 if(touch)await page.tap('#primary')
 else await page.mouse.click(480,300)
 await advance(2.15);await shot('release')
 const end=await advance(2.441)
 console.log('end',JSON.stringify(end))
 writeFileSync(resolve(out,name+'.json'),JSON.stringify(end))
 await shot('end')
 verify(end)
 assert(!end.held&&end.unit.grip===0&&end.unit.revision===2)
 }finally{await page.close()}
 }
 const forms=['saucer','toboggan','carpet','wood']
 const variants=which===1?forms.flatMap(f=>['tap','touch','hold'].map(m=>[f,m])):which===2?['glass','move','miss','reload','late'].map(m=>['saucer',m]):[['carpet','detail']]
 for(const [f,m] of variants)if(m!==process.env.SKIP&&(!process.env.MODE||process.env.MODE===m)&&(!process.env.FORM||process.env.FORM===f))await trial(f,m)
 }finally{await browser?.close();server.kill()}
}
if(process.env.SLED_ROOT)await run(process.env.SLED_ROOT)
else await withViewBuild(out,run)
