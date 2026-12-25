import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve,join,sep} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const n=Number(process.argv[2]),out=resolve(process.argv[3])
assert([0,1,2,3,4,5,6,7,8].includes(n)&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chromium',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:"America/Toronto",locale:"en-CA"})
    page.setDefaultTimeout(100000)
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
    page.on('pageerror',error=>{errors.push(String(error));console.error(error)})
    const clock=Date.parse('2026-10-07T02:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
     let seed=12345
     Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:1320,sky:'Clear'}))
     const observer=new MutationObserver(()=>{
      if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();observer.disconnect()}
     })
     observer.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:100000})
    await page.waitForFunction(()=>document.querySelector('#retry')?.hidden===false||window.walk?.shellQA&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert(await page.evaluate(()=>document.querySelector('#retry').hidden),'game failed to start')
    await page.waitForFunction(()=>walk.things.ready&&walk.furnitureQA)
    const setup=await page.evaluate(async()=>{
      const w=walk
      w.waterloo.set({sky:'Clear',minute:1320})
      await w.go(-392,73,0,.3)
      const l=w.plan.layouts.find(l=>l.b.ref==='RSH'),r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(-392.5,r.y,73,.73463)
      w.update(0,true)
      return [l.b.id,r.level,r.y,w.waterloo.value.sky,w.waterloo.value.minute]
    })
    console.log(setup)
    assert.deepEqual(setup.slice(0,2),[440380006,1])
    assert.deepEqual(setup.slice(3),['Clear',1320])
    assert(Math.abs(setup[2]-3.099)<.001)
    await page.waitForFunction(()=>!!walk.scene.getObjectByName('WashPlate'))
    await page.evaluate(async()=>{await document.fonts.ready;await walk.materialQA.settled()})
    await page.evaluate(async()=>{
      const w=walk,f=w.furnitureQA
      f.reset();w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
      w.chase.place(-.836163,.23);w.update(0,true);await f.stage('switch');f.record();f.reset()
    })
    const call=(method,...args)=>page.evaluate(([method,args])=>walk.homeLightsQA.active[method](...args),[method,args])
    const stage=mode=>page.evaluate(mode=>walk.homeLightsQA.stage(mode),mode)
    const advance=ms=>call('advanceTo',ms)
    const down=()=>page.keyboard.down('e'),up=()=>page.keyboard.up('e')
    const records=[]
    async function take(name,ms){
      await advance(ms)
      const [s,follow,wide]=await page.evaluate(()=>{
        const f=walk.homeLightsQA.active
        f.record()
        return [f.stats(),f.camera(walk.renderer),f.camera(walk.renderer,true)]
      })
      for(const [view,bytes] of Object.entries({follow,wide}))writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(bytes,'base64'))
      records.push({name,...s})
      writeFileSync(join(out,'trace.json'),JSON.stringify(records,null,2))
      console.log(name,s.now,s.winner,s.cd,s.lux,s.events.map(e=>[e.event,e.time,e.detail]))
      return s
    }
    const times=(s,event)=>s.events.filter(e=>e.event===event).map(e=>e.time)
    const confirmed=(s,t=550)=>{
      assert.deepEqual(times(s,'commit'),[t]);assert.deepEqual(times(s,'sound'),[t])
      assert.deepEqual(times(s,'contact'),[t]);assert.equal(s.angle,.3)
    }
    if(n===1||!n)for(const mode of ['player','resident','interrupt','hold','touch','unpowered']){
      await stage()
      if(mode==='resident')await call('actor')
      if(mode==='unpowered')await call('supply',false)
      const before=await take(mode+'-initial',0)
      assert.equal(before.angle,-.3);assert.equal(before.cd,0)
      if(mode!=='resident')assert.equal(before.winner,'Turn on')
      await advance(100)
      if(mode==='resident')assert.equal(await call('plan'),'accepted')
      else if(mode==='touch')await page.evaluate(()=>walk.controls.arbitration.edge('interact',true,'1','touch'))
      else await down()
      await advance(150)
      if(mode==='touch')await page.evaluate(()=>walk.controls.arbitration.edge('interact',false,'1','touch'))
      else if(mode!=='hold'&&mode!=='resident')await up()
      await advance(200)
      if(mode==='hold')await down()
      if(mode==='interrupt')await page.keyboard.down('w')
      await advance(250)
      if(mode==='interrupt')await page.keyboard.up('w')
      const prior=await advance(549)
      assert.equal(prior.on,false);assert.deepEqual(times(prior,'sound'),[]);assert.deepEqual(times(prior,'commit'),[])
      const hit=await take(mode+'-contact',550),end=await take(mode+'-end',700)
      if(mode==='interrupt'){
        assert.deepEqual(times(end,'cancel'),[200]);assert(!end.on&&!times(end,'sound').length)
        continue
      }
      confirmed(hit);confirmed(end);assert.deepEqual(times(end,'finish'),[700])
      assert.deepEqual(end.events.map(e=>e.event),['begin','fit','contact','sound','commit','finish'])
      assert.equal(end.events[0].time,100);assert.equal(end.events[1].time,550)
      assert.equal(end.events[3].detail,537)
      if(mode==='unpowered')assert.equal(end.cd,0)
      else{
        assert.equal(end.cd,105);assert(Math.abs(end.lux-104.832)<.001)
        await call('supply',false)
        const cut=await take(mode+'-cut',700);assert(cut.on&&cut.cd===0)
      }
      await advance(800);await call('supply',true)
      assert.equal((await take(mode+'-restored',800)).cd,105)
      await advance(900);if(mode==='hold')await up()
      assert(await call('save'));await advance(1000);await call('reload')
      const loaded=await take(mode+'-reload',1000)
      confirmed(loaded);assert.equal(loaded.cd,105);assert.equal(loaded.controls,1);assert.equal(loaded.heads,1)
    }
    if(n===1||!n){
      // Leave the bay on a dead branch, stream out, then re-enter with power still absent.
      await stage();await call('supply',false);await take('away-initial',0);await advance(100);await down();await advance(150);await up()
      confirmed(await take('away-off',700));assert(await call('save'))
      await call('remove');assert.equal((await call('stats')).heads,0)
      await page.evaluate(()=>walk.p.teleport(-392.5,3.099,73,.73463))
      await advance(800);await call('pin');await call('reload')
      const off=await take('return-off',900)
      assert(off.on&&!off.cd);confirmed(off)
      await call('supply',true);confirmed(await take('return-lit',1000))
      await down();await advance(1050);await up()
      const flipped=await take('return-manual',1600)
      assert.deepEqual(times(flipped,'commit'),[550,1450]);assert(!flipped.on&&!flipped.cd)
    }
    if(n===2||!n){
      for(const kind of ['door','glass','wall','floor']){
        await stage();await call('barrier',kind)
        const start=await take(kind+'-initial',0)
        await advance(100);await down();await advance(150);await up()
        await take(kind+'-contact',550)
        const end=await take(kind+'-end',700)
        assert.deepEqual(end.feet,start.feet);assert.deepEqual(end.events,[])
        if(kind==='door'){
          await advance(900);await call('barrier','open');await take('opened',900)
          await advance(1000);await down();await advance(1050);await up()
          confirmed(await take('retry',1450),1450)
          assert.deepEqual(times(await take('recovered',1600),'finish'),[1600])
        }
      }
      for(const kind of ['access','hand','after','supply']){
        await stage();await take(kind+'-initial',0);await advance(100);await down();await advance(150);await up()
        await advance(549)
        if(kind!=='after')await call('tie',kind)
        await take(kind+'-contact',550)
        if(kind==='after'){await advance(560);await page.keyboard.down('w')}
        const end=await take(kind+'-end',700)
        if(kind==='after'){await page.keyboard.up('w');confirmed(end);assert.deepEqual(times(end,'cancel'),[560])}
        else{
          assert(!end.on&&!times(end,'sound').length)
          assert.deepEqual(times(end,kind==='hand'?'miss':'cancel'),[550])
        }
      }
      await stage('delay');await advance(100);await call('remove');await advance(200);await call('stage')
      await advance(300);assert(await call('settle'))
      const recovered=await take('late',300)
      assert.equal(recovered.heads,1);assert.equal(recovered.controls,1)
      await assert.rejects(stage('reject'),/rejected finish/)
      assert.equal((await call('stats')).heads,0)
      await call('stage');const retry=await take('finish-retry',300)
      assert.equal(retry.heads,1);assert.equal(retry.controls,1)
    }
    const install=(style,kelvin,extra=false)=>page.evaluate(args=>walk.homeLightsQA.stage('normal',...args),[style,kelvin,extra])
    async function outside(name){
      const bytes=await page.evaluate(()=>walk.homeLightsQA.active.camera(walk.renderer,'outside'))
      writeFileSync(join(out,name+'-outside.png'),Buffer.from(bytes,'base64'))
    }
    if(n===3||!n){
      const stock={floor:1,track:3,string:10,pot:1,desk:1,clip:1,pendant:1,chandelier:5,dome:1}
      for(const k of [3000,4000,2700])for(const resident of [false,true]){
        let total=0
        for(const [style,count] of Object.entries(stock)){
          if(k===2700&&style!=='floor')continue
          const name=style+'-'+k+(resident?'-R':'-P')
          await install(style,k)
          if(resident)await call('actor')
          const start=await take(name+'-start',0)
          assert.equal(start.heads,count);assert(!start.live)
          await advance(100)
          if(resident)assert.equal(await call('plan'),'accepted')
          else{await down();await advance(150);await up()}
          const hit=await take(name+'-hit',550)
          confirmed(hit);assert.equal(hit.live,count)
          assert(hit.sources.every(s=>s[2]===k))
          const end=await take(name+'-end',700)
          assert.deepEqual(times(end,'finish'),[700]);total+=end.live
          if(style==='track'||style==='string'){
            const index=style==='track'?1:2
            await advance(800)
            const loss=await call('damageHead',index,false)
            assert.equal(loss.status,'accepted',JSON.stringify(loss))
            assert.equal((await take(name+'-broken',800)).live,count-1)
            await advance(900);await call('supply',false)
            assert.equal((await take(name+'-cut',900)).live,0)
            await advance(1000);await call('supply',true)
            assert.equal((await take(name+'-restore',1000)).live,count-1)
            await advance(1100)
            const repair=await call('damageHead',index,true)
            assert.equal(repair.status,'accepted',JSON.stringify(repair))
            assert.equal((await take(name+'-repair',1100)).live,count)
          }
        }
        assert.equal(total,k===2700?1:24)
      }
    }
    if(n===4||!n)for(const trial of ['leave','shared','bright']){
      await install('floor',2700,true);await call('actor')
      await take(trial+'-start',0);await advance(100)
      const bright=trial==='bright'
      assert.equal(await call('read',bright?100:0),bright?'skip':'accepted')
      await advance(200)
      if(!bright)assert.equal(await call('compete'),'busy')
      const hit=await take(trial+'-hit',550)
      assert.equal(hit.dome,0)
      const end=await take(trial+'-end',700)
      if(bright){assert.deepEqual(end.events,[]);continue}
      confirmed(hit);assert.equal(hit.live,1)
      await advance(900)
      const shared=trial==='shared'
      if(shared)assert.equal(await call('share'),'skip')
      await advance(1000);assert.equal(await call('depart'),shared?'skip':'accepted')
      const off=await take(trial+'-off',1450)
      assert.deepEqual(times(off,'commit'),shared?[550]:[550,1450])
      assert.equal(off.live,+shared)
      await take(trial+'-recovered',1600)
      if(!shared){await advance(1700);await call('park',-3.4,1);await take('exit',1700);continue}
      await advance(1700);assert(await call('connect',false))
      assert.equal((await take('unplug',1700)).live,0)
      assert(!await call('move',true));assert(!await call('connect',true,2001))
      await advance(1800);assert(await call('move'))
      assert.equal((await take('move',1800)).live,0)
      await advance(1900);assert(await call('connect',true))
      const moved=await take('connected',1900)
      assert.equal(moved.live,1);assert(await call('save'))
      await advance(2000);await call('reload')
      const back=await take('moved-reload',2000)
      assert.equal(back.live,1);assert.equal(back.heads,2);assert.equal(back.inventory.count,3)
      assert.equal(back.position.xyz[0],-378.51147)
      assert.equal(back.sources.find(s=>s[1])[3].x,back.position.xyz[0])
      confirmed(back)
    }
    if(n===5||!n){
      await install('floor',2700,true);await call('actor')
      await take('pane-start',0);await advance(100);assert.equal(await call('read',0),'accepted')
      confirmed(await take('pane-hit',550));await take('pane-end',700)
      await advance(800);await call('park')
      const lit=await take('clear',800);await outside('clear')
      assert.equal(lit.outside[0].transmission,.8);assert.equal(lit.jamb.length,0)
      await call('supply',false);await take('dark',800);await outside('dark')
      await advance(900);await call('supply',true);await call('screen','blind')
      const blind=await take('blind',900);await outside('blind')
      assert.equal(blind.outside.length,0);assert.equal(blind.live,1)
      await advance(1000);await call('screen','open');await take('open',1000);await outside('open')
      await advance(1100);await call('screen','case')
      const screened=await take('case',1100);await outside('case')
      assert.equal(screened.outside.length,0);assert.equal(screened.live,1)
      for(let i=0;i<4;i++){
        await advance(1200+i*100)
        assert.deepEqual(await call('bays',i),i<3?['second']:['first','second'])
        await take('bays-'+i,1200+i*100)
      }
    }
    if(n===6||!n){
      await import('./census.mjs')
      await page.evaluate(()=>walk.homeLightsQA.stage('ten','pot'))
      const start=await take('package-off',0)
      assert.equal(start.heads,10);assert.equal(start.live,0);assert.equal(start.controls,1)
      await advance(100);await down();await advance(150);await up()
      assert.equal((await advance(549)).live,0)
      const hit=await take('package-contact',550);confirmed(hit)
      assert.equal(hit.live,10);assert.equal(hit.cd,1600)
      await take('package-end',700)
      await call('supply',false);assert.equal((await take('package-cut',800)).live,0)
      await call('supply',true);assert.equal((await take('package-back',900)).live,10)
    }
    if(n===7||!n){
      const {createCanvas,loadImage}=await import('@napi-rs/canvas')
      const ctx=createCanvas(960,540).getContext('2d')
      const pixels=async bytes=>{
        ctx.drawImage(await loadImage(bytes),0,0)
        return ctx.getImageData(0,0,960,540).data
      }
      const pairs=[]
      async function compare(name,poses){
        let previous
        for(const [i,pose] of poses.entries()){
          const [auto,full]=await page.evaluate(p=>{
            const a=walk.homeLightsQA.active,r=walk.renderer
            return [a.camera(r,p,true),a.camera(r,p,false,true)]
          },pose)
          const bytes=Buffer.from(auto,'base64')
          writeFileSync(join(out,name+'-'+i+'.png'),bytes)
          const a=await pixels(bytes),b=await pixels(Buffer.from(full,'base64'))
          let peak=0,step=0,mask=0
          const delta=new Int16Array(a.length)
          for(let j=0;j<a.length;j++){
            const d=delta[j]=a[j]-b[j]
            if(j%4===3)assert.equal(d,0)
            peak=Math.max(peak,Math.abs(d))
            step=Math.max(step,Math.abs(d-(previous?.[j]??0)))
            if(j%4===0&&a[j]>180)mask++
          }
          previous=delta
          pairs.push({name,pose,level:0,peak,step,mask})
          writeFileSync(join(out,'pairs.json'),JSON.stringify(pairs))
          assert(peak<=1&&step<=1,JSON.stringify(pairs.at(-1)))
        }
      }
      const poses=[false,true,'outside','53','203','up200']
      for(const style of ['floor','dome','pot','track','string','pendant','chandelier','desk','clip']){
        await install(style,style==='floor'?2700:3000)
        await advance(100);await down();await advance(150);await up()
        confirmed(await advance(700));await call('park')
        await compare(style+'-lit',poses)
        if(style==='track'||style==='string'){
          await call('damageHead',style==='track'?1:2,false)
          await compare(style+'-broken',poses)
        }
        await call('supply',false);await compare(style+'-cut',poses)
        if(style!=='floor')continue
        await call('supply',true)
        await compare('flight',['outside','up10','up10','up50','up50','up200','up200','up50','up10','outside'])
        for(const cover of ['blind','case']){
          await call('screen',cover);await compare(cover,poses)
        }
      }
      const view=async name=>pixels(readFileSync(join(out,name+'.png')))
      const delta=async(a,b)=>{
        const l=await view(a),r=await view(b)
        let changed=0
        for(let j=0;j<l.length;j+=4)if(Math.max(...[0,1,2].map(k=>Math.abs(l[j+k]-r[j+k])))>1)changed++
        return changed
      }
      const open=await delta('floor-lit-2','floor-cut-2'),roof=await delta('floor-lit-5','floor-cut-5')
      console.log('paired views',pairs.length,'open',open,'roof',roof)
      assert(open>0);assert.equal(roof,0)
    }
    if(n===8||!n){
      await install('dome',3000)
      console.log('stage',await page.evaluate(()=>walk.homeLightsQA.active.cost(walk.renderer)))
      for(const style of ['dome','string'])for(const forced of [true,false]){
        const result=await page.evaluate(([style,forced])=>walk.homeLightsQA.active.stress(walk.renderer,style,forced),[style,forced])
        if(!forced){
          const reference=await page.evaluate(s=>walk.homeLightsQA.active.stress(walk.renderer,s,false,true),style)
          const {createCanvas,loadImage}=await import('@napi-rs/canvas')
          const ctx=createCanvas(960,540).getContext('2d')
          const decode=async png=>{
            ctx.drawImage(await loadImage(Buffer.from(png,'base64')),0,0)
            return ctx.getImageData(0,0,960,540).data
          }
          const previous=new Int16Array(960*540*4)
          for(const [i,f] of reference.frames.entries()){
            writeFileSync(join(out,style+'-reference-'+i+'.png'),Buffer.from(f.png,'base64'))
            const a=await decode(result.frames[i].png),b=await decode(f.png)
            let peak=0,step=0,changed=0
            for(let j=0;j<a.length;j++){
              const d=a[j]-b[j]
              peak=Math.max(peak,Math.abs(d));step=Math.max(step,Math.abs(d-previous[j]))
              if(d)changed++
              previous[j]=d
            }
            console.log('full comparison',style,i,{peak,step,changed},f.products)
            if(peak>1||step>1)writeFileSync(join(out,style+'-failed-'+i+'.png'),Buffer.from(result.frames[i].png,'base64'))
            assert(peak<=1&&step<=1)
          }
        }
        for(const frame of result.frames){
          writeFileSync(join(out,style+'-'+forced+'-'+frame.live+'.png'),Buffer.from(frame.png,'base64'))
          delete frame.png
          assert.equal(frame.full.triangles-frame.base.triangles,frame.products.reduce((a,b)=>a+b))
          assert((frame.full.calls-frame.base.calls)*4<=24)
        }
        assert.deepEqual(result.frames.map(f=>f.live),[0,style==='string'?4480:448])
        for(const frame of result.frames)assert(frame.products.reduce((a,b)=>a+b)<=217600)
        console.log(style,forced,JSON.stringify(result))
      }
    }
    await page.evaluate(()=>walk.homeLightsQA.reset())
    assert.deepEqual(errors,[])
    console.log('PASS',n,records.length)
  }finally{await browser?.close();server.kill()}
})
