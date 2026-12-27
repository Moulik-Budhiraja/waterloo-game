import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
const arg=k=>process.argv[process.argv.indexOf('--'+k)+1]
const out=resolve(arg('out')),which=Number(arg('case'))
assert([1,2,3,4,5,6,7,8,9].includes(which)&&!out.startsWith(process.cwd()+'/'))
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
 if(which>=7){
   if(which!==9)await page.evaluate(()=>{
     // Leave space for the removable garage slab, including the thin saucer base.
     for(const {mesh} of walk.terrain.tiles.values())mesh.position.y-=.08
   })
   const advance=t=>page.evaluate(t=>{
     while(t-walk.p.elapsed>1e-9){
       const step=Math.min(1/120,t-walk.p.elapsed)
       walk.update(step)
     }
     return sledQA.observe()
   },t)
   async function record(tag,views=['C','W']){
     const stats={}
     for(const v of views){
       const {full,mask,...cost}=await page.evaluate(({v,tag})=>{
         const canvas=document.querySelector('#scene'),tmp=document.createElement('canvas')
         tmp.width=canvas.width;tmp.height=canvas.height
         const g=tmp.getContext('2d',{willReadFrequently:true})
         function draw(hide){
           const renderer=walk.renderer,original=renderer.renderBufferDirect,passes={}
           renderer.renderBufferDirect=function(camera,scene,geometry,material,...args){
             const k=(material.isMeshDepthMaterial||material.isMeshDistanceMaterial?'shadow':'colour')+'/'+camera.id
             const cost=passes[k]??=[0,0],before={...renderer.info.render}
             original.call(this,camera,scene,geometry,material,...args)
             cost[0]+=renderer.info.render.calls-before.calls
             cost[1]+=renderer.info.render.triangles-before.triangles
           }
           try{sledQA.capture(v,hide)}finally{renderer.renderBufferDirect=original}
           const {calls,triangles}=walk.renderer.info.render
           g.drawImage(canvas,0,0)
           return {calls,triangles,passes,pixels:g.getImageData(0,0,tmp.width,tmp.height)}
         }
         const a=draw(true),b=draw(false),full=tmp.toDataURL()
         let n=0,max=0,lost=0
         const data=b.pixels.data
         window.gridRefs??={}
         const prior=window.gridRefs[v],coverage=new Uint8Array(data.length/4)
         for(let j=0;j<data.length;j+=4){
           coverage[j/4]=Number([0,1,2].some(k=>data[j+k]!==a.pixels.data[j+k]))
           if(tag==='repeat'||tag==='disposed'){
             if(coverage[j/4]!==prior.coverage[j/4])lost++
             for(let k=0;k<3;k++)max=Math.max(max,Math.abs(data[j+k]-prior.data[j+k]))
           }
         }
         if(tag==='grid106'||tag==='unloaded')window.gridRefs[v]={data:data.slice(),coverage}
         for(let i=0;i<b.pixels.data.length;i+=4){
           if([0,1,2].every(j=>a.pixels.data[i+j]===b.pixels.data[i+j]))b.pixels.data.fill(0,i,i+3)
           else n++
         }
         g.putImageData(b.pixels,0,0)
         const passes=Object.entries(b.passes).map(([k,[c,t]])=>[k,c-(a.passes[k]?.[0]??0),t-(a.passes[k]?.[1]??0)]).filter(([,c,t])=>c||t)
         return {full,mask:tmp.toDataURL(),n,max,lost,passes,calls:b.calls-a.calls,triangles:b.triangles-a.triangles,base:[a.calls,a.triangles]}
       },{v,tag})
       for(const [suffix,data] of [['',full],['-mask',mask]])writeFileSync(resolve(out,(mode==='resident'?'resident-':'')+tag+'-'+v+suffix+'.png'),Buffer.from(data.split(',')[1],'base64'))
       stats[v]=cost
     }
     console.log(tag,JSON.stringify(stats))
     return stats
   }
   if(which>=8){
     const {plan}=await import('../../../tests/world.mjs')
     const {homes,homeEntries}=await import('../../../src/city-homes.ts')
     const {municipality}=await import('../../../src/things/held-props-and-grips/municipality.ts')
     const rows=plan.layouts.filter(({b,edges})=>homes.has(b.city?.style)&&edges.some(e=>homeEntries(b,e).some(d=>d.garage)))
       .map(({b})=>({city:municipality(...b.p[0]),building:String(b.id)}))
     await qa('facades',rows)
     if(which===8){
       const a=await qa('cover')
       await qa('facades',rows.reverse())
       assert.deepEqual(await qa('cover',true),a)
       assert.equal(a.eligible.length,106)
       assert(a.rows.every(r=>r.reason==='missing geometry'))
       writeFileSync(resolve(out,'facades.json'),JSON.stringify(a))
     }
   }
   if(which===9){
     await advance(.1)
     for(const [n,tag] of [[0,'empty'],[4,'grid4'],[106,'grid106'],[106,'repeat'],[0,'unloaded'],[0,'disposed']]){
       if(n===106)await advance(.2)
       const manifest=await qa('grid',n)
       console.log('manifest',manifest)
       assert.equal(manifest.bodies,n)
       const costs=await record(tag,['C','W','F'])
       for(const c of Object.values(costs))assert(!c.lost&&c.max<=2&&c.passes.every(([,d,t])=>d<=6*n&&t<=4000*n)&&(!n||c.n))
     }
     return
   }
   const resident=mode==='resident',entry=await qa('garage',resident);console.log(entry)
   await record('start',['C','W','close'])
   await advance(.1)
   if(which===8){
     const a=await qa('cover')
     await advance(.2)
     const b=await qa('cover',true)
     assert.deepEqual(a,b)
     writeFileSync(resolve(out,'coverage.json'),JSON.stringify(a))
     console.log(a.rows.length,a.eligible.length,a.mix,a.open,a.closed,a.missing)
     assert.equal(a.eligible.length,107)
     assert.deepEqual(a.mix,[6,4,4,2])
     assert(a.open.scheduled&&!a.closed.scheduled)
     await record('reverse')
     await advance(.3)
     const stream=await qa('stream')
     console.log(stream)
     assert.equal(new Set(stream.ids).size,14)
     assert.equal(stream.roots,1)
     assert.equal(stream.seats.length,2)
     await advance(.4);await record('consumers')
     return
   }
   await qa('aim')
   console.log('winner',(await qa('observe')).winner)
   if(!resident)await page.keyboard.down('e')
   await advance(.15)
   if(!resident)await page.keyboard.up('e')
   await record('begin')
   for(const t of [.68,1.22,1.3]){
     const o=await advance(t)
     if(resident&&t===.68){const result=await qa('resident');console.log(result);assert(result.ok)}
     console.log(t,o.events,o.held)
     await record('time'+t)
     if(t===1.3)assert.equal(o.unit.grip,2)
   }
   for(const t of [3.3,7.3,11.3,13.3]){
     const o=await page.evaluate(t=>{
       const p=walk.p,orig=walk.phys.height
       walk.phys.height=function(x,z){return x>589.3&&x<591?-2.1355+.1*Math.max(0,172.3-z):orig.call(this,x,z)}
       try{
         while(t-p.elapsed>1e-9){
           const step=Math.min(1/120,t-p.elapsed),s=p.elapsed+step-1.3
           p.x=588.2+Math.min(s,2,12-s);p.z=172.3-Math.max(0,Math.min(s-2,10-s))
           p.heading=s<=2?-Math.PI/2:s<=6?0:s<=10?Math.PI:Math.PI/2
           walk.update(step)
         }
         return sledQA.observe()
       }finally{walk.phys.height=orig}
     },t)
     console.log(t,o.feet,o.held,o.fits)
     assert.equal(o.unit.grip,2)
     if(t===7.3)assert(Math.abs(o.feet[1]+1.7355)<.001)
     await record('time'+t)
   }
   await page.evaluate(()=>{walk.p.heading=0;walk.update(0,true);walk.chase.camera?.updateMatrixWorld?.()})
   await advance(13.4)
   await page.evaluate(()=>{const c=walk.camera??walk.chase.camera;c.lookAt(588.2,-2.1355,171.6);c.updateMatrixWorld()})
   if(resident){
     for(const mode of ['occupied','cancel']){
       const r=await qa('returnTest',mode)
       assert(!r.result&&r.holder===entry.a&&r.roots===1)
     }
     assert((await qa('returnTest','clear')).result)
   }else await page.mouse.click(480,300)
   await advance(13.45);await record('return')
   const end=await advance(13.741)
   console.log('end',end.unit?.storage,end.unit?.xyz,end.events,end.held)
   await record('stored',['C','W','close'])
   assert(end.unit.storage&&!end.held&&end.roots===1)
   await page.evaluate(async()=>{walk.things.flush();walk.things.stop();await walk.things.restart()})
   await page.waitForFunction(()=>window.sledQA)
   await qa('garage',resident,true)
   await qa('aim');await page.keyboard.down('e')
   await advance(13.8);await page.keyboard.up('e')
   const closed=await advance(15)
   assert.equal(closed.unit.revision,end.unit.revision)
   assert.equal(closed.unit.id,end.unit.id)
   await record('closed')
   const stale=await qa('stale')
   console.log(stale)
   assert(!stale.stock&&stale.roots===1&&stale.result.reason==='revoked')
   return
 }
 if(which>=4){
   const wall=which===6?mode:undefined,grade=mode.startsWith('grade')?.1:0
   const packed=mode==='passes'?undefined:mode.endsWith('fresh')?0:1
   const prepare=()=>qa('prepare',{form,strip:true,grade,packed,wall})
   const record=async(tag,close=false)=>{
     const r=await qa('result')
     writeFileSync(resolve(out,name+'-'+tag+'.json'),JSON.stringify(r))
     for(const v of close?['C','W','close']:['C','W']){
       const images=await page.evaluate(v=>{
         const canvas=document.querySelector('#scene'),tmp=document.createElement('canvas')
         tmp.width=canvas.width;tmp.height=canvas.height
         const g=tmp.getContext('2d',{willReadFrequently:true})
         function draw(hide){sledQA.capture(v,hide);g.drawImage(canvas,0,0);return g.getImageData(0,0,tmp.width,tmp.height)}
         const base=draw(true),frame=draw(false),full=tmp.toDataURL()
         for(let i=0;i<frame.data.length;i+=4){
           if([0,1,2].every(j=>base.data[i+j]===frame.data[i+j]))frame.data.fill(0,i,i+3)
         }
         g.putImageData(frame,0,0)
         return [full,tmp.toDataURL()]
       },v)
       images.forEach((data,i)=>writeFileSync(resolve(out,name+'-'+tag+'-'+v+(i?'-mask':'')+'.png'),Buffer.from(data.split(',')[1],'base64')))
     }
     console.log(name,tag,r.position,r.body.velocity,r.friction,r.frame?.gain,r.wall?.position)
     return r
   }
   await prepare();await record('start')
   // The first tenth is a hold before releasing the prepared body.
   await page.evaluate(()=>{for(let i=0;i<12;i++)walk.update(1/120)})
   if(which===4){
     await qa('launch');await record('launch')
     await qa('solve',1)
     const r=await record('end',true),mu=r.friction
     const i=['saucer','toboggan','carpet','wood'].indexOf(form)
     assert(Math.abs(mu-[[.18,.15,.2,.24],[.065,.055,.08,.045]][packed][i])<1e-8)
     assert(Math.abs(171.3-r.position[2]-4+4.905*mu)<.05&&Math.abs(Math.hypot(...r.body.velocity)-4+9.81*mu)<.05)
   }
   if(grade){
     await record('release')
     await qa('solve',1)
     const r=await record('end')
     assert(Math.abs(r.position[2]-166.3-packed*.22)<(packed?.05:.02))
     if(packed){
       await qa('removeSupport');await record('removed')
       await qa('solve',.42)
       const a=await record('fall')
       assert(a.body.velocity[1]<-3&&!a.frame.support&&!a.frame.gain&&!a.frame.strength)
     }
   }
   if(mode==='passes'){
     for(const [i,expected] of [0,.5,1].entries()){
       if(i)await prepare()
       await qa('launch');await qa('solve',1/120)
       assert.equal((await record('entry'+i)).packed,expected)
       await qa('solve',119/120);await record('exit'+i)
     }
     for(const [tag,opt,mu] of [
       ['other',{level:'upper'},.15],['retained',{snowDepthM:.069},.055],
       ['reset',{snowDepthM:.070},.15],['dry',{cover:.49},Math.sqrt(.6*.35)],
       ['half',{cover:.5},.15],['ice',{ice:.5},Math.sqrt(.6*.35)]]){
       await prepare();await qa('snow',opt);await qa('solve',1/120)
       assert(Math.abs((await record(tag)).friction-mu)<1e-8)
     }
   }
   if(wall){
     assert((await qa('load',['rear','front'])).ok)
     assert.equal((await record('loaded')).body.mass,71.9)
     await qa('solve',.1)
     for(const a of ['third','rear']){
       assert(!(await qa('load',[a])).ok)
       assert.equal((await record(a)).riders.filter(Boolean).length,2)
     }
     await qa('solve',.1);await qa('launch');await record('launch')
     await qa('solve',1)
     const r=await record('impact')
     const hits=r.reports.filter(e=>e.kind==='impact'&&[e.data.a.id,e.data.b.id].includes('barrier')&&[e.data.a.id,e.data.b.id].includes(r.handle.id))
     assert(hits.length)
     const hit=hits[0].data
     console.log('impulse',JSON.stringify(hits))
     assert(hit.impulse>0)
     for(const {data} of hits)assert(data.reaction[0].every((x,i)=>x===-data.reaction[1][i]))
     if(wall==='fixed'){
       assert.equal(hits.length,1)
       assert.equal(r.wall.position[2],168.665)
       assert(r.position[2]-.585>168.615)
     }else assert(r.wall.position[2]<168.665&&r.body.velocity[2]>-4)
     assert(await qa('detach'));assert(!(await qa('load',['next'])).ok)
     const a=await record('lost'),lost=a.reports.filter(e=>e.kind==='supportLost')
     assert.equal(lost.length,1);assert.equal(lost[0].data.release.length,2)
     assert.equal(a.availableSeats,0);assert(!a.riders.some(Boolean))
   }
   return
 }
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
 assert(walking.feet[2]<172.3&&walking.held?.hands===2&&!walking.unit.body)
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
 assert(!end.held&&end.unit.grip===0&&end.unit.revision===2&&end.unit.body?.mode==='awake')
 }finally{await page.close()}
 }
 const forms=['saucer','toboggan','carpet','wood']
 const variants=which===7?[["saucer","city"],["saucer","resident"]]:which>=8?[["saucer","city"]]:which===4?forms.flatMap(f=>['fresh','packed'].map(m=>[f,m])):which===5?['grade-fresh','grade-packed','passes'].map(m=>['toboggan',m]):which===6?['fixed','free'].map(m=>['toboggan',m]):which===1?forms.flatMap(f=>['tap','touch','hold'].map(m=>[f,m])):which===2?['glass','move','miss','reload','late'].map(m=>['saucer',m]):[['carpet','detail']]
 for(const [f,m] of variants)if(m!==process.env.SKIP&&(!process.env.MODE||process.env.MODE===m)&&(!process.env.FORM||process.env.FORM===f))await trial(f,m)
 }finally{await browser?.close();server.kill()}
}
if(process.env.SLED_ROOT)await run(process.env.SLED_ROOT)
else await withViewBuild(out,run)
