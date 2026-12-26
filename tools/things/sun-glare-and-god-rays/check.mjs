// node tools/things/sun-glare-and-god-rays/check.mjs --through 3 --out ../proof
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {manifest,observers,recovery} from './map.mjs'
import {travel} from './travel.mjs'
import {survey} from './surface.mjs'
import {install} from './browser.mjs'

const args=process.argv.slice(2)
const third=args[1]==='3',second=third||args[1]==='2'
assert.deepEqual(args.slice(0,3),['--through',third?'3':second?'2':'1','--out'])
const out=resolve(args[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const selected=args.slice(4).filter(v=>!v.startsWith('poses='))
const poses=args.find(v=>v.startsWith('poses='))?.slice(6)??(third?'AEXNCGS':second?'AEXNC':'AEXN')
const run=name=>!selected.length||selected.includes(name)
const A={pose:[410.23,-207.55,2.220959409,-.1],height:8.36545,wide:[410.23,32,-207.55,2.220959409,-.1],when:'2026-01-11T16:24:00-05:00'}
const E={pose:[300,-39.592,-1.7413,-.04645],height:1.31184,wide:[300,74,-39.592,-1.7413,-.04645],when:'2026-10-06T07:45:00-04:00'}
const X={pose:[300,-39.592,2.755,-.08],height:E.height,wide:[300,18,-39.592,2.755,.16],when:'2026-02-20T17:25:00-05:00'}
const N={...X,when:'2026-02-20T22:00:00-05:00'}
const C={pose:[165.0124,-371.311,-1.2,-.18],height:6.002,wide:[164.31,8,-369.23,-1.2,-.2055],when:'2026-06-21T07:00:00-04:00'}
const G={pose:[161.7463,-362.6071,-2.645226,-.04],height:6.002,wide:[151,24,-383,-2.581,.194],when:C.when}
const S={pose:[280.32,-101.35,.67,.16],height:2.9486,wide:[293,20,-86,.68,.53],when:'2026-12-21T12:20:00-05:00',snowDepthM:.05}
const issues=[]
function check(ok,name){
  if(!ok){issues.push(name);console.error('FAIL',name)}
}
function save(name,{png,...data}){
  if(png){
    const bytes=Buffer.from(png,'base64')
    writeFileSync(resolve(out,name+'.png'),bytes)
    data.hash=createHash('sha256').update(bytes).digest('hex')
  }
  writeFileSync(resolve(out,name+'.json'),JSON.stringify(data)+'\n')
  if(data.error)check(false,name+' GL '+data.error)
  return data
}
const close=(v,w)=>Math.abs(v-w)<.003
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    for(const [id,setup] of Object.entries({A,E,X,N,C,G,S})){
      if(!poses.includes(id)||id==='C'&&!second)continue
      if('EXN'.includes(id)&&!run('pairs')&&!run('detail'))continue
      // Evict the previous city's high-detail meshes and driver allocations.
      browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--js-flags=--expose-gc']})
      try{await take(browser,id,setup)}finally{await browser.close();browser=undefined}
    }
    save('results',{issues})
    if(issues.length)process.exitCode=1
    async function take(browser,id,setup){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      page.on('pageerror',e=>check(false,e.message))
      page.on('console',m=>{if(m.type()==='error'||/glareFailed|Exposure omitted/.test(m.text()))console.log(m.text().slice(0,1200))})
      const start=Date.parse('2026-10-06T17:30:00-04:00')
      await page.clock.setFixedTime(start)
      await page.route('**/conditions',r=>r.fulfill({json:{clock:start,report:null}}))
      await page.addInitScript(()=>{
        let s=17
        window.__take={seed:s}
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:1050}))
        const watcher=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
        })
        watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      })
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      },null,{timeout:90000})
      await page.evaluate(install)
      const eye=pose=>page.evaluate(v=>solar.eye(v),pose)
      const shot=async(name,mode)=>save(name,await page.evaluate(m=>solar.shot(m),mode))
      const read=async name=>save(name,await page.evaluate(()=>solar.readAfterDraw()))
      const enable=on=>page.evaluate(on=>glareQA.enabled(on),on)
      async function pair(key){
        await enable(false)
        const off=await shot(key+'-off','pair')
        await enable(true)
        const on=await shot(key+'-on','pair'),s=on.layers[0]
        console.log(key,s?.census,s?.material,s?.sourcePixel,s?.b,s?.V,s?.centre,on.gpu,on.pixel)
        check(on.serial===off.serial&&on.state.every((x,i)=>x===off.state[i])&&on.bloom===off.bloom,key+' exposure/bloom')
        if(!'GS'.includes(id))check(s&&on.gpu.every((v,i)=>close(v,(s.pixel[i]+s.shaft[i])*s.gain)),key+' GPU')
        if(id==='C'){
          console.log(key,'shaft',s.shaft,'caster',s.caster,'T',s.T,'end',s.intervals[0][3])
          check(s.caster>0,key+' caster')
          if(key.startsWith('C150-'))check(on.gpu.every(x=>x===0),key+' dense fog')
          if(key==='C1500-near')check(s.Q[0]<=.00279,key+' aerosol')
        }
        if(key==='A-near'){
          await page.evaluate(()=>{glareQA.forceSource({U:1});glareQA.setCoverage('open')})
          const forced=await read('chord')
          check(forced.layers[0].centre.every((v,i)=>close(v,[1.353487,1.152732,.840314][i])),'analytical centre')
          await page.evaluate(()=>glareQA.forceSource())
        }
        if(key==='E-near'||/^[XN]/.test(key))check(s.centre.every(v=>v===0),key+' suppressed')
        else if('AE'.includes(id))check(s.V>0,key+' opening')
      }
      async function sweep(){
        for(const reverse of [false,true])for(let i=0;i<25;i++){
          const f=reverse?24-i:i
          const data=await page.evaluate(async v=>{
            glareQA.setEye(v)
            await glareQA.ready()
            return solar.readAfterDraw()
          },[...A.wide.slice(0,3),A.wide[3]+(f-12)*.08,A.wide[4]])
          const name=(reverse?'back-':'turn-')+f
          save(name,data)
          if([3,21,22].includes(f))check(data.layers[0].centre.every(v=>v===0),name+' cutoff')
          if(f===12)check(data.layers[0].centre[0]>1,name+' peak')
        }
      }
      async function probes(){
        await eye([...A.wide.slice(0,4),-Math.PI/20])
        const directions=await page.evaluate(()=>{
          const c=walk.skyQA.camera
          return c.getWorldDirection(c.position.clone()).toArray()
        })
        const results=[]
        for(const [i,plane] of ['open','half','closed','panes','open','open','open','open','open','open'].entries()){
          await page.evaluate(({i,plane,sun})=>{
            glareQA.forceSource({sun:i===9?sun.map(x=>-x):sun,T:[1,1,1],U:i===5?0:1,gain:i>=6?.5:1})
            glareQA.setCoverage(plane)
            glareQA.fail(i===7)
          },{i,plane,sun:directions})
          const data=await shot('probe-'+i),s=data.layers[0],expected=[2.225,1.1125,0,.55625,2.225,0,1.1125,1.1125,1.1125,0][i]
          results.push(s.after[0])
          check(s.after.every(v=>expected?close(v,expected):v===0)&&data.gpu.every((v,j)=>close(v,s.pixel[j]*s.gain)),'probe '+i)
          if(i===7){
            await enable(false)
            const off=await shot('fault-base')
            await enable(true)
            check(data.hash===off.hash,'fault base')
          }
        }
        console.log('Plane and gain',results)
        const recovery=await page.evaluate(async()=>{
          glareQA.forceSource()
          glareQA.hold();glareQA.step(5)
          const failed=glareQA.observe()
          glareQA.restart();glareQA.release();await Promise.resolve()
          const fresh=glareQA.readAfterDraw()
          glareQA.stop();glareQA.stop()
          const stopped=glareQA.readAfterDraw()
          glareQA.restart()
          return {failed,fresh,stopped}
        })
        save('deadline',recovery)
        check(recovery.failed.reason==='timeout'&&recovery.fresh.providers===1&&!recovery.stopped.bytes,'compile recovery')
        await eye('near')
        check((await read('restart')).providers===1,'restarted')
      }
      async function columns(){
        await eye(C.wide)
        const trunk=save('trunk',await page.evaluate(()=>{
          glareQA.probe([700.5/960,149.5/540])
          try{return solar.readAfterDraw()}finally{glareQA.probe()}
        }))
        const end=trunk.layers[0].intervals[0][3]
        check(end>0&&end<10,'near trunk')
        const expected=[.225,.2025,0,.10125,0,.45,0,0,0]
        for(const [i,value] of expected.entries()){
          await page.evaluate(i=>{
            const c=walk.skyQA.camera
            glareQA.forceSource({sun:c.getWorldDirection(c.position.clone()).toArray(),T:[1,1,1],U:1,gain:1})
            glareQA.setCoverage('closed')
            glareQA.forceColumn({end:i===2?4:i===3?8:32,albedo:i===8?0:i>=1&&i<=3?.9:1,pane:i===3?.5:1,
              neighbours:i===4?[1,1,1,1]:i>=5?[0,0,0,0]:[1,1,0,0],centre:i===7?0:1,U:i===6?0:1})
          },i)
          const data=await read('column-'+i),s=data.layers[0]
          const w=s.intervals.reduce((a,x)=>a+x[0],0)
          console.log('Column',i,w,s.shaft,data.gpu)
          check(s.V===0&&close(w,i===2?0:.125)&&data.gpu.every(x=>value?close(x,value):x===0),'column '+i)
        }
        await page.evaluate(()=>glareQA.forceSource())
        for(const v of [30000,1500,150]){
          const w=await page.evaluate(v=>solar.weather(v),v)
          save('segment-'+v,{w})
          check(Math.abs(w-(1-20**(-32/v)))<1e-6,'horizontal segment '+v)
        }
        await page.evaluate(()=>solar.weather(30000))
        await eye('near')
        const residual=await page.evaluate(()=>{
          const sky=walk.skyQA.service,a={x:164.31,y:0,z:-369.23},b={...a,x:a.x+32}
          const before=sky.segment(a,b).T[1]
          const e=-Math.log(.875)/4
          const remove=sky.registerLayer('shaft-check',(_base,_dir,[,length])=>length>=8?
            {start:4,end:8,extinction:[e,e,e],scattering:[e,e,e],total:false}:undefined)
          try{return sky.segment(a,b).T[1]/before}finally{remove()}
        })
        save('residual',{residual,end})
        check(Math.abs(residual-.875)<1e-6,'one residual')
        await shot('C-restored')
      }
      async function crown(){
        const rows=[]
        for(let f=0;f<25;f++){
          const v=[...C.wide]
          v[3]+=(f-12)*.08
          await page.evaluate(async v=>{glareQA.setEye(v);await glareQA.ready()},v)
          const data=await shot('crown-'+f)
          const s=data.layers[0]
          rows.push(s)
          console.log(f,data.pixel,s.intervals[0][3],s.V,s.shaft[0])
        }
        check(rows[3].intervals[0][3]>10&&rows.slice(4,14).every(s=>s.intervals[0][3]<7)&&
          rows[14].intervals[0][3]===32,'facade, crown and sky')
        check(rows.some(s=>s.V===0&&s.shaft[0]>0),'shaft outside direct sightline')
        check(rows.every(s=>s.caster&&s.intervals.length===32),'caster coverage')
        check(rows.some(s=>s.intervals[0][3]===32)&&rows.some(s=>s.intervals[0][3]<32),'foreground and sky')
        check(rows.some(s=>s.intervals.some(x=>x[1]===0))&&rows.some(s=>s.intervals.some(x=>x[1]===1)),'gaps')
        // Project the same sky ray from two orientations, avoiding any
        // quantization differences at foreground depth discontinuities.
        const ray=await page.evaluate(async v=>{
          const q=walk.skyQA
          glareQA.setEye(v);await glareQA.ready()
          return q.camera.getWorldDirection(q.camera.position.clone()).toArray()
        },[...C.wide.slice(0,3),C.wide[3]+.32,C.wide[4]])
        const lane=[]
        for(const turn of [0,.16]){
          const v=[...C.wide];v[3]+=turn
          const data=await page.evaluate(async ({v,ray})=>{
            glareQA.setEye(v);await glareQA.ready()
            const c=walk.skyQA.camera,p=c.position.clone().fromArray(ray).add(c.position).project(c)
            glareQA.probe([.5+.5*p.x,.5+.5*p.y])
            try{return solar.readAfterDraw()}finally{glareQA.probe()}
          },{v,ray})
          lane.push(save('lane-'+turn,data).layers[0])
        }
        check(lane[0].intervals.every((x,i)=>x.every((n,j)=>close(n,lane[1].intervals[i][j]))),'world anchored')
      }
      console.log(id,save(id,await page.evaluate(s=>solar.setCase(s),setup)))
      const cases=id==='C'?[['C',30000],['C1500',1500],['C150',150],['C-return',30000]]:[[id]]
      for(const [label,visibility] of cases){
        if(visibility)await page.evaluate(v=>solar.weather(v),visibility)
        for(const [name,v] of [['near','near'],['wide',setup.wide]]){
          const key=label+'-'+name
          await eye(v)
          if(run('pairs'))await pair(key)
          if((label==='A'||label==='C1500'||label==='G'||label==='S')&&run('timing')){
            const time=async flag=>save(key+'-time-'+flag,await page.evaluate(f=>solar.timing(f),flag))
            const off=await time(false),on=await time(true)
            const delta=[on.median-off.median,on.p90-off.p90]
            console.log(key,'ms',delta,on.rows[4])
            check(delta[0]<=4&&delta[1]<=8,key+' timing')
            for(const r of on.rows)check(!r.error&&r.calls<=3*off.rows[4].calls+6&&r.triangles<=3*off.rows[4].triangles+6,key+' budget')
          }
          if(run('detail'))for(const tier of ['full','automatic','constrained']){
            const data=save(key+'-'+tier,await page.evaluate(t=>solar.detail(t),tier))
            console.log(key,tier,data.imageDiff,data.termDiff)
            check(!data.imageDiff.over&&!data.termDiff.over,key+' '+tier+' detail')
            await page.evaluate(()=>window.gc?.())
          }
        }
      }
      if('GS'.includes(id)&&run('surface'))await survey(page,id,setup,save,check)
      if(id==='C'&&run('sweep')){
        await page.evaluate(()=>solar.weather(1500))
        await crown()
        await page.evaluate(()=>solar.weather(30000))
      }
      if(id==='C'&&run('columns'))await columns()
      if(third&&id==='A'&&run('manifest')){
        const data=save('manifest',await page.evaluate(manifest))
        console.log('manifest',data.forward.length,data.reverse.length,data.skylines.length,data.trees.length)
        check(data.forward.length>0&&data.forward.join()===data.reverse.reverse().join()&&
          data.bindings.every(([,n])=>n>0)&&data.skylines.some(s=>s.panes.length),'manifest traversal')
      }
      if(id==='A'&&run('observers')){
        if(third)await observers(page,save,check)
        const rows=await page.evaluate(()=>solar.observers())
        save('observers',{rows})
        check(rows.every((r,i)=>r.providers===1&&r.layers[0].V===1-i%2&&r.error===0&&
          r.ledger.filter(t=>t.name==='Exposure/glare').length===1),'eight observers')
      }
      if(third&&id==='A'&&run('blend')){
        for(const weight of [0,.5,1]){
          const row=save('blend-'+weight,await page.evaluate(w=>{
            glareQA.replay(.2,.8,w)
            try{return solar.readAfterDraw()}finally{glareQA.forceSource()}
          },weight))
          check(row.gpu.every(v=>close(v,.2+.6*weight))&&row.layers.length===(weight===.5?2:1),'blend '+weight)
        }
      }
      if(id==='A'&&run('sweep'))await sweep()
      if(id==='A'&&run('probes'))await probes()
      if(third&&id==='A'&&(run('flight')||run('interrupt'))){
        const trials=run('flight')?['arrival','cancel','reduced']:['cancel','reduced']
        await travel(page,A,save,check,run('flightDetail'),trials)
      }
      await page.evaluate(()=>solar.close())
      if(third&&id==='A'&&run('recovery')){
        await page.evaluate(()=>glareQA.trace(true))
        await recovery(page,save,check)
      }
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
