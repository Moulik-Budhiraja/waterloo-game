import {chromium} from 'playwright-core'
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {pack} from '../world-streaming/pack.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {trials} from './trials.mjs'
import {groups} from './groups.mjs'
import {plans} from './plans.mjs'
import {population,pixels} from './scale.mjs'
assert(['1','2','3'].includes(process.argv[2]))
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  pack(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const cases=['input','storage','newer','setup',1,2,3]
    if(process.argv[2]!=='1')cases.unshift('group',5,6,4)
    if(process.argv[2]==='3')cases.unshift('plan',7,8,9,10,'forward','reverse',11)
    // A targeted rerun can name specific cases after the output path.
    const requested=process.argv.slice(4)
    for(const key of requested)assert(cases.some(n=>String(n)===key),'Unknown messaging case '+key)
    for(const n of cases){
      if(requested.length&&!requested.includes(String(n)))continue
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      const errors=[]
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
      const epoch=Date.parse('2026-09-17T21:03:00Z')
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      if(n>=2)await page.addInitScript(()=>{window.__take={}})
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
          w.messagingQA.pin()
          if(w.homes.town.people.length<2493)await w.streaming.auditTown()
          await w.go(461.62,-688.55,-.32,.17)
          await w.streaming.drain();w.chase.distance=2.7;w.chase.place(-.32,.17);w.update(0,true);w.render()
        })
        await page.waitForLoadState('networkidle')
        const pose=await page.evaluate(()=>{
          const w=walk,h=w.homes,r=w.residents.service
          const ids=h.actors.map(a=>r.forBody(a))
          return {ids,same:h.town.people===w.city.workers,info:w.info(),nora:h.actors[2].group.position.toArray(),
            selected:w.crowd.selected.map(a=>a.id),offer:h.offer(),local:w.waterloo.value.minute,
            fights:w.crowd.encounters.active.size,flee:w.crowd.flee.size,books:h.books.visible}
        })
        assert.equal(await page.evaluate(()=>walk.residents.service.minute()),29827983)
        assert.deepEqual(pose.ids,['p0001','p0002','p0003','p0004'])
        assert(pose.same&&pose.books&&!pose.fights&&!pose.flee&&!pose.info.inside&&!pose.info.wet&&!pose.info.blocked)
        assert.equal(Math.floor(pose.local),1023)
        assert(Math.abs(pose.info.y-11.42875)<.001&&pose.nora.every((v,i)=>Math.abs(v-[462.8,11.44325,-689.15][i])<.001))
        if(!reload)assert.equal(pose.offer[0],'hello')
        assert.deepEqual(pose.selected,[1116,499,498,1119,503,1457,1118])
      }

      const panel=page.locator('#phonePanel')
      const act=async key=>{
        if(key.startsWith('@'))await panel.getByText(key.slice(1),{exact:true}).click({timeout:5000})
        else await page.keyboard.press(key)
      }
      const snap=()=>page.evaluate(()=>{const w=walk,q=w.messagingQA,h=w.homes.s
        return [q.now(),h.phase,h.revision,h.inventory.books,q.snapshot().lines,q.status(),q.trace()]})
      const step=async ms=>page.evaluate(ms=>walk.step(ms/1000),ms)
      async function views(label){
        for(const wide of [false,true]){
          await page.evaluate(wide=>walk.messagingQA.renderPair(wide),wide)
          const path=resolve(out,n+'-'+label+(wide?'-wide':'-close')+'.jpg')
          await page.screenshot({path,quality:92})
          assert(statSync(path).size>10000)
        }
        await page.evaluate(()=>walk.render())
      }
      await load()
      if(n>=2)await page.evaluate(async()=>{await capture.region();capture.level('ground')})
      await views('before')
      console.log('start',n,await snap())
      if(n==='plan'||n===1||n==='input'||n==='storage'){
        await act('p')
        assert.match(await panel.innerText(),/45/)
        await step(16);await act('@Messages')
        assert.match(await panel.innerText(),/No messages yet\s+Back\s+Conversations/)
        await step(16);await act('Escape')
        for(const key of ['e','1','1']){
          await step(16);await act(key)
          const v=await snap()
          console.log(key,v.slice(0,4))
          assert.deepEqual(v.slice(1,4),key==='1'&&v[0]===epoch+80?['agreed',2,'p0003']:['offered',1,'p0003'])
        }
        assert(await page.evaluate(()=>['player','p0003'].every((a,i)=>walk.phoneQA.probe.contact(a,i?'player':'p0003'))))
        async function enter(){
          for(const key of ['p','@Messages','@Conversations']){await step(16);await act(key)}
          await step(16);await panel.getByRole('button',{name:/Nora/}).click({timeout:4000})
        }
        await enter()
        const button=panel.getByRole('button',{name:/pick up the books/})
        await step(16)
        if(n==='input'){
          await button.evaluate(b=>window.oldButton=b)
          await act('Escape');await enter()
          await page.evaluate(()=>oldButton.click())
          const {x,y}=await button.boundingBox()
          await page.mouse.move(x+5,y+5);await page.mouse.down();await page.mouse.move(2,2);await page.mouse.up()
          assert.equal((await snap())[4].length,0)
          await page.keyboard.down('1');await page.keyboard.down('1');await page.keyboard.up('1')
          assert.equal((await snap())[4].length,1)
          await act('Escape');await step(1768)
          await act('p')
          await panel.getByText(/Messages · 1 personal/).click({timeout:4000})
          assert.equal(await page.evaluate(()=>walk.messagingQA.service.unread('player')),1)
          await act('@Conversations')
          await panel.getByRole('button',{name:/Nora/}).click()
          assert.equal(await page.evaluate(()=>walk.messagingQA.service.unread('player')),0)
          await act('@Write a message')
          const input=panel.locator('textarea')
          const note='yes <a> 123 P'
          await input.pressSequentially(note)
          assert.equal(await input.inputValue(),note)
          await act('Escape');await enter();await act('@Write a message')
          assert.equal(await input.inputValue(),note)
          await act('@Send')
          assert.equal((await snap())[4][2].body,note)
          assert.equal((await snap())[4].length,3)
        }else{
          await button.click({timeout:4000})
          const first=await snap()
          console.log('question',first)
          assert.equal(first[4].length,1);assert.equal(first[4][0].delivered,epoch+160)
          await step(1033)
          assert.equal((await snap())[4][0].read,undefined)
          await step(1);assert.equal((await snap())[4][0].read,epoch+1194)

          assert.match(await panel.innerText(),/Nora is typing/)
          await step(734)
          const end=await snap()
          console.log('answer',end)
          assert.equal(end[4][1].delivered,epoch+1928)
          assert.equal(end[4].length,2)
          assert.deepEqual(end.slice(1,4),['agreed',2,'p0003'])
          assert.match(await panel.innerText(),/308 Lester/)
          assert.equal(await page.evaluate(()=>Math.floor(walk.waterloo.value.minute)),1023)
          await views('answered')
          if(n==='plan'){
            await step(16);await act('@Invite here in 30 min')
            await step(1518)
            const p=await page.evaluate(()=>walk.messagingQA.service.plan('player',3))
            assert.equal(p.seats[0]?.status,'booked')
            assert.match(await panel.innerText(),/booked/)
            await views('confirmed')
            await act('Escape')
            await page.evaluate(()=>walk.things.flush())
            await load(true);await enter()
            assert.match(await panel.innerText(),/booked/)
            await step(16);await act('@Withdraw from plan')
            assert.match(await panel.innerText(),/withdrawn/)
          }else{
          if(n==='storage'){
            await page.evaluate(()=>{
              const q=walk.messagingQA
              q.fault('write')
              const result=q.command('draft',{actor:'player',to:'p0003',event:'trial',serial:1,producer:'trial',
                instant:q.now(),expected:q.service.revision(),body:'Thanks'})
              if(result.status!=='committed')throw Error('Draft did not commit')
            })
            assert.equal((await snap())[5],'pending')
          }
          const scores=()=>page.evaluate(()=>['player','p0003'].map((a,i)=>walk.relationshipProbe.pair(a,i?'player':'p0003').tuple))
          const pair=await scores()
          assert.deepEqual(pair,[[2,1,0,0,0],[2,2,0,0,0]])
          await page.evaluate(()=>walk.things.flush())
          assert.equal((await snap())[5],'durable')
          await load(true);await enter();assert.deepEqual(await scores(),pair)
          assert.deepEqual((await snap()).slice(1,5),end.slice(1,5))
          assert.match(await panel.innerText(),/308 Lester/)
          }
        }
      }else if(n==='newer'){
        const k='waterloo.thing.1.messaging-backend',v=JSON.stringify({version:99,data:{future:true}})
        await page.evaluate(([k,v])=>{walk.things.flush();localStorage.setItem(k,v)},[k,v])
        await load(true)
        assert.equal(await page.evaluate(k=>{walk.things.flush();return localStorage.getItem(k)},k),v)
        assert.equal((await snap())[5],'newer')
        await act('p');await act('@Messages')
        assert.match(await panel.innerText(),/No messages yet/)
        await act('Escape')
      }else if(n==='setup'){
        await page.evaluate(async()=>{
          const old=walk.messagingQA,host=walk.things,started=old.fault('setup')
          host.stop()
          const interrupted=host.restart().then(()=>false,e=>e.name==='AbortError')
          await started
          host.stop();host.stop()
          await host.restart()
          const current=walk.messagingQA
          old.release()
          if(!await interrupted)throw Error('Interrupted install completed')
          await Promise.resolve()
          if(current.service!==walk.messagingQA.service||old.command('send',{}).status!=='disposed')throw Error('Stale write')
        })
        await act('p');await act('@Messages')
        assert.equal(await panel.getByText('Conversations',{exact:true}).count(),1)
        await act('Escape')
      }else if(n==='group'){
        // Only the roster and room-change evidence are fixtures. Use real
        // player controls, resident decisions and the live carrier for the rest.
        await page.evaluate(()=>{
          const q=walk.messagingQA,s=q.service
          const batch={kind:'class',owner:'qa-section',key:'2026F/CS/001',label:'CS study group',revision:1,
            members:['player','p0003','p0004'].map(id=>({id,read:true,post:true,enrolled:id!=='player'}))}
          const out=q.roster({producer:batch.owner,serial:1,event:'section',expected:s.revision(),instant:q.now(),batch})
          if(out.status!=='committed')throw Error('Class offer missing')
        })
        for(const k of ['p','@Messages','@Conversations','@Join CS study group']){await act(k);await step(16)}
        assert.match(await panel.innerText(),/No texts yet/)
        await act('Escape')
        await page.evaluate(()=>{
          const q=walk.messagingQA,s=q.service,t=q.now(),group=s.groups('player')[0].key
          const out=s.publish({source:'qa-section',kind:'room',key:'lecture',revision:1,evidence:'lecture/1',
            speaker:'p0003',audience:['player','p0004'],observed:t,until:t+3600000,group,detail:'room 2'})
          if(out.status!=='committed')throw Error('Room change rejected')
        })
        await step(2052)
        assert.equal(await page.evaluate(()=>walk.messagingQA.service.unread('player')),1)
        await act('p');await step(16)
        await panel.getByText(/Messages · 1 personal/).click({timeout:4000})
        await step(16);await act('@Conversations');await step(16)
        await panel.getByRole('button',{name:/CS study group/}).click()
        assert.match(await panel.innerText(),/room 2/)
        assert.equal(await page.evaluate(()=>walk.messagingQA.service.unread('player')),0)
        await views('notice')
        await step(16);await act('@Write a message')
        await panel.locator('textarea').fill('I’ll meet you there.')
        await step(16);await act('@Send')
        assert.match(await panel.innerText(),/I’ll meet you there/)
        await views('reply')
        await step(16);await act('@Leave CS study group')
        assert.equal(await page.evaluate(()=>walk.messagingQA.service.groups('player')[0].joined),false)
        await step(16);await act('@Join CS study group')
        assert.doesNotMatch(await panel.innerText(),/room 2|meet you there/)
        assert.equal(await page.evaluate(()=>walk.phoneQA.probe.contacts('player').length),0)
      }else if(n===10||n===11||n==='forward'||n==='reverse'){
        const mode=n===10?'identities':n===11?'reads':n
        console.log('population',mode,await page.evaluate(({fn,mode})=>Function('return ('+fn+')')()(mode,walk),{fn:String(population),mode}))
        if(n===11)console.log('pixels',JSON.stringify(await page.evaluate(pixels)))
      }else console.log(n,await page.evaluate(({fn,n,extra})=>Function('return ('+fn+')')()(n,walk,Function('return ('+extra+')')()),
        {fn:String(trials),n,extra:String(n>=7?plans:groups)}))
      await views('after')
      assert.deepEqual(errors,[])
      await page.close();console.log('Passed',n)
    }
  }finally{
    await browser?.close()
    server.kill('SIGTERM')
    if(server.exitCode===null&&!server.signalCode)await once(server,'exit')
  }
})
