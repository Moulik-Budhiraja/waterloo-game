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

const n=process.argv[2]==='all'?0:Number(process.argv[2]),out=resolve(process.argv[3])
assert([0,1,2,3,4,5,6,7,8,9,10].includes(n))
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
        const l=walk.vehicleAudioLab
        await l.reset(pose)
        const s=await l.wait('ready'),u=s.unit
        return {alias:u.alias,y:s.y,leases:u.leases,trim:u.trim,engine:u.condition.engine,
          walls:s.walls,bodies:s.bodies,cash:s.cash,sky:walk.waterloo.value.sky,grounded:walk.p.grounded,
          traffic:walk.vehicleLab.trace()[0].traffic.length,views:{}}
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
    for(const [name,v] of Object.entries(results.poses)){
      assert(v.grounded&&v.walls===5&&v.bodies===1&&Math.abs(v.y-(name==='C'?7.380902:7.439004))<.01)
      assert.equal(v.alias,name==='C'?'252.57/-243.25/0':'257.45/-246.19/1')
      assert.deepEqual(v.leases,['0_-1','1_-1'])
    }

    const {checks}=await import('./checks.mjs')
    for(const number of n?[n]:[1,2,3,5,6,7,8,9,10,4]){
      await page.evaluate(p=>walk.vehicleLab.reset(p),[2,4,5,8,9,10].includes(number)?'A':'C')
      if(number===4||number===7||number===8){
        const {game}=await import('./game.mjs')
        await game(page,number,out)
      }
      if(number>=9)await (await import('./rush.mjs')).verify(page,number,out)
      else await checks(page,number,out)
    }
    await page.evaluate(()=>walk.vehicleLab.reset('A'))
    const advance=n=>page.evaluate(n=>walk.vehicleLab.advance(n),n)
    const tap=async key=>{await page.keyboard.down(key);await advance(.05);await page.keyboard.up(key);await advance(.05)}
    const record=async label=>{
      const v=await page.evaluate(()=>{
        const s=walk.vehicleLab.snapshot()
        return {cash:s.cash,engine:s.unit.condition.engine,driving:s.driving,speed:walk.city.drive.speed,
          device:!!walk.sound.engine,own:walk.vehicleAudioLab.trace().filter(v=>v.occupied)}
      })
      console.log(label,v)
      results.actions.push({label,...v})
      writeFileSync(resolve(out,'proof.json'),JSON.stringify(results,null,2))
      return v
    }
    const priorGrant=await page.evaluate(()=>walk.vehicleLab.snapshot().grants>0)
    if(!priorGrant){await tap('e');await tap('Escape')}
    assert.equal((await record(priorGrant?'parked':'cancel')).own.length,0)
    await advance(.2);await tap('e')
    if(!priorGrant){await advance(.1);await tap('1')}
    // The entry owner now moves the player to the grip before seating.
    for(let i=0;i<45;i++){
      if(await page.evaluate(()=>!!walk.city.drive.car&&!walk.city.passage?.active))break
      await advance(.1)
    }
    await advance(.1)
    const seated=await record('share')
    assert.equal(seated.cash,priorGrant?45:33)
    assert.equal(seated.own[0].q.hum,.08)
    await page.keyboard.down('w');await advance(.45)
    const moving=await record('drive')
    await page.keyboard.up('w');await advance(.15);await record('lift')
    assert(moving.speed>0&&moving.own[0].q.whine>0)
    assert(results.actions.every(v=>!v.device))
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
