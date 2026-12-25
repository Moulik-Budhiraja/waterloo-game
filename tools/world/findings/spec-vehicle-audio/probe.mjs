// Node 24, from the shared source root: node tools/world/findings/spec-vehicle-audio/probe.mjs OUT
// Uses vehicle-framework/check and transfer's fixtures. Only tyreLayer renders audio, offline.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {placements} from '../../../../src/things/vehicle-framework/index.ts'
import {shells} from '../../../../src/things/vehicle-framework/models.ts'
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
    await page.addInitScript({content:'window.wallNow=performance.now.bind(performance);('+prime.toString()+')('+JSON.stringify(c)+')'})
    console.log('Opening game');await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },undefined,{timeout:300000})
    console.log('Game ready');await page.evaluate(settle,c)
    const results={c,poses:{},actions:[]}
    for(const pose of ['C','A']){
      const data=results.poses[pose]=await page.evaluate(async pose=>{
        const l=walk.vehicleLab
        await l.reset(pose)
        const s=await l.wait('ready'),u=s.unit
        return {alias:u.alias,y:s.y,leases:u.leases,trim:u.trim,engine:u.condition.engine,
          walls:s.walls,bodies:s.bodies,cash:s.cash,sky:walk.waterloo.value.sky,grounded:walk.p.grounded,
          traffic:l.trace()[0].traffic.length,views:{}}
      },pose)
      for(const view of ['normal','wide']){
        const {jpg,calls,triangles}=await page.evaluate(view=>{
          const jpg=walk.vehicleLab.record(view),{calls,triangles}=walk.info()
          return {jpg,calls,triangles}
        },view)
        data.views[view]={calls,triangles}
        writeFileSync(resolve(out,pose+'-'+view+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
      }
      console.log(pose,data)
    }
    results.audio=await page.evaluate(async()=>{
      const cases=[{}, {pins:{wetness:1}}, {pins:{wetness:1,snowDepthM:.03}}, {slip:3}, {speed:0}]
      const {samples,read}=await walk.groundFeel.tyreLayer(cases.map(q=>({kind:'asphalt',speed:14,...q})))
      const rms=cases.map((_,i)=>Math.sqrt(samples.slice(i*48000+12000,(i+1)*48000)
        .reduce((s,x)=>s+x*x,0)/36000))
      const batches=[]
      for(let i=0;i<6;i++){
        const t=wallNow()
        let sum=0
        for(let j=0;j<10000;j++)sum+=walk.sound.field.sample(walk.p.x,walk.p.z,walk.chase.yaw,false).road
        batches.push({ms:wallNow()-t,sum})
      }
      return {read,rms,batches,samples:samples.length,device:!!walk.sound.engine}
    })
    console.log(results.audio)
    const capture=async(name,shot=false)=>{
      const state=await page.evaluate(()=>{
        const s=walk.vehicleLab.snapshot()
        return {t:s.time,cash:s.cash,driving:s.driving,engine:s.unit.condition.engine,
          angle:[...walk.cabins.doors.values()].find(d=>d.root.visible)?.hinge.rotation.y??0}
      })
      results.actions.push({name,...state})
      if(shot){
        const jpg=await page.evaluate(()=>walk.vehicleLab.record('normal'))
        writeFileSync(resolve(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
      }
    }
    const advance=n=>page.evaluate(n=>walk.vehicleLab.advance(n),n)
    const tap=async key=>{await page.keyboard.down(key);await advance(.05);await page.keyboard.up(key);await advance(.05)}
    await tap('e');await tap('Escape');await capture('cancel')
    await advance(.2);await tap('e');await advance(.1);await tap('1');await capture('driver',true)
    await advance(.3);await page.keyboard.down('e')
    for(let i=0;i<=29;i++){
      if(i)await advance(.05)
      if(i===1)await page.keyboard.up('e')
      await capture('exit'+String(i).padStart(2,'0'),true)
    }
    writeFileSync(resolve(out,'probe.json'),JSON.stringify(results,null,2))
    // Check the same exit edge with both landing probes blocked in the running scene.
    if(results.actions.at(-1).engine==='off'){
      await page.evaluate(()=>walk.vehicleLab.reset('A'))
      await tap('e')
      if(await page.evaluate(()=>walk.vehicleLab.snapshot().offer))await tap('1')
      await advance(.3)
      await page.evaluate(()=>{
        const {x,y,z,a}=walk.city.drive.car
        window.probeWalls=[-1.64,1.64].map(u=>walk.phys.outdoor.circle(
          x+u*Math.cos(a)-.48*Math.sin(a),z-u*Math.sin(a)-.48*Math.cos(a),.25,y,1.8))
      })
      await tap('e');await advance(1.4);await capture('blocked',true)
      await page.evaluate(()=>{
        for(const cell of walk.phys.outdoor.grid.cells.values()){
          for(let i=cell.length-1;i>=0;i--)if(probeWalls.includes(cell[i]))cell.splice(i,1)
        }
        delete window.probeWalls
      })
      await tap('e');await advance(1.4);await capture('retry',true)
      writeFileSync(resolve(out,'probe.json'),JSON.stringify(results,null,2))
    }
    results.glass=await page.evaluate(async()=>{
      const l=walk.vehicleLab
      await l.reset('A')
      const read=()=>{const c=l.snapshot().unit.condition;return [c.breaks,c.shapes.includes('glass-front-left')]}
      const before=read()
      l.at(0,'remove')
      const removed=read()
      l.at(.1,'repeat');l.advance(.1)
      return {before,removed,repeated:read()}
    })
    console.log(results.glass)
    console.log(results.actions.filter((_,i)=>i%5===1))
    writeFileSync(resolve(out,'probe.json'),JSON.stringify(results,null,2))
    assert.deepEqual(errors,[])
    assert.equal(results.audio.device,false)
    assert.equal(results.audio.samples,240000)
    assert.equal(results.actions[0].cash,45)
    assert.equal(results.actions[1].cash,33)
    assert.equal(results.actions[1].engine,'running')
    assert.equal(results.actions.find(q=>q.name==='exit29').engine,'off')
    assert.equal(results.actions.find(q=>q.name==='blocked').driving,true)
    assert.equal(results.actions.find(q=>q.name==='retry').driving,false)
    assert.deepEqual(results.glass,{before:[0,true],removed:[1,false],repeated:[1,false]})
  }finally{await browser?.close();server.kill()}
})
