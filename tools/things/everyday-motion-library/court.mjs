import {rhythm} from './rhythm.mjs'
import {scenarios} from './scenarios.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'}}})
const n=Number(values.case),out=resolve(values.out)
assert([1,2,3,4,5,6,7].includes(n)&&!out.startsWith(process.cwd()+'/'))
mkdirSync(out)
const near=(a,b,e=.001)=>assert(Math.abs(a-b)<=e,a+' expected '+b)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
    page.setDefaultTimeout(240000)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,200))})
    const now=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(now)
    await page.route('**/conditions*',r=>r.fulfill({json:{now,report:null,stale:false}}))
    await page.addInitScript(()=>{let seed=37;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)})
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const info=await page.evaluate(async()=>{
      walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
      if(!await walk.go(17.65,66.70,2.45,.38))throw Error('court unavailable')
      walk.update(0,true);walk.render()
      const {avatar,site,phys,chase,p}=walk
      await walk.characterCourt.ready()
      const bench=site.furniture.items[0]
      window.original=chase.camera.clone()
      return {...walk.info(),heading:p.heading,bones:Object.keys(avatar.bones).length,camera:chase.camera.position.toArray(),
        bench:bench.present&&bench.timber&&bench.finish==='yellow'&&bench.model==='Backed',heights:[17.544,17.756].map(x=>phys.height(x,66.70))}
    })
    assert(await page.evaluate(()=>!!window.motionCourt))
    console.log(info)
    near(info.x,17.65);near(info.z,66.7);near(info.y,5.6905);near(info.yaw,2.45);near(info.heading,2.45);near(info.pitch,.38)
    near(info.heights[0],5.68732);near(info.heights[1],5.69368)
    assert(!info.inside&&!info.wet&&!info.blocked&&info.bench&&info.bones===17)

    async function frame(name,views='CWS'){
      for(const view of views){
        const bytes=await page.evaluate(view=>{
          const camera=walk.chase.camera
          camera.copy(window.original)
          if(view==='W'){camera.position.set(23,10,62);camera.lookAt(16,6.5,68)}
          if(view==='D'){camera.position.set(15.84,6.56,65.25);camera.lookAt(17.69,6.10,66.78)}
          if(view==='S'){camera.position.set(15.94,7.29,65.93);camera.lookAt(17.51,6.93,66.88)}
          camera.updateMatrixWorld();walk.render()
          return walk.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]
        },view)
        const image=Buffer.from(bytes,'base64')
        if(name.startsWith('1-'))assert(image.equals(readFileSync(join(out,'0'+name.slice(1)+'-'+view+'.jpg'))),'image replay '+name+view)
        writeFileSync(join(out,name+'-'+view+'.jpg'),image)
      }
    }
    const traces={}
    const reset=(id,infer=false)=>page.evaluate(([id,infer])=>motionCourt.reset(id,infer),[id,infer])
    const advance=(t,jump=false)=>page.evaluate(([t,jump])=>motionCourt.advanceTo(t,jump),[t,jump])
    const send=c=>page.evaluate(c=>motionCourt.send(c),c)
    async function save(name,f,pass,views='CW'){
      if(pass){
        const prior=traces[name]
        assert.deepEqual(f.events,prior.events)
        f.matrices.flat().forEach((x,i)=>near(x,prior.matrices.flat()[i]))
      }else traces[name]=f
      await frame(pass+'-'+name,views)
    }
    for(let pass=0;pass<2;pass++){
      await page.evaluate(()=>{motionCourt.dispose();walk.characterCourt.resetCourt(1,'speed')})
      await frame(pass+'-ready','CW')
      await page.evaluate(()=>{walk.chase.camera.copy(original);walk.render()})
      if(n>=5){await rhythm({page,out,pass,frame,traces,near,n});continue}
      if(n>=3){
        await scenarios({page,n,pass,save,near})
        continue
      }
      await reset()
      if(n===1){
        for(let i=0;i<=24;i++){
          const f=await advance(i/60)
          assert(!f.closed)
          f.root.forEach((x,k)=>near(x,[17.65,5.6905,66.70][k]))
          assert(f.results.length===2&&f.results.every(c=>c.status==='fit'&&c.position<=.005&&c.angle<=.05236))
          if(i%12===0){
            f.wrists[1].forEach((x,k)=>near(x,(i===12?[.11,-.318,.365]:[.11,-.30,.35])[k]))
            f.wrists[0].forEach((x,k)=>near(x,(i===12?[-.11,-.30,.35]:[-.11,-.318,.365])[k]))
          }
          await save('stroke'+i,f,pass,i%12?'C':'CWS')
        }
        const jumped=await advance(1.2,true)
        assert.deepEqual(jumped.events.filter(e=>e.type==='marker').map(e=>[e.cause,e.time]),
          Array.from({length:6},(_,i)=>[i%2?'left-low':'right-low',(i+1)/5]))
        await save('jump',jumped,pass)
        assert.deepEqual((await advance(1.2)).events,jumped.events)
        assert.deepEqual((await send('seek')).events,jumped.events)
        await advance(1.25)
        await save('stop',await send('stop'),pass)
        const base=await advance(1.35)
        near(base.fade,0);assert.equal(base.resources.leases,0)
        await save('base',base,pass)
        const control=await page.evaluate(()=>{
          motionCourt.dispose()
          walk.characterCourt.resetCourt(1,'speed')
          return motionCourt.advanceTo(1.35)
        })
        base.matrices.flat().forEach((x,i)=>near(x,control.matrices.flat()[i]))
        await page.evaluate(()=>motionCourt.force({eligible:false}))
        assert.equal((await reset()).refusal,'refused')
        await page.evaluate(()=>motionCourt.force({eligible:true}))
        await reset()
        await advance(.19)
        await page.evaluate(()=>motionCourt.force({blocked:true}))
        const stopped=await advance(.2)
        assert(stopped.closed&&!stopped.events.some(e=>e.type==='marker'))
        await page.evaluate(()=>motionCourt.force({blocked:false}))
        near((await advance(.31)).fade,0)
        await reset()
        assert((await advance(.2)).events.some(e=>e.cause==='right-low'))
        await page.evaluate(()=>motionCourt.dispose())
      }else{
        const variants=await page.evaluate(()=>motionCourt.list())
        assert.equal(variants.length,36)
        for(const id of variants){
          await reset(id,true)
          const f=await advance(.2),[age,build,take]=id.split('-')
          near(f.angles[0],-({adult:0,youth:.06,older:.03})[age])
          near(f.angles[1],[-.09,-.03,.03,.09]['abcd'.indexOf(take)])
          near(f.poles[1][0],({narrow:.16,regular:.2,broad:.24})[build])
          assert(f.results.every(c=>c.status==='fit'))
          await save(id,f,pass)
        }
        for(const both of [false,true]){
          await reset()
          await advance(.4)
          const offsets=await page.evaluate(()=>motionCourt.lengths())
          offsets.forEach((x,i)=>near(x,[.05,.1,.15][i]))
          const prior=await advance(.5)
          assert.equal((await page.evaluate(()=>motionCourt.corrupt())).length,5)
          assert.equal((await page.evaluate(()=>motionCourt.snapshot())).key,prior.key)
          for(const t of [.6,.7,.75,.8]){
            const f=await advance(t)
            assert(!f.closed)
            await save('race'+both+t,f,pass)
            if(t===.6)await page.evaluate(b=>{window.race=motionCourt.race(b);return race.ready()},both)
            if(t===.7)await page.evaluate(()=>race.abort())
            if(t===.75)await page.evaluate(()=>race.restart())
          }
          const result=await page.evaluate(()=>race.finish())
          assert.deepEqual(result,{decodes:both?2:1,current:{loads:1,leases:1},free:both?[0,1]:[0],after:{loads:0,leases:0}})
        }
      }
    }
    writeFileSync(join(out,'trace.json'),JSON.stringify({info,traces}))
    await page.evaluate(()=>{motionCourt.dispose();walk.chase.camera.copy(original)})
    await page.evaluate(async()=>{await walk.go(16.7394621138749,67.6884327979255,1.7309163268,.18)})
    const gameStep=k=>page.evaluate(k=>{for(let i=0;i<k;i++)walk.update(1/60);walk.render();return walk.life.bench.read()?.phase},k)
    await gameStep(30)
    await page.keyboard.press('KeyE')
    assert.equal(await gameStep(90),'seated')
    await page.screenshot({path:join(out,'game.jpg')})
    await page.keyboard.press('KeyE')
    assert.equal(await gameStep(90),undefined)
    const before=await page.evaluate(()=>[walk.p.x,walk.p.z])
    await page.keyboard.down('w')
    await gameStep(30)
    await page.keyboard.up('w')
    const after=await page.evaluate(()=>[walk.p.x,walk.p.z])
    assert(Math.hypot(...after.map((x,i)=>x-before[i]))>.05)
    console.log('Free roam',before,after)
    assert.deepEqual(errors,[])
    console.log('Verified',Object.keys(traces).length,'replayed motion samples')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
