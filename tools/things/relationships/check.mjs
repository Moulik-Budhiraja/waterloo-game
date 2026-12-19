import {scale,benchmark} from './scale.mjs'
import {consumers} from './consumers.mjs'
import baseline from '../../world/findings/spec-relationships/baseline.json' with {type:'json'}
import {outcomes} from './outcomes.mjs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cases} from './cases.mjs'
assert(['1','2','3'].includes(process.argv[2]))
const out=resolve(process.argv[3])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const n of [4,'corrupt','newer','conflict',1,2,'escape','deadline',3,...(process.argv[2]==='1'?[]:[5,6,7,8]),...(process.argv[2]==='3'?[9,10]:[])]){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      const errors=[]
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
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
          if(w.homes.town.people.length<2493)await w.streaming.auditTown()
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
        assert.equal(await page.evaluate(()=>walk.residents.service.minute()),29827983)
        assert.deepEqual(pose.ids,['p0001','p0002','p0003','p0004'])
        assert(pose.same&&pose.books&&!pose.fights&&!pose.flee&&!pose.info.inside&&!pose.info.wet&&!pose.info.blocked)
        assert.equal(Math.floor(pose.local),1023)
        assert(Math.abs(pose.info.y-11.42875)<.001&&pose.nora.every((v,i)=>Math.abs(v-[462.8,11.44325,-689.15][i])<.001))
        if(!reload||n!==2)assert.equal(pose.offer[0],'hello')
        assert.deepEqual(pose.selected,[1116,499,498,1119,503,1457,1118])
      }
      const key='waterloo.thing.1.relationships'
      const bytes=()=>page.evaluate(k=>localStorage.getItem(k),key)
      await load()
      async function views(label){
        for(const wide of [false,true]){
          await page.evaluate(wide=>walk.relationshipProbe.renderPair(wide),wide)
          const path=resolve(out,n+'-'+label+(wide?'-wide':'-close')+'.jpg')
          await page.screenshot({path,quality:92})
          assert(statSync(path).size>10000)
        }
        await page.evaluate(()=>walk.render())
      }
      await views('before')
      if(typeof n==='number'&&n>=5&&n<=8)await page.evaluate(({source,n})=>{
        Function('return ('+source+')')()(n,walk.homes.town,walk.residents.isolated,walk.relationshipProbe.reset,walk.relationshipProbe.cityFixture)
      },{source:String(outcomes),n})
      if(n===9||n===10){
        console.log('coverage',await page.evaluate(({n,scale,benchmark,consumers,ids})=>{
          const load=src=>Function('return ('+src+')')()
          const w=walk,p=w.relationshipProbe,r=w.residents
          if(n===9)return [load(consumers)(r.isolated,p.reset,ids,w.homes.town),load(scale)(r.isolated,p.reset,w.clockQA)]
          p.renderPair(true)
          r.off()
          const measure=load(benchmark)
          return [measure(p.service,[1116,499].map(id=>r.service.resolve('city',id))),load(scale)(r.isolated,p.reset,w.clockQA,measure)]
        },{n,scale:String(scale),benchmark:String(benchmark),consumers:String(consumers),ids:baseline.consumers}))
        if(n===10)for(const wide of [false,true])console.log('pixels',wide,await page.evaluate(wide=>{
          const w=walk,p=w.relationshipProbe,gl=w.renderer.getContext()
          function frame(){
            p.renderPair(wide)
            const {calls,triangles,textures}=w.info(),pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
            gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            return {calls,triangles,textures,pixels}
          }
          const results=[]
          for(const observe of [true,false]){
            w.residents.observe(observe)
            const a=frame(),b=p.withoutProjection(frame)
            let max=0
            for(let i=0;i<a.pixels.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(a.pixels[i]-b.pixels[i]))
            if(max>1||a.calls!==b.calls||a.triangles!==b.triangles||a.textures!==b.textures||!a.calls||!a.pixels.some(x=>x))
              throw Error('render delta '+max)
            results.push([a.calls,a.triangles,a.textures,max])
          }
          w.residents.observe(true)
          return results
        },wide))
      }
      if([1,3,4].includes(n))await page.evaluate(({source,n})=>{
        Function('return ('+source+')')()(n,walk.homes.town,walk.residents.isolated,walk.relationshipProbe.reset)
      },{source:String(cases),n})
      const home=()=>page.evaluate(()=>{
        const p=walk.relationshipProbe,h=walk.homes.s,a=p.pair('player','p0003'),b=p.pair('p0003','player')
        return [h.phase,h.revision,h.inventory.books,a.tuple,b.tuple,a.stage,b.stage,p.snapshot().length]
      })
      if(n===1)assert.equal((await home()).at(-1),4114)
      if([2,'escape','deadline'].includes(n)){
        const panel=page.locator('#phonePanel')
        const keys=n===2?['e','1','Escape','e','1','1']:['e','1',n==='escape'?'Escape':'1']
        for(const [i,k] of keys.entries()){
          if(n==='deadline'&&i===2)await page.evaluate(()=>walk.homes.update({...walk.waterloo.value,minute:1027},0,false))
          await page.keyboard.down(k)
          if(n==='escape'&&i===0)await page.keyboard.down(k)
          await page.keyboard.up(k)
          await page.evaluate(()=>walk.step(.016))
          if(i%3===2)assert(await panel.isHidden())
          else assert.match(await panel.innerText(),i%3?/missed our pickup/:/Hi, nice/)
          if(i<5&&!(n==='deadline'&&i===2))assert.deepEqual((await home()).slice(0,2),['offered',1])
        }
        if(n===2){
          assert.match(await page.locator('body').innerText(),/Thank you!/)
          const expected=['agreed',2,'p0003',[2,0,0,0,0],[2,1,0,0,0],'acquaintance','acquaintance',4116]
          assert.deepEqual(await home(),expected)
          for(let i=0;i<2;i++){await load(true);assert.deepEqual(await home(),expected)}
        }else{
          const single=[1,0,0,0,0]
          assert.deepEqual((await home()).slice(3,5),[single,single])
          assert.equal((await home())[0],n==='escape'?'offered':'retry')
        }
      }
      if(n===4){
        await page.evaluate(()=>{
          const r=walk.residents.isolated(29827983,walk.homes.town)
          const change=r.commit('legacy',1,{p0003:0},[{kind:'relationship',id:'p0003',to:'player',met:true,delta:{familiarity:1,trust:-1}}])
          if(change.status!=='committed')throw Error('Legacy fixture')
          const data=r.save()
          delete data.events[0].social
          delete data.legacyEdges
          walk.things.stop()
          localStorage.setItem('waterloo.thing.1.resident-model',JSON.stringify({version:1,data}))
          sessionStorage.setItem('deny','1')
        })
        const original=await bytes()
        await page.addInitScript(k=>{
          if(!sessionStorage.getItem('deny'))return
          const write=Storage.prototype.setItem
          window.restore=()=>{Storage.prototype.setItem=write;sessionStorage.removeItem('deny')}
          Storage.prototype.setItem=function(name,value){if(name===k)throw Error('Denied');write.call(this,name,value)}
        },key)
        await load(true)
        await page.evaluate(async()=>{walk.things.flush();walk.things.stop();walk.things.stop();await walk.things.restart()})
        assert.equal(await bytes(),original)
        assert.equal(await page.evaluate(()=>walk.residents.service.save().adopted?.relationships??0),0)
        assert.deepEqual((await home())[4],[1,0,-1,0,0])
        await page.evaluate(()=>{restore();walk.things.flush()})
        assert.equal(await page.evaluate(()=>walk.relationshipProbe.status()),'durable')
        for(let i=0;i<2;i++){
          await load(true)
          assert.deepEqual((await home())[4],[1,0,-1,0,0])
          assert.equal(await page.evaluate(()=>walk.residents.service.save().adopted.relationships),1)
        }
      }
      if(n===4){
        await page.evaluate(async()=>{
          const old=walk.relationshipProbe,host=walk.things,started=old.fault()
          host.stop()
          const interrupted=host.restart().then(()=>false,e=>e.name==='AbortError')
          await started
          host.stop();host.stop()
          await host.restart()
          const current=walk.relationshipProbe
          old.release()
          if(!await interrupted)throw Error('Interrupted setup completed')
          await Promise.resolve()
          if(current.service!==walk.relationshipProbe.service||old.commit('stale',1,{},[]).status!=='disposed')throw Error('Late projection')
          if(current.trace().length!==1||walk.residents.service.edge('p0003','player').trust!==-1)throw Error('Adoption changed')
        })
      }
      if(['corrupt','newer','conflict'].includes(n)){
        const original=n==='corrupt'?'{':JSON.stringify({version:99,data:{future:true}})
        await page.evaluate(([k,v])=>{walk.things.flush();localStorage.setItem(k,v)},[key,original])
        if(n!=='conflict')await load(true)
        await page.evaluate(()=>walk.things.flush())
        assert.equal(await bytes(),original)
        assert.equal(await page.evaluate(()=>walk.relationshipProbe.status()),n)
        assert.deepEqual((await home()).slice(0,3),['offered',1,'p0003'])
      }
      await views('after')
      assert.deepEqual(errors,[])
      await page.close()
      console.log('Passed',n)
    }
  }finally{await browser?.close();server.kill()}
})
