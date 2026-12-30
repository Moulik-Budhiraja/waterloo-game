// Run from source with an existing output folder outside source. No listening socket.
import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const out=resolve(process.argv[process.argv.indexOf("--out")+1]), origin='http://127.0.0.1:49387'
const n=Number(process.argv[process.argv.indexOf('--case')+1])
assert([1,2].includes(n))
mkdirSync(out,{recursive:true})
let fail=n===1
await withViewBuild(out, async dist=>{
  const browser=await chromium.launch({timeout:180000,...(existsSync(chromium.executablePath())?{executablePath:chromium.executablePath()}:{channel:'chrome'}),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  try{
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.route('**/*',r=>{
      const u=new URL(r.request().url())
      if(fail&&u.pathname.endsWith('/pub-tower/house-l0.glb'))return r.fulfill({status:503,body:''})
      if(u.origin!==origin||u.pathname.includes('..'))return r.abort()
      if(u.pathname==='/conditions')return r.fulfill({json:{clock,report:null,stale:false}})
      const file=join(dist,u.pathname==='/'?'index.html':u.pathname)
      return existsSync(file)?r.fulfill({path:file}):r.abort()
    })
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
    },clock)
    page.setDefaultTimeout(420000)
    await page.goto(origin+'/?qa')
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.exposeFunction('record',(key,url)=>writeFileSync(join(out,key+'.jpg'),Buffer.from(url.split(',')[1],'base64')))
    await page.exposeFunction('recover',()=>{fail=false})
    const result=await page.evaluate(async n=>{
      walk.freeze()
      await document.fonts.ready
      walk.waterloo.set({sky:'Clear',minute:780})
      if(!await walk.go(381.540406,-333.680734,-1.074096,.14))throw Error('travel')
      const r=walk.rooms.active
      await r.ready
      walk.controls.clear()
      walk.update(0,true)
      const c=walk.chase.camera,saved=c.clone()
      function take(eye,target){
        c.copy(saved)
        if(eye){
          const [u,v,h]=eye,[x,z]=r.world(u,v)
          c.position.set(x,r.y+h,z)
          const [a,b]=r.world(target[0],target[1])
          c.lookAt(a,r.y+target[2],b)
          c.updateMatrixWorld()
        }
        walk.render()
        return {info:walk.info(),camera:c.position.toArray(),fov:c.fov,png:walk.renderer.domElement.toDataURL()}
      }
      const poses={chase:[],wide:[[-3.9,.1,2.8],[3.861,.103,1.15]],
        detail:[[2.45,2.55,1.63],[3.861,1.734,1.16]],staff:[[5.34,.6,1.65],[3.861,1.734,1.17]]}
      if(!window.barCase)throw Error(JSON.stringify(walk.things.trace().filter(t=>t.error)))
      const check=(b,msg)=>{if(!b)throw Error(msg+' '+JSON.stringify(barCase.stats()))}
      function probes(adopted){
        for(const [u,v,b] of [[2.2,1.179,false],[1.95,-1.329,false],[3.861,.103,adopted],[3.4675,.103,true]]){
          const [x,z]=r.world(u,v)
          check(r.barriers.blocked(x,r.y+.11,z,.29,1.74)===b,'collision '+u)
        }
      }
      async function sequence(key,views=poses){
        for(const [k,v] of Object.entries(views)){
          take(...v)
          for(const t of [0,250,500,750]){
            take(...v)
            await record(key+'-'+k+'-'+t,walk.renderer.domElement.toDataURL('image/jpeg',.94))
            c.copy(saved)
          }
        }
      }
      if(n===1){
        check(barCase.stats()[0]?.failure.includes('503'),'missing failed tower')
        probes(false)
        await sequence('legacy')
        await recover()
        await Promise.all([barCase.retry(r),barCase.retry(r)])
      }
      probes(true)
      const rows=barCase.stations(r)
      check(r.group.children.filter(x=>x.name==='bar-counters-and-taps').length===1,'duplicate')
      for(const [prefix,count] of [['lever',10],['glass',8],['display-',184],['high-seat',8],['well',1]])check(rows.filter(p=>p.name.startsWith(prefix)).length===count,prefix)
      await sequence('adopted')
      async function isolated(){
        const base={separation:1.6,aperture:1.128,backing:'solid',drain:2.4}
        check(barCase.allowed(base),'valid fit rejected')
        for(const change of [{separation:1.599},{aperture:0},{backing:'glass'},{drain:2.401}])
          check(!barCase.allowed({...base,...change}),'invalid fit accepted')
        let closed
        for(const name of ['tower-1','tower-2','tower-3','tower-4','tower-5','tower-6','well','open','mix','corner','rail']){
          const stage=await barCase.stage(r,name==='open'?'well':name,name==='open')
          try{
            if(name.startsWith('tower'))check(Math.abs(stage.length-.16*Number(name.slice(-1)))<1e-5,'header '+name)
            if(name==='well')closed=stage.lip
            if(name==='open')check(Math.abs(closed-stage.lip-.25)<.00001,'slider '+closed+' '+stage.lip)
            for(const [k,v] of Object.entries({chase:[],wide:poses.wide})){
              take(...v)
              walk.renderer.render(stage.scene,c)
              for(const t of [0,250,500,750]){
                walk.renderer.render(stage.scene,c)
                await record(name+'-'+k+'-'+t,walk.renderer.domElement.toDataURL('image/jpeg',.94))
              }
              c.copy(saved)
            }
          }finally{stage.release()}
        }
        await sequence('restored')
      }
      if(n===2)await isolated()
      for(const pose of Object.values(poses))take(...pose)
      const frames=Object.fromEntries(Object.entries(poses).map(([k,v])=>[k,take(...v)]))
      c.copy(saved)
      const {year,month,day,minute,sky}=walk.waterloo.value
      return {year,month,day,minute,sky,id:r.l.b.id,level:r.level,stats:barCase.stats(),...frames}
    },n)
    for(const [k,v] of Object.entries(result))if(v?.png){
      writeFileSync(join(out,k+'.png'),Buffer.from(v.png.split(',')[1],'base64'))
      delete v.png
    }
    console.log(JSON.stringify(result))
    assert.deepEqual(errors,[])
    assert.deepEqual([result.year,result.month,result.day,result.minute,result.sky,result.id,result.level],[2026,10,6,780,'Clear',39606016,1])
    const {inside,y,blocked,wet}=result.chase.info
    assert.deepEqual([inside,blocked,wet],['Molly Bloom’s Irish Pub',false,false])
    assert(Math.abs(y-9.374)<.001)
  }finally{await browser.close()}
})
