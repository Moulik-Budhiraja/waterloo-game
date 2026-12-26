// RSH kitchen, adapted from the lighting fixture and room furnishing probes.
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {build} from 'esbuild'
import {catalogPlugin} from '../feature-modules/catalog.mjs'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[process.argv.indexOf('--out')+1])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
const url='http://127.0.0.1:58916/?qa'
for(const [path,name,expected] of [['cycles.glb','bike',[696,1106,1840]],['assets/things/sports-equipment-physics/implements.glb','hockey',[941,1385,44]]]){
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync('public/'+path)).buffer,'')
  const size=new Box3().setFromObject(scene.getObjectByName(name),true).getSize(new Vector3())
  assert.deepEqual(size.toArray().map(m=>Math.round(m*1000)),expected)
}
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,plugins:[catalogPlugin()],preserveSymlinks:true,bundle:true,minify:true,
  external:['/assets/*'],target:['es2022','safari16'],format:'esm'
})
const scratch=mkdtempSync(join(out,'decor-'))
let browser
try{
  for(const name of ['world-streaming','navigation']){
    const {pack}=await import('../'+name+'/pack.mjs')
    pack(scratch)
  }
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  {
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-12-19T17:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const item=outputFiles.find(f=>f.path===out+path)
      if(item)return r.fulfill({body:Buffer.from(item.contents),contentType:path.endsWith('.css')?'text/css':'text/javascript'})
      if(path==='/')return r.fulfill({path:'index.html',contentType:'text/html'})
      const match=path.match(/^\/assets\/([a-z-]+)-(\d+)\.woff2$/)
      if(match)return r.fulfill({path:'node_modules/@fontsource/'+match[1]+'/files/'+match[1]+'-latin-'+match[2]+'-normal.woff2'})
      if(existsSync(scratch+path))return r.fulfill({path:scratch+path})
      if(existsSync('public'+path))return r.fulfill({path:'public'+path})
      console.warn('missing',path)
      return r.abort()
    })
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
     let seed=12345
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:180000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    await page.waitForFunction(()=>walk.things.ready&&walk.furnitureQA)
    const setup=await page.evaluate(async()=>{
      const w=walk
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-391.6,72.27,0,.3)
      const l=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-390.091959,r.y,71.183208,1.9173197024)
      w.chase.place(1.9173197024,.14)
      w.update(0,true)
      return [l.b.id,r.level,r.y,w.waterloo.value.sky,w.waterloo.value.minute]
    })
    console.log(setup)
    assert.deepEqual(setup.slice(0,2),[440380006,1])
    assert.deepEqual(setup.slice(3),['Clear',720])
    assert(Math.abs(setup[2]-3.099)<.001)
    await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
    await page.evaluate(async()=>{await document.fonts.ready;await walk.materialQA.settled()})
    await page.waitForFunction(()=>walk.gearQA)
    await page.evaluate(()=>{
      walk.update(0,true)
      window.controls=()=>{
        const w=walk,c=w.chase.camera,saved=c.clone(),frames=[]
        try{
          for(const wide of [false,true]){
            if(wide){
              c.position.set(-387.447883,5.779,72.096370)
              c.lookAt(-392.300248,4.049,72.841055)
              c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld()
            }else if(c.position.distanceTo({x:-388.261870,y:5.258797,z:70.075832})>.001||c.fov!==68)throw Error('Chase '+c.position.toArray()+' '+c.fov)
            w.render()
            if(w.info().wet||w.info().blocked)throw Error('Invalid kitchen')
            frames.push(w.renderer.domElement.toDataURL())
          }
        }finally{c.copy(saved);c.updateMatrixWorld()}
        return frames
      }
      window.baseline=controls()
    })
    for(const [i,s] of (await page.evaluate(()=>baseline)).entries())writeFileSync(join(out,i?'W.png':'C.png'),Buffer.from(s.split(',')[1],'base64'))
    const trials=process.argv[process.argv.indexOf('--case')+1]
    const models=JSON.parse(readFileSync('public/assets/things/hobby-and-sports-gear-home/catalogue.json')).rows.map(r=>r.model)
    const report=[],failures=[]
    const save=(name,b64)=>writeFileSync(join(out,name+'.jpg'),Buffer.from(b64,'base64'))
    const same=async()=>assert(await page.evaluate(()=>controls().every((s,i)=>s===baseline[i])&&!walk.gearQA.stats().handles))
    if(['9','coverage','audit'].includes(trials)){
      const timing=await page.evaluate(async()=>{
        const w=walk,c=w.chase.camera,saved=c.clone(),gl=w.renderer.getContext()
        function measure(){
          const values=[]
          w.render();gl.finish()
          for(let j=0;j<31;j++){
            const start=performance.now();w.render();const dt=performance.now()-start
            const {calls,triangles,textures}=w.info();gl.finish()
            values.push({dt,calls,triangles,textures})
          }
          return values.sort((a,b)=>a.dt-b.dt)[15]
        }
        const pair=()=>{
          try{
            const normal=measure()
            c.position.set(-387.447883,5.779,72.096370);c.lookAt(-392.300248,4.049,72.841055)
            c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld()
            return [normal,measure()]
          }finally{c.copy(saved);c.updateMatrixWorld()}
        }
        const before=pair()
        await w.gearQA.ready()
        return {before,after:pair()}
      })
      console.log(timing);report.push(timing)
      for(const [i,b] of timing.before.entries()){
        const a=timing.after[i]
        if(a.calls!==b.calls||a.triangles!==b.triangles||a.dt>b.dt+2)failures.push({i,a,b})
      }
      for(let i=0;i<5;i++){
        await same()
        const {image,...stats}=await page.evaluate(retain=>walk.gearQA.stress(retain),i===4)
        console.log(stats);report.push(stats);save('stress'+i,image)
        assert(stats.colour.calls<=352&&stats.colour.triangles<=224000&&stats.total.calls<=704&&stats.total.triangles<=448000)
        assert(stats.memory.bytes<=(stats.memory.compressed?6991040:27962000))
        await same()
      }
    }
    if(['7','coverage','audit'].includes(trials)){
      const root='public/assets/things/building-classification/placements/footprints/'
      const cities={}
      for(const c of JSON.parse(readFileSync(root+'manifest.json')).cells){
        for(const b of JSON.parse(readFileSync(root+c.file)).rows){
          const match=b.id.match(/\/campus-(-?\d+)$/)
          if(match)cities[match[1]]=b.city
        }
      }
      await same()
      const result=await page.evaluate(c=>walk.gearQA.coverage(c),cities)
      console.log(JSON.stringify(result.results.map(r=>[r.city,r.occupied,r.actual.totals])),result.unclassified)
      report.push(result)
      for(const row of result.results)assert.deepEqual(await page.evaluate(city=>walk.gearQA.audit(city),row.city),row.actual)
      const rod=result.results[0].rods.rows[0]
      const views=await page.evaluate(async name=>{
        const q=walk.gearQA
        await q.reset(name)
        const views=[q.capture('detail'),q.capture('B'),q.capture('N')]
        q.drain()
        return views
      },rod.model)
      views.forEach((s,i)=>save(['close','wide','normal'][i],s))
      await same()
    }
    if(['8','coverage'].includes(trials))for(const name of models){
      await same()
      const {images,results}=await page.evaluate(n=>walk.gearQA.optics(n),name)
      for(const [key,value] of Object.entries(images))save(name+'-'+key,value)
      console.log(name,results.map(r=>r.max).join(','))
      report.push({name,results})
      await same()
    }
    const cases={
      3:{bag:['pane','block']},
      4:{guitar:['loss'],rod:['loss'],skates:['socket'],keyboard:[],machine:['cut'],easel:[],stick:[],bike:['walk']},
      5:{trainer:['break'],mat:['roll']},6:{game:['cancel','handoff'],guitar:['theft','handoff'],machine:['handoff'],easel:['handoff'],rod:['handoff'],skates:['handoff']}
    }
    for(const [n,families] of Object.entries(cases)){
      if(![n,'activities'].includes(trials))continue
      for(const [family,extras] of Object.entries(families)){
        const model=family==='game'?'game-trading':models.find(m=>m.startsWith(family+'-'))
        for(const scenario of [...(family!=='game'&&n==='6'?[]:['base']),...extras]){
          const result=await page.evaluate(async({model,scenario})=>{
            const q=walk.gearQA
            const same=()=>controls().every((s,i)=>s===baseline[i])
            if(!same())throw Error('kitchen before '+model)
            await q.reset(model)
            const trials=[]
            for(const [actor,input] of [['P','E'],['P','touch'],['R','routine'],['R','touch']]){
              const mode=input==='E'&&['guitar','rod','skates','stick'].some(k=>model.startsWith(k))&&scenario!=='theft'?'primary':input
              trials.push(q.trial(actor,mode,scenario,!trials.length))
            }
            q.drain()
            if(q.stats().handles||!same())throw Error('drain '+model)
            return trials
          },{model:family==='game'&&scenario==='handoff'?'game-chess':model,scenario})
          for(const trial of result){
            for(const [key,s] of Object.entries(trial.views))writeFileSync(join(out,[n,model,scenario,key].join('-')+'.jpg'),Buffer.from(s,'base64'))
            delete trial.views
          }
          report.push({n,model,scenario,result});console.log(n,model,scenario)
        }
      }
    }
    for(const n of [1,2]){
      if(!['0',String(n)].includes(trials))continue
      for(const name of n===1?models:['game-chess','mat-rounded','stand-fork']){
        const result=await page.evaluate(async({name,n})=>{
          const q=walk.gearQA
          const same=()=>controls().every((s,i)=>s===baseline[i])
          if(!same())throw Error('Kitchen changed before '+name)
          const setup=await Promise.race([q.reset(name),new Promise((_,reject)=>setTimeout(()=>reject(Error('reset timeout')),90000))])
          const views={},checks=[],markers=[]
          function record(t){
            for(const v of ['N','B']){
              const frame=q.capture(v)
              if(!Object.values(views).includes(frame))views[v+(t||'')]=frame
              markers.push([t,v,frame.length])
            }
          }
          record(0)
          for(let t=100;t<=700;t+=100){
            const ok=n===1?q.command(t):q.fixture(t)
            if(!ok)throw Error(name+' case '+n+' at '+t)
            checks.push(t)
            if(n===2&&t===300&&name.startsWith('mat')||n===2&&t===600&&name.startsWith('game'))q.pose({fraction:1})
            record(t)
          }
          if(n===1){
            views.detail=q.capture('detail')
            q.pose({fraction:1,key:69,turn:.5})
            views.deployed=q.capture('detail')
          }
          q.drain()
          if(q.stats().handles||!q.stats().installed||!same())throw Error('Drain or kitchen mismatch '+name)
          return {setup,checks,views,markers}
        },{n,name})
        const {views,...proof}=result
        const seen=new Map()
        for(const [key,s] of Object.entries(views)){
          if(seen.has(s))continue
          const path=n+'-'+name+'-'+key+'.jpg'
          writeFileSync(join(out,path),Buffer.from(s,'base64'));seen.set(s,path)
        }
        report.push({...proof,files:[...seen.values()]})
        console.log(n,name,result.checks)
      }
    }
    await page.evaluate(()=>walk.gearQA.release())
    writeFileSync(join(out,'results.json'),JSON.stringify({setup,report,errors},null,2))
    assert.deepEqual(errors,[]);assert.deepEqual(failures,[])
  }
}finally{await browser?.close();rmSync(scratch,{recursive:true,force:true})}
