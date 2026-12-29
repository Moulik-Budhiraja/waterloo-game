import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {cpus,totalmem,platform,loadavg} from 'node:os'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {chrome} from '../capture-harness/chrome.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {json} from './evidence.mjs'

const near=(v,x)=>Number.isFinite(v)&&Math.abs(v-x)<=.001
const rank=(values,n)=>values.toSorted((a,b)=>a-b)[n-1]
const trials=(values,n)=>values?.length===n&&values.every(x=>Number.isFinite(x)&&x>=0)
function walkingProfile({cost,samples,rates},distance){
  const {managed,legacy}=samples
  if(!trials(managed,21)||!trials(legacy,21))throw Error('Expected 21 walking pairs')
  const delta=managed.map((v,i)=>v-legacy[i])
  const paired=rank(delta,20)/120,batches=(rank(managed,20)-rank(legacy,20))/120
  const timing=cost.managed.steps===2520&&cost.legacy.steps===2520&&near(cost.managed.distance,distance)&&
    cost.managed.p95===rank(managed,20)&&cost.legacy.p95===rank(legacy,20)&&cost.paired.p95===paired&&
    paired<=.25&&batches<=.25
  const decisions=[30,60,120,144].every(hz=>{
    const r=rates[hz]
    return r?.step===120&&r.release===90&&near(r.distance,distance)&&near(r.speed,0)&&
      r.stop>=113&&r.stop<=115&&r.launches===0
  })
  return {ok:timing&&decisions,paired,batches,limit:.25,unit:'ms/solve',timing,decisions}
}

