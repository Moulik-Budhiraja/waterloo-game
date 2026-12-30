// node tools/things/computer-lab-kit/check.mjs --case N --out EMPTY_DIR
// --retain keeps the view build for withStagedViews on the same checkout.
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import assert from 'node:assert/strict'
import {readdirSync,linkSync,readFileSync,existsSync,statSync,symlinkSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {difference} from '../asset-pipeline/matched.mjs'
const args=process.argv.slice(2)
const n=Number(args[args.indexOf('--case')+1]),out=resolve(args[args.indexOf('--out')+1])
assert([1,2,3].includes(n)&&!out.startsWith(process.cwd()))
mkdirSync(out,{recursive:true});assert.equal(readdirSync(out).length,0)
const rows=[],errors=[]
const save=()=>writeFileSync(resolve(out,'results.json'),JSON.stringify({n,revision:process.env.LAB_REVISION,rows,errors},null,2))
const input={code:'CPH',level:1,x:197.419574,z:-99.119387,yaw:-1.65,pitch:.21,eye:[115.6,6.25,245.45],target:[128,1.6,245.45]}
rows.push(input);save()
console.log('Building case',n)
await withViewBuild(out,async root=>{
 // Retain generated view files for replay on this checkout. Identical public
 // files stay in place. The running browser still uses the normal staged build.
 if(args.includes('--retain')){
  const staged=resolve(out,'staged')
  for(const name of readdirSync(root,{recursive:true})){
   const source=resolve(root,name),original=resolve('public',name),dest=resolve(staged,name)
   if(/\.(br|gz)$/.test(name)||!statSync(source).isFile())continue
   mkdirSync(dirname(dest),{recursive:true})
   if(existsSync(original)&&statSync(original).size===statSync(source).size&&readFileSync(original).equals(readFileSync(source)))symlinkSync(original,dest)
   else linkSync(source,dest)
  }
 }
 await (await import('esbuild')).stop()
 global.gc?.()
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('computer-lab-kit')){console.error(m.text().slice(0,900));if(m.text().includes('Shader Error'))errors.push(m.text())}})
  page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())})
  const date=new Date('2026-10-06T17:00:00Z')
  await page.clock.setFixedTime(date)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
  await page.addInitScript(()=>{
   let s=37
   Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
   const watch=new MutationObserver(()=>{
    if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
   })
   watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa&quality=high'
  async function enter(){
   console.log('Loading game')
   await page.goto(url,{timeout:90000})
   await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
   console.log('Travel')
   await page.evaluate(async ({code,level,x,z,yaw,pitch})=>{
    walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
    if(!await walk.go(x,z,yaw,pitch))throw Error('Travel rejected')
    const r=walk.rooms.load(walk.plan.layouts.find(l=>l.b.ref===code),level)
    walk.rooms.enter(r)
    walk.p.teleport(x,r.y+(r.decks.map(f=>f(...r.toRoom([x,z]))).find(y=>y!==undefined)??0),z,yaw)
    walk.chase.place(yaw,pitch);await r.ready;walk.update(0,true)
    await computerLabQA.ready()
    computerLabQA.lockWorld(37)
    window.closePose=walk.chase.camera.clone()
   },input)
  }
  async function observe(label){
   const result=await page.evaluate(()=>computerLabQA.observe())
   rows.push({label,...result});save()
   console.log(label,JSON.stringify({...result,screens:undefined}))
   assert.equal(result.places,160);assert.equal(result.fixed,120);assert.equal(result.groups,1)
   assert.equal(result.projectors,2);assert.equal(result.rolls,1)
   return result
  }
  async function frame(name,view,mask=false){
   const result=await page.evaluate(({view,eye,target,mask})=>{
    const r=walk.rooms.active,c=walk.chase.camera,q=computerLabQA
    c.copy(window.closePose)
    if(view==='W'){
     const [x,z]=r.world(eye[0],eye[2]),[a,b]=r.world(target[0],target[2])
     c.position.set(x,r.y+eye[1],z);c.lookAt(a,r.y+target[1],b);c.fov=76
    }else if(view.startsWith('F')){
     const [x,z]=r.world(124.8,245.45)
     c.position.set(x,r.y+Number(view.slice(1)),z);c.rotation.set(-Math.PI/2,2.45,0,'YXZ')
    }
    c.updateProjectionMatrix();c.updateMatrixWorld(true)
    q.cost(true);walk.render()
    const {x,y,z,inside,blocked,wet,calls,triangles}=walk.info(),cost=q.cost()
    if(walk.renderer.domElement.width!==1440||walk.renderer.domElement.height!==900)throw Error('Expected a 1440 by 900 drawing buffer')
    const png=walk.renderer.domElement.toDataURL().split(',')[1],camera=c.position.toArray()
    const coverage=mask?q.mask():null
    c.copy(window.closePose);c.updateProjectionMatrix();c.updateMatrixWorld(true)
    return {x,y,z,inside,blocked,wet,calls,triangles,cost,png,coverage,camera,sky:walk.waterloo.value.sky}
   },{view,mask,...input})
   const {png,coverage,...stats}=result
   const file=name+'-'+view
   writeFileSync(resolve(out,file+'.png'),Buffer.from(png,'base64'))
   if(coverage)writeFileSync(resolve(out,file+'-mask.png'),Buffer.from(coverage,'base64'))
   rows.push({file,...stats});save()
   console.log(file,stats.calls,stats.triangles,stats.cost.colour,stats.cost.shadow)
   assert(stats.cost.colour<=12&&stats.cost.shadow<=12&&stats.cost.triangles<=323600)
   if(!name.includes('without')&&!view.startsWith('F'))assert(stats.cost.colour>0)
  }
  async function pair(label){for(const v of ['C','W'])await frame(label,v)}
  await enter()
  await frame('0','C');await frame('1','W');await frame('2','C')
  const start=await observe('2')
  assert.equal(start.working,120);assert.equal(start.feeds,2)
  for(const [s,count] of Object.entries({cad:36,code:36,terminal:24,idle:24}))assert.equal(start.screens.filter(k=>k===s).length,count)
  if(n===1){
   const plan=await page.evaluate(()=>computerLabQA.place())
   assert.equal(plan.items.filter(p=>p.model==='portable'&&p.x>125&&p.z>240&&p.z<251).length,40)
   assert.deepEqual(start.screens.slice(0,3),['cad','code','terminal'])
   writeFileSync(resolve(out,'plan.json'),JSON.stringify(plan,null,2))
   await frame('3','W')
   await browser.close();browser=undefined
   const log=execFileSync(process.execPath,['--test','--test-concurrency=1','--test-name-pattern=120 computer|Both lab side aisles','tests/eng-south.test.mjs'],{encoding:'utf8'})
   writeFileSync(resolve(out,'sight-and-access.log'),log);console.log(log.slice(-350))
  }
  if(n===2){
   const hit=async (dose,mode)=>page.evaluate(([d,m])=>computerLabQA.contact(d,m),[dose,mode])
   for(const b of ['partition','pane']){
    assert.equal((await hit(19,b)).status,'blocked');assert.equal((await observe(b)).face,100)
   }
   assert.equal((await hit(19,'opening')).status,'accepted')
   assert.equal((await observe('3')).face,5);await pair('3')
   const second=await hit(1)
   assert.equal(second.status,'accepted')
   const broken=await observe('4')
   assert.equal(broken.face,0);assert.equal(broken.working,119);assert.equal(broken.hp,start.hp)
   assert.equal(broken.backing,100);assert.equal(broken.faceSocket,false);await pair('4')
   assert.deepEqual(await hit(1,'replay'),second);assert.deepEqual(await observe('5'),broken);await pair('5')
   await page.evaluate(()=>walk.things.flush())
   assert.equal((await observe('flush')).storage,'durable')
   await enter()
   assert.equal((await observe('6')).face,0);await pair('6')
   assert.equal((await page.evaluate(()=>computerLabQA.repair(false))).reason,'occupied')
   assert.equal((await observe('7')).working,119);await pair('7')
   assert.equal((await page.evaluate(()=>computerLabQA.repair(true))).status,'accepted')
   const restored=await observe('8');assert.equal(restored.face,100);assert.equal(restored.working,120);await pair('8')
  }
  if(n===3){
   await page.evaluate(()=>computerLabQA.fault('missing'))
   const failure=await observe('3');assert.match(failure.error,/missing-l0/);assert.equal(failure.published,start.published);await pair('3')
   await page.evaluate(()=>computerLabQA.fault('hold'))
   await pair('4')
   await page.evaluate(async()=>{const q=computerLabQA;q.fault('cancel');await q.stage();await q.ready();q.fault('resolve')})
   const next=await observe('6');assert.equal(next.readyCount,start.readyCount+1);assert.equal(next.registrations,start.registrations)
   await pair('6')
   for(const i of [0,1,2]){
    await page.evaluate(i=>computerLabQA.feeds(i),i)
    const status=await observe(7+i)
    assert.equal(status.feeds,i);assert.equal(status.available,i>0);await pair(String(7+i))
   }
   const views=['C','W','F25','F80','F202']
   for(const state of ['sound','broken']){
    if(state==='broken'){
     // Clear the previous forced reduction before measuring automatic detail.
     await page.evaluate(async()=>{await computerLabQA.stage();await computerLabQA.ready()})
     const hit=await page.evaluate(()=>computerLabQA.contact(20))
     assert.equal(hit.status,'accepted');assert.equal((await observe('broken')).working,119)
    }
    for(const mode of ['without','auto',0,1,2]){
     await page.evaluate(async mode=>{
      const q=computerLabQA;q.show(mode!=='without')
      if(typeof mode==='number'){await q.forceLevel(mode);await q.ready()}
     },mode)
     for(const v of views)await frame(state+mode,v,mode!=='without')
    }
   }
   await page.evaluate(()=>computerLabQA.forceLevel(0))
   await browser.close();browser=undefined
   const canvas=createCanvas(1440,900),ctx=canvas.getContext('2d')
   async function load(name){
    ctx.drawImage(await loadImage(resolve(out,name+'.png')),0,0)
    return ctx.getImageData(0,0,1440,900).data
   }
   async function read(name,without){
    const rgb=await load(name),mask=await load(name+'-mask')
    // The room depth pass excludes the exterior shell. A roof-hidden lab
    // renders identically when suppressed, so no pixel qualifies for a swap.
    if(without&&Buffer.from(rgb.buffer).equals(Buffer.from(without.buffer))){
     mask.fill(0)
     for(let i=3;i<mask.length;i+=4)mask[i]=255
     const image=ctx.createImageData(1440,900);image.data.set(mask);ctx.putImageData(image,0,0)
     writeFileSync(resolve(out,name+'-mask.png'),canvas.toBuffer('image/png'))
    }
    return {rgb,mask}
   }
   for(const state of ['sound','broken'])for(const v of views){
    const without=v.startsWith('F')?await load(state+'without-'+v):null
    const ref=await read(state+'0-'+v,without)
    for(const mode of ['auto',1,2]){
     const delta=difference(ref,await read(state+mode+'-'+v,without))
     rows.push({state,v,mode,...delta});save()
     if(mode==='auto'&&!v.startsWith('F'))assert(delta.pass,JSON.stringify(delta))
    }
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS case',n)
 }finally{save();try{await browser?.close()}finally{server.kill()}}
})
