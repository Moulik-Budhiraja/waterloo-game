import {execFileSync} from 'node:child_process'
import {verify} from './verify.mjs'
import {pack} from '../world-streaming/pack.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,extname,dirname,basename,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogPlugin} from '../feature-modules/catalog.mjs'

import {cases,variation} from './cases.mjs'
assert(['1','2'].includes(process.argv[2]))
const stations=process.argv[2]==='2'?['ION','lost','missing','busy','A','cost','owners']:['A','B',...cases,'reload','L']
if(process.argv[4])assert([...stations,'group'].includes(process.argv[4]))
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
assert(process.argv[3]===out)
const root=process.cwd()
if(process.argv[2]==='2'&&!process.argv[4]){
  execFileSync(process.execPath,['tools/things/reach-and-press/audit.mjs',join(out,'manifest.json')],{stdio:'inherit'})
  execFileSync(process.execPath,['--test','tests/reach-and-press.test.mjs'],{stdio:'inherit'})
}
pack(out)
const browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
  const files=await bundle(root)
  for(const station of process.argv[4]?[process.argv[4]]:stations)await visit(files,station)
}finally{await browser.close()}
async function visit(files,station){
  const context=await browser.newContext({hasTouch:station==='B',viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(120000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(clock)
    await page.addInitScript(()=>{
      localStorage.clear()
      window.__take=true
      let seed=17
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      Object.defineProperty(window,'walk',{configurable:true,set(w){
        w.freeze()
        Object.defineProperty(window,'walk',{value:w})
      }})
    })
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      const send=(body,contentType='text/javascript')=>route.fulfill({body,contentType})
      if(!name){
        const map={imports:{three:'/three/build/three.module.js','three/':'/three/','three/addons/':'/three/examples/jsm/'}}
        return send(fs.readFileSync('index.html','utf8').replace('<head>','<head><script type="importmap">'+JSON.stringify(map)+'</script>'),'text/html')
      }
      if(name.startsWith('assets/things/world-streaming/'))return route.fulfill({path:join(out,name)})
      if(name==='conditions')return route.fulfill({json:{}})
      if(name==='main.css')return send(files?.[name]??['main','conditions','handset'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n'),'text/css')
      if(name==='main.js'&&files)return send(files[name])
      const font=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+name})
    })
    await page.goto('http://127.0.0.1:49692/?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await exercise(page,station)
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}
async function bundle(root){
  const result=await build({absWorkingDir:'/',bundle:true,write:false,outdir:'/view',minify:true,
    format:'esm',target:['es2022','safari16'],entryPoints:['./src/main.ts'],
    plugins:[catalogPlugin(root),{name:'view',setup(b){
      b.onResolve({filter:/.*/},({path,importer})=>{
        if(path.startsWith('/assets/'))return {path,external:true}
        const file=path.startsWith('.')?resolve(importer&&importer!=='<stdin>'?dirname(importer):process.cwd(),path)
          :fileURLToPath(import.meta.resolve(path))
        return {path:file,namespace:'game'}
      })
      b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:fs.readFileSync(path),loader:extname(path).slice(1)}))
    }}]})
  return Object.fromEntries(result.outputFiles.map(f=>[basename(f.path),f.text]))
}

