import {recovery} from './recovery.mjs'
import {exercise} from './cases.mjs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
if(process.argv[2]==='3'){
  const extensions=spawn(process.execPath,['tools/things/smart-object-actions/extension.mjs',out],{stdio:'inherit'})
  assert.equal((await once(extensions,'exit'))[0],0)
  const proc=spawn(process.execPath,['tools/things/smart-object-actions/census.mjs',resolve(out,'rows.json')],{stdio:'inherit'})
  assert.equal((await once(proc,'exit'))[0],0)
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chromium',timeout:240000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    page.setDefaultTimeout(240000)
    const errors=[]
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    const epoch=Date.parse('2026-10-06T16:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    assert(['1','2','3'].includes(process.argv[2]))
    await page.goto(url+'?qa')
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:420000})
    async function setup(e,disabled=false){
      const status=await page.evaluate(async({e,disabled})=>{
        const w=walk
        await document.fonts.ready
        w.freeze();w.smartQA.pin()
        const [x,z,y,p]=e?[26.34,80.62,1.730916,.33]:[28.05,81.58,1.32,.32]
        await w.go(x,z,y,p)
        w.chase.distance=2.7;w.chase.place(y,p);w.update(0,true);w.render()
        w.smartQA.reset(disabled)
        const {key,row}=w.smartQA.fixture()
        const i=w.info()
        return {key,count:row.slots.length,ready:!!w.site.furniture.surface(31),minute:w.waterloo.value.minute,
          clear:!i.inside&&!i.blocked&&!i.wet,ground:w.p.grounded,y:w.p.y}
      },{e,disabled})
      console.log(status)
      assert(status.ready&&status.count===3&&status.clear&&status.ground&&Math.floor(status.minute)===720)
      await page.waitForLoadState('networkidle')
      await page.waitForFunction(()=>walk.site.furniture.group.getObjectByName('Arts BackedTimber')&&
        walk.crowd.selected.some(n=>n.actor?.person?.group.visible))
      await page.evaluate(()=>{
        if(window.unsubscribe)window.unsubscribe()
        window.notices=[]
        window.unsubscribe=walk.controls.arbitration.service.subscribe(n=>window.notices.push([n.event,n.key,n.reason]))
      })
    }
    async function views(label){
      for(const wide of [false,true]){
        await page.evaluate(wide=>{
          const c=walk.smartQA.camera,prev=c.clone()
          if(wide){
            c.fov=66
            if(Math.abs(walk.p.z-62.45)<.01){
              c.position.set(23.505117,9.631825,64.864043);c.lookAt(18.505117,6.231825,58.864043)
            }else{
              c.position.set(29.992016,9.655,86.840918);c.lookAt(24.992016,6.255,80.840918)
            }
            c.updateProjectionMatrix();c.updateMatrixWorld()
          }
          walk.render()
          c.copy(prev);c.updateMatrixWorld()
        },wide)
        const path=resolve(out,label+(wide?'-wide':'-close')+'.jpg')
        await page.screenshot({path,quality:92})
        assert(statSync(path).size>10000)
      }
      await page.evaluate(()=>walk.render())
    }
    if(process.argv[2]==='3'){
      const {cityChecks,compare}=await import('./city.mjs')
      await cityChecks(page,setup,views,resolve(out,'rows.json'))
      await compare(page,setup,views)
    }
    if(process.argv[2]!=='1')await recovery(page,setup,views)
    let trace
    for(const branch of ['ba','ab','partial','invalid','front']){
      await setup(branch==='front')
      await views(branch+'-before')
      const result=await page.evaluate(exercise,branch)
      console.log(branch,result)
      if(branch==='ba')trace=result
      if(branch==='ab')assert.deepEqual(result,trace)
      await views(branch+'-after')
    }
    async function press(start){
      const result=[]
      for(const offset of [0,20,50]){
        await page.evaluate(t=>walk.smartQA.advanceTo(t),start+offset)
        if(offset===50)await page.keyboard.up('e')
        else await page.keyboard.down('e')
        result.push(await page.evaluate(()=>{
          walk.update(.016)
          const w=walk.controls.arbitration.service.current().interact
          return [w?.verb,w?.key,!!walk.life.seat,walk.site.furniture.items[31].seats.indexOf(walk.life.seat?.point)]
        }))
      }
      console.log('arbitration',await page.evaluate(()=>window.notices))
      return result
    }
    await setup(true);await views('held-before')
    await page.evaluate(()=>{
      const qa=walk.smartQA
      window.release=qa.service.occupy(qa.fixture().key,['0','1','2'],'patrons','group')
      if(!window.release)throw Error('physical hold')
      const blocked=qa.act()
      if(blocked.seat!==-1)throw Error('occupied front approach accepted')
    })
    const held=await press(10)
    assert(held.every(x=>!x[2]))
    assert(await page.evaluate(()=>{
      walk.smartQA.advanceTo(80);window.release();walk.smartQA.advanceTo(90)
      const w=walk
      const point=w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.point
      console.log('free point',w.site.furniture.items[31].seats.indexOf(point))
      return !w.life.seat&&w.site.furniture.items[31].seats.includes(point)
    }))
    console.log('E middle sight',await page.evaluate(()=>walk.smartQA.sight()))
    const free=await press(100)
    await views('held-after')
    await setup(true,true);await views('control-before')
    const control=await press(100)
    await views('control-after')
    console.log({held,free,control})
    assert.deepEqual(free,control)
    if(process.argv[2]!=='1'){
      // Exercise the unmodified resolver on an adjacent backless bench.
      await setup(true)
      const selected=await page.evaluate(async()=>{
        const w=walk
        for(const f of w.site.furniture.items.filter(f=>f.model==='Backless').sort((a,b)=>Math.hypot(a.x-26,a.z-81)-Math.hypot(b.x-26,b.z-81))){
          const q=f.seats[1],x=q.x+Math.sin(f.yaw)*1.2,z=q.z+Math.cos(f.yaw)*1.2
          if(w.phys.blocked(x,w.plan.floor(x,z)+.11,z,.25,1.56))continue
          await w.go(x,z,f.yaw,.4)
          for(const pitch of [.33,.45,.55,.65]){
            w.chase.place(f.yaw,pitch);w.update(.001)
            if(w.controls.arbitration.service.current().interact?.verb==='sit')return [f.id,x,z,f.yaw,pitch]
          }
        }
      })
      console.log('keyboard approach',selected)
      assert(selected)
      if(selected){
        const key=JSON.stringify(['smart-object-actions/furniture',selected[0],0,'seat'])
        await page.evaluate(key=>{
          window.release=walk.smartQA.service.occupy(key,['0','1','2'],'patrons','all')
          if(!release)throw Error('Backless bench unavailable')
        },key)
        assert((await press(0)).every(r=>!r[2]))
        await page.evaluate(()=>{release();walk.update(.016);if(walk.life.seat)throw Error('Buffered E')})
        const down=await press(100)
        console.log('keyboard seated',down)
        assert(down.every(r=>r[2]))
        const slot=await page.evaluate(({id,key})=>{
          const index=walk.site.furniture.items[id].seats.indexOf(walk.life.seat.point)
          return {index,excluded:walk.smartQA.service.inspect(key).excluded}
        },{id:selected[0],key})
        console.log('keyboard slot',slot)
        assert(slot.index>=0);assert.deepEqual(slot.excluded,[String(slot.index)])
        await views('keyboard-seated')
        const up=await press(200)
        assert(up.every(r=>!r[2]))
        assert.deepEqual(await page.evaluate(k=>walk.smartQA.service.inspect(k).excluded,key),[])
        await views('keyboard-standing')
      }
    }
    // In addition to the isolated front fixture, inspect the actual student under load.
    await setup(true)
    const seated=await page.evaluate(async()=>{
      const w=walk,f=w.site.furniture.items[31],q=f.seats[1]
      const x=f.x+Math.sin(f.yaw)*.87,z=f.z+Math.cos(f.yaw)*.87
      const yaw=Math.atan2(x-q.x,z-q.z)
      await w.go(x,z,yaw,.2)
      // The live shoulder camera projects differently from the standalone Chase.
      // Look down from the same mark until the normal offer selects the middle.
      let aimed=false
      for(const pitch of [.2,.33,.45,.6,.75]){
        for(const turn of [0,.14,-.14,.28,-.28]){
          w.chase.place(yaw+turn,pitch);w.update(0,true);w.render()
          if(w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.point===q){aimed=true;break}
        }
        if(aimed)break
      }
      if(!aimed)throw Error('No live middle offer')
      w.life.act(w.p,w.chase,w.rooms,w.site,w.crowd,w.sound)
      w.update(0,true)
      return {yaw:w.chase.yaw,pitch:w.chase.pitch,seat:f.seats.indexOf(w.life.seat?.point),x:w.p.x,z:w.p.z,
        excluded:w.smartQA.service.inspect(w.smartQA.fixture().key).excluded}
    })
    console.log('student seated',seated)
    assert.equal(seated.seat,1)
    assert.deepEqual(seated.excluded,['1'])
    await views('student-seated')
    assert(await page.evaluate(()=>{
      const w=walk
      w.life.act(w.p,w.chase,w.rooms,w.site,w.crowd,w.sound)
      w.update(0,true)
      return !w.life.seat&&!w.smartQA.service.inspect(w.smartQA.fixture().key).excluded.length
    }))
    await views('student-standing')
    if(process.argv[2]==='3'){
      // Restore the real world bridge, including city occupants and damage.
      await page.evaluate(async()=>{
        const w=walk
        w.smartQA.stop()
        await w.go(20.365764,82.803618,-1.410676,.33)
        w.chase.place(-1.410676,.33);w.update(.016)
      })
      for(const expected of [2,-1]){
        await page.keyboard.down('e')
        await page.evaluate(()=>walk.update(.016))
        await page.keyboard.up('e')
        const actual=await page.evaluate(()=>{
          walk.update(.016)
          return walk.site.furniture.items[26].seats.indexOf(walk.life.seat?.point)
        })
        console.log('production E bench 26',actual)
        assert.equal(actual,expected)
      }
    }
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
