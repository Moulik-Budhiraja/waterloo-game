import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {placements} from '../../../src/things/vehicle-framework/index.ts'
import {shells} from '../../../src/things/vehicle-framework/models.ts'
import {createHash} from 'node:crypto'

const out=resolve(process.argv[2])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const when='2026-06-16T12:00:00-04:00'
const c={when,seed:317,sky:'Clear',viewport:[960,600],device:'desktop',pose:[255.994428,-245.41275,-1.08041905,.18],wait:[]}
await withViewBuild(out,async root=>{
  const json=path=>JSON.parse(readFileSync(resolve(root,'assets/things',path)))
  for(const file of shells){
    const actual=json('asset-pipeline/compatibility.json').files.find(f=>f.path===file.path)
    assert.equal(actual.status,'reproduced')
    assert.equal(actual.sha256,file.sha256)
    assert.equal(createHash('sha256').update(readFileSync(resolve(root,file.path))).digest('hex'),file.sha256)
  }
  for(const key of ['0_-1','1_-1']){
    const page=json('world-streaming/'+key+'.json')
    const rows=json('world-streaming/'+page.records.url)
    for(const p of placements)assert.equal(rows.find(r=>r.id===p.record).value.key,p.alias)
  }
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(90000)
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript({content:'('+prime.toString()+')('+JSON.stringify(c)+')'})
    console.log('Opening game');await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },undefined,{timeout:300000})
    console.log('Game ready');await page.evaluate(settle,c)
    for(const pose of ['A','C']){
      const initial=await page.evaluate(pose=>walk.vehicleLab.reset(pose),pose)
      console.log(pose,initial)
      const steps=pose==='A'?[null,null,null,'release']:['reverse',null,'duplicate','cycle','unsupported','abort']
      for(const [i,input] of steps.entries()){
        const state=await page.evaluate(({i,input})=>{
          const lab=walk.vehicleLab
          if(input)lab.at(i/10,input)
          if(i)lab.advance(.1)
          return lab.snapshot()
        },{i,input})
        for(const view of ['normal','wide']){
          const data=await page.evaluate(view=>walk.vehicleLab.record(view),view)
          writeFileSync(resolve(out,pose+i+'-'+view+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
        }
        assert.equal(state.unit.id,initial.unit.id)
        assert.equal(state.cash,45)
        assert.equal(state.bodies,1)
        assert.equal(state.draws,1)
        assert(state.panes)
        assert.equal(state.walls,state.expectedWalls)
        assert(state.walls>0)
        assert.deepEqual(state.unit.leases,input==='release'?['1_-1']:['0_-1','1_-1'])
        if(pose==='A'){
          assert.deepEqual(state.bounds,[1.93,1.812,4.824])
          assert(Math.hypot(...state.hinge.local.map((v,j)=>v-[-.965,0,-.92][j]))<.001)
        }else assert.equal(state.modelRevision,1)
      }
      const trace=await page.evaluate(()=>walk.vehicleLab.trace())
      writeFileSync(resolve(out,pose+'.json'),JSON.stringify(trace,null,2))
      if(pose==='C'){
        const [,ok,wheel,cycle,seat,abort]=trace
        assert(ok.result.length===12)
        assert.match(wheel.result,/wheels/)
        assert.match(cycle.result,/parent/)
        assert.match(seat.result,/support/)
        assert.match(abort.result,/AbortError/)
      }
    }
    assert.deepEqual(errors,[])
    console.log('Passed both plaza checks')
  }finally{await browser?.close();server.kill()}
})
