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
    const phases=process.argv.slice(3).filter(a=>['coverage','legacy','cycles','images'].includes(a))
    if(phases.length){
      const {audit}=await import('./coverage.mjs')
      const {migration}=await import('./migration.mjs')
      audit(root,out)
      migration(root,out,process.env.VEHICLE_BASELINE)
    }
    const recovery=process.argv.includes('--recovery')||process.argv.includes('--failure')
    const conditions=process.argv.includes('--condition')
    const states={},failures=[]
    for(const phase of phases.length?phases:recovery?(process.argv.includes('--failure')?['failure']:['travel','failure']):conditions?['winter','sedan']:['transfer']){
    browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--disable-gpu-watchdog','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(90000)
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,1200));if(m.text().includes('Shader Error'))errors.push(m.text())}})
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript({content:'('+prime.toString()+')('+JSON.stringify(c)+')'})
    console.log('Opening game');await page.goto(url+(phase==='legacy'?'&legacyFleet':''))
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },undefined,{timeout:300000})
    console.log('Game ready');await page.evaluate(settle,c)
    const reset=()=>page.evaluate(()=>walk.vehicleLab.reset('A'))
    const advance=n=>page.evaluate(n=>walk.vehicleLab.advance(n),n)
    const tap=async(key,hold=.05)=>{await page.keyboard.down(key);await advance(hold);await page.keyboard.up(key);await advance(.05)}
    async function shot(name){
      const s=states[name]=await page.evaluate(()=>{
        const {vehicleLab:l,cabins}=walk
        return {...l.snapshot(),angle:[...cabins.doors.values()].find(d=>d.root.visible)?.hinge.rotation.y}
      })
      console.log(name,s.time,s.cash,s.offer,s.grants,s.driving,s.bodies,s.angle,s.activity.support,s.unit.held.length)
      writeFileSync(resolve(out,'states.json'),JSON.stringify(states,null,2))
      for(const view of ['normal','wide']){
        const data=await page.evaluate(view=>walk.vehicleLab.record(view),view)
        writeFileSync(resolve(out,name+'-'+view+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
      }
      return s
    }
    if(phases.length){
      try{
        await (await import('./migration.mjs')).checkWalk(page)
        await (await import('./coverage.mjs')).checks(page,shot,advance,out,phase)
        assert.deepEqual(errors,[])
      }catch(e){console.error(phase,e);failures.push(e)}
      finally{await browser.close()}
      continue
    }
    if(recovery){
      const {checks}=await import('./recovery.mjs')
      try{
        await checks(page,shot,tap,advance,phase,()=>page.evaluate(settle,c))
        assert.deepEqual(errors,[])
      }catch(error){
        console.error(phase,error)
        failures.push(error)
      }finally{await browser.close()}
      continue
    }
    if(conditions){
      const {checks}=await import('./condition.mjs')
      await checks(page,shot,tap,advance,out,phase)
      assert.deepEqual(errors,[])
      await browser.close()
      continue
    }
    for(const barrier of process.argv.includes('--road-only')?[]:['pane','floor']){
      await reset();await shot(barrier+'Start')
      for(const [i,input] of ['race',barrier,'clear','retry','contact','stale','loss',null].entries()){
        await page.evaluate(({i,input})=>{
          const l=walk.vehicleLab
          if(input)l.at(i/10,input)
          if(i)l.advance(.1)
        },{i,input})
        const s=await shot(barrier+i),f=s.fixture
        assert.equal(s.cash,45)
        assert.deepEqual(f.held.map(o=>o.actor),i===0?['R']:i===3?['S']:[])
        assert.deepEqual(f.occupants.map(o=>o.actor),i===4||i===5?['S']:[])
        assert.deepEqual(f.releases,i>=6?[[0,0,0]]:[])
      }
      writeFileSync(resolve(out,barrier+'.json'),JSON.stringify(await page.evaluate(()=>walk.vehicleLab.trace())))
    }
    await reset();await shot('start')
    await page.keyboard.down('e');await advance(.5);await page.keyboard.up('e');await advance(.1)
    await shot('held');await tap('Escape');await advance(.3)
    assert.equal((await shot('released')).cash,45)
    await reset();await tap('e');await shot('offer');await advance(.1);await tap('Escape')
    const cancelled=await shot('cancelled')
    assert(!cancelled.offer&&!cancelled.grants&&cancelled.cash===45)
    for(const cents of [1100,4500]){
      await advance(.1);await page.evaluate(n=>walk.city.state.money.adjust(n),cents)
      await advance(.1);await tap('e');await advance(.1);await tap('1')
      const s=await shot('paid'+cents)
      if(cents===1100)assert(s.cash===11&&!s.grants&&!s.driving)
      else assert(s.cash===33&&s.grants===1&&s.activity.support.seat==='driver'&&s.driving&&!s.bodies&&s.unit.occupants.length===1)
    }
    await page.evaluate(()=>{
      const {x,y,z,a}=walk.city.drive.car
      window.barriers=[-1.64,1.64].map(u=>walk.phys.outdoor.circle(x+u*Math.cos(a)-.48*Math.sin(a),z-u*Math.sin(a)-.48*Math.cos(a),.25,y,1.8))
    })
    await advance(.1);await tap('e');await advance(1.3)
    assert((await shot('blocked')).driving)
    await page.evaluate(()=>{
      for(const cell of walk.phys.outdoor.grid.cells.values())for(let i=cell.length-1;i>=0;i--)if(barriers.includes(cell[i]))cell.splice(i,1)
    })
    await advance(.1);await tap('e');await advance(.3)
    assert(Math.abs((await shot('open')).angle)>1.13)
    await advance(1.1)
    const parked=await shot('parked')
    assert(!parked.driving&&parked.bodies===1&&!parked.unit.held.length&&!parked.unit.occupants.length)
    assert.deepEqual(errors,[])
    }
    if(failures.length)throw new AggregateError(failures)
  }finally{await browser?.close();server.kill()}
})
