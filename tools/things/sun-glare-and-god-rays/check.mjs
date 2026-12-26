// node tools/things/sun-glare-and-god-rays/check.mjs --through 1 --out ../proof
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {install} from './browser.mjs'

const args=process.argv.slice(2)
assert.deepEqual(args.slice(0,3),['--through','1','--out'])
const out=resolve(args[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const selected=args.slice(4).filter(v=>!v.startsWith('poses='))
const poses=args.find(v=>v.startsWith('poses='))?.slice(6)??'AEXN'
const run=name=>!selected.length||selected.includes(name)
const A={pose:[410.23,-207.55,2.220959409,-.1],height:8.36545,wide:[410.23,32,-207.55,2.220959409,-.1],when:'2026-01-11T16:24:00-05:00'}
const E={pose:[300,-39.592,-1.7413,-.04645],height:1.31184,wide:[300,74,-39.592,-1.7413,-.04645],when:'2026-10-06T07:45:00-04:00'}
const X={pose:[300,-39.592,2.755,-.08],height:E.height,wide:[300,18,-39.592,2.755,.16],when:'2026-02-20T17:25:00-05:00'}
const N={...X,when:'2026-02-20T22:00:00-05:00'}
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
    for(const [id,setup] of Object.entries({A,E,X,N})){
      if(!poses.includes(id)||id!=='A'&&!run('pairs')&&!run('detail'))continue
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
        console.log(key,s?.b,s?.V,s?.centre,on.gpu,on.pixel)
        check(on.serial===off.serial&&on.state.every((x,i)=>x===off.state[i])&&on.bloom===off.bloom,key+' exposure/bloom')
        check(s&&on.gpu.every((v,i)=>close(v,s.pixel[i]*s.gain)),key+' GPU')
        if(key==='A-near'){
          await page.evaluate(()=>{glareQA.forceSource({U:1});glareQA.setCoverage('open')})
          const forced=await read('chord')
          check(forced.layers[0].centre.every((v,i)=>close(v,[1.353487,1.152732,.840314][i])),'analytical centre')
          await page.evaluate(()=>glareQA.forceSource())
        }
        if(key==='E-near'||/^[XN]/.test(key))check(s.centre.every(v=>v===0),key+' suppressed')
        else check(s.V>0,key+' opening')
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
      console.log(id,save(id,await page.evaluate(s=>solar.setCase(s),setup)))
      for(const [name,v] of [['near','near'],['wide',setup.wide]]){
        const key=id+'-'+name
        await eye(v)
        if(run('pairs'))await pair(key)
        if(id==='A'&&run('timing')){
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
          if(data.imageDiff.over||data.termDiff.over)console.log('Geometry mismatch',key,tier)
          await page.evaluate(()=>window.gc?.())
        }
      }
      if(id==='A'&&run('observers')){
        const rows=await page.evaluate(()=>solar.observers())
        save('observers',{rows})
        check(rows.every((r,i)=>r.providers===1&&r.layers[0].V===1-i%2&&r.error===0&&
          r.ledger.filter(t=>t.name==='Exposure/glare').length===1),'eight observers')
      }
      if(id==='A'&&run('sweep'))await sweep()
      if(id==='A'&&run('probes'))await probes()
      await page.evaluate(()=>solar.close())
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
