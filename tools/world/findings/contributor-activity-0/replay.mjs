// Historical baseline. Run from the project root after npm run build.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const out=process.argv[2], results=[], errors=[]
const server=spawn(process.execPath,['tools/server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const url=(await once(server.stdout,'data'))[0].toString().match(/http:.+\//)[0]+'?qa'
  const args=process.platform==='darwin'?['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']:[]
  browser=await chromium.launch({executablePath:chromium.executablePath(),args})
  const p=await browser.newPage({viewport:{width:960,height:600}})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>errors.push(String(e)))
  await p.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-06-25T16:30:00Z'),report:null,stale:false}}))
  await p.goto(url,{timeout:120000})
  await p.waitForSelector('body.ready',{timeout:120000})
  await p.evaluate(()=>walk.freeze())
  // The eight surveyed Tatham rings control for an unloaded parking model.
  const rings=await p.evaluate(()=>walk.site.parking.racks.R.filter(r=>Math.hypot(r.x-88.27,r.z-126.22)<10).length)
  console.log('Tatham rings within 10 m',rings)
  assert.equal(rings,8)
  const go=(...a)=>p.evaluate(a=>walk.go(...a),a)
  const quad=()=>go(46.24,44.16,.644,.19)
  const porter=()=>go(-5.611358565,66.047085498,.46342,.18)
  const choose=name=>p.getByRole('button',{name,exact:true}).click()
  const e=()=>p.keyboard.press('e')
  const advance=n=>p.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
  const move=async(key,n)=>{await p.keyboard.down(key);await advance(n);await p.keyboard.up(key);await advance(15)}
  async function check(tag,shot=false){
    const row=await p.evaluate(tag=>{
      const {x,y,z,blocked,inside}=walk.info(),{sky,rain,minute,year,month,day}=walk.waterloo.value
      const {cash,work,jobs,people}=walk.city.state.data
      const rackCount=Object.values(walk.site.parking.racks).flat().filter(r=>Math.hypot(r.x-6.55,r.z-73.58)<14).length
      const act=document.querySelector('#act')
      const prompt=act.hidden?'':act.innerText
      const relayed=people[100063]?.relayed??false
      const actors=walk.crowd.selected.filter(r=>r.id>=100000&&r.id<200000&&Math.hypot(x-r.x,z-r.z)<20).map(({id,action})=>[id,action]).sort()
      const panel=document.querySelector('#phonePanel')
      return {tag,x,y,z,blocked,inside,sky,rain,minute,year,month,day,cash,work,jobs,actors,rackCount,prompt,relayed,panel:panel.hidden?'':panel.innerText}
    },tag)
    console.log(JSON.stringify(row));results.push(row)
    if(out&&shot)await p.screenshot({path:out+'/'+row.sky+'-'+tag+'.jpg',quality:82})
    return row
  }
  for(const sky of ['Clear','Rain']){
    await p.evaluate(sky=>walk.waterloo.set({minute:750,sky}),sky)
    // Both routes approach from the north. Only W is held during each leg.
    await go(5.35,66,3.301713,.24)
    await move('w',192)
    const repair=await check('repair',true)
    assert.ok(Math.hypot(repair.x-6.55,repair.z-73.58)<2)
    assert.equal(repair.rackCount,0)
    assert.doesNotMatch(repair.prompt,/repair|pump|tune/i)
    await go(17.177,65.693,3.301713,.27)
    await move('w',480)
    await check('tables',true)
    await quad()
    await e()
    await choose('What are you up to?')
    const ask=await check('ask',true)
    assert.match(ask.panel,/phone died/)
    await choose('I’m heading that way')
    await choose('I can’t promise that')
    assert.equal((await check('refusal')).work,undefined)
    await porter()
    await move('w',780)
    assert.equal((await check('library',true)).inside,'Dana Porter Library')
  }
  for(const tag of ['repair','tables','ask','refusal','library']){
    const pair=results.filter(r=>r.tag===tag)
    assert.deepEqual(pair.map(r=>r.rain),[0,.86])
    const sample=r=>[r.x,r.z,r.blocked,r.actors,r.panel]
    for(const r of pair)assert.deepEqual([r.year,r.month,r.day,r.minute],[2026,6,25,750])
    assert.deepEqual(sample(pair[0]),sample(pair[1]))
    assert.equal(pair[0].blocked,false)
  }
  await quad()
  await e()
  for(const label of ['What are you up to?','I’m heading that way','I’ll pass it on'])await choose(label)
  const job=await check('promised')
  assert.equal(job.work.collected,false)
  await e()
  await choose('Leave')
  await porter()
  await move('w',780)
  assert.deepEqual((await check('interrupted')).work,job.work)
  await p.keyboard.press('p')
  await choose('Current job')
  assert.match((await check('phone',true)).panel,/Collect the message in person/)
  await p.keyboard.press('Escape')
  await quad()
  await e()
  await choose('Collect message')
  const got=await check('recovered')
  assert.equal(got.work.collected,true)
  assert.equal(got.cash,job.cash)
  await go(245.85,-244.05,-.51,.24)
  await advance(4)
  await e()
  await choose('Pass on message')
  // An acknowledgement can appear before the exchange becomes final.
  await advance(38)
  await choose('Leave')
  await advance(120)
  const early=await check('early')
  assert.equal(early.cash,got.cash)
  assert.equal(early.relayed,false)
  assert.deepEqual(early.work,got.work)
  await e()
  await choose('Pass on message')
  await advance(44)
  const heard=await check('heard',true)
  assert.match(heard.panel,/Arts Quad/)
  assert.equal(heard.cash,got.cash)
  await advance(70)
  const paid=await check('paid')
  assert.equal(paid.cash,got.cash+8)
  assert.equal(paid.work,undefined)
  assert.ok(paid.relayed)
  await quad()
  await e()
  await choose('What are you up to?')
  const thanks=await check('thanks',true)
  assert.match(thanks.panel,/Thanks for passing/)
  assert.equal(thanks.cash,paid.cash)
  assert.deepEqual(errors,[])
}finally{
  try{await browser?.close()}finally{server.kill()}
  if(out)writeFileSync(out+'/results.json',JSON.stringify({results,errors},null,2)+'\n')
}
