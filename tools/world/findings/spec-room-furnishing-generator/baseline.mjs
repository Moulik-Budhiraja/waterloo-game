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
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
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
 const setup=await page.evaluate(async()=>{
 let w=walk;await w.go(-391.6,72.27,0)
 let l=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(l,1); await r.ready;w.rooms.enter(r)
 let a=-Math.atan2(30.725,36.811),c=Math.cos(a),s=Math.sin(a);window.q=(u,v)=>r.world(-105.687+c*u+s*v,-12.644-s*u+c*v)
 let [x,z]=q(41.65,-6.55),[b,d]=q(40.371,-4.797+6.946*.198),y=Math.atan2(x-b,z-d)
 w.p.teleport(x,r.y,z,y);w.chase.place(y,.14);w.update(0,true);w.render()
 return {id:l.b.id,level:r.level,info:w.info(),r:r.y,sky:w.waterloo.value.sky,min:w.waterloo.value.minute,angle:y}
 })
 assert.equal(setup.id,440380006)
 assert.equal(setup.level,1)
 assert.equal(setup.info.blocked,false)
 assert.equal(setup.info.wet,false)
 assert.equal(setup.sky,'Clear')
 assert.equal(setup.min,720)
 await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
 await page.evaluate(()=>document.fonts.ready.then(()=>true))
 const result={setup}
 for(let mode of ['follow','wide']){
 result[mode]=await page.evaluate(mode=>{
 let w=walk,l=w.rooms.active,c=w.chase.camera;w.update(0,true)
 if(mode==='wide'){const [x,z]=q(44.1,-7.9),[b,d]=q(41.4,-3.8);c.position.set(x,l.y+2.68,z);c.lookAt(b,l.y+.95,d);c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld()}
 w.render();const arr=[];for(let i=0;i<31;i++){let start=performance.now();w.render();arr.push(performance.now()-start)}
 let plate=w.scene.getObjectByName('WashPlate')
 return {info:w.info(),camera:c.position.toArray(),target:q(41.4,-3.8),fov:c.fov,plate:plate.getWorldPosition(c.position.clone()).toArray(),median:arr.sort((a,b)=>a-b)[15],times:arr}
 },mode)
 console.log(mode,result[mode].info.calls,result[mode].info.triangles,result[mode].median)
 await page.screenshot({path:join(out,mode+'.png')})
 }
 assert.deepEqual(errors,[])
 writeFileSync(join(out,'baseline.json'),JSON.stringify(result,null,2))
}finally{await browser.close()}
