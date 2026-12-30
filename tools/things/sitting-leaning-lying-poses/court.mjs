import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'}}})
const n=Number(values.case),out=resolve(values.out)
assert([0,1,2,3,4,5,6,7,8,9,10,11].includes(n)&&!out.startsWith(process.cwd()+'/'))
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
    assert(await page.evaluate(()=>!!window.restCourt))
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
          if(view==='S'){camera.position.set(14.3,7.05,64.5);camera.lookAt(17.43,6.7,66.97)}
          camera.updateMatrixWorld();walk.render()
          return walk.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]
        },view)
        writeFileSync(join(out,name+'-'+view+'.jpg'),Buffer.from(bytes,'base64'))
      }
    }
    await page.evaluate(()=>{
      window.begin=([number,variant,mode])=>{
        restCourt.resetRest(number,variant,mode);window.last=-1
        if(!mode.startsWith('npc')&&mode!=='live')restCourt.command(0)
      }
      window.stepTo=(t,mode)=>{
        const times=[0,50,100,300,400,500,549,550,600,650,750,850,950,1000,1100,1150,1200,1300,1350,1400,1500,2750,2900,3099,3100,t]
        for(let i=1;i*1000/60<t;i++)times.push(i*1000/60)
        for(const x of times.sort((a,b)=>a-b)){
          if(x<=last||x>t)continue
          if(!mode.startsWith('npc')&&mode!=='live'){
            if(x===50||x===1000&&mode!=='glass'&&mode!=='occupied')restCourt.command(x)
            if(x===100||x===1100)restCourt.command(x,false)
            if(x===500&&mode==='glass')restCourt.probe('')
            if(x===500&&mode.startsWith('gap'))restCourt.probe('',Number(mode.slice(3)))
          }
          restCourt.advanceTo(x);window.last=x
        }
        return restCourt.snapshot()
      }
    })
    const traces={}
    async function run(number,v,m='',shots=[]){
      const id=number+'-'+v+'-'+m
      const times=m==='live'?[100,1100,1200,1300,1400,1500]:m.startsWith('npc')?[400,550,750,950,2750,2900,3100]:[300,450,550,600,650,700,750,850,950,1000,1150,1350]
      const play=async capture=>{
        await page.evaluate(args=>begin(args),[number,v,m])
        const result={}
        for(const t of times){
          result[t]=await page.evaluate(([t,m])=>stepTo(t,m),[t,m])
          if(capture&&shots.includes(t))await frame(id+'-'+t)
        }
        return result
      }
      const rows=traces[id]=await play(true)
      const last=rows[times.at(-1)]
      console.log(id,JSON.stringify(last.state??last.events),rows[750]?.sample?.gaps,rows[750]?.sample?.shoes)
      writeFileSync(join(out,'trace.json'),JSON.stringify(traces))
      assert.deepEqual(await play(false),rows)
      return rows
    }
    const success=[['ready',300],['started',300],['contact',550],['supported',750],['release',1150],['finished',1350]]
    if(!n||n===1){
      const r=await run(1,0,'',[300,450,550,750,1150,1350])
      assert.deepEqual(r[1350].events,success)
      for(const row of Object.values(r))for(const [i,foot] of row.sample.feet.entries())
        near(Math.hypot(...foot.map((x,j)=>x-r[300].sample.feet[i][j])),0,.005)
      assert.deepEqual((await run(1,0,'touch'))[1350].events,success)
      for(const m of ['glass','occupied'])assert.deepEqual((await run(1,0,m))[1350].events,[])
    }
    if(!n||n===2){
      for(const p of [1,2,3,4,5,6,7,8,9,10,18])for(const v of [0,1]){
        const r=await run(p,v,'pose',[750])
        assert.deepEqual(r[1350].events,success)
        const hold=r[750].sample
        assert(hold.skin.length===3&&hold.skin.every(g=>g!==null&&g>=-.002&&g<=.005),JSON.stringify(hold))
        if([6,18].includes(p))assert(hold.shoes.every(x=>x>.03))
        else if(p===1&&v)assert(hold.shoes[0]>.4&&Math.abs(hold.shoes[1])<.005)
        else assert(hold.shoes.every(x=>Math.abs(x)<=.005))
        if(p===10){
          assert(r[600].sample.shoes[0]>.1&&r[600].sample.shoes[1]<.005)
          assert(r[700].sample.shoes[1]>.1&&r[700].sample.shoes[0]<.005)
        }
        if(p===8)for(const t of [850,950])near(r[t].sample.seat[0]-r[750].sample.seat[0],(t-750)/1000)
      }
      assert((await run(3,0,'hang'))[750].sample.shoes.every(x=>x>.05))
      assert.deepEqual((await run(18,0,'denied'))[1350].events,[])
      for(const gap of [-.003,-.002,.005,.006]){
        const r=await run(1,0,'gap'+gap)
        assert.equal(r[550].events.at(-1)[0],gap>=-.002&&gap<=.005?'contact':'missed')
      }
    }
    if(!n||n===3)for(const m of ['','549','550','600','miss','reserve3099','reserve3100','physics']){
      const r=await run(2,0,'npc'+m,m?[]:[400,550,750,2900])
      const {events,taken,competes}=r[3100].state
      if(!m)assert.deepEqual(events.slice(0,9),[['reserved',0],['approaching',0],['entering',300],['contact',550],
        ['active',750],['completed',2750],['exiting',2750],['unload',2900],['released',3100]])
      if(m==='physics')assert.deepEqual(events.at(-1),['physics',400])
      if(m==='600')assert.deepEqual(events.slice(4,7),[['interrupted',600],['exiting',600],['unload',750]])
      if(['549','550','miss'].includes(m)){
        const at=m==='549'?549:550
        assert.deepEqual(events.slice(3,5),[[m==='miss'?'missed':'cancelled',at],['recovering',at]])
      }
      assert.equal(competes,m==='reserve3100')
      assert.equal(taken,m==='physics')
      assert.equal(events.filter(([e])=>e==='contact').length,['549','550','miss','physics'].includes(m)?0:1)
      if(!taken)assert.deepEqual(events.find(([e])=>e==='released'),['released',({549:649,550:650,600:950,miss:650})[m]??3100])
    }
    if(!n||n===4){
      const r=await run(2,0,'live',[100,1100,1300,1500])
      assert(r[100].held&&r[1100].held&&!r[1200].held&&!r[1300].held&&r[1300].barriers&&r[1500].held)
      assert(r[100].sample.gaps.every(g=>g>=-.002&&g<=.005))
      assert(r[100].sample.shoes.every(g=>Math.abs(g)<=.005))
      assert.deepEqual(r[100].sample,r[1100].sample)
      r[100].sample.seat.forEach((x,i)=>near(x,[16.016822,6.129908,67.793071][i]))
      assert.deepEqual(r[1200].events.filter(([e])=>e==='release'),[['release',1200]])
    }
    if(!n||n>=5)await page.evaluate(()=>restCourt.ready())
    if(n>=8)await (await import("./matrix.mjs")).matrix(page,out,frame,n)
    async function transfer(p,v,mode='',shots=[]){
      const id=[p,v,mode].join('-'),couch=mode.startsWith('couch'),lean=p>=15
      const marks=couch?[0,250,450,930,1590,1760,2000,3140,4280,4500,5000,6490]:
        lean?[0,450,1050,1100,1200,1300,1400,1650,1800,1817,1900,2250,2400]:
        [0,450,700,900,1380,2040,2500,3400,3640,4540]
      async function play(capture){
        await page.evaluate(args=>begin(args),[p,v,mode])
        const rows={}
        for(const t of marks){
          if(mode==='move'&&t===1800)await page.keyboard.down('KeyW')
          rows[t]=await page.evaluate(([p,v,t,m,couch,lean])=>{
            const a=restCourt
            for(let i=Math.floor(last*.06)+1;i/0.06<t;i++)if(i/.06>last)a.advanceTo(i/.06)
            if(m==='loss'&&(t===1100||t===1300))a.probe(t===1100?'lost':'')
            if(couch){
              if(m==='couchStop'&&t===930)a.leave(t)
              if(t===2000)a.change(1,t)
              if(t===4500){a.probe('blocked');a.leave(t)}
              if(t===5000)a.probe('')
            }else if(lean){
              if(t===1200)a.change(1-v,t)
              if(t===1800){
                const moving=walk.controls.tick(0,walk.chase).forward>0
                if(moving!==(m==='move'))throw Error('controller did not receive W')
                a.leave(t,moving)
              }
            }else if(t===2500)a.leave(t)
            window.last=t
            return a.advanceTo(t)
          },[p,v,t,mode,couch,lean])
          if(mode==='move'&&t===2400)await page.keyboard.up('KeyW')
          if(capture&&shots.includes(t))await frame(id+'-'+t,p===11&&t===900||p===13&&t===2040?'CWSD':'CWS')
        }
        return rows
      }
      const rows=traces[id]=await play(true),end=rows[marks.at(-1)]
      writeFileSync(join(out,'trace.json'),JSON.stringify(traces))
      console.log(id,JSON.stringify(end.events),rows[couch?1590:lean?1050:p===11?900:2040].sample?.gaps)
      assert.deepEqual(await play(false),rows)
      if(['absent','busy','overhead','glass','door','couchOccupied'].includes(mode))assert.deepEqual(end.events,[])
      else if(mode==='loss')assert.deepEqual(end.events.filter(([k])=>k==='lost'),[['lost',1100]])
      else{
        const finish=couch?mode==='couchStop'?1760:6490:lean?mode==='move'?1900:2250:p===11?3400:4540
        assert.deepEqual(end.events.at(-1),['finished',finish])
        if(mode==='couchStop')assert(!end.events.some(([e])=>e==='supported'))
        else{
          const supported=couch?[1590,4280]:lean?[1050,1650]:[p===11?900:2040]
          assert.deepEqual(end.events.filter(([k])=>k==='supported').map(e=>e[1]),supported)
          for(const at of supported){
            const {gaps,patches}=rows[at].sample
            assert(gaps.length&&gaps.every(g=>g>=-.002&&g<=.005),JSON.stringify({p,v,at,gaps,patches}))
          }
          if(couch){
            assert.deepEqual(end.events.filter(([k])=>k==='exitBlocked'),[['exitBlocked',4500]])
            assert.equal(rows[3140].sample.ms,450)
          }else if(!lean){
            assert.deepEqual(end.events.filter(([k])=>k==='contact').map(e=>e[1]),p===11?[450,700]:[450,700,2040])
            if(p!==11)assert.equal(rows[3640].sample.ms,900)
          }else if(mode==='move')assert(rows[1817].offset>0)
        }
      }
    }
    if(!n||n===5){
      for(const p of [11,12,13,14])for(const v of p===14?[0,1,2]:[0,1])
        await transfer(p,v,'',p===11?v?[900]:[450,700,900,3400]:p===12&&!v?[900,1380,2040,3640]:[2040])
      for(const m of ['absent','overhead','busy'])await transfer(12,0,m)
    }
    if(!n||n===6){
      for(const p of [15,16,17])for(const v of [0,1]){
        await transfer(p,v,'',v?[1050]:[450,1050,1400,1650,2250])
        await transfer(p,v,'move')
      }
      for(const m of ['glass','door','opening','loss'])await transfer(16,0,m,m==='loss'?[1100]:[])
    }
    if(!n||n===7){
      await transfer(14,0,'couch',[250,450,930,1590,3140,4280,4500,6490])
      await transfer(14,0,'couchOccupied')
      await transfer(14,0,'couchStop',[930,1760])
    }
    await page.evaluate(()=>{restCourt.stop();walk.chase.camera.copy(original)})
    if(!n||n===1){
      await page.evaluate(async()=>{await walk.go(16.7394621138749,67.6884327979255,1.7309163268,.18)})
      const advance=k=>page.evaluate(k=>{for(let i=0;i<k;i++)walk.update(1/60);walk.render();return walk.life.bench.read()?.phase},k)
      await advance(30)
      await page.keyboard.press('KeyE')
      assert.equal(await advance(90),'seated')
      await page.screenshot({path:join(out,'game.jpg')})
      await page.keyboard.press('KeyE')
      assert.equal(await advance(90),undefined)
    }
    assert.deepEqual(errors,[])
    console.log('Verified',Object.keys(traces).length,'replayed court scenarios')
  }finally{try{await browser?.close()}finally{server.kill()}}
})
