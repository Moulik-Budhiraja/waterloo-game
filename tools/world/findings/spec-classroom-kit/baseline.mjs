import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Run from source with an existing output directory outside source.
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'

const read=f=>readFileSync(f,'utf8')
const out=resolve(process.argv[2])
const url='http://127.0.0.1/?qa'
let browser
try{
    browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    // Use the raw module loader from tests/shifts-play.mjs so the probe needs no server.
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      const send=(body,contentType='text/javascript')=>r.fulfill({body,contentType})
      if(path==='/'){
        const imports={three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/','three/':'/three/'}
        const map='<script type="importmap">'+JSON.stringify({imports})+'</script>'
        return send(read('index.html').replace('<script type="module"',map+'<script type="module"'),'text/html')
      }
      if(path==='/main.css')return send(read('src/main.css')+read('src/conditions.css')+read('src/handset.css'),'text/css')
      if(path==='/main.js'||path.endsWith('.ts')){
        const file=path==='/main.js'?'src/main.ts':'src'+path
        return send(stripTypeScriptTypes((isCatalog(file)?catalogSource():read(file)).replace(/import '.+\.css'/g,''),{mode:'transform'}))
      }
      if(path.startsWith('/three/'))return r.fulfill({path:'node_modules'+path})
      if(path.endsWith('.woff2')){
        const [,face,wt]=path.match(/assets\/(.+)-(\d+)/)
        return r.fulfill({path:'node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'})
      }
      return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
    })
    await page.route(url.split('?')[0]+'conditions',r=>r.fulfill({json:{clock,report:null}}))
    assert(!out.startsWith(process.cwd()+'/') && out!==process.cwd())
    await page.clock.setFixedTime(new Date(clock))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      const obs=new MutationObserver(()=>{if(window.walk&&document.body.classList.contains('ready')){walk.freeze();obs.disconnect()}})
      obs.observe(document,{attributes:true,subtree:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{walk.freeze();await document.fonts.ready;walk.waterloo.set({sky:'Clear',minute:720})})
    await page.evaluate(async()=>{
      const {Room}=await import('/room.ts')
      const original=Room.prototype.render
      window.seatCounts=new WeakMap()
      Room.prototype.render=function(...args){
        const owners=[]
        for(const [name,instances] of this.items.entries){
          if(name.startsWith('chair-'))for(const m of instances){
            const owner=this.chairOwners.get(m)
            if(owner)owners.push(owner)
          }
        }
        window.seatCounts.set(this,owners)
        return original.apply(this,args)
      }
    })
    const poses=[
      ['QNC 1506',1,16.6,12.7,0,11,12.99,17,9.5],
      ['QNC 1507',1,38.65,12.7,.86,39.45,13,32.6,9.5],
      ['QNC 2501',2,11,.3,-Math.PI/2,10.8,-4.7,14,.3],
      ['QNC 1501',1,11,2.4,-1.05,10.8,2.6,16,-.5],
      ['PAS 1241',1,29.5,-15.3,-.32,26,-14.6,31,-19.6],
      ['PAS 1229',1,6.5,-15.1,0,11.8,-14.66,6,-19.6],
      ['B2 350',3,-215.182,95.003,0,-209.98,95.1,-215,90.5],
      ['PHY 235',2,-34.393,177.971,Math.PI,-34.4,176.55,-34.4,184]
    ]
    const rows=[]
    for(const pose of poses){
      const {images,...row}=await page.evaluate(async pose=>{
        const [room,n,u,v,a,ex,ez,tx,tz]=pose,w=walk
        const l=w.plan.layouts.find(l=>l.b.ref===room.split(' ')[0])
        const loc=(await import('/geo.ts')).local
        const dest=loc(...l.origin,l.yaw||0,u,v)
        await w.go(...dest,0,.19)
        const r=w.rooms.load(l,n)
        await r.ready
        w.rooms.enter(r)
        const [x,z]=r.world(u,v),yaw=r.yaw+a
        w.p.teleport(x,r.y,z,yaw);w.chase.place(yaw,.19)
        w.update(0,true)
        const c=w.chase.camera,old=c.clone(),images=[]
        const snap=()=>{
          w.render()
          const {calls,triangles,blocked,wet,x,y,z}=w.info()
          images.push(w.renderer.domElement.toDataURL('image/png').split(',')[1])
          return {calls,triangles,blocked,wet,x,y,z,eye:c.position.toArray(),fov:c.fov}
        }
        const normal=snap()
        const [X,Z]=r.world(ex,ez),[b,d]=r.world(tx,tz)
        c.position.set(X,r.y+2.51,Z);c.lookAt(b,r.y+1,d);c.fov=80;c.updateProjectionMatrix();c.updateMatrixWorld()
        const wide=snap()
        const flight=[]
        if(room==='QNC 1506'){
          for(const y of [old.position.y+17,old.position.y+72,386]){
            c.copy(old);c.position.set(x,y,z);c.rotation.set(-Math.PI/2,yaw,0,'YXZ');c.updateMatrixWorld()
            flight.push(snap())
          }
        }
        c.copy(old)
        const count=window.seatCounts.get(r).filter(s=>s.startsWith(room)).length
        let control
        if(room.startsWith('PAS')){
          const [cx,cz]=r.world(...(room==='PAS 1229'?[5.576,-16.11]:[31.293,-18.374]))
          w.p.teleport(cx,r.y,cz,-1.173012)
          w.chase.place(-1.173012,.14)
          w.update(0,true)
          const offer=w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)
          const clear=[]
          if(room==='PAS 1229')for(let i=0;i<6;i++){
            const [a,b]=r.world(4.2+.9*i,-15.4)
            clear.push(!r.barriers.blocked(a,r.y+.2,b,.35,1.8))
          }
          control={x:cx,z:cz,label:offer?.point?.label,blocked:w.info().blocked,clear}
        }
        return {pose,dest,control,level:w.rooms.active?.level,zone:r.at(x,z),yaw,count,sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,normal,wide,flight,images}
      },pose)
      console.log(JSON.stringify(row))
      rows.push(row)
      for(const [i,png] of images.entries())writeFileSync(join(out,pose[0]+'-'+i+'.png'),Buffer.from(png,'base64'))
    }
    writeFileSync(join(out,'baseline.json'),JSON.stringify(rows,null,2)+'\n')
    assert.deepEqual(errors,[])
    for(const row of rows){
      if(row.control){
        assert.equal(row.control.blocked,false)
        assert.equal(row.control.label,'Start presentation')
        assert(row.control.clear.every(Boolean))
      }
      assert.equal(row.count,['PAS 1229','PAS 1241','QNC 2501'].includes(row.pose[0])?42:48)
      assert.equal(row.level,row.pose[1]);assert.equal(row.zone,row.pose[0])
      assert.equal(row.normal.blocked,false);assert.equal(row.normal.wet,false)
      assert.equal(row.sky,'Clear');assert.equal(row.minute,720)
    }
}finally{await browser?.close()}
