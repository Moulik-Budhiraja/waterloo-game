import {pack} from '../../../things/world-streaming/pack.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,extname,dirname,basename,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'

const stations=['A','B','ION']
if(process.argv[3])assert(stations.includes(process.argv[3]))
const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
assert(process.argv[2]===out)
const root=process.cwd()
pack(out)
const browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
  const files=await bundle(root)
  for(const station of process.argv[3]?[process.argv[3]]:stations)await visit(files,station)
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
    await page.goto('http://127.0.0.1:49267/?qa')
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

// Baseline for the curator. Use real E down/up and the live resolver.
// The independent observer never supplies aim or advances time.
async function exercise(page,station){
  const setup=await page.evaluate(async station=>{
    const w=walk,c=w.chase.camera
    w.waterloo.set({minute:720,sky:'Clear'})
    await document.fonts.ready
    let goal
    if(station==='ION'){
      const x=83.48869916419618,z=-337.1021314011582,yaw=.6153658647387135
      await w.go(x,z,yaw,.28)
      w.chase.distance=4.85
      w.chase.place(yaw+.68,.53)
      const q=[...new Set([...w.site.points.cells.values()].flat())].find(p=>p.validator&&Math.abs(p.x-x)<.001)
      const a=q.validator
      goal=c.position.clone().set(a.x+.1804*Math.sin(yaw),a.y+1.2808,a.z+.1804*Math.cos(yaw))
    }else{
      const l=w.plan.layouts.find(l=>l.b.id===1246717243),d=l.doors[0]
      await w.go(d.x,d.z,d.yaw,.14)
      const r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      const shift=station==='B'?1.425:0,yaw=r.yaw+Math.PI
      const [x,z]=r.world(-21.217+shift,19.526)
      w.p.teleport(x,r.y,z,yaw-.3)
      w.chase.distance=2.7
      w.chase.place(yaw,.35)
      const [u,v]=r.world(-21.497+shift,20.326)
      goal=c.position.clone().set(u,r.y+1.271,v)
    }
    // Place the head at the destination before resolving the snapped follow view.
    w.update(0,true)
    w.update(0,true)
    w.render()
    const projected=goal.clone().project(c),r=w.rooms.active
    return {pose:w.info(),heading:w.p.heading,level:r?.level,date:[w.waterloo.value.year,w.waterloo.value.month,w.waterloo.value.day],minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,
      camera:c.position.toArray(),fov:c.fov,goal:goal.toArray(),projection:projected.toArray(),
      error:Math.hypot(projected.x*480,projected.y*270),distance:c.position.distanceTo(goal),
      offer:w.controls.arbitration.service.current().interact,bones:Object.keys(w.avatar.bones).length,
      ovens:r?.group.children.filter(b=>b.name==='My Pantry turntable').length}
  },station)
  console.log(station,JSON.stringify(setup))
  assert.deepEqual(setup.date,[2026,10,6])
  assert.equal(setup.bones,17)
  assert(setup.error<=135)
  assert.equal(setup.pose.blocked,false)
  assert.equal(setup.minute,720)
  assert.equal(setup.sky,'Clear')
  if(station!=='ION'){
    assert.equal(setup.level,1)
    assert.equal(setup.ovens,2)
    assert.equal(setup.offer?.label,'Start the microwave')
  }else assert.equal(setup.offer?.verb,'validate')
  async function record(label){
    for(const wide of [false,true]){
      const {image,counts}=await page.evaluate(wide=>{
        const w=walk,c=w.chase.camera.clone()
        if(wide){
          if(w.rooms.active){
            c.position.set(-460.514151,8.9,134.461788)
            c.lookAt(-458.600462,7.9,136.549536)
          }else{
            c.position.set(86.4,8.24,-338.4)
            c.lookAt(83.35,7.1,-337.4)
          }
          c.fov=56
          c.updateProjectionMatrix()
          c.updateMatrixWorld()
          w.renderer.info.reset()
          w.renderer.render(w.scene,c)
        }else w.render()
        const {calls,triangles,textures}=w.info()
        return {image:w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1],counts:{calls,triangles,textures}}
      },wide)
      const name=[station,label,wide?'wide':'chase'].join('-')
      console.log(name,counts)
      fs.writeFileSync(join(out,name+'.jpg'),Buffer.from(image,'base64'))
    }
  }
  await record('before')
  if(station==='A'){
    console.log('matrix batches',await page.evaluate(()=>{
      const results=[]
      for(let i=0;i<35;i++){
        const start=performance.now()
        for(let j=0;j<1000;j++)walk.avatar.group.updateMatrixWorld(true)
        results.push(performance.now()-start)
      }
      return results.slice(5).sort((a,b)=>a-b)
    }))
  }
  await page.keyboard.down('e')
  await page.keyboard.up('e')
  const result=await page.evaluate(dt=>{
    const w=walk
    // Sample just the existing owners on the frozen clock. No traffic or physics replay.
    w.p.elapsed+=dt
    w.rooms.active?.activity.tick(dt,w.p)
    w.life.pose(w.p,w.avatar,w.phys,w.chase)
    w.chase.tick(0,w.p,w.phys,true)
    return {pose:w.info(),motion:w.life.motion,heading:w.p.heading,proof:w.life.validatedAt,
      card:w.life.watcard?.visible,lights:w.rooms.active?.group.children.filter(o=>o.material?.color?.getHex()===0xb1f78f&&o.visible).length}
  },station==='ION'?1.60:.26)
  console.log(station,JSON.stringify(result))
  await record('after')
  if(station!=='ION'){
    assert.equal(result.motion,'push')
    assert.equal(result.lights,1)
    assert(Math.abs(Math.hypot(result.pose.x-setup.pose.x,result.pose.z-setup.pose.z)-.30)<1e-6)
  }else{
    assert(Number.isFinite(result.proof))
    assert.equal(result.card,true)
  }
}
