// Node 24 from source, with an external output folder. Uses the held-item-use probe boot and pose.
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
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,timeout:180000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(300000)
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
          nearby:w.crowd.selected.filter(n=>Math.hypot(n.x-w.p.x,n.z-w.p.z)<2).map(n=>[n.id,n.x,n.y,n.z,w.crowd.encounters.active.get(n.id)?.mode]),owed:w.city.state.data.owed,notice:w.city.message,events:logUse.splice(0)}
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
              c.position.set(...(counter?at(2.64,2.32,9.2):side==='quad'?[61,10,61]:side?[33.8,7.7,44.4]:[43,8.5,39]))
              c.lookAt(...(counter?at(5.398,1.1,7.148):side==='quad'?[57.8,6.4,58.1]:side?[37.21,6.85,42.42]:[46.25,6.7,42.36]))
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
    await page.goto(url);await ready()
    const go=(...a)=>page.evaluate(async a=>{
      walk.waterloo.set({minute:720,sky:'Clear'})
      if(!await walk.go(...a))throw Error('travel')
      walk.chase.distance=4.85;walk.update(0,true);walk.render()
    },a)
    const plaza=()=>go(37.20973230972723,42.02292282666313,Math.PI,.92)
    await plaza()
    await sample('ready');await capture('A',false,true)
    const lib=await build({stdin:{contents:"export {BoxGeometry,Mesh,MeshStandardMaterial,Vector3} from 'three'",
      resolveDir:process.cwd()},bundle:true,globalName:'Probe',write:false,format:'iife',minify:true})
    await page.addScriptTag({content:lib.outputFiles[0].text})
    for(const kind of ['pair','pane','wall','vendor','run']){
      const row=await page.evaluate(kind=>{
        const w=walk,c=w.chase.camera,p=w.p,dir=c.getWorldDirection(new Probe.Vector3())
        const meshes=[],places=[]
        function box(dx,dz,width,height,depth,color){
          const x=p.x+dx,z=p.z+dz,y=w.phys.height(x,z)
          const mesh=new Probe.Mesh(new Probe.BoxGeometry(width,height,depth),new Probe.MeshStandardMaterial({color}))
          mesh.position.set(x,y+height/2,z);w.scene.add(mesh);meshes.push(mesh)
          const point=c.position.clone().addScaledVector(dir,(z-depth/2-c.position.z)/dir.z)
          places.push({x,y,z,blocked:w.phys.blocked(x,y+.2,z),point:point.toArray(),relative:point.y-y})
        }
        window.clearProbe=()=>{for(const m of meshes){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}
        if(kind==='pair'||kind==='pane')box(-.42,.85,.44,1.74,.32,0xc38049)
        if(kind==='run')box(-.42,3,.44,1.74,.32,0xc38049)
        if(kind==='wall')box(-.42,.74,1.4,2,.2,0x807878)
        if(kind==='pane')box(-.42,.56,1.4,2,.02,0x96cee4)
        if(kind==='vendor')box(-.42,1.04,1,1.85,.8,0x327199)
        box(.83,1.34,.44,1.74,.32,0x529269)
        return {kind,places,near:w.crowd.selected.filter(n=>Math.hypot(n.x-p.x,n.z-p.z)<4).length}
      },kind)
      views.push(row);console.log(row)
      await capture(kind,false,true);await page.evaluate(()=>clearProbe())
    }
    await click();await tick(9);await sample('first');await capture('tap',false,true)
    await click();await tick(22);await sample('repeat')
    await page.mouse.down();await tick(48);await sample('held');await page.mouse.up();await tick(12)
    await click();await tick(4);await key('m');await sample('interrupt');await key('m');await tick(60);await sample('resume')
    await click();await tick(12);await sample('fresh');await tick(50)
    await page.keyboard.down('Shift');await page.keyboard.down('w');await tick(24);await sample('running')
    await click();await tick(18);await sample('run-punch');await page.keyboard.up('w');await page.keyboard.up('Shift');await tick(60)
    await go(45.899,42.648,5.342,.22)
    await sample('B');await capture('B')
    await click();await tick(12);await sample('B-tap');await capture('Bhit')
    await tick(48);await plaza();await sample('return')
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill();save()}
  }
})
