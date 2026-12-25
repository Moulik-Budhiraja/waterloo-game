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
assert.equal(process.argv[2],'1','Only milestone 1 is implemented')
const stations=['A','B',...cases,'reload','L']
if(process.argv[4])assert([...stations,'group'].includes(process.argv[4]))
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
assert(process.argv[3]===out)
const root=process.cwd()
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
    await page.goto('http://127.0.0.1:49689/?qa')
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
    const s=await w.reachQA.reset(station==='B'?'B':'A')
    return [s.offer,s.reason,s.feet,s.projection,s.lamps]
  },station)
  console.log(station,setup)
  assert.equal(setup[0]?.label,'Start the microwave')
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
    if([0,400,700,1000].includes(ms)){
      const pair=await page.evaluate(()=>walk.reachQA.drawPair())
      for(const [name,uri] of Object.entries(pair))fs.writeFileSync(join(out,station+'-'+ms+'-'+name+'.png'),Buffer.from(uri.split(',')[1],'base64'))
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
