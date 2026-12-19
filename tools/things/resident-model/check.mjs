import {coverage} from './coverage.mjs'
import {benchmark,scale} from './scale.mjs'
import {load as wishlist} from '../../world/wishlist.mjs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import baseline from '../../world/findings/spec-resident-model/baseline.json' with {type:'json'}
import {cases} from './cases.mjs'
import {decisions} from './decisions.mjs'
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
    for(const n of (process.argv[2]==='1'?[1,2,3]:[...(process.argv[2]==='3'?[7,8,9]:[]),6,'pending','missing',1,2,3,4,'escape','deadline',5,'solo','legacy'])){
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
        console.log(n,pose)
        assert.deepEqual(pose.ids,['p0001','p0002','p0003','p0004'])
        assert(pose.same&&pose.books&&!pose.fights&&!pose.flee&&!pose.info.inside&&!pose.info.wet&&!pose.info.blocked)
        assert.equal(Math.floor(pose.local),1023)
        assert(Math.abs(pose.info.y-11.42875)<.001&&pose.nora.every((v,i)=>Math.abs(v-[462.8,11.44325,-689.15][i])<.001))
        assert.equal(pose.offer[0],'hello')
        assert.deepEqual(pose.selected,[1116,499,498,1119,503,1457,1118])
      }
      await load()
      for(const wide of [false,true]){
        await page.evaluate(wide=>walk.residents.renderPair(wide),wide)
        const path=resolve(out,n+(wide?'-wide':'-close')+'.jpg')
        await page.screenshot({path,quality:92})
        assert(statSync(path).size>10000)
      }
      await page.evaluate(()=>walk.render())
      async function run(label){
        await page.evaluate(({label,counts,source})=>{
          const run=Function('return ('+source+')')()
          run({town:walk.homes.town,api:walk.residents,n:label,counts})
        },{label,counts:baseline.counts,source:String(cases)})
      }
      // Audit the entire source independently of the local drawing and route grids.
      if([1,2,7,9].includes(n))await page.evaluate(async n=>{
        const c=walk.crowd,s=walk.residents.service
        if(n===7){
          const all=await (await fetch('/assets/things/world-streaming/catalogue.json')).json()
          for(const {path,identity} of all.routes)c.residentRole(path.tag,'walk',identity.k,identity.slot)
          for(const {id,identity} of all.seats)c.residentRole(id,'seat',identity.k,identity.slot)
          window.audit={selected:c.selected,riders:c.riders,walks:{paths:all.routes.map(r=>r.path)},seats:{cells:new Map([[0,all.seats]])}}
        }else{
          if((await s.loadIdentity('p2493'))?.id!=='p2493')throw Error('Paged lookup')
          await walk.streaming.auditTown()
          if(walk.homes.town.people!==walk.city.workers||walk.city.workers.length!==2493)throw Error('Incomplete town')
        }
      },n)
      if(n<=3)await run(n)
      else if(n===7)console.log(await page.evaluate(({source,providers})=>Function('return ('+source+')')()(walk.residents,window.audit,providers),
        {source:String(coverage),providers:wishlist().filter(i=>i.deps.includes('resident-model')).map(i=>i.id)}))
      else if(n===8||n===9){
        console.log(await page.evaluate(({source,timer,n})=>{
          const api=walk.residents
          api.renderPair(true)
          api.off()
          const measure=Function('return ('+timer+')')()
          const run=Function('benchmark','return ('+source+')')(measure)
          return n===8?run(api):[measure(api.service,walk.homes.town.people.map(p=>p.id).sort()),run(api,true)]
        },{source:String(scale),timer:String(benchmark),n}))
        if(n===9)for(const wide of [false,true]){
          const metrics=await page.evaluate(wide=>{
            const w=walk,api=w.residents,gl=w.renderer.getContext()
            function frame(){
              api.renderPair(wide)
              const {calls,triangles,textures}=w.info(),pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
              gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
              return {calls,triangles,textures,pixels}
            }
            api.observe(true)
            const a=frame()
            api.observe(false)
            const b=frame()
            let max=0
            for(let i=0;i<a.pixels.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(a.pixels[i]-b.pixels[i]))
            if(max>1||a.calls!==b.calls||a.triangles!==b.triangles||a.textures!==b.textures||!a.calls||!a.pixels.some(x=>x))throw Error('render delta '+max)
            api.observe(true)
            return [a.calls,a.triangles,a.textures,max]
          },wide)
          console.log('render',wide,metrics)
        }
      }
      else await decisions(n,page,load,out)
      if(n===3){
        const key='waterloo.thing.1.resident-model'
        const read=()=>page.evaluate(k=>localStorage.getItem(k),key)
        await page.evaluate(()=>walk.things.flush())
        await load(true)
        assert.equal(await page.evaluate(()=>walk.residents.service.possessions('p0004').filter(i=>i.owner==='p0003'&&i.holder==='p0004').length),1)
        await run('observe')
        const before=await read()
        assert.equal(JSON.parse(before).data.sequence,35)
        await page.evaluate(()=>{
          const r=walk.residents;r.injectFault()
          if(r.transact('drink',1,{p0003:35},[{kind:'relief',id:'p0003',need:'thirst'}]).status!=='committed'||r.status()!=='pending')throw Error('Write fault '+r.status())
        })
        assert.equal(await read(),before)
        await page.evaluate(()=>walk.things.flush())
        assert.equal(JSON.parse(await read()).data.sequence,36)
        await load(true);await run('restore')
        await page.evaluate(async()=>{
          const w=walk,r=w.residents
          let release
          const held=r.registerLater(new Promise(done=>release=done)).then(()=>false,()=>true)
          w.things.stop();w.things.stop();await w.things.restart()
          release(['late',1,w.homes.town])
          if(!await held||r.service.forBody(w.homes.actors[2])||w.residents.service.forBody(w.homes.actors[2])!=='p0003')throw Error('Late registration')
          const next=w.residents
          const result=next.transact('drink',2,{p0003:36},[{kind:'relief',id:'p0003',need:'thirst'}])
          if(result.status!=='committed'||next.trace().length!==1||r.trace().length)throw Error('Duplicate listener')
        })
        const newer=JSON.stringify({version:99,data:{future:true}})
        await page.evaluate(([k,v])=>localStorage.setItem(k,v),[key,newer])
        await load(true);await page.evaluate(()=>walk.things.flush());assert.equal(await read(),newer)
      }
      assert.deepEqual(errors,[])
      await page.close()
      console.log('Passed',n)
    }
  }finally{await browser?.close();server.kill()}
})
