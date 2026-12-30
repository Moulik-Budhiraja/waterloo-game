// Run from source with node tools/things/sun-moon-ephemeris/check.mjs 2 ../proof-two (or 1 ../proof-one)
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {horizons,verify} from './cases.mjs'
import {lighting,survey,pins,boundaries} from './live.mjs'

const milestone=Number(process.argv[2])
assert([1,2].includes(milestone))
const out=resolve(process.argv[3]),epoch=Date.parse('2026-06-21T17:24Z')
mkdirSync(out,{recursive:true})
const E={x:165.0124,y:6.002,z:-371.311}
const save=(name,value)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(value,null,2))
const rows=horizons()

async function restart({E,epoch}){
  const q=walk.ephemerisQA,live=q.service()
  const before=live.current(),first=q.publish(E,epoch),old=q.service()
  if(old===live||old.current()!==first)throw Error('Fixture isolation')
  let failed=false
  try{await q.restart(true)}catch(error){failed=String(error).includes('Injected ephemeris setup failure')}
  q.stop();q.stop()
  if(!failed||q.service()!==live||before!==live.current())throw Error('Failed rollback')
  let stale=false
  try{old.current()}catch(error){stale=error.name==='AbortError'}
  if(!stale)throw Error('Stale publication')
  await q.restart(false)
  const after=q.publish(E,epoch)
  if(JSON.stringify(first)!==JSON.stringify(after)||q.service().current()!==after)throw Error('Restart')
  q.stop()
  return {first,after,stale,failed}
}

function timed({E,epoch}){
  const w=walk,q=w.ephemerisQA,clock=w.clockQA.live(),s=q.service(),r=s.current()
  if(JSON.stringify(r)!==JSON.stringify(s.at(E,epoch)))throw Error('Wrong live reading')
  const original=clock.now(),trace=w.things.trace().length
  const counts={draws:0,writes:0,requests:0}
  const restore=[]
  function watch(obj,name,key){
    const fn=obj[name]
    obj[name]=function(...args){counts[key]++;return fn.apply(this,args)}
    restore.push(()=>{obj[name]=fn})
  }
  const ms=[],stats=[]
  let sum=0
  try{
    watch(w.renderer,'render','draws')
    for(const name of ['setItem','removeItem','clear'])watch(Storage.prototype,name,'writes')
    watch(window,'fetch','requests')
    watch(XMLHttpRequest.prototype,'send','requests')
    for(let i=0;i<6;i++){
      const before=q.stats(),start=performance.now()
      for(let j=0;j<100000;j++){
        const value=s.current()
        sum+=value.sun[1]+value.moonDirection[1]+value.moonPhase
      }
      ms.push(performance.now()-start)
      const after=q.stats()
      if(before.evaluations!==after.evaluations||before.searches!==after.searches)throw Error('Repeated calculation')
      stats.push({before,after})
    }
    const d=s.day(E,r.date),first=q.stats()
    if(s.day(E,r.date)!==d||first.searches!==q.stats().searches)throw Error('Repeated search')
    if(original!==clock.now()||trace!==w.things.trace().length||s.current()!==r)throw Error('Advanced while frozen')
    return {ms,median:ms.slice(1).sort((a,b)=>a-b)[2],stats,counts,sum,day:d}
  }finally{for(const undo of restore.reverse())undo();q.stop()}
}

async function controls(page){
  const read=()=>page.evaluate(()=>{
    const w=walk,c=w.clockQA.live(),t=w.waterloo.projection(),s=w.ephemerisQA.service()
    const {x,y,z}=w.p
    const a=s.at({x,y,z},t)
    if(JSON.stringify(s.current())!==JSON.stringify(a))throw Error('Preview not published')
    return {instant:c.now().instant,t,sky:w.waterloo.value.sky,position:a,sunset:w.ephemerisQA.effective({x,y,z}).sunset}
  })
  await page.evaluate(()=>walk.clockQA.unpin())
  const start=await read()
  await page.keyboard.press('m')
  await page.locator('#conditions').click()
  await page.locator('#dusk').click()
  const dusk=await read()
  assert.equal(dusk.instant,start.instant)
  assert.equal(dusk.t,Date.parse('2026-06-21T04:00Z')+Math.round(start.sunset)*60000)
  assert.notDeepEqual(start.position.sun,dusk.position.sun)
  const skies=[]
  for(const i of [1,2,3,4,5,0]){
    await page.locator('#skies button').nth(i).click()
    const r=await read()
    assert.deepEqual(r.position,dusk.position)
    skies.push(r.sky)
  }
  assert.equal(new Set(skies).size,6)
  await page.locator('#autoClock').click()
  await page.locator('#resume').click()
  const restored=await read()
  assert.deepEqual(restored,start)
  return {start,dusk,skies,restored}
}

