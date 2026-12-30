import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import {parseArgs} from 'node:util'
const {values}=parseArgs({options:{case:{type:'string'},branch:{type:'string'},out:{type:'string'}}})
const number=Number(values.case),out=resolve(values.out)
assert.ok([1,2].includes(number))
const id='alarm-and-security-hardware',when='2026-10-06T17:00:00Z'
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--enable-gpu','--ignore-gpu-blocklist',
      ...(process.env.ALARM_VULKAN?['--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface']:['--enable-unsafe-swiftshader'])]})
    const branches=number===1?['tap','touch','blocked']:['before','after','held','smoke','low','test','legacy']
    if(values.branch)assert.ok(branches.includes(values.branch))
    for(const branch of values.branch?[values.branch]:branches){
      const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1,hasTouch:branch==='touch'})
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null,stale:false}}))
      await page.addInitScript(when=>{
        window.__take={}
        window.addEventListener('webglcontextlost',()=>console.error('WebGL context lost'),true)
        addEventListener('DOMContentLoaded',()=>{
          const status=document.querySelector('#status')
          if(status)new MutationObserver(()=>console.info('Boot',status.textContent)).observe(status,{childList:true,subtree:true,characterData:true})
        })
        const Clock=Date,epoch=Clock.parse(when)
        window.Date=class extends Clock{constructor(...args){super(...(args.length?args:[epoch]))}static now(){return epoch}}
        window.seed=()=>{let s=37;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
        seed()
      },when)
      page.on('pageerror',e=>console.warn(branch,e.message))
      console.log('Starting',branch)
      page.on('console',m=>{if(['error','info','warning'].includes(m.type()))console.warn(m.text().slice(0,300))})
      page.on('crash',()=>console.warn('Renderer crashed'))
      page.on('requestfailed',r=>console.warn('Request failed',new URL(r.url()).pathname))
      await page.goto(url,{waitUntil:'domcontentloaded'})
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'},null,{timeout:130000})
      console.log('Game loaded',branch,await page.evaluate(()=>{
        const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
        return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
      }))
      await page.evaluate(async({id,branch})=>{
        walk.freeze();walk.controls.clear();walk.waterloo.set({sky:'Clear',minute:780})
        if(!await walk.go(-22.71,39.35,1.54,.14))throw Error('Travel failed')
        await walk.rooms.active.ready
        walk.update(0,true);walk.render()
        const {blocked,wet,y}=walk.info()
        if(blocked||wet||Math.abs(y-6.788)>.002)throw Error('Invalid support')
        seed()
        window.C=walk.chase.camera.clone()
        const params={[id]:{branch}}
        console.log('Preparing stand')
        await capture.prepare(params,37)
        walk.render()
      },{id,branch})
      console.log('Ready',branch)
      await page.locator('#audio').click()
      await page.evaluate(id=>capture.ready([id+'/signals']),id)
      const end={tap:6525,touch:150,blocked:500,before:141,after:150,held:200,smoke:1300,low:300,test:6100,legacy:1100}[branch]
      const manual=['tap','blocked','touch','before','after','held'].includes(branch)
      const records={}
      for(const tick of [...new Set([0,10,90,100,105,112,116,131,132,133,141,150,160,182,200,232,300,332,400,482,500,532,732,1100,1300,6100,6482,6500,end])].filter(t=>t<=end).sort((a,b)=>a-b)){
        const obs=await page.evaluate(({id,tick,manual})=>{
          const read=()=>capture.observe(tick).observations[id]
          const cam=walk.chase.camera
          for(let i=Math.round(read().time*100);i<tick;i++){
            if(manual&&i>=20&&i<90){
              const target=cam.position.clone().fromArray(capture.target(id+'/handle')).project(cam)
              walk.chase.rotate(target.x*95,-target.y*65)
            }
            walk.update(.01)
          }
          return {...read(),aim:cam.position.clone().fromArray(capture.target(id+'/handle')).project(cam).toArray(),info:walk.info(),lester:JSON.stringify(walk.city.state.data.lester)??null}
        },{id,tick,manual})
        records[tick]=obs
        console.log(branch,tick,obs.time,obs.winner,obs.pose.angle,obs.aim)
        if(branch==='legacy'&&tick===300)await page.evaluate(async()=>{
          const {rooms}=walk,old=rooms.active
          rooms.enter();rooms.unload(old)
          const next=rooms.load(old.l,old.level)
          rooms.enter(next);await next.ready
          walk.update(0,true);walk.render()
        })
        if(tick===100&&manual){
          assert.ok(obs.winner?.startsWith(id+'/'))
          if(branch==='touch')await page.locator('#act').tap()
          else await page.keyboard.down('e')
        }
        if(tick===105&&manual&&!['held','touch'].includes(branch))await page.keyboard.up('e')
        if(branch==='held'&&tick===160)await page.keyboard.down('e')
        if(branch==='held'&&tick===200)await page.keyboard.up('e')
        if(tick===6500)await page.keyboard.down('s')
        if(tick===6525)await page.keyboard.up('s')
        if([0,10,90,112,132,141,300,482,732,6482,end].includes(tick)){
          for(const view of tick===0?['C']:tick===10?['W']:['C','W','aim']){
            await page.evaluate(view=>{
              const c=walk.chase.camera
              window.back=c.clone()
              if(view==='C')c.copy(C)
              if(view==='W'){c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69);c.fov=76}
              c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
            },view)
            await page.screenshot({path:join(out,branch+'-'+tick+'-'+view+'.jpg'),quality:96})
            await page.evaluate(()=>{walk.chase.camera.copy(back);walk.chase.camera.updateMatrixWorld()})
          }
        }
      }
      writeFileSync(join(out,branch+'.json'),JSON.stringify(records,null,2))
      const count=name=>records[end].events.filter(e=>e.event===name).length
      const panel=t=>records[t].state.panels.find(p=>p.id==='porter')
      if(manual){
        assert.equal(count('pulled'),branch==='before'?0:1)
        assert.equal(records[end].lester,records[0].lester)
        if(branch==='before'){assert.equal(count('miss'),1);assert.ok(records[141].pose.guard<1e-8)}
        else {
          assert.equal(panel(132).since,1.32)
          assert.equal(panel(132).causes.length,1)
          assert.equal(records[132].state.panels.find(p=>p.id==='control').mode,'idle')
          assert.ok(Math.abs(records[132].pose.angle-55*Math.PI/180)<1e-7)
          assert.equal(count('commit'),1)
        }
      }
      if(branch==='tap'){
        assert.equal(records[182].people[1].x,-4.8)
        assert.ok(records[482].people.every(p=>p.outside))
        assert.ok(records[732].people.every(p=>p.x===4))
        assert.equal(panel(6482).mode,'idle')
        assert.ok(Math.hypot(records[end].info.x-records[6500].info.x,records[end].info.z-records[6500].info.z)>.01)
      }
      if(branch==='blocked'){assert.equal(count('stranded'),1);assert.ok(records[end].people[1].x> -4.8)}
      if(branch==='smoke'){assert.equal(panel(300).since,3);assert.equal(count('smokeChanged'),2);assert.equal(panel(end).mode,'alarm')}
      if(branch==='low'||branch==='test'){assert.equal(count('evacuate'),0);assert.equal(panel(end).mode,'idle')}
      if(branch==='legacy'){
        assert.equal(count('evacuate'),0);assert.equal(count('fireChanged'),1)
        assert.equal(records[end].state.panels.find(p=>p.id==='lester').mode,'idle')
      }
      await page.evaluate(()=>{walk.controls.clear();capture.dispose()})
      await page.close()
    }
  }finally{await browser?.close();server.kill()}
})
