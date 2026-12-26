// Run the R fixtures in a fresh external folder. Case 0 runs all three.
import {compare} from './pair.mjs'
import {mkdirSync,copyFileSync} from 'node:fs'
import {withViewBuild} from '../../build.mjs'
import {load} from '../../world/wishlist.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,writeFileSync,realpathSync,existsSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
mkdirSync(process.argv[5],{recursive:true})
const n=Number(process.argv[3]),out=realpathSync(process.argv[5])
assert(!(out+sep).startsWith(realpathSync('.')+sep))
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const report={blocks:blocks.length,city:blocks.filter(b=>b.city).length,
  consumers:load().filter(i=>i.deps.includes('soft-furnishings')).map(i=>i.id),
  installed:['room-furnishing-generator','residential-window-family','beds-and-bedroom-furniture','sofas-and-armchairs','soft-furnishings'].filter(id=>existsSync('src/things/'+id+'/thing.ts'))}
console.log(report)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',timeout:240000,headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  for(const mode of n===678?['day','night','room']:[4,5,45].includes(n)?(n===5?['night']:['day','night']):['room']){
   const room=mode==='room',night=mode==='night'
   const sky=night?'Rain':'Clear',minute=night?1260:room?720:780
   const clock=Date.parse(room?'2026-12-19T17:00:00Z':night?'2026-10-07T01:00:00Z':'2026-10-06T17:00:00Z')
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
   page.setDefaultTimeout(720000)
   const errors=[]
   page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
   await page.clock.setFixedTime(new Date(clock))
   await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
   await page.addInitScript(({seed,sky,minute})=>{
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky,minute}))
    const observer=new MutationObserver(()=>{
     if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
    })
    observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
   },{seed:room?12345:37,sky,minute})
   page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-1500))})
   console.log('opening room')
   await page.goto(url,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
   const setup=await page.evaluate(async({room,sky,minute})=>{
    const w=walk
    w.freeze();w.controls.clear()
    await document.fonts.ready
    w.waterloo.set({sky,minute})
    let id,level
    if(room){
     await w.go(-392,73,0,.3)
     const layout=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(layout,1)
     await r.ready
     w.rooms.enter(r)
     w.p.teleport(-379.511470,r.y,81.553753,-.836163)
     w.chase.place(-.836163,.23)
     id=layout.b.id;level=r.level
    }else{
     if(!await w.go(-243.36,556.05,-.6246,-.08))throw Error('Arrival failed')
     await w.terrain.loadStart(-243.36,556.05,410)
     while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
     id=w.plan.data.blocks.find(b=>b.id===222365343).id
    }
    w.update(0,true)
    await w.materialQA.settled()
    return [id,level,w.waterloo.value.sky,w.waterloo.value.minute]
   },{room,sky,minute})
   assert.deepEqual(setup,[room?440380006:222365343,room?1:undefined,sky,minute])
   if(room)await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate')&&walk.furnitureQA)
   console.log('room ready')
   await page.waitForFunction(()=>window.textileQA)
   const blank=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=960;canvas.height=540
    const g=canvas.getContext('2d')
    g.fillRect(0,0,960,540)
    return canvas.toDataURL().split(',')[1]
   })
   writeFileSync(join(out,'zero.png'),Buffer.from(blank,'base64'))
   const call=(method,...args)=>page.evaluate(([k,args])=>window.textileQA[k](...args),[method,args])
   async function shoot(key){
    for(const wide of [false,true]){
     const name=key+(wide?'-wide':'-follow')
     const r=await page.evaluate(wide=>{
      const w=walk,c=w.chase.camera,old=c.clone(),shown=w.avatar.model.visible
      if(wide){
       w.avatar.model.visible=true
       c.position.set(-382.157532,5.499,81.264962);c.lookAt(-378.769394,4.559,80.883438);c.fov=68
      }
      c.updateProjectionMatrix();c.updateMatrixWorld()
      const canvas=w.renderer.domElement
      w.render();w.render()
      const a=canvas.toDataURL().split(',')[1]
      w.render()
      const b=canvas.toDataURL().split(',')[1]
      const {calls,triangles,blocked}=w.info()
      if(blocked||Math.abs(w.p.x+379.511470)>.001||Math.abs(w.p.z-81.553753)>.001)throw Error('Moved or blocked')
      w.avatar.model.visible=shown;c.copy(old);c.updateMatrixWorld()
      return {a,b,calls,triangles,blocked}
     },wide)
     writeFileSync(join(out,name+'.png'),Buffer.from(r.a,'base64'))
     if(r.a===r.b){
      copyFileSync(join(out,name+'.png'),join(out,name+'-auto.png'))
      copyFileSync(join(out,'zero.png'),join(out,name+'-delta.png'))
     }else{
      writeFileSync(join(out,name+'-auto.png'),Buffer.from(r.b,'base64'))
      const pixels=async png=>page.evaluate(async png=>{
       const img=new Image();img.src='data:image/png;base64,'+png;await img.decode()
       const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height
       const g=canvas.getContext('2d');g.drawImage(img,0,0)
       return Array.from(g.getImageData(0,0,img.width,img.height).data)
      },png)
      const a=await pixels(r.a),b=await pixels(r.b)
      const alpha=pixels=>Uint8Array.from({length:pixels.length/4},(_,i)=>pixels[4*i+3]>0?1:0)
      const delta=compare(a,b,alpha(a),alpha(b))
      console.log(name,'max channel difference',delta.peak)
      const png=await page.evaluate(data=>{
       const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540
       canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),960,540),0,0)
       return canvas.toDataURL().split(',')[1]
      },Array.from(delta.delta))
      writeFileSync(join(out,name+'-delta.png'),Buffer.from(png,'base64'))
     }
     report[name]={calls:r.calls,triangles:r.triangles,blocked:r.blocked,equal:r.a===r.b}
     console.log(name,report[name])
    }
   }
   if(n===678){
    await (await import('./survey.mjs')).survey({page,room,mode,out,report,kit,call,shoot})
    await page.close()
    assert.deepEqual(errors,[])
    continue
   }
   if(!room){
    const lab=(method,...args)=>page.evaluate(([method,args])=>window.windowLab[method](...args),[method,args])
    const act=(...args)=>lab('act',...args)
    async function record(label,detail=true){
     for(const camera of detail?['H','HW','HD','inside']:['H','HW']){
      const name=mode+'-'+label+'-'+camera
      const result=await page.evaluate(camera=>{
       const w=walk,c=w.chase.camera,old=c.clone(),shown=w.avatar.model.visible
       if(w.info().blocked||Math.abs(w.p.y-4.76105)>.001)throw Error('Invalid arrival '+w.p.y)
       if(camera==='H'&&c.position.distanceTo(c.position.clone().set(-245.867612,6.426465,560.246788))>.001)throw Error('Chase pose')
       if(camera!=='H'){
        w.avatar.model.visible=false
        if(camera==='HW'){c.position.set(-252,13,566);c.lookAt(-240,6,550)}
        if(camera==='HD'){c.position.set(-243.8,6.5,550.7);c.lookAt(-243.1,6.55,548.84)}
        if(camera==='inside'){c.position.set(-243.094784+26.24/22.436007,6.55,548.840903-36.4/22.436007);c.lookAt(-243.094784,6.55,548.840903)}
       }
       c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
       w.render();w.render()
       const a=w.renderer.domElement.toDataURL().split(',')[1]
       w.render()
       const equal=w.renderer.domElement.toDataURL().split(',')[1]===a
       w.avatar.model.visible=shown;c.copy(old);c.updateMatrixWorld()
       return {a,equal}
      },camera)
      writeFileSync(join(out,name+'.png'),Buffer.from(result.a,'base64'))
      assert(result.equal,name)
      copyFileSync(join(out,name+'.png'),join(out,name+'-auto.png'))
      copyFileSync(join(out,'zero.png'),join(out,name+'-delta.png'))
      report[name]={equal:true}
     }
     console.log(mode,label)
    }
    await record('control')
    await lab('prepare')
    if(n!==5)for(const kind of ['lined','lace','vertical','venetian','roller','flag','foil']){
     await lab('stage',kind)
     for(const f of [0,.5,1]){
      const state=await act('force',f)
      if(kind==='flag'||kind==='foil')assert.equal(state,false)
      else assert.equal(state.fraction,f)
      await record(kind+'-'+f)
     }
     for(const power of [0,60]){await act('light',power);await record(kind+'-lamp'+power)}
    }
    if(night&&n!==4){
     await lab('stage','roller');await record('start',false)
     const steps=['request','cancel','contact','request','contact','half','obstruct','close','close','clear','request','contact','close','close','reload','break','repair','fault','repair','floor','request','pane','rain']
     for(const [i,step] of steps.entries()){
      const result=await act(step),state=await lab('state')
      console.log(step,result,state)
      if(typeof result==='boolean')assert.equal(result,![2,7,8,20].includes(i))
      assert.equal(state.fraction,i<5?0:i<12?.5:1)
      assert.equal(state.visible,i!==15)
      assert.equal(state.pane,i<21)
      assert.equal(state.size,1)
      assert.equal(state.coverage.direct,i<5||i===15?1:0)
      await record('step'+i+'-'+step,i>=21)
     }
    }
    if(night&&n!==4){
     const hd=label=>readFileSync(join(out,'night-step'+label+'-HD.png'))
     assert(!hd('21-pane').equals(hd('22-rain')),'Wet fabric should respond to the weather receipt')
    }
    await lab('reset');await page.close();assert.deepEqual(errors,[]);continue
   }
   async function inspect(label){
    const png=await page.evaluate(label=>{
     const w=walk,c=w.chase.camera,old=c.clone(),shown=w.avatar.model.visible
     const sofa=['rug','cushion-500','folded'].includes(label)
     const origin=c.position.clone().set(sofa?-379.306347:-378.984596,3.099,sofa?80.721633:81.077829)
     const world=(x,y,z)=>origin.clone().set(x,y,z).applyAxisAngle(origin.clone().set(0,1,0),-.836163).add(origin)
     const [eye,target]=label==='rug'?[[0,2.48,2.55],[0,0,1.7]]:
      sofa?[[.88,1.21,.79],[1.45,.705,0]]:
      label==='drape'?[[.55,1.18,.6],[1.4,.74,0]]:[[1.39,1.96,1.68],[0,.45,0]]
     w.avatar.model.visible=false
     c.position.copy(world(...eye));c.lookAt(world(...target));c.fov=56;c.updateProjectionMatrix();c.updateMatrixWorld()
     w.render();w.render()
     const result=w.renderer.domElement.toDataURL().split(',')[1]
     w.avatar.model.visible=shown;c.copy(old);c.updateMatrixWorld()
     return result
    },label)
    writeFileSync(join(out,label+'-detail.png'),Buffer.from(png,'base64'))
   }
   async function kit(kind){
    await call('reset')
    await page.evaluate(async kind=>{
     const w=walk,f=w.furnitureQA
     f.reset();w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
     w.chase.place(-.836163,.23);w.update(0,true)
     await f.stage(kind);f.record()
    },kind)
    await shoot(kind+'-'+Object.keys(report).length)
   }
   if(n===9){
    await kit('bed')
    await call('stage','single',0);await inspect('single')
    await call('stage','double')
    for(const a of ['reserve','load','lift','lower','rest','exit'])await call('receipt',0,a,a==='lift'?140:a==='lower'?70:0)
    await inspect('double')
    await call('stage','drape');await call('force',138);await inspect('drape')
    await kit('sofa')
    await call('stage','cushion-500');await inspect('rug');await inspect('cushion-500')
    await call('stage','folded');await inspect('folded')
   }
   if(!n||n===1){
    await kit('bed')
    for(const [step,t] of [1,0,1/3,2/3,1].entries()){
     const r=await call('stage','single',t)
     console.log('village',r.folds)
     assert.equal(r.folds[0],t<1/3?600:t<2/3?250:0)
     await shoot('village-'+step)
    }
    await call('stage','double');await shoot('double')
    for(const a of ['reserve','load','lift','lower','rest','make','exit']){
     assert.equal(await call('receipt',0,a,a==='lift'?140:a==='lower'?70:0),a!=='make')
     await shoot(a)
    }
    assert.deepEqual((await call('reload')).folds,[600,0]);await shoot('reload')
    assert(await call('receipt',0,'make'));await shoot('made')
    assert(await call('receipt',1,'reserve'));assert(await call('receipt',1,'cancel'))
    assert.deepEqual((await call('sample')).folds,[0,0]);await shoot('cancel')
   }
   if(!n||n===2){
    await kit('sofa')
    for(const name of ['cushion-500','folded']){
     await call('stage',name);await shoot(name);await inspect(name)
     if(name==='cushion-500')await inspect('rug')
    }
    await call('reset');await page.evaluate(()=>walk.furnitureQA.reset());await shoot('reset')
   }
   if(!n||n===3){
    await kit('bed')
    await call('stage','drape');await shoot('drape')
    const r=await call('fault')
    assert(r.aborted&&r.stats.active===1&&r.stats.pending===0)
    await shoot('restart')
    for(let i=0;i<192;i++){await call('force',i);await shoot('pattern-'+i)}
   }
   await call('reset')
   assert(await call('drained'))
   await page.close()
   assert.deepEqual(errors,[])
  }
  writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2))
  assert(!Object.values(report).some(v=>v?.equal===false))
 }finally{await browser?.close();server.kill()}
})