function interrupted(){
  const w=walk,c=w.clockQA.live(),s=w.ephemerisQA.service(),start=c.now().instant
  const p={x:w.p.x,z:w.p.z},request={owner:'orbit-test',reason:'wait',id:'1',untilMs:start+120000}
  const remove=c.registerSchedule('orbit-test','stop',{once:[{id:'break',instant:start+60000,kind:'interrupt'}]})
  try{
    const preview=c.preview(request)
    if(preview.status!=='interrupted'||c.now().instant!==start)throw Error('Preview changed cursor')
    const first=c.skip(request)
    const atStop=s.at(p)
    if(first.status!=='interrupted'||atStop.instant!==start+60000||s.current().instant!==atStop.instant)
      throw Error('Did not stop at interruption')
    const finish=c.skip({...request,id:'2'})
    const final=s.at(p)
    if(finish.status!=='complete'||final.instant!==request.untilMs||s.current().instant!==final.instant)
      throw Error('Recovery failed')
    return {start,atStop,final}
  }finally{remove()}
}

async function check(page,url,n){
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(t=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    Date.now=()=>t
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
  },epoch)
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk?.things.ready&&walk.ephemerisQA&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0'
  },null,{timeout:120000})
  const pose=await page.evaluate(async({E,epoch})=>{
    await document.fonts.ready
    const w=walk,c=w.chase.camera
    w.clockQA.live()
    await w.go(E.x,E.z,1.4,.16)
    w.clockQA.pin(epoch,'Clear')
    c.fov=56;c.updateProjectionMatrix()
    w.update(0,true);w.render()
    return {info:w.info(),eye:c.position.toArray(),local:w.waterloo.value}
  },{E,epoch})
  await page.waitForFunction(t=>walk.environmentQA.current().instant===t,epoch)
  const {x,y,z,blocked,wet,inside,yaw,pitch}=pose.info
  assert(!blocked&&!wet&&!inside&&Math.hypot(x-E.x,y-E.y,z-E.z)<.001&&Math.abs(yaw-1.4)<.001&&Math.abs(pitch-.16)<.001,JSON.stringify(pose))
  assert.equal(pose.local.sky,'Clear')
  const data=n===9?await page.evaluate(timed,{E,epoch}):n<=5?await page.evaluate(verify,{n,rows}):{}
  if(n===9){
    assert(data.sum>0&&data.median<=10&&data.stats.length===6,JSON.stringify(data))
    assert.deepEqual(data.counts,{draws:0,requests:0,writes:0})
  }else if(n<=5)assert(data.assertions>100)
  if(n===5)data.restart=await page.evaluate(restart,{E,epoch})
  if(n===1||n===7){
    const tiles=JSON.parse(readFileSync('public/assets/campus.json','utf8')).tiles
    const points=[[E.x,E.z],[161.84,0],[4207.84,2222.2],[170.55,123.83],[4.299163,-336.341224],
      [1585.2228,683.3265],[4012.272544,2026.768621],...tiles.map(k=>k.split('_').map(i=>Number(i)*256+128))]
    if(n===7)Object.assign(data,await page.evaluate(survey,{points,epoch}))
    else{
      data.survey=await page.evaluate(({points,epoch})=>points.map(([x,z])=>walk.ephemerisQA.service().at({x,z},epoch)),{points,epoch})
      for(const key of ['sun','moonDirection'])assert.equal(new Set(data.survey.map(r=>r[key].join(','))).size,points.length)
    }
    console.log('Distinct sun and moon directions',points.length)
  }
  if(n===8)Object.assign(data,await page.evaluate(pins,{E,epoch}))
  const snap=async label=>{
    const bytes=await page.screenshot({path:resolve(out,n+'-'+label+'.jpg'),quality:90})
    assert(bytes.length>10000)
  }
  async function pair(label){
    await snap(label+'normal')
    pose.wide=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera
      window.savedCamera=c.clone()
      c.fov=76;c.position.set(169.0124,9.002,-373.311);c.lookAt(165.0124,7.002,-371.311)
      c.updateProjectionMatrix();c.updateMatrixWorld()
      w.render()
      return {eye:c.position.toArray(),info:w.info()}
    })
    await snap(label+'wide')
    await page.evaluate(()=>{
      const c=walk.chase.camera
      c.copy(window.savedCamera);delete window.savedCamera
      c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
    })
  }
  if(n===6){
    data.seasons=[]
    for(const [index,t] of [epoch,Date.parse('2026-12-21T17:20Z'),Date.parse('2026-12-21T22:30Z')].entries()){
      if(index)await page.evaluate(t=>{
        walk.clockQA.pin(t,'Clear');walk.update(0,true);walk.render()
      },t)
      await page.waitForFunction(t=>walk.environmentQA.current().instant===t,t)
      const physical=await page.evaluate(lighting,{E,t,index})
      await pair(['J-','W-','N-'][index])
      const costs=await page.evaluate(()=>{
        const w=walk,c=w.chase.camera,saved=c.clone()
        const draw=()=>{
          w.render()
          const {calls,triangles}=w.info()
          return {calls,triangles,textures:w.renderer.info.memory.textures}
        }
        c.fov=76;c.position.set(169.0124,9.002,-373.311);c.lookAt(165.0124,7.002,-371.311)
        c.updateProjectionMatrix();c.updateMatrixWorld()
        const wide=[draw(),draw()]
        c.copy(saved);c.updateProjectionMatrix();c.updateMatrixWorld()
        return {wide,normal:[draw(),draw()]}
      })
      for(const [a,b] of Object.values(costs)){
        assert(a.calls>0&&a.triangles>0&&a.textures>0)
        assert.deepEqual(a,b)
      }
      assert.deepEqual(await page.evaluate(lighting,{E,t,index}),physical)
      data.seasons.push({physical,costs})
    }
    data.assertions=data.seasons.reduce((sum,r)=>sum+r.physical.assertions,0)
  }else await pair('')
  if(n===4||n===8)data.controls=await controls(page)
  if(n===5||n===8){
    data.interruption=await page.evaluate(interrupted)
    // Walk away after recovery, then compare both sites at the same instant.
    await page.keyboard.down('w')
    try{
      data.walk=await page.evaluate(E=>{
        const w=walk,s=w.ephemerisQA.service()
        for(let i=0;i<15;i++)w.update(1/30)
        const {x,y,z}=w.p,t=w.waterloo.projection()
        return {x,y,z,t,here:s.at({x,y,z},t),there:s.at(E,t),current:s.current()}
      },E)
    }finally{await page.keyboard.up('w')}
    const {x,z,t,here,there,current}=data.walk
    assert(Math.hypot(x-E.x,z-E.z)>.1)
    assert.equal(current.instant,t)
    assert.deepEqual(current,here)
    assert.equal(t,data.interruption.final.instant+500)
    assert.notDeepEqual(here.sun,there.sun)
    assert.notDeepEqual(here.moonDirection,there.moonDirection)
    assert.equal(here.moonPhase,there.moonPhase)
    if(n===8)data.boundaries=await page.evaluate(boundaries)
  }
  if(n>=6&&n<=8)assert(data.assertions>50)
  assert.deepEqual(errors,[])
  save('check-'+n,{pose,data})
  console.log('Check',n,data.assertions??data.median,n===9?'ms per 100000':'assertions')
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const n of milestone===1?[1,2,3,4,5,9]:[6,7,8,9]){
      const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
      try{await check(await context.newPage(),url,n)}finally{await context.close()}
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
