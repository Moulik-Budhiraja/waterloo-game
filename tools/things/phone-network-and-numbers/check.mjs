import {signal,coverage,station} from './signal.mjs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {trials} from './trials.mjs'
const milestone=Number(process.argv[2])||1
const out=resolve(process.argv[3]??process.argv[2])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const n of process.env.PHONE_TRIAL?[process.env.PHONE_TRIAL]:[...(milestone>=3?['signal','coverage','station']:[]),...(milestone>=2?['power']:[]),'agree','escape','decline','deadline','held','voluntary']){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true})
      const errors=[]
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      page.on('console',m=>{if(/phone-network|Error/.test(m.text()))console.error(m.text());if(m.text().includes('Unsupported or cyclic save'))errors.push(m.text())})
      const epoch=Date.parse('2026-09-17T21:03:00Z')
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
      async function load(reload=false){
        if(reload)await page.reload()
        else await page.goto(url+'?qa')
        await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
        await page.evaluate(async()=>{
          const w=walk
          await document.fonts.ready
          w.residents.pin()
          await w.go(461.62,-688.55,-.32,.17)
          w.chase.distance=2.7;w.chase.place(-.32,.17);w.update(0,true);w.render()
        })
        await page.waitForLoadState('networkidle')
        const pose=await page.evaluate(()=>{
          const w=walk,h=w.homes,r=w.residents.service
          const ids=h.actors.map(a=>r.forBody(a))
          return {ids,same:h.town.people===w.city.workers,info:w.info(),nora:h.actors[2].group.position.toArray(),
            selected:w.crowd.selected.map(a=>a.id),offer:h.offer(),local:w.waterloo.value.minute,
            fights:w.crowd.encounters.active.size,flee:w.crowd.flee.size,books:h.books.visible}
        })
        console.log(n,pose.offer,await page.evaluate(()=>walk.city.numbers?.status()))
        assert.deepEqual(pose.ids,['p0001','p0002','p0003','p0004'])
        assert(pose.same&&pose.books&&!pose.fights&&!pose.flee&&!pose.info.inside&&!pose.info.wet&&!pose.info.blocked)
        assert.equal(Math.floor(pose.local),1023)
        assert(Math.abs(pose.info.y-11.42875)<.001&&pose.nora.every((v,i)=>Math.abs(v-[462.8,11.44325,-689.15][i])<.001))
        assert.equal(pose.offer[0],'hello')
      }
      await load()
      const state=()=>page.evaluate(()=>{
        const p=walk.city.numbers.probe,s=walk.homes.s
        return [s.phase,s.revision,p.contacts('player').length,p.contacts('p0003').length,s.inventory.books,walk.city.state.data.cash]
      })
      const press=async k=>{await page.keyboard.press(k);await page.evaluate(()=>walk.step(.016))}
      async function pair(label){
        for(const wide of [false,true]){
          await page.evaluate(w=>walk.residents.renderPair(w),wide)
          const path=resolve(out,label+(wide?'-wide':'-close')+'.jpg')
          await page.screenshot({path,quality:92})
          assert(statSync(path).size>10000)
        }
        await page.evaluate(()=>walk.render())
      }
      assert.deepEqual(await state(),['offered',1,0,0,'p0003',45])
      if(n==='signal'||n==='coverage'||n==='station'){
        if(n==='signal')await signal(page,out,press,pair)
        else if(n==='station')await station(page,pair)
        else await coverage(page,out,pair)
        assert.deepEqual(errors,[])
        await page.close()
        console.log('Passed',n)
        continue
      }
      else if(n==='power'){
        await pair('before')
        const read=()=>page.evaluate(()=>walk.phoneQA.phone.save())
        const before=await read()
        assert.equal(before.devices[0].charge,172800000)
        await page.keyboard.press('p')
        await page.waitForTimeout(320)
        assert.match(await page.locator('#phonePanel').innerText(),/100%.*4 bars.*connected/i)
        await pair('phone')
        await page.keyboard.press('p')
        assert(await page.locator('#phonePanel').isHidden())
        assert.deepEqual(await read(),before)
        await pair('closed')
        assert(await page.evaluate('('+trials.toString()+')(walk.phoneQA.fixture)'))
        await page.keyboard.press('p')
        await page.getByText('Connect power pack',{exact:true}).click()
        assert.equal((await read()).devices[0].source,'pack')
        await page.getByText('Disconnect power',{exact:true}).click()
        assert.equal((await read()).devices[0].source,'')
        await page.getByText('Phone bill',{exact:true}).click()
        assert.match(await page.locator('#phonePanel').innerText(),/Paid through 2026-10-17/)
        await pair('bill')
        await page.keyboard.press('p')
        const skip=durationMs=>page.evaluate(durationMs=>{
          const c=walk.clockQA.live(),r=c.skip({owner:'phoneTest',id:String(c.revision),durationMs,reason:'charge'})
          if(r.status!=='complete')throw Error(JSON.stringify([r.status,r.error]))
          walk.update(0,true);walk.render()
          return walk.phoneQA.phone.status()
        },durationMs)
        assert.equal((await skip(48*3600000)).percent,0)
        await page.keyboard.press('p')
        assert.match(await page.locator('#phonePanel').innerText(),/Phone empty/)
        await pair('flat')
        await page.getByText('Connect power pack',{exact:true}).click()
        assert.equal((await skip(1800000)).percent,50)
        await page.getByText('Check charge',{exact:true}).click()
        await page.waitForTimeout(320)
        await pair('charging')
        await page.keyboard.press('p')
        await skip((720-48.5)*3600000)
        await page.keyboard.press('p')
        await page.getByText('Phone bill',{exact:true}).click()
        await pair('invoice')
        await page.keyboard.press('p')
        assert.equal(await page.evaluate(()=>walk.city.state.data.cash),45)
        await page.keyboard.press('p')
        await page.getByText('Phone bill',{exact:true}).click()
        await page.getByText('Pay $35.00',{exact:true}).click()
        assert.equal(await page.evaluate(()=>walk.city.state.data.cash),10)
        assert.equal(await page.evaluate(()=>walk.phoneQA.phone.plan().arrears),0)
        await pair('paid')
        assert.deepEqual(errors,[])
        await page.close()
        console.log('Passed',n)
        continue
      }
      if(n==='agree'){
        await pair('start')
        await page.evaluate(()=>{
          const api=walk.city.numbers,d=api.directory(),last=api.reserved()
          const totals=[0,0,0]
          for(const [key,slot] of d.slots){
            const number=api.digits(slot)
            if(d.reverse.get(number)!==key)throw Error('Reverse mismatch')
            totals[['519','226','548'].indexOf(number.slice(0,3))]++
          }
          if(d.slots.size!==2711||d.reverse.size!==2711||totals.join()!=='904,904,903'||d.slots.get('p0003')!==3||
            last.append(['last'])!=='ok'||last.append(['extra'])!=='capacity'||last.reverse.get('5480115537')!=='last')throw Error('Allocation')
        })
        const result=await page.evaluate(()=>{
          const p=walk.city.numbers.probe
          const subs=[39606027,1672912638].map(k=>p.business(JSON.stringify(['shops','Waterloo',k,k])))
          return [p.self('player').number,!!p.contact('player','p0003'),!!p.resolveDial('player','5190131375'),
            new Set(subs.map(s=>p.resolveDial('player',s.number).id)).size]
        })
        assert.deepEqual(result,['519-012-3456',false,false,2])
      }
      if(n==='held'){
        await page.keyboard.down('e');await page.keyboard.down('e');await page.keyboard.up('e')
        await page.evaluate(()=>walk.step(.016))
      }else await press('e')
      const panel=page.locator('#phonePanel')
      assert.match(await panel.innerText(),/Trade numbers/)
      if(n==='voluntary'){
        await page.evaluate(()=>{
          const r=walk.residents.reset(),api=walk.city.numbers
          const p=api.isolated(r,undefined,[],()=>{})
          const a='p0003',b='p0004'
          for(const kind of ['offer','block','unblock','remove']){
            const serial=p.revision()+1
            const c={producer:'dialogue',event:kind,serial,instant:serial,expected:serial-1,origin:'meeting',kind,
              left:'give',right:'accept',from:kind==='offer'?a:b,to:kind==='offer'?b:a}
            const result=p.exchange(c)
            if(typeof result!=='object'||p.exchange(c)!==result||p.contact(a,b)||
              !!p.contact(b,a)!==['offer','unblock'].includes(kind))throw Error(kind)
          }
          p.stop();r.stop()
        })
        await press('3');assert.equal((await state())[2],0)
        await page.evaluate(()=>{
          const write=Storage.prototype.setItem
          Storage.prototype.setItem=function(k,v){
            if(k==='waterloo.thing.1.phone-network-and-numbers'){Storage.prototype.setItem=write;throw Error('Denied')}
            write.call(this,k,v)
          }
        })
        await press('e');await press('3')
        assert.equal(await page.evaluate(()=>walk.city.numbers.status()),'pending')
        await page.evaluate(()=>walk.things.flush())
        assert.equal(await page.evaluate(()=>walk.city.numbers.status()),'durable')
        await page.evaluate(async()=>{
          const old=walk.city.numbers.probe
          let release
          const late=new Promise(done=>release=done).then(()=>old.sync())
          walk.things.stop();walk.things.stop();await walk.things.restart()
          const p=walk.city.numbers.probe
          release();await late
          if(old.self('player')||p===old||!p.contact('player','p0003'))throw Error('Stale generation')
          let fired=0
          const off=p.subscribe('player',()=>fired++)
          const change={producer:'probe',serial:1,event:'block',expected:p.revision(),instant:1,kind:'block',
            from:'player',to:'p0003',origin:'meeting',left:'give',right:'accept'}
          p.block(change);p.block(change);off();off()
          if(fired!==1||p.contact('player','p0003'))throw Error('Subscription')
          p.block({...change,serial:2,event:'unblock',expected:p.revision(),kind:'unblock'})
          if(fired!==1)throw Error('Leak')
          walk.things.flush()
          if(walk.phoneQA.status()!=='durable')throw Error('Restart did not save')
        })
        assert.deepEqual((await state()).slice(2,4),[1,1])
      }else{
        await press('1')
        assert.match(await panel.innerText(),/trade numbers/i)
        if(n==='deadline')await page.evaluate(()=>walk.homes.update({...walk.waterloo.value,minute:1027},0,false))
        await press(n==='escape'||n==='held'?'Escape':n==='decline'?'2':'1')
        assert(await panel.isHidden())
        assert.equal(await page.evaluate(()=>walk.residents.service.edge('p0003','player').familiarity),1)
        if(n==='agree'){
          const expected=['agreed',2,1,1,'p0003',45]
          assert.deepEqual(await state(),expected)
          await pair('agreement')
          await press('p')
          await panel.getByRole('button',{name:'Contacts',exact:true}).click()
          await page.evaluate(()=>walk.step(.016))
          assert.match(await panel.innerText(),/Nora · 519-013-1375/)
          await pair('contacts')
          const key='waterloo.thing.1.phone-network-and-numbers'
          await page.evaluate(()=>walk.things.flush())
          await load(true)
          assert.deepEqual(await state(),expected)
          assert.deepEqual(await page.evaluate(()=>{
            const p=walk.city.numbers.probe,s=walk.homes.s
            let calls=0
            p.subscribe('player',()=>calls++)
            return [p.resolveDial('player','+1 (519) 013-1375')?.id,p.exchange(s.phone).event===s.phone.event,calls,p.revision()]
          }),['p0003',true,0,1])
          await pair('restored')
          const reset=async change=>{
            await page.addInitScript(({key,change})=>{
              if(sessionStorage[change])return
              sessionStorage[change]='1'
              if(change==='missing')localStorage.removeItem(key)
              if(change==='pending'){
                const k='waterloo.households.v1',h=JSON.parse(localStorage[k])
                delete h.phone;localStorage[k]=JSON.stringify(h)
              }
              if(change==='newer')localStorage[key]=JSON.stringify({version:99,data:{future:true}})
            },{key,change})
            await load(true)
          }
          await reset('missing');assert.deepEqual(await state(),expected)
          await pair('repaired')
          await page.evaluate(()=>walk.things.flush())
          await reset('pending');assert.deepEqual((await state()).slice(2,4),[0,0])
          await pair('pending')
          await reset('newer')
          assert.equal(await page.evaluate(k=>{walk.things.flush();return JSON.parse(localStorage[k]).version},key),99)
        }else{
          const retry=n==='decline'||n==='deadline'
          assert.deepEqual(await state(),[retry?'retry':'offered',retry?2:1,0,0,'p0003',45])
        }
      }
      if(n!=='agree')await pair(n)
      assert.deepEqual(errors,[])
      await page.close()
      console.log('Passed',n)
    }
  }finally{await browser?.close();server.kill()}
})