// Real input uses only the presented resolver. The recording camera is a clone.
async function exercise(page,station){
  if(station==='L'){
    const start=await page.evaluate(async()=>{
      const w=walk,l=w.plan.layouts.find(l=>l.b.id===39606058),d=l.doors[0],yaw=l.edges[0].yaw
      w.waterloo.set({minute:720,sky:'Clear'})
      const u=-.16,v=.4
      await w.go(d.x+Math.cos(yaw)*u+Math.sin(yaw)*v,d.z-Math.sin(yaw)*u+Math.cos(yaw)*v,yaw,.095)
      w.chase.place(yaw,.095)
      await storefrontQA.visit(l.b.id)
      for(let i=0;i<15;i++)w.update(1/60)
      storefrontQA.interaction()
      return {aim:storefrontQA.aim(l.b.id),grip:storefrontQA.grip(l.b.id)}
    })
    await page.keyboard.down('e')
    await page.evaluate(()=>{for(let i=0;i<3;i++)walk.update(1/60)})
    await page.keyboard.up('e')
    const events=await page.evaluate(()=>{for(let i=0;i<57;i++)walk.update(1/60);return storefrontQA.interaction()})
    console.log('Lazeez',JSON.stringify({start,events}))
    fs.writeFileSync(join(out,'Lazeez.json'),JSON.stringify({start,events},null,2))
    return
  }
  const setup=await page.evaluate(async station=>{
    const w=walk,c=w.chase.camera
    w.waterloo.set({minute:720,sky:'Clear'})
    await document.fonts.ready
    const s=await w.reachQA.reset(['ION','lost','missing','busy'].includes(station)?'ION':station==='B'?'B':'A')
    return [s.offer,s.reason,s.feet,s.projection,s.lamps]
  },station)
  console.log(station,setup)
  if(['ION','lost','missing','busy'].includes(station)){
    assert.equal(setup[0]?.label,'Tap WatCard')
    return platform(page,station)
  }
  assert.equal(setup[0]?.label,'Start the microwave')
  if(station==='owners'){
    for(const family of ['lift','drink']){
      const approach=await page.evaluate(f=>walk.reachQA.approach(f),family)
      console.log(family,JSON.stringify(approach))
      assert(approach.offer)
      await page.keyboard.down('e')
      await page.evaluate(()=>walk.reachQA.advanceTo(50))
      await page.keyboard.up('e')
      const result=await page.evaluate(f=>{
        const w=walk
        for(let i=60;i<=1100&&!w.lift.visible;i+=10)w.reachQA.advanceTo(i)
        const state=w.reachQA.snapshot(),open=w.lift.visible
        if(open){
          w.lift.close()
          for(let j=0;j<15;j++)w.update(.01)
        }
        return {open,product:w.life.product,events:state.events,last:state.last}
      },family)
      console.log(family,JSON.stringify(result))
      fs.writeFileSync(join(out,family+'.json'),JSON.stringify({approach,result}))
      assert(family==='lift'?result.open:result.product==='drink')
      assert.equal(result.events.filter(e=>e.type==='commit').length,1)
    }
    return
  }
  if(station==='cost'){
    const cpu=await page.evaluate(()=>walk.reachQA.measure())
    console.log('timing',cpu)
    fs.writeFileSync(join(out,'timing.json'),JSON.stringify(cpu))
    assert(cpu.near<=250&&cpu.far<=250&&cpu.distant===0)
    return
  }
  if(station==='reload'){
    await page.evaluate(()=>walk.reachQA.advanceTo(100))
    await page.keyboard.down('e');await page.keyboard.up('e')
    const hot=await page.evaluate(()=>walk.reachQA.advanceTo(710))
    assert.deepEqual(hot.lamps,[true,false])
    await page.reload()
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const cold=await page.evaluate(async()=>{
      walk.waterloo.set({minute:720,sky:'Clear'})
      await document.fonts.ready
      await walk.reachQA.reset('A')
      return walk.reachQA.advanceTo(100)
    })
    assert.deepEqual(cold.lamps,[false,false])
    assert(!cold.state&&!cold.notes.length&&!cold.events.length)
    fs.writeFileSync(join(out,'reload.json'),JSON.stringify({hot,cold}))
    console.log('reload passed')
    return
  }
  if(station==='group'){
    for(const name of cases){
      await page.evaluate(()=>walk.reachQA.reset('A',true))
      await variation(page,name,out)
    }
    return
  }
  if(cases.includes(station))return variation(page,station,out)
  const trace=[]
  async function record(ms){
    const s=await page.evaluate(t=>walk.reachQA.advanceTo(t),ms)
    trace.push(s)
    if(station==='A'&&process.argv[2]==='2'&&[0,700].includes(ms)){
      const comparison=await page.evaluate(async()=>{
        const w=walk,qa=w.reachQA
        const pixels=async uri=>{
          const img=new Image()
          img.src=uri;await img.decode()
          const canvas=document.createElement('canvas')
          canvas.width=img.width;canvas.height=img.height
          const c=canvas.getContext('2d')
          c.drawImage(img,0,0)
          return c.getImageData(0,0,img.width,img.height).data
        }
        qa.drawPair()
        const a=qa.drawPair()
        // No lower detail body exists for the student. Replay the last
        // published matrices with no simulation, fit or resolver update.
        const b=qa.drawPair()
        const visible=w.avatar.group.visible
        let hidden
        try{w.avatar.group.visible=false;hidden=qa.drawPair()}
        finally{w.avatar.group.visible=visible}
        const result={front:[a.front,b.front],back:[a.back,b.back]}
        for(const view of ['chase','wide']){
          const [x,y,z]=await Promise.all([a,b,hidden].map(pair=>pixels(pair[view])))
          let subject=0,delta=0
          for(let i=0;i<x.length;i+=4){
            let mask=false
            for(let j=i;j<i+3;j++){
              delta=Math.max(delta,Math.abs(x[j]-y[j]))
              if(x[j]!==z[j])mask=true
            }
            if(mask)subject++
          }
          result[view]={subject,delta}
        }
        return result
      })
      console.log('draw',comparison)
      fs.writeFileSync(join(out,'draw-'+ms+'.json'),JSON.stringify(comparison))
      for(const pair of [comparison.front,comparison.back])assert.deepEqual(...pair)
      for(const view of [comparison.chase,comparison.wide])assert(view.subject>0&&view.delta<=1)
    }
    if([0,400,700,1000].includes(ms)){
      const pair=await page.evaluate(()=>walk.reachQA.drawPair())
      for(const [name,uri] of Object.entries(pair))if(typeof uri==='string')fs.writeFileSync(join(out,station+'-'+ms+'-'+name+'.png'),Buffer.from(uri.split(',')[1],'base64'))
    }
    if(ms>=100&&ms<=1000&&ms%100===0&&![400,700,1000].includes(ms)){
      const uri=await page.evaluate(()=>{walk.render();return walk.renderer.domElement.toDataURL()})
      fs.writeFileSync(join(out,station+'-'+ms+'-chase.png'),Buffer.from(uri.split(',')[1],'base64'))
    }
    console.log(ms,s.feet,s.pad,s.events.map(e=>e.type),s.lamps,s.bowls,s.last?.position)
    fs.writeFileSync(join(out,station+'.json'),JSON.stringify(trace))
  }
  await record(0)
  await record(100)
  const c=await page.context().newCDPSession(page)
  if(station==='B'){
    const b=await page.locator('#act').boundingBox()
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
  }else await page.keyboard.down('e')
  await record(150)
  if(station==='B')await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  else await page.keyboard.up('e')
  for(const n of [200,250,300,400,500,600,699,700,800,900,1000,1200,4817,4847,5300])await record(n)
  verify(station,trace)
}

