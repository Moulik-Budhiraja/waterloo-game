import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {pages} from './pages.mjs'
import {fragments} from './fragments.mjs'
import {withViewBuild} from '../../build.mjs'

const second=process.argv[2]==='2'
assert(second||process.argv[2]==='1')
const site=process.env.FOG_SITE,state=process.env.FOG_STATE
let quad=false
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+'/'))
mkdirSync(out)
const trace={errors:[],frames:{}}
function save(){
  writeFileSync(resolve(out,'trace.json'),JSON.stringify(trace,null,2)+'\n')
}
await withViewBuild(out,async root=>{
  if(second){trace.pages=pages(root);save()}
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist',
      ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    page.on('pageerror',e=>{trace.errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error'){trace.errors.push(m.text().slice(0,2200));console.error(m.text().slice(0,1200))}})
    await page.clock.setFixedTime(new Date(1791280800000))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:1791280800000,report:null}}))
    await page.addInitScript(()=>{
      window.__take={seed:17}
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:360}))
      const observer=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();observer.disconnect()}
      })
      observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    async function setup(){
      if(!second||!Object.keys(trace.setups).length)await page.goto(url)
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:120000})
      return page.evaluate(async quad=>{
        await document.fonts.ready
        walk.controls.clear()
        const args=quad?[57.8,58.1,1.438,-.18]:[1087.094,376.925,-2.77,.10]
        if(!await walk.go(...args))throw Error('Transfer failed')
        window.quad=quad
        await walk.streaming.drain()
        await walk.terrain.loadStart(args[0],args[1],410)
        await Promise.all(walk.terrain.pending.values())
        walk.update(0,true)
        const q=walk.skyQA,f=walk.fogQA,r=walk.renderer,gl=r.getContext()
        if(!q||!f||!quad&&!walk.scene.getObjectByName('Silver Lake'))throw Error('Missing lake or atmosphere')
        if(!window.paint)await capture.prepare({'weather-system':{seed:17}},17)
        f.reset(17)
        const info=r.info,reset=window.fogReset??=info.reset.bind(info)
        let calls=0,triangles=0
        info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
        window.paint=(mix=null)=>{
          reset();calls=triangles=0
          const start=performance.now()
          const flight=mix===null?walk.render():f.flight(mix)
          const pixel=new Uint8Array(4)
          gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          return {ms:performance.now()-start,calls:calls+info.render.calls,triangles:triangles+info.render.triangles,
            error:gl.getError(),pixel:[...pixel],flight,resources:q.resources(),textures:info.memory.textures}
        }
        window.pin=async name=>{
          f.pin({sky:name==='C'?'Clear':'Fog',minute:360,wind:[1,0],humidityPct:100,precipitation:'none',rateMmH:0,
            visibilityM:name==='C'?30000:150,celsius:name==='D'?2:name==='F'?-2:8,snowDepthM:name==='D'?.02:0})
          await f.ready()
          return f.read({x:1101,y:-5.267,z:421})
        }
        return {info:walk.info(),wet:walk.phys.wet(1101,421),fov:walk.chase.camera.fov,far:walk.chase.camera.far,
          size:[gl.drawingBufferWidth,gl.drawingBufferHeight],samplers:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)}
      },quad)
    }
    if(!second){
      trace.setup=await setup()
      console.log('setup',trace.setup);save()
      assert.equal(trace.setup.wet,true)
      assert.deepEqual(trace.setup.size,[960,540])
    }
    async function frame(id,pose,mode='automatic',mix=null,tiers=mode){
      const data=await page.evaluate(async({pose,mode,mix,tiers})=>{
        const q=walk.skyQA
        const eye=q.pose(pose==='near'?'near':window.quad?'wide':[1087.094,30,376.925,-2.77,.34])
        await q.settled()
        q.mode(mode)
        const geometry=q.geometry.select(tiers)
        try{
          paint(mix);paint(mix)
          const third=paint(mix),repeat=paint(mix)
          const canvas=walk.renderer.domElement
          return {eye,geometry,third,repeat,png:canvas.toDataURL(),jpg:canvas.toDataURL('image/jpeg',.96)}
        }finally{q.geometry.restore();q.mode('automatic')}
      },{pose,mode,mix,tiers})
      const {png,jpg,...row}=data
      for(const [ext,url] of Object.entries({png,jpg}))writeFileSync(resolve(out,id+'.'+ext),Buffer.from(url.split(',')[1],'base64'))
      if(second&&!process.env.FOG_NO_PROBES&&/^Q-[GDF]-(near|wide)$/.test(id))row.fragments=await fragments(page)
      trace.frames[id]=row;save()
      console.log(id,row.eye,row.repeat.calls,row.repeat.triangles,row.repeat.error)
      if(second){
        const target=pose==='near'?(quad?[62.665885,6.385819,58.326266]:[1084.966902,-2.284623,372.623363]):
          (quad?[57.8,74,58.1]:[1087.094,30,376.925])
        row.poseError=Math.max(...row.eye.map((v,i)=>Math.abs(v-target[i])))
      }
      assert.equal(row.repeat.error,0)
    }
    const pair=async label=>{
      for(const pose of ['near','wide'])await frame(label+'-'+pose,pose)
    }
    if(second){
      trace.setups={}
      const k=Math.log(20)/150
      for(const location of ['Q','L']){
        if(site&&location!==site)continue
        quad=location==='Q'
        const setupInfo=trace.setups[location]=await setup()
        console.log(location,setupInfo)
        assert.deepEqual(setupInfo.size,[960,540])
        assert.equal(setupInfo.far,1250)
        if(!quad)assert(setupInfo.wet)
        for(const name of ['C','G','D','F','C2']){
          if(state&&name!==state)continue
          const label=location+'-'+name
          const value=trace[label]=await page.evaluate(s=>pin(s),name[0])
          console.log(label,value);save()
          assert(Math.abs(value.E-(name[0]==='C'?0:name==='D'?2*k:k))<1e-6)
          assert.equal(value.R,name==='F'?1:0)
          await pair(label)
          trace[label].bindings=await page.evaluate(()=>{
            const lights=[],trees=[]
            walk.scene.traverse(o=>{
              if(o.name==='Night light lenses'){
                const g=o.geometry,ids=g.userData.streetHeads??[],a=g.getAttribute('fogHalo')
                lights.push({count:g.drawRange.count,eligible:ids.length,max:Math.max(0,...ids.map(i=>a.getX(i)))})
              }
              if(o.isInstancedMesh&&o.geometry.hasAttribute('fineWood'))trees.push([o.id,o.count])
            })
            return {lights,trees,skyline:walk.arch.skyline.parts.length,resources:walk.skyQA.resources()}
          })
          save()
          if(name[0]==='C')continue
          if(process.env.FOG_VIEWS_ONLY){
            if(process.env.FOG_COST){
              await page.evaluate(()=>walk.fogQA.stop())
              await pair(label+'-off')
              await page.evaluate(async()=>{walk.fogQA.restart();await walk.fogQA.ready()})
            }
            continue
          }
          for(const enabled of [true,false]){
            if(!enabled)await page.evaluate(()=>walk.fogQA.stop())
            for(const pose of ['near','wide']){
              const id=label+(enabled?'-bank-':'-base-')+pose
              for(const mode of ['full','automatic','constrained']){
                await frame(id+'-'+mode,pose,mode)
                if(mode!=='full')await frame(id+'-kept-'+mode,pose,mode,null,'full')
                if(enabled)await frame(id+'-flight-'+mode,pose,mode,1)
              }
              if(enabled&&pose==='wide')for(const mix of [0,.5,1])await frame(label+'-mix-'+mix,pose,'automatic',mix)
            }
          }
          await page.evaluate(async()=>{walk.fogQA.restart();await walk.fogQA.ready()})
        }
        await page.evaluate(()=>walk.fogQA.dispose())
      }
    }else{
      for(const state of ['C','G','D','F','C2','G2']){
        trace[state]=await page.evaluate(s=>pin(s),state[0])
        console.log(state,trace[state])
        await pair(state)
      }
      const k=Math.log(20)/150
      assert.equal(trace.C2.E,0)
      assert(Math.abs(trace.G.E-k)<1e-6)
      trace.sections=await page.evaluate(()=>{
        const f=walk.fogQA
        return {gpu:[0,75,150].flatMap(d=>[f.compare(d,false),f.compare(d,true)]),heights:[-5.267,-1.267,1.733].map(y=>f.read({x:1101,y,z:421})),
          sections:[0,75,150].map(d=>[f.section(d,false),f.section(d,true)]),excluded:f.section(150,true,75)}
      })
      save()
      for(const {cpu,material,analytic} of trace.sections.gpu)for(const result of [material,analytic])for(let i=0;i<3;i++){
        assert(Math.abs(cpu.T[i]-result.T[i])<.001)
        assert(Math.abs(cpu.I[i]-result.I[i])<.003)
      }
      for(const [i,p] of trace.sections.heights.entries())assert(Math.abs(p.E-k*(1-i/2))<1e-6)
      for(const [i,row] of trace.sections.sections.entries())for(const [j,s] of row.entries())
        assert(Math.abs(s.lit[1]-s.black[1]-20**(-i*(j+1)/2))<1e-6)
      assert(Math.abs(trace.sections.excluded.T[1]-.05)<1e-6)
      trace.recovery=await page.evaluate(async()=>{
        const f=walk.fogQA,q=walk.skyQA
        const before=q.stats(),off=q.service.registerLayer('bad-fog-fixture',()=>({distance:-1,T:[1,1,1],I:[0,0,0]}))
        q.stats();const bad=q.stats();off()
        f.fault('hold');f.stop();f.stop();f.restart()
        f.fault('restart');f.fault('obsolete');await f.ready()
        f.fault('analytic');const fallback=paint()
        f.fault('restore');await f.ready()
        walk.lens.exposure?.preview(true);await pin('C')
        walk.lens.exposure?.preview(false);await pin('G')
        return {before,bad,fallback,after:q.stats(),current:f.read(),saved:Object.keys(localStorage).filter(k=>k.includes('fog-and-mist'))}
      })
      save()
      assert.equal(trace.recovery.bad.errors,trace.recovery.before.errors+1)
      assert.equal(trace.recovery.fallback.error,0)
      assert.deepEqual(trace.recovery.saved,[])
      await pair('recovered')
      for(const enabled of [true,false]){
        if(!enabled)await page.evaluate(()=>walk.fogQA.stop())
        for(const pose of ['near','wide']){
          const id=(enabled?'bank':'base')+'-'+pose
          for(const mode of ['full','automatic','constrained']){
            await frame(id+'-'+mode,pose,mode)
            if(mode!=='full')await frame(id+'-kept-'+mode,pose,mode,null,'full')
            if(enabled)await frame(id+'-flight-'+mode,pose,mode,1)
          }
          if(enabled&&pose==='wide')for(const mix of [0,.5,1])await frame('mix-'+mix,pose,'automatic',mix)
        }
      }
      trace.stopped=await page.evaluate(()=>walk.skyQA.resources())
      trace.reload=await setup()
      await page.evaluate(()=>pin('G'))
      await pair('reloaded')
      await page.evaluate(()=>walk.fogQA.dispose())
    }
    const {loadImage,createCanvas}=await import('@napi-rs/canvas')
    async function pixels(id){
      const c=createCanvas(960,540).getContext('2d')
      c.drawImage(await loadImage(resolve(out,id+'.png')),0,0)
      return c.getImageData(0,0,960,540).data
    }
    trace.differences={}
    async function compare(first,second){
      const a=await pixels(first),b=await pixels(second)
      let peak=0,over=0
      for(let i=0;i<a.length;i+=4){
        const d=Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])))
        peak=Math.max(peak,d)
        if(d>2)over++
      }
      trace.differences[first+' vs '+second]={peak,over}
    }
    if(second){
      for(const site of ['Q','L'])for(const pose of ['near','wide']){
        if(trace.frames[site+'-C-'+pose]&&trace.frames[site+'-C2-'+pose])await compare(site+'-C-'+pose,site+'-C2-'+pose)
      }
      for(const id of Object.keys(trace.frames)){
        if(id.endsWith('-full')){
          const prefix=id.slice(0,-4)
          for(const variant of ['automatic','constrained','kept-automatic','kept-constrained'])
            if(trace.frames[prefix+variant])await compare(id,prefix+variant)
        }
        if(id.endsWith('-mix-0'))for(const w of ['0.5','1'])await compare(id,id.slice(0,-1)+w)
        if(id.includes('-bank-')){
          const base=trace.frames[id.replace('-bank-','-base-')]
          if(base){
            const view=trace.frames[id]
            view.delta={calls:view.repeat.calls-base.repeat.calls,triangles:view.repeat.triangles-base.repeat.triangles,
              textures:view.repeat.textures-base.repeat.textures}
            view.delta.withinBudget=view.delta.calls<=0&&view.delta.triangles<=0&&view.delta.textures<=0
          }
        }
      }
    }else{
      for(const pose of ['near','wide']){
        for(const id of ['base','bank']){
          const prefix=id+'-'+pose+'-'
          for(const mode of ['automatic','constrained']){
            await compare(prefix+'full',prefix+'kept-'+mode)
            await compare(prefix+'full',prefix+mode)
            if(id==='bank')await compare(prefix+'flight-full',prefix+'flight-'+mode)
          }
        }
        for(const id of ['G2','recovered','reloaded'])await compare('G-'+pose,id+'-'+pose)
        await compare('C-'+pose,'C2-'+pose)
        await compare('bank-'+pose+'-automatic','base-'+pose+'-automatic')
      }
      await compare('mix-0','mix-0.5');await compare('mix-0','mix-1')
    }
    console.log(trace.differences)
  }finally{save();await browser?.close();server.kill()}
})
