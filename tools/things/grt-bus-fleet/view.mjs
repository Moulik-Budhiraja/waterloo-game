// Run in the source root with an absolute, disposable output directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import {isAbsolute,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'

const out=process.argv[2]
assert(isAbsolute(out)&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chromium',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('console',m=>{if(/GRT|error/i.test(m.text()))console.log(m.text().slice(0,240))})
    page.on('pageerror' ,e=>errors.push(String(e)))
    const c={when:'2026-12-17T08:16:00-05:00',seed:1262,sky:'Clear',wait:[],pose:[85.7,-449.7,-2.35,.13]}
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    page.setDefaultTimeout(90000)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&walk.navigation?.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0'
    })
    console.log(await page.evaluate(settle,c))
    // Only time, weather and starting pose are forced for the first trials.
    await page.evaluate(()=>{
      window.obs=()=>{
        const {p,transit,city,chase,site}=walk,s=transit.shift
        return {now:s.now,position:[p.x,p.y,p.z],heading:chase.yaw,sky:walk.waterloo.value.sky,
          offset:site.coachGroup.position.toArray(),stage:s.resident.stage,ticket:s.resident.ticket,
          aboard:s.aboard,history:city.state.data.history.length,seats:s.passengers.get(4235941)?.size||0,
          offer:s.offer(p),boarding:s.boarding()?.id,blocked:walk.info().blocked}
      }
      window.pin=(sec,sky='Clear')=>{
        walk.clockQA.pin(Date.parse('2026-12-17T13:16:00Z')+sec*1000,sky)
        walk.update(0,true)
      }
    })
    const shot=async(name,view=0)=>{
      const details=await page.evaluate(view=>{
        const w=walk,c=w.chase.camera,o=c.position.clone(),q=c.quaternion.clone()
        if(view===1){c.position.set(78,16,-420);c.lookAt(90,7,-447)}
        if(view===13){c.position.set(84.1,8.16,-443.65);c.lookAt(87.1,7.41,-444.4)}
        if(view===14){c.position.set(85,8.69,-446.98);c.lookAt(87.1,7.41,-444.4)}
        if(view===12){c.position.set(87.88,8.14,-444.98);c.lookAt(88.29,7.83,-445.83)}
        if(view===10){c.position.set(92.212,8.12,-447.145);c.lookAt(89.163,8.47,-445.525)}
        if(view===11){c.position.set(94.74,7.98,-447.62);c.lookAt(93.56,8,-449.34)}
        if(view===8){c.position.set(85.12,8.09,-448.82);c.lookAt(87.75,7.38,-446.3)}
        const visible=w.avatar.group.visible
        // The pinned observer stands in the synthetic sweep. Exclude only
        // this observer in the equipment detail, retaining both normal views.
        if(view===8)w.avatar.group.visible=false
        if(view===9){c.position.set(94.15,8,-448.15);c.lookAt(92.41,7.62,-446.35)}
        if(view===5){c.position.set(82,9,-439);c.lookAt(91,7.95,-446)}
        if(view===6){c.position.set(83,8.7,-444);c.lookAt(89,8.06,-445)}
        if(view===7){c.position.set(101,9,-447);c.lookAt(95,8,-448)}
        if(view>=2&&view<5){
          c.position.set(87.29,[26,81,202][view-2],-447.01)
          c.rotation.set(-Math.PI/2,-2.653,0,'YXZ')
        }
        c.updateMatrixWorld()
        w.render()
        const a=w.info()
        w.render()
        const b=w.info()
        const x={...obs(),eye:c.position.toArray(),fov:c.fov,
          stats:[a.calls,a.triangles,b.calls,b.triangles],wet:a.wet}
        w.avatar.group.visible=visible
        c.position.copy(o)
        c.quaternion.copy(q)
        c.updateMatrixWorld()
        return x
      },view)
      console.log(name,JSON.stringify(details))
      await page.screenshot({path:resolve(out,name+'.jpg'),quality:85})
      return details
    }
    const start=async(t,sky='Clear')=>page.evaluate(async([t,sky])=>{
      walk.controls.clear()
      pin(t,sky)
      if(!await walk.go(87.29,-447.01,-2.653,.13))throw Error('Bay unavailable')
      await __take.drain()
      walk.update(0,true)
      for(let i=0;i<33;i++)walk.update(.05)
    },[t,sky])
    const move=async(yaw,n=21)=>{
      await page.evaluate(y=>walk.chase.yaw=y,yaw)
      await page.keyboard.down('w')
      await page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(.05)},n)
      await page.keyboard.up('w')
      await page.evaluate(()=>{for(let i=0;i<6;i++)walk.update(.05)})
    }
    // Ordinary aisle walk and camera aim.
    const request=async()=>{
      await move(-2.653,11)
      await move(-1.0825,39)
      const result=await page.evaluate(()=>{
        const c=walk.chase.camera,a=3.629899,u=2.21,v=-.376
        const pad=c.position.clone().set(92.980363+u*Math.cos(a)+v*Math.sin(a),6.428704+1.456-.079,-447.551523-u*Math.sin(a)+v*Math.cos(a))
        let yaw=-1.95,pitch=.56
        for(let i=0;i<14;i++){
          walk.chase.place(yaw,pitch)
          for(let n=0;n<4;n++)walk.update(.05)
          c.updateMatrixWorld()
          const q=pad.clone().project(c)
          if(Math.hypot(q.x,q.y)<.02)break
          yaw-=q.x*c.aspect*.45
          pitch=Math.min(1.2,Math.max(-.38,pitch-q.y*.45))
        }
        return {yaw,pitch,offer:walk.controls.arbitration.service.current().interact,trace:walk.reachQA.snapshot().resolver.slice(-3)}
      })
      console.log('aim',result)
      await shot('button-aim')
      await page.keyboard.down('e')
      await page.evaluate(()=>walk.update(.05))
      await page.keyboard.up('e')
      await page.evaluate(()=>{for(let i=0;i<7;i++)walk.update(.05)})
      await shot('button-pressed')
      const r=await page.evaluate(()=>walk.grtLab.record())
      console.log('pressed',r.cabin)
      assert.deepEqual([r.cabin.lit,r.cabin.bells,r.cabin.last,r.cabin.next],[true,1,'button','2531'])
      assert.equal(r.signals.filter(e=>e.type==='requestStop').length,1)
      await shot('requested-live',10)
    }
    if(process.argv.includes('--rack-input')){
      await start(27)
      await page.evaluate(()=>walk.grtLab.bikeHand({id:'A',owner:'player',kg:15,wheel:.68,base:1.10,
        tyre:.04,bars:.6,kind:'ordinary',condition:93}))
      const press=async(name,u,v,height)=>{
        const aim=await page.evaluate(async([name,u,v,height])=>{
          const a=3.629899,world=(u,v)=>[92.980363+u*Math.cos(a)+v*Math.sin(a),-447.551523-u*Math.sin(a)+v*Math.cos(a)]
          const [x,z]=world(u,v)
          if(name==='handle'){
            const [px,pz]=world(6.52,1.39)
            if(!await walk.go(px,pz,-2.653,.36))throw Error('Apron unavailable')
            for(let i=0;i<8;i++)walk.update(.05)
          }
          const c=walk.chase.camera,goal=c.position.clone().set(x,6.428704+height-.109,z)
          let yaw=Math.atan2(walk.p.x-x,walk.p.z-z),pitch=.3
          for(let i=0;i<16;i++){
            walk.chase.place(yaw,pitch)
            for(let n=0;n<4;n++)walk.update(.05)
            c.updateMatrixWorld()
            const q=goal.clone().project(c)
            if(Math.hypot(q.x,q.y)<.02)break
            yaw-=q.x*c.aspect*.45
            pitch=Math.min(1.2,Math.max(-.38,pitch-q.y*.45))
          }
          return {yaw,pitch,offer:walk.controls.arbitration.service.current().interact,obs:obs(),goal:goal.toArray()}
        },[name,u,v,height])
        console.log('rack aim',name,JSON.stringify(aim))
        await shot(name+'-aim')
        await page.keyboard.down('e')
        await page.evaluate(()=>walk.update(.05))
        await page.keyboard.up('e')
        await page.evaluate(()=>{for(let i=0;i<33;i++)walk.update(.05)})
        const r=await page.evaluate(()=>walk.grtLab.record().rack)
        console.log('rack E',name,JSON.stringify(r))
        await shot(name+'-result')
        return r
      }
      assert.equal((await press('driver',5.278,.86,1.62)).hold,'player')
      assert((await press('handle',6.215,1.025,1.055)).down)
      assert.equal((await press('load',6.415,1.025,.68)).kg,15)
      assert.equal(await page.evaluate(()=>walk.grtLab.held()),undefined)
      assert.equal((await press('unload',6.415,1.025,.68)).kg,0)
      assert.equal(await page.evaluate(()=>walk.grtLab.held().id),'A')
      assert(!(await press('fold',6.655,1.025,.615)).down)
      console.log('Passed rack E')
      return
    }
    if(process.argv.includes('--button')){
      await start(27)
      await move(-2.653)
      await request()
      return
    }
    if(!process.argv.includes('--ride-only')){
    const lab=(op,...args)=>page.evaluate(async([op,args])=>{
      let timer
      try{
        return await Promise.race([walk.grtLab[op](...args),new Promise((_,fail)=>{
          timer=setTimeout(()=>fail(Error('Coach wait expired '+op)),90000)
        })])
      }finally{clearTimeout(timer)}
    },[op,args])
    const pair=async name=>{await shot(name);await shot(name+'-wide',1)}
    const reset=async(...args)=>{
      const r=await lab('reset',...args)
      await page.evaluate(async()=>{await document.fonts.ready;await __take.drain()})
      assert.deepEqual([r.bodies,r.drivers,r.wheels.length,r.places],[1,1,6,41])
      console.log('binding',JSON.stringify(r))
      return r
    }
    if(process.argv.includes('--dispatch')){
      const rows=await lab('inventory')
      assert.equal(rows.length,260)
      console.log('stands',rows.filter(r=>r.assignment))
      const bike={id:'A',owner:'R',kg:15,wheel:.68,base:1.10,tyre:.04,bars:.6,kind:'ordinary',condition:93}
      await reset('lfs',false,'Clear','rack')
      assert(await lab('fixture',{rack:{action:'load',actor:'R',bike},broken:'rear'}))
      await lab('at',1.55)
      assert(await lab('fixture',{cabin:{place:'stand-4'}}))
      assert(await lab('fixture',{cabin:{press:'strip'}}))
      const initial=await lab('at',1.9)
      assert.equal(initial.cabin.bells,1)
      await pair('checkpoint')
      const sample=await lab('detach')
      const restored=await lab('restore',sample)
      assert.deepEqual([restored.rack.slots[0].bike.id,restored.sign.rear,restored.cabin.next,restored.cabin.bells,restored.cabin.lit],['A','','2531',1,true])
      await pair('returned')
      const late=await page.evaluate(async s=>{
        const q=walk.grtLab,p=q.restore(s)
        q.abort()
        const fresh=await q.restore(s)
        return [await p,fresh.bodies,fresh.sign.rear,fresh.cabin.bells]
      },sample)
      assert.deepEqual(late,[false,1,'',1])
      console.log('stale',late)
      if(process.argv.includes('--restart')){
        await lab('checkpoint')
        const stopped=await page.evaluate(async()=>{
          walk.things.stop()
          walk.things.stop()
          const stale=!!walk.grtLab
          await walk.things.restart()
          return {stale,errors:walk.things.trace().filter(x=>x.id==='grt-bus-fleet'&&x.error)}
        })
        console.log('restart',stopped)
        assert.deepEqual(stopped,{stale:false,errors:[]})
        const r=await lab('record')
        console.log('live reload',JSON.stringify(r))
        assert.deepEqual([r.bodies,r.number,r.rack.slots[0]?.bike.id,r.cabin.next,r.cabin.bells,r.sign.rear],[1,21213,'A','2531',1,''])
        await pair('restarted')
        assert.deepEqual(errors,[])
        return
      }
      for(const model of await page.evaluate(()=>walk.grtLab.variants)){
        for(const mode of ['Clear','Snow','rack','ramp','glass']){
          await reset(model,false,mode==='Snow'?'Snow':'Clear',mode==='rack'?'rack':'high')
          if(mode==='rack'){
            assert(await lab('fixture',{rack:{action:'load',actor:'R',bike}}))
            assert.equal((await lab('at',1.55)).rack.kg,15)
          }
          if(mode==='ramp'){
            assert(await lab('fixture',{action:'deploy'}))
            assert.equal((await lab('at',4.5)).access.ramp,1)
          }
          if(mode==='glass')await lab('glass',false)
          if(process.argv.includes('--levels')){
            if(mode==='glass')await pair(model+'-windshield')
            assert(await lab('prepareLevels',model,mode!=='glass'))
            for(let view=0;view<5;view++){
              const result=await page.evaluate(view=>{
                const w=walk,c=w.chase.camera,gl=w.renderer.getContext(),q=w.grtLab
                const pos=c.position.clone(),rot=c.quaternion.clone()
                if(view===1){c.position.set(78,16,-420);c.lookAt(90,7,-447)}
                if(view>=2){
                  c.position.set(87.29,[26,81,202][view-2],-447.01)
                  c.rotation.set(-Math.PI/2,-2.653,0,'YXZ')
                }
                c.updateMatrixWorld()
                const draw=i=>{
                  q.level(i)
                  w.render()
                  const pixels=new Uint8Array(960*540*4)
                  if(gl.drawingBufferWidth!==960||gl.drawingBufferHeight!==540)throw Error('wrong viewport')
                  gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
                  return pixels
                }
                const renderer=w.renderer,original=renderer.renderBufferDirect
                const passes={},maps=new Set()
                renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
                  let root=object
                  while(root&&!root.name.startsWith('GRT '))root=root.parent
                  if(root){
                    const pass=[root.name,root.id,camera.id,scene?'colour':'shadow',renderer.getRenderTarget()?.texture.uuid??'screen'].join('/')
                    const row=passes[pass]??=[0,0]
                    row[0]++
                    row[1]+=(group?.count??geometry.index?.count??geometry.attributes.position.count)/3
                    if(material.map?.isCanvasTexture)maps.add(material.map)
                  }
                  return original.call(this,camera,scene,geometry,material,object,group)
                }
                let base
                try{base=draw(0)}finally{renderer.renderBufferDirect=original}
                const textures=[...maps].map(m=>[m.image.width,m.image.height,m.type,m.format,m.generateMipmaps,!!renderer.properties.get(m).__webglTexture])
                const blank=draw(-1)

                const results=[1,2].map(i=>{
                  const test=draw(i)
                  let max=0,mask=0,count=0,over=0
                  for(let k=0;k<base.length;k+=4){
                    let a=false,b=false,d=0
                    for(let j=k;j<k+3;j++){
                      a||=base[j]!==blank[j]
                      b||=test[j]!==blank[j]
                      d=Math.max(d,Math.abs(base[j]-test[j]))
                    }
                    if(a)count++
                    if(a!==b)mask++
                    if(d>1)over++
                    max=Math.max(max,d)
                  }
                  return {count,mask,max,over,pass:count>0&&!mask&&max<=1}
                })
                q.level(0)
                c.position.copy(pos);c.quaternion.copy(rot);c.updateMatrixWorld()
                return {results,passes,textures}
              },view)
              console.log('levels',model,mode,view,JSON.stringify(result))
            }
            await lab('clearLevels')
            continue
          }
          if(model==='lfs'&&mode==='Clear')await shot('detail',5)
          for(let view=0;view<5;view++){
            const name=model+'-'+mode+'-'+view
            await shot(name,view)
            if(mode==='Clear'){
              await lab('visible',false)
              await shot(name+'-off',view)
              await lab('visible',true)
            }
          }
        }
      }
      assert.deepEqual(errors,[])
      console.log('fleet replay passed')
      return
    }
    if(process.argv.includes('--rack')){
      const A={id:'A',owner:'R',kg:15,wheel:.68,base:1.10,tyre:.04,bars:.6,kind:'ordinary',condition:93}
      const op=async(t,action,actor='R',extra={},ok=true)=>{
        assert.equal(await lab('at',t,{rack:{actor,action,...extra}}),ok,action+' '+t)
      }
      async function inspect(t,name){
        const r=await lab('at',t)
        console.log(name,JSON.stringify(r.rack),r.travel)
        await pair(name)
        return r
      }
      async function lower(model='lfs'){
        await reset(model)
        await pair('start-rack-'+model)
        await op(0,'signal')
        await op(0,'handle')
        assert((await lab('at',1.10)).rack.down)
      }
      await lower()
      await inspect(1.1,'latched')
      await op(1.3,'load','R',{bike:A})
      assert.equal((await inspect(2.7,'inner')).rack.slots[0].bike.id,'A')
      await op(2.9,'clear')
      await op(3,'signal','S')
      await op(3,'load','S',{bike:{...A,id:'B',owner:'S'}})
      const two=await inspect(4.4,'loaded-pair')
      assert.equal(two.rack.kg,30)
      assert(!two.access.ready)
      await shot('rack-close',13)
      await shot('rack-side',14)
      const C={bike:{...A,id:'C',owner:'T'}}
      await op(5,'load','T',C,false)
      await op(5,'cabin','T',{...C,standing:true,aisle:true},false)
      await inspect(5,'full-rack')
      await op(6,'clear','S')
      assert(await lab('at',6,{motion:1}))
      assert(await lab('at',7,{motion:0}))
      const moved=await inspect(7,'moved')
      assert(Math.abs(moved.travel-1)<.001)
      assert.equal(moved.rack.kg,30)
      for(let i=0;i<2;i++){
        const distance=Math.hypot(...moved.cycles[i].map((n,k)=>n-two.cycles[i][k]))
        console.log('measured bicycle travel',i,distance)
        assert(Math.abs(distance-1)<.001)
      }
      await op(7,'signal','S')
      await op(7.5,'unload','S',{slot:1})
      await inspect(8.9,'outer-return')
      await op(9.1,'clear','S')
      await op(9.2,'signal')
      await op(9.2,'unload','R',{slot:0})
      const empty=await inspect(10.6,'inner-return')
      assert.deepEqual(empty.rack.events.filter(e=>e.name==='returned').map(e=>e.id),['B','A'])
      assert(!empty.access.ready)
      await op(11,'handle')
      await op(12.2,'clear')
      assert((await inspect(12.2,'folded')).access.ready)
      await reset('lfs',false,'Clear','rack')
      await inspect(0,'down-empty')
      await op(0,'load','R',{bike:A})
      await op(.7,'cancel')
      assert.equal((await inspect(1.4,'cancelled')).rack.kg,0)
      await op(1.5,'load','R',{bike:A})
      await op(3,'cancel','R',{},false)
      assert.equal((await inspect(3,'retained')).rack.kg,15)
      await op(3.5,'break')
      await op(3.5,'break','R',{},false)
      const detached=await inspect(3.5,'released')
      assert.deepEqual([detached.rack.kg,detached.rack.loose.length],[0,1])
      await inspect(4,'settled-rack')
      await shot('loose-close',13)
      for(const model of ['lfs','xd40-ion']){
        for(const bike of [{...A,kind:'assist'},{...A,kg:25},{...A,kg:25.01}]){
          await lower(model)
          assert(await lab('fixture',{destination:{revision:2,route:'302',head:'Fairway',run:'test'}}))
          const ok=bike.kind==='assist'?model==='xd40-ion':bike.kg<=25
          await op(1.3,'load','R',{bike},ok)
          const r=await inspect(2.7,model+'-'+bike.kind+'-'+bike.kg)
          assert.equal(r.rack.kg,ok?bike.kg:0)
        }
      }
      console.log('Passed rack checks')
    }
    if(process.argv.includes('--cabin')){
      const op=async(t,cabin)=>assert(await lab('at',t,{cabin}))
      const inspect=async(t,name)=>{
        const r=await lab('at',t)
        await pair(name)
        console.log('cabin',name,t,r.cabin,r.access.rearDoor)
        return r
      }
      await reset('lfs',false,'Clear','low')
      for(const [t,x] of [[0,{place:'seat-19'}],[.5,{place:'seat-20'}],[1,{place:'stand-4'}],[1.5,{press:'grip'}],[1.9,{release:true}]]){
        await op(t,x)
        const {cabin}=await inspect(t===1.5?1.7:t,'support-'+t)
        assert.equal(cabin.places.length,1)
        assert.equal(cabin.grips.length,Number(t===1.5))
      }
      for(const [t,press] of [[2,'strip'],[2.5,'cord'],[3,'button']]){
        await op(t,{press})
        const {cabin}=await inspect(t+.2,press)
        assert.deepEqual([cabin.lit,cabin.bells,cabin.next],[true,1,'2531'])
      }
      await shot('panel',10)
      await op(4,{arrival:'2531'})
      assert(await lab('fixture',{action:'open'}))
      assert((await inspect(4.95,'opening')).cabin.lit)
      assert(!(await inspect(5,'served')).cabin.lit)
      for(const press of ['strip','cord','button','pad']){
        await reset('lfs',false,'Clear','low')
        await op(0,{place:'stand-4',press})
        await pair(press+'-start')
        await op(.1,{glass:true})
        assert.equal((await inspect(.2,press+'-blocked')).cabin.bells,0)
        await op(.5,{glass:false,press})
        assert.equal((await inspect(.7,press+'-retry')).cabin.bells,1)
      }
      for(const green of [true,false]){
        await reset('hev',false,'Clear','low')
        await op(0,{place:'stand-3',green})
        await pair('sensor-'+green)
        await shot('lamp-'+green,11)
        assert.equal(await lab('fixture',{cabin:{press:'sensor'}}),green)
        await op(2.199,{release:true})
        assert.equal((await inspect(2.199,'short-'+green)).access.rearDoor,0)
        assert.equal(await lab('at',3,{cabin:{press:'sensor'}}),green)
        await op(5.2,{release:true})
        const r=await inspect(6.2,'held-'+green)
        assert.deepEqual([r.access.rearDoor,r.access.door,r.cabin.bells],[Number(green),0,0])
      }
      await reset('lfs',false,'Clear','low')
      await op(0,{green:true,place:'stand-3',press:'exit'})
      await pair('exit-strip')
      const r=await inspect(1.2,'rear-only')
      assert.deepEqual([r.access.rearDoor,r.access.door,r.cabin.bells],[1,0,0])
    }
    if(process.argv.includes('--access')){
      const at=async(t,action,extra={})=>lab('at',t,action?{action,...extra}:undefined)
      async function capture(name,t){
        const a=(await at(t)).access
        console.log(name,t,a)
        await pair(name)
        return a
      }
      const device={width:.65,length:1.05,kg:272}
      await reset('lfs',false,'Snow','bank')
      await capture('snow-start',0)
      assert(await at(0,'deploy'))
      const first=await capture('open-low',1)
      assert(first.door===1&&!first.passage)
      const low=await capture('kneel',1.5)
      assert(Math.abs(low.front-.254)<.001&&Math.abs(low.rear-.305)<.001)
      const locked=await capture('locked',4.5)
      assert(locked.passage&&Math.abs(locked.rise-.136)<.001&&Math.abs(locked.run-1.2124)<.001)
      await shot('ramp-close',8)
      assert(await at(4.5,'cross',{device}))
      assert.equal(await at(5,'stow'),false)
      await capture('held',5)
      await at(6.1)
      await shot('boarding',8)
      await shot('boarding-wide',1)
      assert((await capture('clear',18.5)).passenger)
      assert(await at(18.5,'stow'))
      assert((await capture('sealed',23)).sealed)
      for(const change of [{kg:272.01},{width:.751}]){
        await reset('lfs',false,'Snow','bank')
        await capture('limit-start-'+Object.keys(change)[0],0)
        await at(0,'deploy')
        assert.equal(await at(4.5,'cross',{device:{...device,...change}}),false)
        await capture('denied-'+Object.keys(change)[0],4.5)
      }
      await reset('lfs',false,'Clear','open')
      await capture('obstacle-start',0)
      assert(await at(0,'deploy',{cube:true}))
      assert.equal((await capture('blocked',1.5)).blocked,'ramp')
      await shot('blocked-close',8)
      await lab('at',2,{cube:false})
      assert((await capture('paused',2.1)).blocked)
      assert(await at(2.1,'deploy'))
      assert((await capture('resumed',5.1)).passage)
      await reset()
      await capture('fold-start',0)
      assert(await at(0,'fold'))
      assert.equal((await capture('left',.8)).capacity,37)
      assert(await at(1,'fold',{side:'right'}))
      assert.equal((await capture('both',1.8)).capacity,34)
      assert(await at(2,'park'))
      assert(await at(2,'belt'))
      await capture('belt',2)
      await shot('bay',9)
      assert.equal(await at(2.5,'unfold'),false)
      await capture('protected',2.5)
      await reset()
      assert.equal(await at(0,'fold',{occupied:true}),false)
      assert.equal((await capture('occupied',.8)).capacity,40)
      console.log('Passed access checks')
    }else if(!process.argv.includes('--rack')&&!process.argv.includes('--cabin')){
    for(const model of await page.evaluate(()=>walk.grtLab.variants)){
      await reset(model)
      await pair(model)
      await shot(model+'-nose',5)
      await shot(model+'-close',6)
      await shot(model+'-tail',7)
      assert.equal(await lab('at',.2,{duplicate:true}),false)
      assert.equal((await lab('trace')).filter(e=>e.error).length,1)
      await pair(model+'-invalid')
      assert.equal(await lab('at',.4,{duplicate:false}),true)
      const r=await lab('record')
      assert.deepEqual([r.bodies,r.drivers,r.model],[1,1,model])
      await pair(model+'-valid')
    }
    const startSign=(await reset()).sign
    assert.deepEqual([startSign.route,startSign.front],['13','The Boardwalk Station'])
    await pair('service')
    const destination={revision:2,route:'13',run:'fixture',head:'Southwood/Cedar via Ainslie Terminal'}
    await lab('at',.5,{destination});await pair('long')
    const paged=await lab('at',3)
    console.log('second page',paged.sign)
    assert.equal(paged.sign.side,'inal')
    await pair('page')
    await lab('at',3.1,{broken:'side'})
    const dark=(await lab('record')).sign
    assert.deepEqual([dark.side,dark.front,dark.rear],['',destination.head,'13'])
    await pair('broken')
    assert.equal(await lab('at',3.2,{destination:{...destination,revision:1,route:'9'}}),false)
    assert.deepEqual((await lab('record')).sign,dark)
    await pair('stale')
    await lab('at',3.3,{circuit:false})
    const outage=await lab('record')
    assert.deepEqual([outage.sign.front,outage.sign.side,outage.sign.rear,outage.power.traction],['','','','diesel'])
    await pair('outage')
    await lab('at',3.4,{circuit:true})
    assert.deepEqual((await lab('record')).sign,dark)
    await pair('restored')
    await lab('at',3.5,{lights:false})
    assert.equal((await lab('record')).lights,false)
    await pair('lights-off')
    await lab('at',3.6,{lights:true})
    await pair('lights-on')
    for(const model of ['lfse','hev','lfs']){
      await reset(model,true)
      await pair(model+'-last')
      const buffer=model==='hev'
      await lab('fixture',{delta:-1,buffer})
      const expected=buffer?'diesel':'stalled'
      assert.equal((await lab('record')).power.traction,expected)
      await pair(model+'-empty')
      await lab('at',.5,{delta:1,buffer})
      assert.equal((await lab('record')).power.traction,buffer?'motor':expected)
      await pair(model+'-refill')
      await lab('at',1,{restart:true})
      assert.equal((await lab('record')).power.traction,model==='lfs'?'diesel':'motor')
      console.log('power',model,await lab('trace'))
      await pair(model+'-restart')
    }
    }
    await lab('dispose')
    if(process.argv.includes('--equipment-only')){assert.deepEqual(errors,[]);return}
    }
    if(process.argv.includes('--access')){
      await start(27)
      await page.keyboard.down('d')
      await page.evaluate(()=>{for(let i=0;i<16;i++)walk.update(.05)})
      await page.keyboard.up('d')
      await page.evaluate(()=>{
        for(let i=0;i<6;i++)walk.update(.05)
        walk.chase.place(-1.72,.43)
        for(let i=0;i<8;i++)walk.update(.05)
      })
      await shot('signal')
      await page.keyboard.down('e')
      await page.evaluate(()=>walk.update(.05))
      await page.keyboard.up('e')
      await page.evaluate(()=>{for(let i=0;i<74;i++)walk.update(.05)})
      const deployed=await page.evaluate(()=>walk.grtLab.record().access)
      console.log('live ramp',deployed)
      assert(deployed.ramp===1&&deployed.passage&&!deployed.ready)
      await shot('requested')
      // Finish the call, allowing stow and closure before the early trial.
      await page.evaluate(()=>{pin(0);for(let i=0;i<100;i++)walk.update(.05)})
    }
    await start(0)
    assert.equal((await shot('closed')).now,29760)
    await move(-2.653)
    assert.equal((await shot('early')).aboard,0)
    await start(27)
    const open=await shot('open')
    assert.equal(open.boarding,4235941)
    assert(!open.blocked&&!open.wet)
    await shot('wide',1)
    for(let f=2;f<=4;f++)await shot('flight'+f,f)
    await move(-2.653)
    assert.equal((await shot('inside')).aboard,4235941)
    await page.keyboard.press('e')
    await page.evaluate(()=>{for(let i=0;i<10;i++)walk.update(.05)})
    assert.equal(await page.evaluate(()=>obs().ticket),0)
    await move(.48859)
    assert.equal((await shot('exit')).seats,0)
    await start(27,'Snow')
    await shot('snow')
    await shot('snowwide',1)
    await move(-2.653,4)
    assert.equal((await shot('interrupted')).aboard,0)
    await start(27,'Snow')
    await move(-2.653)
    assert.equal((await shot('snow-entry')).aboard,4235941)
    await move(.48859)
    await start(27,'Snow')
    // Synthetic load only. Keep weather, door approach, input and time unchanged.
    await page.evaluate(()=>{
      const s=walk.transit.shift
      s.passengers.set(4235941,new Set(Array.from({length:40},(_,i)=>'q'+i)))
      walk.update(0,true)
    })
    await move(-2.653)
    const full=await shot('full')
    assert.deepEqual([full.aboard,full.seats],[0,40])
    await start(27,'Snow')
    await page.evaluate(()=>{walk.transit.shift.passengers.get(4235941).delete('q0');walk.update(0,true);for(let i=0;i<33;i++)walk.update(.05)})
    await move(-2.653)
    const back=await shot('recovered')
    assert.deepEqual([back.aboard,back.seats,back.ticket],[4235941,40,0])
    await move(.48859)
    await page.evaluate(()=>walk.transit.shift.passengers.clear())
    const pass=await page.evaluate(()=>walk.city.state.data.transitPass)
    for(const owned of [false,true]){
      await start(27)
      await page.evaluate(pass=>{
        walk.city.state.data.transitPass=pass
        Object.assign(walk.transit.shift.resident,{stage:4,ready:0,ticket:0})
      },owned?pass:{owner:'other',valid:true})
      await shot('start-'+owned)
      await shot('start-wide-'+owned,1)
      await move(-2.653)
      const entry=await shot('entry-'+owned)
      await shot('entry-wide-'+owned,1)
      assert.deepEqual([entry.seats,entry.ticket],[1,0])
      for(const frames of [7,12]){
        await page.keyboard.down('e')
        await page.evaluate(()=>walk.update(.05))
        await page.keyboard.up('e')
        await page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(.05)},frames)
      }
      const ticket=await shot(owned?'ticket':'foreign')
      await shot('receipt-wide-'+owned,1)
      assert.deepEqual([ticket.ticket,ticket.history-back.history],[owned?4235941:0,Number(owned)])
      if(owned){
        assert.equal(await page.evaluate(()=>walk.transit.shift.declinedUntil),0)
        await shot('reader',12)
      }
      if(!owned){
        assert(await page.evaluate(()=>walk.transit.shift.declinedUntil>0))
        await move(.48859)
      }
    }
    await request()
    for(const t of [60,65,70]){
      await page.evaluate(t=>{pin(t);for(let i=0;i<33;i++)walk.update(.05)},t)
      const {offset:[x,,z],aboard}=await shot('pull'+t)
      assert.equal(aboard,4235941)
      assert(Math.abs(Math.hypot(x,z)-(t-60)*2.3)<.001)
    }

    assert(await page.evaluate(()=>walk.grtLab.record().cabin.lit))
    assert.deepEqual(errors,[])
    console.log('Passed UW legacy bus observations')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
