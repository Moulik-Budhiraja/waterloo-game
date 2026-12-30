import {inventory as scan} from './inventory.mjs'
import {inventory} from '../../../src/things/vehicle-catalogue/inventory.ts'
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

const arg=name=>process.argv[process.argv.indexOf(name)+1]
assert(process.argv.includes('--out')&&process.argv.includes('--case'))
const destination=resolve(arg('--out')),cases=arg('--case').split(',').map(Number)
for(const n of cases){
assert([1,2,3,4,5,6,7,8].includes(n))
}
const out=destination
assert.notEqual(out,process.cwd())
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const when='2026-06-16T12:00:00-04:00'
const c={when,seed:317,sky:'Clear',viewport:[960,600],device:'desktop',pose:[255.994428,-245.41275,-1.08041905,.18],wait:[]}
await withViewBuild(out,async root=>{
  if(cases.includes(6)){
    const actual=scan(resolve(root,'assets/things/world-streaming'),root)
    assert.deepEqual(actual,inventory)
    assert.deepEqual(actual.counts,{pages:81,memberships:7068,unique:6663,keyless:110,bodies:[1681,1673,1701,1608],
      trim:[4495,1226,766,176],terminal:[[1260,2,31],[1262,2,31],[1078,2,31],[102800,1,81]],households:1595,groups:45})
    writeFileSync(resolve(out,'inventory.json'),JSON.stringify(actual,null,2))
  }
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
    for(const n of cases){
    const folder=cases.length>1?resolve(destination,'case'+n):destination
    mkdirSync(folder,{recursive:true})
    for(const corrupt of n===3?[false,true]:[false]){
      const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
      const errors=[]
      page.setDefaultTimeout(90000)
      page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
      await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
      await page.addInitScript({content:'window.wallNow=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(c)+')'})
      await page.goto(url+(corrupt?'&catalogueCorrupt':''))
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
      },undefined,{timeout:300000})
      await page.evaluate(settle,c)
      const ids=new Set()
      let previous
      for(const pose of ['A','C']){
        const a=pose==='A',prefix=(corrupt?'cold-':'')+pose
        const initial=await page.evaluate(async pose=>{
          await walk.vehicleLab.reset(pose)
          await walk.vehicleLab.wait('ready')
          return {state:walk.vehicleLab.snapshot(),trace:walk.vehicleLab.trace(),info:walk.info(),catalogue:walk.catalogueLab.snapshot()}
        },pose)
        const {state,info,catalogue}=initial
        console.log(prefix,info.y,catalogue.release,state.unit.condition?.attachedMass)
        assert.equal(catalogue.release.status,corrupt?'degraded':'ready')
        assert(!info.wet&&!info.blocked&&Math.abs(info.y-(a?7.439004:7.380902))<.01)
        const frames=[]
        for(const view of ['normal','wide']){
          const data=await page.evaluate(view=>walk.vehicleLab.record(view),view)
          const file=prefix+'-'+view+'.jpg'
          writeFileSync(resolve(folder,file),Buffer.from(data.split(',')[1],'base64'))
          frames.push({time:frames.length/10,file})
        }
        const operations=[]
        if(n===6){
          const census=await page.evaluate(()=>walk.vehicleLab.census())
          assert.deepEqual(census.unbound,[])
          assert.deepEqual([census.seats,census.doors,census.chairs],[174,7,32])
          operations.push({census})
        }
        if(n===8){
          for(const view of ['normal','wide'])for(const count of [0,10000]){
            const sample=await page.evaluate(async({view,count})=>{
              const record=()=>{
                walk.vehicleLab.record(view)
                const {calls,triangles,textures}=walk.info()
                let objects=0
                walk.scene.traverse(()=>objects++)
                return {calls,triangles,textures,objects}
              }
              for(let attempt=1;attempt<=4;attempt++){
                await __take.drain()
                record()
                const before=record(),lab=walk.catalogueLab,start=lab.count()
                const aliases=['257.45/-246.19/1','252.57/-243.25/0']
                const expected=aliases.map(a=>lab.read(a))
                const effects=[],restore=[]
                for(const [target,key] of [[window,'fetch'],[window,'requestAnimationFrame'],[Storage.prototype,'setItem'],
                  [Storage.prototype,'removeItem'],[Storage.prototype,'clear'],[XMLHttpRequest.prototype,'send'],[Array.prototype,'filter'],[Array.prototype,'find']]){
                  const original=target[key]
                  target[key]=function(...args){effects.push(key);return original.apply(this,args)}
                  restore.push(()=>{target[key]=original})
                }
                const t=wallNow()
                try{
                  for(let i=0;i<count;i++)if(lab.read(aliases[i%2])!==expected[i%2])throw Error('unstable read')
                }finally{for(const fn of restore)fn()}
                const ms=wallNow()-t,after=record()
                if(JSON.stringify(before)===JSON.stringify(after))return {view,attempt,before,after,ms,effects,reads:lab.count()-start-2}
              }
              throw Error('Unsettled budget '+view)
            },{view,count})
            assert.deepEqual(sample.effects,[])
            assert.equal(sample.reads,count)
            console.log(prefix,sample)
            operations.push(sample)
          }
        }
        if(!corrupt&&(a||n>=4)&&n>1&&n!==8){
          const result=await page.evaluate(([n,reverse])=>walk.catalogueLab.replay(n,reverse),[n,!a])
          if(n>=4){
            assert.equal(catalogue.release.pointer.release,3)
            if(a)previous=JSON.stringify(result)
            else assert.equal(JSON.stringify(result),previous)
          }
          operations.push({time:.2,result})
        }
        for(let i=0;i<2;i++){
          const row=await page.evaluate(alias=>walk.catalogueLab.read(alias),state.unit.alias)
          operations.push({time:(20+operations.length)/100,row})
          if(corrupt){assert.equal(row,null);continue}
          assert.equal(row.display,a?'Oritsu Orune X':'Neraku Selki')
          assert.equal(row.tag,a?'electric':'worn')
          assert.equal(row.fuel,a?'electric':'petrol')
          assert.equal(row.capacity,a?60000:50000)
          assert.equal(row.seats,2)
          assert.deepEqual(row.bounds,state.bounds)
          assert.deepEqual(row.bounds,a?[1.93,1.812,4.824]:[1.814,1.493,4.736])
          assert.equal(row.capacity,state.unit.condition.stores[0].capacity)
          assert.equal(state.unit.trim[row.tag],true)
        }
        const after=await page.evaluate(()=>walk.vehicleLab.snapshot())
        assert.deepEqual(after,state)
        assert.equal(state.unit.alias,a?'257.45/-246.19/1':'252.57/-243.25/0')
        ids.add(state.unit.id)
        assert.equal(state.cash,45);assert.equal(state.grants,0)
        assert.equal(state.bodies,1);assert.equal(state.draws,1);assert(state.panes)
        assert.equal(state.walls,5)
        assert.deepEqual(state.unit.leases,['0_-1','1_-1'])
        assert.equal(state.unit.condition.engine,'off')
        const mass=state.unit.condition.attachedMass
        assert(Math.abs(mass-state.unit.trim.mass)<.001&&Math.abs(mass-(a?2310.853494:1524.736969))<.001)
        writeFileSync(resolve(folder,prefix+'.json'),JSON.stringify({initial,frames,operations,after},null,2))
      }
      if(n===7){
        const read=async pose=>page.evaluate(async pose=>{
          await walk.vehicleLab.reset(pose)
          await walk.vehicleLab.wait('ready')
          const row=walk.catalogueLab.read('257.45/-246.19/1')
          return {id:row.id,revision:row.revision,release:walk.catalogueLab.snapshot().release.pointer,
            unit:pose==='A'?walk.vehicleLab.snapshot().unit.id:null}
        },pose)
        const initial=await read('A'),away=await read('B'),back=await read('A')
        assert.deepEqual(away,{...initial,unit:null})
        assert.deepEqual(back,initial)
        await page.evaluate(()=>walk.things.flush())
        await page.reload()
        await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',undefined,{timeout:300000})
        await page.evaluate(settle,c)
        const restored=await read('A')
        assert.deepEqual(restored,initial)
        writeFileSync(resolve(folder,'travel.json'),JSON.stringify({initial,away,back,restored},null,2))
      }
      assert.equal(ids.size,2)
      assert.deepEqual(errors,[])
      await page.close()
    }
    console.log('Passed case',n)
    }
  }finally{await browser?.close();server.kill()}
})