export function walkingGrade(sample){
  // The course pins the original 1.93 m/s controller. Exercise the live
  // 1.4 m/s gait at every rate too, under exactly the same timing budget.
  const reference=walkingProfile(sample,1.351)
  const live=walkingProfile(sample.live,.98)
  const {views}=sample
  const pixels=['F-player','F-wide','A-player','A-wide'].every(id=>{
    const v=views[id]
    return v?.w===640&&v.h===400&&v.lit>10000&&v.max<=1&&v.control===0&&v.events===0&&
      v.reduced.length===3&&v.reduced.every((x,i)=>x>0&&v.disabled[i]===x)
  })
  return {...reference,live,pixels,ok:reference.ok&&live.ok&&pixels}
}
export function physicsGrade(data,arm){
  const read=k=>data[arm+'-'+k]
  const empty=read('empty'),grid=read('grid'),fall=read('one-fall'),fatal=read('fatal')
  for(const q of [empty,grid])if(!trials(q?.batches,20)||rank(q.batches,19)!==q.p95)throw Error('Missing physics batches')
  const increase=grid.p95-empty.p95,single=fall.p95-empty.p95
  const budget=increase<=3&&single<=3&&empty.count===0&&grid.count===76&&
    [empty,grid].every(q=>q.tick===1260&&q.faults===0)&&fall.increase===single
  if(!fatal||!Number.isFinite(fall.p95))throw Error('Missing owner observation')
  const sleeping=fatal.fatal===true&&fatal.incidents===1&&fatal.faults===0&&fatal.tick===3600&&fatal.parts===15&&fatal.asleep===15
  const plants=[read('plants-false'),read('plants-true')]
  const fit=plants.every(list=>list?.length===4&&new Set(list.map(p=>p.name)).size===4&&
    list.every(p=>p.part&&Number.isFinite(p.gap)&&Math.abs(p.gap)<=.005))
  const repeat=read('walking-repeat')
  const missing=['plants-false','plants-true','walking-repeat'].filter(k=>!read(k))
  const walking=!!repeat&&repeat.paired.p95<=.25&&(repeat.managed.p95-repeat.legacy.p95)/120<=.25
  return {ok:budget&&sleeping&&fit&&walking,budget,grid:increase,fall:single,unit:'ms/update',limit:3,
    sleeping,fatal,fit,plants,limitMetres:.005,walking,repeat,missing}
}
function host(){
  const query=(cmd,...args)=>{try{return execFileSync(cmd,args,{encoding:'utf8'}).trim()}catch{return 'unavailable'}}
  return {device:cpus()[0].model,platform:platform(),bytes:totalmem(),load:loadavg(),
    power:query('pmset','-g','batt').split('\n')[0],memory:query('memory_pressure','-Q').split('\n').at(-1),
    workload:query('ps','-Ao','comm=').split('\n').filter(s=>/Google Chrome Helper|node$/.test(s)).length}
}
export async function walking(root,out){
  const c={when:'2026-06-16T12:00:00-04:00',seed:138,sky:'Clear',viewport:[640,400],device:'desktop',pose:[588.2,172.3,0,.18],
    fixtures:{'player-activity-state':{isolate:true},'environment-state':{global:{wind:[0,0]}}},
    wait:['game','fonts','pose','terrain','player-activity-state/ready','environment-state/published','wind-field/published']}
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser,page,error,timer
  const gate=job=>Promise.race([job,new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('Stalled controller check')),90000)
  })]).finally(()=>clearTimeout(timer))
  try{
    const [line]=await gate(once(server.stdout,'data'))
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({...chrome(),headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    page=await browser.newPage({viewport:{width:640,height:400},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    page.on('pageerror',e=>{error??=e})
    page.setDefaultTimeout(90000)
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript({content:'window.wallClock=performance.now.bind(performance);('+prime+')('+JSON.stringify(c)+')'})
    await page.goto(url)
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const start=await gate(page.evaluate(settle,c))
    const device=host()
    async function trial(reference){
      await gate(page.evaluate(pin=>walk.controllerTest.legacyGaits(pin),reference))
      const {cost,samples}=await gate(page.evaluate(async()=>{
        const lab=walk.controllerTest
        await lab.reset('F')
        const readings=new Float64Array(88)
        let i=0
        // One warm pair then 21 pairs. The owner brackets only its 120 solves.
        const cost=lab.measure(()=>readings[i++]=wallClock())
        if(i!==88)throw Error('Unexpected owner clock protocol')
        const legacy=[],managed=[]
        for(let j=4;j<i;j+=4){legacy.push(readings[j+1]-readings[j]);managed.push(readings[j+3]-readings[j+2])}
        return {cost,samples:{legacy,managed}}
      }))
      const rates={}
      for(const hz of [30,60,120,144]){
        await gate(page.evaluate(()=>walk.controllerTest.reset('F')))
        await page.keyboard.down('w')
        const release=await gate(page.evaluate(hz=>{walk.bodyLab.advance(.75,hz);return walk.bodyLab.tick},hz))
        await page.keyboard.up('w')
        rates[hz]={release,...await gate(page.evaluate(hz=>{
          const {bodyLab:l,controllerTest:q,p}=walk
          l.advance(.25,hz)
          const events=q.trace()
          return {step:q.read().step,distance:l.origin[2]-p.z,speed:p.speed,
            stop:events.find(e=>e.kind==='motion'&&e.after.step>90&&!e.after.speed)?.after.step,
            launches:events.filter(e=>e.kind==='launch').length}
        },hz))}
      }
      return {cost,samples,rates}
    }
    const {cost,samples,rates}=await trial(true)
    const live=await trial(false)
    const views={}
    for(const place of ['F','A']){
      await gate(page.evaluate(async place=>{await walk.controllerTest.reset(place);await __take.drain();walk.render()},place))
      for(const eye of ['player','wide']){
        const key=place+'-'+eye
        const {image,stats}=await gate(page.evaluate(wide=>({
          image:walk.controllerTest.record(wide),stats:walk.controllerTest.compare(wide)
        }),eye==='wide'))
        writeFileSync(join(out,key+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
        views[key]=stats
      }
    }
    if(error)throw error
    const result={device,start,cost,samples,rates,live,views,detail:['courtDetail.full','ground.full']}
    result.grade=walkingGrade(result)
    writeFileSync(join(out,'walking.json'),JSON.stringify(result,null,2))
    return result
  }finally{
    try{
      await page?.evaluate(()=>{walk.controls.clear();walk.controllerTest.clear();window.capture?.dispose()}).catch(()=>{})
      await browser?.close()
    }finally{
      if(server.exitCode===null&&!server.signalCode){const done=once(server,'exit');server.kill();await done}
    }
  }
}

// Keep the two owner runs in different processes. Both consume the exact
// private build being verified, including when the release stage is not dist.
export async function physics(root,out,arm){
  const dir=join(out,arm)
  const child=spawn(process.execPath,['--input-type=module','-e',`
    import {withStagedViews} from './tools/build.mjs'
    const root=process.argv.pop()
    await withStagedViews(root,()=>import('./tools/things/player-controller/check.mjs'))
  `,'tools/things/player-controller/check.mjs','3',dir,'--metrics','--physics','--'+arm,root],{stdio:'inherit'})
  const [code]=await once(child,'exit')
  if(code!==0&&code!==1)throw Error('Interrupted controller physics run '+arm)
  const data=json(join(dir,'checks.json')),grade=physicsGrade(data,arm)
  // The owner writes the fatal result before asserting it. Retain that
  // measured failure and the absent downstream rows. An unrelated crash,
  // cancellation or error writing the file still invalidates the run.
  if(code){
    const {fatal}=grade
    if(fatal.tick!==3600||fatal.parts!==15||fatal.incidents===1&&fatal.fatal||grade.missing.length!==3)
      throw Error('Incomplete controller physics run '+arm)
  }
  return {...grade,ownerExit:code}
}
