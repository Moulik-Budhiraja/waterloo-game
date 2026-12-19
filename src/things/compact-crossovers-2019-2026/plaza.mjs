// Run with node plaza.mjs http://127.0.0.1:PORT/ against a local build.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const url=new URL(process.argv[2])
assert.ok(['localhost','127.0.0.1'].includes(url.hostname))
url.search='?qa'
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},timezoneId:'America/Toronto'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const clock=Date.parse('2026-10-06T16:00:00Z')
  await page.clock.setFixedTime(new Date(clock))
  await page.route('**/conditions',route=>route.fulfill({json:{clock}}))
  await page.goto(url.href)
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&
    getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
  const result=await page.evaluate(async()=>{
    const {motors,city,plan,p,site}=walk
    walk.freeze()
    walk.waterloo.set({minute:720,sky:'Clear'})
    await walk.go(257.13,-229.24,3.83,.20)
    const dist=c=>Math.hypot(c.x-p.x,c.z-p.z)
    const [car,next]=site.cars.filter(c=>c.parking).sort((a,b)=>dist(a)-dist(b))
    const key=car.parking.key
    city.state.data.keys=[key]
    const count=(batch,matrix)=>{
      let n=0
      for(let i=0;i<batch.count;i++){
        if(matrix.elements.every((v,j)=>Math.abs(batch.instanceMatrix.array[16*i+j]-v)<.0001))n++
      }
      return n
    }
    const generic=matrix=>motors.bins.reduce((n,b)=>n+count(b,matrix),0)
    const other=next.matrix.clone()
    const before=[generic(car.matrix),generic(other)]
    const fen=await walk.fen()
    const samples=[]
    for(let tick=0;tick<=480;tick++){
      if(tick)walk.update(1/120)
      if(tick===240&&await walk.fen()!==fen)throw Error('Duplicate request replaced the car')
      if(tick%120)continue
      walk.render()
      const gaps=[]
      fen.traverse(part=>{
        if(!part.name.startsWith('Contact_'))return
        const q=part.getWorldPosition(part.position.clone())
        gaps.push(Math.abs(q.y-plan.terrain.at(q.x,q.z)))
      })
      if(gaps.length!==4||gaps.some(g=>!(g<=.01)))throw Error('Tyre gaps '+gaps)
      samples.push([fen.visible,motors.group.children.filter(o=>o.name==='Fen').length,
        generic(car.matrix),count(motors.shade,car.matrix),generic(other),next.matrix.equals(other)])
    }
    return {key,before,samples,arm:walk.chase.arm}
  })
  assert.equal(result.key,'258.41/-228.21/1')
  assert.equal(result.arm,4.85)
  assert.deepEqual(result.before,[1,1])
  for(const sample of result.samples)assert.deepEqual(sample,[true,1,0,1,1,true])
  await page.keyboard.down('e')
  await page.evaluate(()=>{for(let i=0;i<6;i++)walk.update(1/120)})
  await page.keyboard.up('e')
  const seated=await page.evaluate(async()=>{
    for(let i=0;i<120;i++)walk.update(1/120)
    walk.render()
    const fen=await walk.fen()
    const actor=walk.cabins.group.children.find(o=>o.visible&&o.userData.resident===undefined)
    const origin=fen.worldToLocal(actor.getWorldPosition(actor.position.clone()))
    const seat=fen.getObjectByName('Seat_LFront').position
    return [walk.city.drive.car?.parking.key,fen.visible,Math.abs(origin.z-seat.z),Math.abs(origin.y+.461-seat.y)]
  })
  assert.equal(seated[0],result.key)
  assert.ok(seated[1]&&seated[2]<.02&&seated[3]<.02)
  assert.deepEqual(errors,[])
  console.log('Fen bay, repeat request, four contacts, neighbour, shadow and driver seat passed')
}finally{
  await browser.close()
}
