// From the game root after npm run build. Use a fresh directory outside source.
import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
const server=spawn(process.execPath,['tools/server.mjs'],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
})
let browser
try {
  const [buf]=await once(server.stdout,'data')
  const url=buf.toString().match(/http:.+\//)[0]+'?qa'
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true})
  const page=await browser.newPage({viewport:{width:880,height:540},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.UTC(2026,11,18,17),report:null}}))
  await page.goto(url)
  await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:90000})
  await page.evaluate(()=>walk.freeze())
  const results=[]
  async function step(frames,key){
    if(key)await page.keyboard.down(key)
    const state=await page.evaluate(n=>{
      const {p,site,life,chase,rooms,crowd,waterloo}=walk
      for(let i=0;i<n;i++)walk.update(1/60)
      walk.render()
      const {year,month,day,minute,sky}=waterloo.value
      const offer=life.offer(p,chase,rooms,site,crowd)
      return {year,month,day,minute,sky,x:p.x,z:p.z,offer:offer?.label??null,
        point:offer?.point?.label??null,motion:life.motion??null,
        angle:site.group.getObjectByName('Eby Farm spinner').rotation.y}
    },frames)
    if(key)await page.keyboard.up(key)
    return state
  }
  for(const [minute,sky] of [[720,'Clear'],[1080,'Clear'],[1080,'Snow']]){
    for(const [name,x,z,tx,tz,n] of [
      ['apron',840,336,847.7,335.27,244],
      ['barn',827,313,837.15,307.73,142],
      ['spinner',882.18,312.1,882.18,309.96,0]
    ]){
      await page.evaluate(async ({minute,sky,x,z,tx,tz})=>{
        walk.waterloo.set({minute,sky})
        await walk.go(x,z,Math.atan2(x-tx,z-tz),.21)
      },{minute,sky,x,z,tx,tz})
      const start=await step(1)
      assert.equal(start.minute,minute)
      assert.equal(start.sky,sky)
      if(name==='apron')await page.screenshot({path:resolve(out,'pin-'+minute+'-'+sky+'.jpg'),quality:90})
      const before=n?await step(n,'w'):start
      await page.screenshot({path:resolve(out,name+'-'+minute+'-'+sky+'.jpg'),quality:90})
      await page.keyboard.press('e')
      const after=await step(45)
      const row={name,start,before,after}
      if(name==='spinner'){
        row.away=await step(115,'s')
        await page.keyboard.press('e')
        row.wait=await step(45)
        row.back=await step(115,'w')
        await page.keyboard.press('e')
        row.again=await step(45)
      }
      results.push(row)
      console.log(name,minute,sky,before.x,before.z,before.offer,name==='spinner'?after.angle-before.angle:after.motion,row.back?.offer??'')
      writeFileSync(resolve(out,'replay.json'),JSON.stringify(results,null,2)+'\n')
    }
  }
  // Keep the same Snow evening, let the game's own route clock run.
  await page.evaluate(async ()=>{
    await walk.go(840,336,Math.atan2(-7.7,.73),.21)
    if(walk.p.elapsed>54.7)throw Error('Missed first pass')
    for(let i=0;i<3300&&walk.p.elapsed<54.7;i++)walk.update(1/60)
    if(walk.p.elapsed<54.7)throw Error('Player clock stalled')
  })
  const samplePair=()=>page.evaluate(()=>{
    const {p,crowd}=walk
    const who=crowd.selected.find(s=>s.route?.companionSeed===95)
    if(!who)throw Error('Walker absent')
    return {t:p.elapsed,x:p.x,z:p.z,person:[who.x,who.z],raw:[who.route.x,who.route.z],
      shift:Math.hypot(who.route.x-who.x,who.route.z-who.z),
      dog:crowd.dogs.visible.has(who.id)}
  })
  const encounter=[await samplePair()]
  const arrival=await step(244,'w')
  encounter.push(await samplePair())
  await page.screenshot({path:resolve(out,'crossing.jpg'),quality:90})
  assert.equal(arrival.offer,'Talk')
  await page.keyboard.press('e')
  await step(1)
  await page.screenshot({path:resolve(out,'talk.jpg'),quality:90})
  const dialog=await page.evaluate(()=>({open:walk.city.open,text:document.body.innerText.slice(-650)}))
  console.log(dialog)
  assert.ok(dialog.open)
  await page.getByText('What are you up to?',{exact:true}).click({timeout:5000})
  const answer=await page.evaluate(()=>document.body.innerText.slice(-450))
  assert.match(answer,/Taking the dog out/)
  await page.screenshot({path:resolve(out,'answer.jpg'),quality:90})
  await page.keyboard.press('Escape')
  const clear=await step(294)
  assert.ok(!await page.evaluate(()=>walk.city.open))
  encounter.push(await samplePair())
  assert.equal(clear.offer,null)
  assert.ok(encounter[1].dog)
  assert.ok(Math.hypot(encounter[2].person[0]-846.278,encounter[2].person[1]-336.153)>5)
  console.log('crossing',encounter,answer)
  writeFileSync(resolve(out,'crossing.json'),JSON.stringify({encounter,arrival,dialog,answer,clear},null,2)+'\n')
  assert.deepEqual(errors,[])
  for(const {name,before,after,away,wait,back,again} of results){
    assert.deepEqual([before.year,before.month,before.day],[2026,12,18])
    if(name==='spinner'){
      for(const [a,b] of [[before,after],[back,again]]){
        assert.equal(a.point,'Spin the roundabout')
        assert.equal(b.motion,'wave')
        assert.ok(Math.abs(b.angle-a.angle-1.51132)<.005)
      }
      assert.equal(away.point,null)
      assert.equal(wait.motion,null)
      assert.ok(wait.angle-away.angle>0 && wait.angle-away.angle<1)
    }else{
      const [x,z]=name==='apron'?[847.18,334.96]:[830.92,310.97]
      assert.ok(Math.hypot(before.x-x,before.z-z)<.15)
      assert.equal(before.point,null)
      assert.equal(after.motion,null)
    }
  }
} finally {
  try{await browser?.close()}finally{server.kill()}
}
