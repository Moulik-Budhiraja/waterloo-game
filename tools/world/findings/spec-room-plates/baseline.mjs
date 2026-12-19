import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve,join,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep),'Use an existing output directory outside source')
const errors=[]
import {stripTypeScriptTypes} from 'node:module'
const read=f=>readFileSync(f,'utf8')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
 page.on('pageerror',e=>errors.push(e.message))
 const fixed=new Date('2026-12-19T17:00:00Z')
 await page.clock.setFixedTime(fixed)
 await page.addInitScript(()=>{let a=12345; Math.random=()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296)
 localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
 const ob=new MutationObserver(()=>{if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();ob.disconnect()}})
 ob.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})})
 await page.route('**/*',r=>{
 const u=new URL(r.request().url()),p=u.pathname
 if(u.hostname!=='127.0.0.1'||p.includes('..'))return r.abort()
 if(p==='/conditions')return r.fulfill({json:{report:null,clock:+fixed}})
 const path=p
 const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
 if(path==='/')return send(read('index.html').replace('<script type="module"',`<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/","three/":"/three/"}}</script><script type="module"`),'text/html')
 if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css')+read('src/handset.css'),'text/css')
 if(path==='/main.js'||path.endsWith('.ts')){
  const f=path==='/main.js'?'src/main.ts':'src'+path
  return send(stripTypeScriptTypes((isCatalog(f)?catalogSource():read(f)).replace(/import '.+\.css'/g,''),{mode:'transform'}))
 }
 if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
 if(p.endsWith('.woff2')){const [,f,w]=p.match(/assets\/(.+)-(\d+)/);return r.fulfill({path:'node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-normal.woff2'})}
 return existsSync('public'+p)?r.fulfill({path:'public'+p}):r.abort()
 })
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1/?qa')
 await page.waitForFunction(()=>window.walk&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:100000})
 const results={}
 await page.evaluate(async()=>{
  const w=walk
  window.THREE=await import('three')
  w.freeze()
  await document.fonts.ready
  await w.go(-1.309477,-324.685871,.463022251,.08)
  const l=w.plan.layouts.find(l=>l.b.ref==='DC'),r=w.rooms.load(l,1)
  await Promise.all((r.layers||[r]).map(q=>q.ready))
  w.rooms.enter(r)
  await Promise.all([...w.terrain.pending.values()])
 })
 for(const stop of ['hall','lift']){
  results[stop]=await page.evaluate(stop=>{
   const w=walk,r=w.rooms.active, lift=r.elevators[0]
   const a=stop==='hall'?r.yaw:lift.angle
   const [u,v]=stop==='hall'?r.world(44.776,-59.578+6.55):[lift.x,lift.z]
   window.place=(x,z)=>[u+Math.cos(a)*x+Math.sin(a)*z,v-Math.sin(a)*x+Math.cos(a)*z]
   const [x,z]=stop==='hall'?place(-.56,1.48):place(2,.4)
   const aim=a+(stop==='hall'?-.38:.82)
   w.p.teleport(x,r.y,z,aim);w.chase.place(aim,.08);w.update(0,true);w.render()
   window.org=w.chase.camera.clone()
   return {info:w.info(),ref:r.l.b.ref,level:r.level,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,base:r.y,target:[u,v],a}
  },stop)
  console.log(stop,results[stop])
  const setup=results[stop]
  assert.equal(setup.ref,'DC')
  assert.equal(setup.level,1)
  assert.equal(setup.minute,720)
  assert.equal(setup.sky,'Clear')
  assert.equal(setup.info.blocked,false)
  assert.equal(setup.info.wet,false)
  for(const mode of ['player','wide','detail',...(stop==='hall'?['overhead']:[])]){
   const record=await page.evaluate(({mode,stop})=>{
    const w=walk,r=w.rooms.active,c=w.chase.camera
    c.copy(window.org)
    if(mode==='overhead'){
     c.position.set(w.p.x,c.position.y+17,w.p.z)
     c.rotation.set(-Math.PI/2,w.chase.yaw,0,'YXZ');c.updateMatrixWorld()
    }else if(mode!=='player'){
     const wide=mode==='wide',hall=stop==='hall'
     const [x,z]=wide?(hall?place(-1.64,3.32):place(4.4,1.25)):(hall?place(.08,.46):place(2.68,-2.53))
     const [u,v]=hall?place(wide?0:.978,wide?0:.46):place(wide?0:1.36,wide?-1.41:-2.53)
     c.position.set(x,r.y+(wide?2.43:1.57),z);c.lookAt(u,r.y+(wide?1.5:1.53),v)
     c.fov=wide?78:55;c.updateProjectionMatrix();c.updateMatrixWorld()
    }
    w.render();w.render()
    const ray=new THREE.Raycaster()
    ray.setFromCamera({x:0,y:0},c)
    const surface=ray.intersectObject(r.group.children.find(m=>m.geometry===r.body))[0]?.distance
    return {surface,info:w.info(),eye:c.position.toArray(),q:c.quaternion.toArray(),fov:c.fov,canvas:w.renderer.domElement.width}
   },{mode,stop})
   results[stop][mode]=record
   console.log(mode,record.info.calls,record.info.triangles,record.eye,record.fov,record.surface)
   await page.screenshot({path:join(out,stop+'-'+mode+'.png')})
  }
  await page.evaluate(()=>walk.chase.camera.copy(window.org))
 }
 writeFileSync(join(out,'baseline.json'),JSON.stringify(results,null,2))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
