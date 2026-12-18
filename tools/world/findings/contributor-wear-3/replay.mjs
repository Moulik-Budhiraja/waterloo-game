// Node 24 from repository root after npm run build. Write evidence outside source.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {circuit,control} from './route.mjs'
import {fountain} from '../../../../src/park-lake-plan.ts'

const out=resolve(process.argv[2])
const server=spawn(process.execPath,['tools/server.mjs'],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
})
let browser
try{
  const [ready]=await once(server.stdout,'data')
  const url=ready.toString().match(/http:.+\//)[0]+'?qa'
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true})
  const page=await browser.newPage({viewport:{width:960,height:600}})
  const errors=[],tracks={}
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.UTC(2025,6,15,16),report:null}}))
  await page.goto(url)
  await page.waitForSelector('body.ready',{timeout:90000})
  await page.evaluate(()=>walk.freeze())
  const setup=(p,yaw,sky,pitch=.27)=>page.evaluate(async({p,yaw,pitch,sky})=>{
    walk.waterloo.set({minute:720,sky})
    await walk.go(...p,yaw,pitch)
    walk.render()
    return walk.waterloo.value.sky
  },{p,yaw,pitch,sky})
  const capture=name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:93})
  const step=n=>page.evaluate(n=>{
    let blocked=0,water=0,travel=0
    for(let i=0;i<n;i++){
      const a=walk.p.x,b=walk.p.z
      walk.update(1/60)
      const {x,y,z}=walk.p
      travel+=Math.hypot(x-a,z-b)
      if(walk.phys.wet(x,z))water++
      if(walk.phys.blocked(x,y+.14,z,.299,1.56))blocked++
    }
    const {x,y,z}=walk.p
    return {x,y,z,travel,water,blocked}
  },n)
  const heading=([x,z],[a,b])=>Math.atan2(x-a,z-b)
  for(const [name,route,sky='Clear'] of [
    ['forward',circuit],['reverse',circuit.toReversed()],['east',control],
    ['west',control.toReversed()],['rain',circuit,'Rain']
  ]){
    const log=tracks[name]=[]
    assert.equal(await setup(route[0],heading(route[0],route[1]),sky),sky)
    for(let i=1;i<route.length;i++){
      const start=await page.evaluate(()=>[walk.p.x,walk.p.z]),end=route[i]
      const ref=name==='rain'?tracks.forward[i-1]:null
      const yaw=ref?.yaw??heading(start,end)
      const ticks=ref?.ticks??Math.round((Math.hypot(start[0]-end[0],start[1]-end[1])+.054)*60/1.93)
      await page.evaluate(yaw=>walk.chase.yaw=yaw,yaw)
      await page.keyboard.down('w')
      const hold=await step(ticks)
      await page.keyboard.up('w')
      const stop=await step(18)
      const error=Math.hypot(stop.x-end[0],stop.z-end[1])
      log.push({end,yaw,ticks,hold,stop,error})
      if(i===1||i===16||i===24||i===33){
        await page.evaluate(()=>walk.render())
        await capture(name+'-'+i)
      }
    }
    writeFileSync(resolve(out,'tracks.json'),JSON.stringify(tracks,null,2))
    console.log(name,'metres',log.reduce((s,q)=>s+q.hold.travel+q.stop.travel,0),
      'max waypoint error',Math.max(...log.map(q=>q.error)))
  }
  for(const [key,a,b] of [
    ['east-grate',[13,22.7],[9.09,20.02]],['west-grate',[-15,21.6],[-11.41,20.02]],
    ['join',[-11.5,24],[-6.85,24.26]],['crossing',[34,1.6],[40,3]],['wear',[-31,-3],[-15,-4]]
  ]){
    for(const sky of ['Clear','Rain']){
      await setup(fountain(...a),heading(fountain(...a),fountain(...b)),sky,.48)
      await capture(key+'-'+sky)
    }
  }
  for(const row of Object.values(tracks).flat()){
    assert.ok(row.error<.25,JSON.stringify(row))
    for(const phase of [row.hold,row.stop])assert.equal(phase.blocked+phase.water,0)
  }
  assert.deepEqual(tracks.rain,tracks.forward)
  assert.deepEqual(errors,[])
}finally{
  await browser?.close()
  server.kill()
}
