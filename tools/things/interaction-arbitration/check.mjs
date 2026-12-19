import {pack} from '../world-streaming/pack.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,extname,dirname,basename,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogPlugin} from '../feature-modules/catalog.mjs'

const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const stage=process.argv[2]
assert(process.argv[3]===out)
const root=process.cwd()
assert.equal(stage,'1')
pack(out)
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
  const files=await bundle(root)
  await visit(files)
}finally{await browser.close()}
async function visit(files){
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(30000)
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
    await page.goto('http://127.0.0.1/?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await exercise(page)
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

async function exercise(page){
  const records=[],id='interaction-arbitration'
  let sequence=0
  const call=(name,...args)=>page.evaluate(([name,args])=>walk.arbitrationQA[name](...args),[name,args])
  async function record(label){
    const state=await call('snapshot')
    const prefix=String(++sequence).padStart(3,'0')+'-'+label
    assert(Math.abs(state.position[0]-37.20973230972723)<.01&&Math.abs(state.position[2]-42.02292282666313)<.01)
    assert.equal(state.hidden,!state.selected.interact)
    if(!state.hidden)assert.equal(state.prompt,'E Sit down')
    for(const view of ['close','wide']){
      if(view==='wide')await call('drawWide')
      const file=join(out,prefix+'-'+view+'.jpg')
      const image=await page.screenshot({path:file,quality:92})
      assert(image.length>10000)
      if(sequence===1)fs.copyFileSync(file,join(out,view+'.jpg'))
    }
    records.push({prefix,state})
    fs.writeFileSync(join(out,'results.json'),JSON.stringify(records))
    console.log(prefix,state.selected.interact?.key,state.effects)
    return state
  }
  async function reset(options={}){
    await page.evaluate(async({id,options})=>{
      localStorage.clear()
      await Promise.race([capture.prepare({[id]:options},17),new Promise((_,reject)=>setTimeout(()=>reject(Error('prepare timeout')),30000))])
      await capture.ready([id+'/ready'])
      if(!capture.observe(0).observations[id]||capture.target(id+'/a').length!==3)throw Error('Adapter missing')
      if(walk.info().blocked||walk.info().wet)throw Error('Invalid pavement')
    },{id,options})
    return record('setup')
  }
  async function at(t,fn,...args){
    await call('advanceTo',t)
    if(fn==='key')await page.keyboard[args[0]?'down':'up']('e')
    else if(fn==='blur'||fn==='focus')await page.evaluate(name=>window.dispatchEvent(new Event(name)),fn)
    else if(fn)await call(fn,...args)
    await call('draw')
  }
  const key=(t,down)=>at(t,'key',down)
  for(const reverse of [false,true]){
    const probes=[{id:'a'},{id:'b',priority:255}]
    const a=await reset({probes:reverse?probes.reverse():probes})
    assert.equal(a.selected.interact.key,'a/seat/sit')
    assert(Math.abs(a.selected.interact.error-.78)<1)
    await key(100,true);await key(150,true);await key(200,false)
    assert.deepEqual((await record('first')).effects,['a'])
    await at(250,'aim','b')
    const b=await record('turn')
    assert.equal(b.selected.interact.key,'b/seat/sit')
    assert(Math.abs(b.selected.interact.error-.78)<1)
    await key(300,true);await key(350,false)
    assert.deepEqual((await record('second')).effects,['a','b'])
  }
  for(const priority of [120,121]){
    await reset({probes:[{id:'b',at:'a',priority},{id:'a',priority:120}]})
    await key(100,true);await key(150,true);await key(200,false)
    assert.deepEqual((await record('tie')).effects,[priority===120?'a':'b'])
  }
  const one={probes:[{id:'a'}]}
  const {position:[x,y,z]}=await reset(one)
  const reach=Math.hypot(36.028670850537864-x,41.05640842965837-z),allowance=Math.abs(5.664-y)
  for(const [t,override,hidden] of [[50,{reach},false],[100,{reach:reach-.001},true],[150,{allowance},false],[200,{allowance:allowance-.001},true],[250,{},false]]){
    await at(t,'providers',{probes:[{id:'a',...override}]})
    assert.equal((await record('bounds')).hidden,hidden)
  }
  for(const [t,type] of [[300,'door'],[350,'glass'],[400,'wall'],[450,'open'],[500,'floor'],[550,'open']]){
    await at(t,'obstacles',type)
    if(t!==550){await key(t+10,true);await key(t+20,false)}
    const state=await record(type)
    assert.equal(state.hidden,type!=='open')
    assert.deepEqual(state.effects,t>=450?['a']:[])
  }
  const hold={aim:'b',probes:[{id:'b',hold:true}],primary:true}
  for(const up of [500,499]){
    const state=await reset(hold)
    assert.equal(state.selected.primary.key,'primary/fists/swing')
    await key(100,true);await at(300)
    assert(Math.abs((await record('half')).selected.interact.progress-.5)<1e-9)
    await key(up,false)
    assert.deepEqual((await record('release')).effects,[up===500?'held':'tap'])
  }
  for(const reason of ['blur','activity']){
    await reset(hold)
    await key(100,true);await at(300,reason,true)
    await at(310,'unload');await at(320,'providers',hold)
    await at(400);assert.equal(await call('late'),false)
    await key(500,false)
    const state=await record(reason)
    assert.deepEqual(state.effects,[])
    assert.equal(state.events.filter(e=>e.event==='cancel').length,1)
    await at(550,reason==='blur'?'focus':'activity',false)
    await key(600,true);await key(1000,false)
    assert.deepEqual((await record('restored')).effects,['held'])
  }
  const broken=await reset({...hold,broken:true})
  assert(broken.events.some(e=>e.event==='failure'&&e.reason==='broken'))
  assert.equal(broken.selected.interact.key,'b/seat/sit')
  await page.mouse.click(480,270)
  assert.deepEqual((await record('primary')).effects,['swing'])
  await page.evaluate(async()=>{
    const activity=walk.controls.activity
    walk.things.stop();walk.things.stop()
    if(activity.subscriptions()!==0||walk.controls.arbitration)throw Error('Leaked listener')
    await walk.things.restart()
  })
  for(const distant of [false,true]){
    const setup=await reset()
    assert.equal(setup.listeners,broken.listeners)
    const result=await call('measure',distant)
    console.log({distant,p95:result.p95,visits:result.visits})
    fs.writeFileSync(join(out,'cost-'+distant+'.json'),JSON.stringify(result))
    assert.equal(result.batches.length,110);assert.equal(result.visits,0);assert(result.p95<=100)
    await call('draw')
    await record('measured')
    const compare=await page.evaluate(()=>{
      const w=walk,q=w.arbitrationQA,r=w.renderer
      function draw(wide){
        r.info.reset()
        if(wide)q.drawWide()
        else w.render()
        return {calls:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures,image:r.domElement.toDataURL()}
      }
      const before=[draw(false),draw(true)]
      q.dispose()
      return [draw(false),draw(true)].map(({image,...cost},i)=>({cost,equal:image===before[i].image&&Object.keys(cost).every(k=>cost[k]===before[i][k])}))
    })
    console.log(compare)
    assert(compare.every(x=>x.equal))
  }
  assert.equal(sequence,42)
}