async function platform(page,station){
  const trace=[]
  async function sample(ms){
    const s=await page.evaluate(ms=>{
      const r=[...new Set([...walk.site.points.cells.values()].flat())].find(p=>p.validator&&Math.abs(p.x-83.488699)<.001)
      return {...walk.reachQA.advanceTo(ms),light:r.validator.light.visible}
    },ms)
    trace.push(s)
    console.log(ms,s.events.map(e=>e.type),s.state?.status,s.proof,s.light,s.last,s.reason)
    fs.writeFileSync(join(out,station+'.json'),JSON.stringify(trace))
    if(station==='ION'&&[0,100,200,300,400,450,500,600,700,800,1350,1700].includes(ms)){
      const pair=await page.evaluate(()=>walk.reachQA.drawPair())
      for(const [name,uri] of Object.entries(pair))if(typeof uri==='string')fs.writeFileSync(join(out,station+'-'+ms+'-'+name+'.png'),Buffer.from(uri.split(',')[1],'base64'))
    }
    return s
  }
  const initial=await sample(0)
  if(['busy','missing'].includes(station)){
    await page.evaluate(mode=>{
      if(mode==='missing')walk.life.watcard=undefined
      else walk.city.propHands=()=>({hands:2,kind:'books',id:'test',owner:'life'})
    },station)
    assert.notEqual((await sample(100)).offer?.label,'Tap WatCard')
    return
  }
  for(const start of [100,1000]){
    await sample(start);await page.keyboard.down('e')
    await sample(start+50);await page.keyboard.up('e')
    for(const t of [100,200,300,349])await sample(start+t)
    if(station==='lost'){
      await page.evaluate(()=>walk.life.watcard=undefined)
      const stop=await sample(800)
      assert(!stop.proof&&stop.events.at(-1)?.type==='cancel')
      return
    }
    const hit=await sample(start+350)
    assert(hit.proof&&hit.light===(start===100)&&hit.card&&hit.visible)
    assert.equal(hit.events.at(-2).ms,start+350)
    assert.equal(hit.proof,trace.find(s=>s.proof)?.proof)
    assert(hit.last.position<.003&&Math.abs(hit.last.gap)<.001&&hit.last.angle<.05236)
    for(const t of [400,500,600])await sample(start+t)
    const end=await sample(start+700)
    assert(!end.light&&end.card===initial.card&&end.visible===initial.visible)
    assert.equal(end.events.at(-1).ms,start+700)
    assert.deepEqual(end.events.slice(-5).map(e=>e.type),['begin','plant','contact','commit','finish'])
  }
  assert.deepEqual(trace.at(-1).notes.map(n=>n[0]),[790,320])
  await sample(1800)
  const proof=await page.evaluate(async()=>{
    const w=walk
    await w.reachQA.reset('A')
    const values=[w.life.validatedAt]
    for(const riding of [true,false]){
      w.phys.riding=riding
      w.life.pose(w.p,w.avatar,w.phys,w.chase)
      values.push(w.life.validatedAt)
    }
    return values
  })
  assert.deepEqual(proof,[trace.at(-1).proof,trace.at(-1).proof,undefined])
}
