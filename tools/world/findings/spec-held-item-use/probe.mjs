// Run with Node 24 from source. Give an empty directory outside source.
// Counter from spec-food-and-drink-items/probe.mjs and live seat A from
// spec-pick-up-and-hold/poses.mjs. No injected action, purchase or Inventory write.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T16:00:00Z'
const actions=[],views=[],errors=[]
const save=()=>writeFileSync(resolve(out,'run.json'),JSON.stringify({actions,views,errors},null,2)+'\n')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(90000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    async function ready(){
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&walk.arbitrationQA&&walk.inventoryQA&&walk.avatar.body&&
          document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
      })
      await page.evaluate(async()=>{
        await document.fonts.ready
        window.logUse=[]
        walk.controls.arbitration.service.subscribe(e=>{
          if(!['selection','reject'].includes(e.event))logUse.push([e.event,e.key,e.reason,e.serial,e.time])
        })
      })
    }
    const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
    const click=()=>page.mouse.click(480,270)
    const key=k=>page.keyboard.press(k)
    async function sample(stage){
      const row=await page.evaluate(stage=>{
        const w=walk,a=w.controls.activity.read(),primary=w.controls.arbitration.service.current().primary
        const {cash,item,property}=w.city.state.data,inv=w.inventoryQA.service
        const id=property.food,unit=id&&inv.get(id)
        return {stage,time:w.p.elapsed,cash,id,left:item?.left,inventory:unit?.def.portions,
          receipts:property.receipts.length,grip:unit?.grip,place:unit?.place,selection:inv.selection('player'),
          hands:a.hands,visible:w.life.hands.held?.visible,motion:w.life.motion,action:a.action?.subtype,
          focus:a.focus?.owner,primary:primary?.key,verb:primary?.label,strike:w.city.strike,distance:w.chase.distance,
          room:w.rooms.active?.l.b.id,feet:[w.p.x,w.p.y,w.p.z],prompt:document.querySelector('#act').innerText,
          notice:w.city.message,events:logUse.splice(0)}
      },stage)
      actions.push(row)
      console.log(stage,JSON.stringify(row))
      return row
    }
    async function capture(name,counter=false,side=false){
      for(const wide of [false,true]){
        const row=await page.evaluate(({counter,wide,side})=>{
          const w=walk,c=w.chase.camera,old=c.clone(),r=w.rooms.active
          const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
          try{
            if(wide){
              c.position.set(...(counter?at(2.64,2.32,9.2):side==='quad'?[61,10,61]:side?[33.8,7.7,44.4]:[39,11,46]))
              c.lookAt(...(counter?at(5.398,1.1,7.148):side==='quad'?[57.8,6.4,58.1]:side?[37.21,6.85,42.42]:[36.57,6,40.78]))
              c.fov=counter?64:55;c.updateProjectionMatrix();c.updateMatrixWorld(true)
            }
            const samples=[]
            do{
              w.render()
              const {calls,triangles,textures}=w.info()
              samples.push([calls,triangles,textures])
            }while(samples.length<8&&JSON.stringify(samples.at(-1))!==JSON.stringify(samples.at(-2)))
            const {x,y,z,yaw,pitch,blocked,wet}=w.info(),{minute,sky,year,month,day}=w.waterloo.value
            return {wide,x,y,z,yaw,pitch,blocked,wet,samples,minute,sky,date:[year,month,day],
              eye:c.position.toArray(),fov:c.fov,room:r?.l.b.id,level:r?.level??0}
          }finally{c.copy(old);c.updateMatrixWorld(true)}
        },{counter,wide,side})
        views.push({name,...row})
        await page.screenshot({path:resolve(out,name+(wide?'-wide':'')+'.png')})
        assert.equal(row.level,counter?1:0)
        assert(!row.blocked&&!row.wet)
        assert.equal(row.minute,720);assert.equal(row.sky,'Clear')
        assert.deepEqual(row.date,[2026,10,6])
      }
    }
    async function counter(){
      await page.evaluate(async()=>{
        const w=walk,l=w.plan.layouts.find(l=>l.b.id===39606058),door=l.doors[0]
        w.waterloo.set({minute:720,sky:'Clear'})
        if(!await w.go(door.x,door.z,door.yaw,.14))throw Error('door')
        const r=w.rooms.load(l,1)
        await r.ready
        const [x,z]=r.world(4.25,7.74),yaw=r.yaw-Math.PI/2
        w.rooms.enter(r);w.p.teleport(x,r.y,z,yaw)
        w.chase.distance=4.5;w.chase.place(yaw,.12)
        w.update(0,true)
      })
      await tick(1)
    }
    await page.goto(url);await ready()
    await counter()
    await capture('counter',true)
    await sample('before')
    await key('e');await tick(60)
    const bought=await sample('bought')
    await capture('drink',true)
    await key('q');await tick(1);await sample('q')
    await page.mouse.move(480,270)
    await page.mouse.wheel(0,100)
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await tick(1);await sample('wheel')
    await click();await tick(60);await sample('sip')
    await key('m');await sample('interrupt')
    await key('m');await tick(60);await sample('resumed')
    await click();await tick(60);await sample('retry')
    await click();await tick(28);await sample('88')
    await tick(1);await sample('89')
    await tick(1);await sample('90')
    await key('m');await key('1');await sample('travel-request')
    if(await page.evaluate(()=>walk.controls.activity.read().focus?.owner==='map'))await key('m')
    await tick(2);await sample('returned')
    await click();await tick(60);await sample('before-go')
    await page.evaluate(async()=>{
      if(!await walk.go(37.20973230972723,42.02292282666313,.8849697571,.78))throw Error('travel')
      walk.chase.distance=4.85;walk.update(0,true);walk.render()
    })
    await tick(60);await sample('after-go')
    // Unlike go(), this is ordinary map travel, with empty hands.
    await key('m');await key('1')
    await page.waitForFunction(()=>Math.hypot(walk.p.x-57.8,walk.p.z-58.1)<.01&&
      !walk.controls.activity.read().action&&!walk.controls.activity.read().focus)
    await tick(1);await sample('quad')
    await capture('quad',false,'quad')
    await page.evaluate(()=>walk.things.flush())
    await page.reload();await ready()
    await sample('reload')
    const perf=await page.evaluate(async()=>{
      const a=walk.arbitrationQA
      await a.reset({live:true,aim:'a'})
      const {p95,visits}=a.measure(true)
      const winner=a.snapshot().selected.interact?.key
      a.dispose();walk.update(0,true);walk.render()
      return {p95,visits,winner}
    })
    views.push({perf});console.log(perf)
    await capture('bench')
    await sample('packed')
    await click();await tick(12);await sample('empty-click')
    await tick(20);await sample('recovered')
    await key('p')
    const unpack=page.locator('#phonePanel button').filter({hasText:/Unpack/i}).first()
    await unpack.click({timeout:5000})
    await tick(2);await sample('unpacked')
    await capture('unpacked')
    await click();await tick(90);await sample('used-again')
    await capture('side',false,true)
    // Exercise the separate explicit hold and forced reset path.
    await page.evaluate(async()=>{
      if(!await walk.go(37.20973230972723,42.02292282666313,Math.PI,.18))throw Error('return')
      walk.chase.distance=4.85;walk.update(0,true);walk.render()
    })
    await sample('reset-held')
    await click();await tick(32);await sample('click-after-reset')
    // View calibration only. These are temporary solids with no gameplay hooks.
    const lib=await build({stdin:{contents:"export {BoxGeometry,Mesh,MeshStandardMaterial,Vector3} from 'three'",
      resolveDir:process.cwd()},bundle:true,globalName:'Probe',write:false,format:'iife',minify:true})
    await page.addScriptTag({content:lib.outputFiles[0].text})
    const fixtures=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,p=w.p,dir=c.getWorldDirection(new Probe.Vector3())
      const point=c.position.clone().addScaledVector(dir,(p.z+1.2-c.position.z)/dir.z)
      const meshes=[]
      function box(size,centre){
        const mesh=new Probe.Mesh(new Probe.BoxGeometry(...size),new Probe.MeshStandardMaterial({color:0x5686ae}))
        mesh.position.set(...centre);w.scene.add(mesh);meshes.push(mesh)
      }
      window.clearProbe=()=>{for(const m of meshes){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}
      box([1,1,.02],[point.x,point.y,point.z+.01])
      const pixel=point.clone().project(c)
      return {point:point.toArray(),height:point.y-p.y,px:Math.hypot(pixel.x*480,pixel.y*270),
        nearby:w.crowd.selected.filter(n=>Math.hypot(n.x-p.x,n.z-p.z)<4).length}
    })
    views.push({fixtures});console.log(fixtures)
    await capture('panel',false,true)
    await page.evaluate(()=>clearProbe())
    assert(fixtures.px<.001)
    assert.equal(fixtures.nearby,0)
    // Check screen space for the proposed profiles against real pavement.
    // Boxes mark the declared dimensions, not a rendered grip or fitted rig.
    const bounds=await page.evaluate(models=>{
      const w=walk,c=w.chase.camera,{x,y,z}=w.p
      const rows=[]
      for(const [name,size,offset] of models){
        const centre=[x-offset[0],y+offset[1],z+offset[2]]
        const m=new Probe.Mesh(new Probe.BoxGeometry(...size),new Probe.MeshStandardMaterial({color:0x5686ae}))
        m.position.set(...centre);w.scene.add(m)
        try{
          const points=[]
          for(const a of [-.5,.5])for(const b of [-.5,.5])for(const d of [-.5,.5]){
            const q=new Probe.Vector3(a*size[0],b*size[1],d*size[2]).add(m.position).project(c)
            points.push(q.toArray())
          }
          w.render()
          rows.push({name,centre,size,maxNDC:Math.max(...points.flat().map(Math.abs))})
        }finally{m.removeFromParent();m.geometry.dispose();m.material.dispose()}
      }
      return rows
    },[
      ['coffee',[.09,.115,.09],[.22,1.054,.29]],
      ['sandwich',[.145,.095,.085],[.22,1.054,.29]],
      ['phone',[.075,.15,.01],[.16,1.274,.34]],
      ['can',[.066,.18,.066],[.22,1.054,.29]],
      ['umbrella',[.96,.18,.96],[.27,2.13,.26]],
      ['ceiling',[1.2,.02,1.2],[.27,2.13,.26]],
      ['stick',[1.1,.18,.03],[0,1.064,.32]],
      ['guide',[.406,.276,.035],[0,1.154,.34]]
    ])
    console.log({bounds})
    views.push({bounds})
    assert(bounds.every(row=>row.maxNDC<1))
    await page.close()
    assert.equal(bought.cash,43);assert.equal(bought.left,3)
    const get=k=>actions.find(a=>a.stage===k)
    assert.equal(get('bought').visible,true)
    assert.equal(get('bought').hands.id,'drink')
    assert.equal(get('interrupt').focus,'map')
    assert.equal(get('resumed').left,3)
    assert.equal(get('90').left,2)
    assert.equal(get('empty-click').action,'fight')
    assert.equal(get('recovered').action,undefined)
    assert.equal(get('unpacked').grip,1)
    assert.equal(get('unpacked').selection,bought.id)
    assert.equal(get('used-again').left,1)
    for(const row of actions.slice(1)){
      assert.equal(row.cash,43)
      assert.equal(row.id,bought.id)
      assert.equal(row.left,row.inventory)
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill();save()}
  }
})
