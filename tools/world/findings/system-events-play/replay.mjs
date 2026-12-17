// From source, run after npm run build. QA changes only the clock and starting poses.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['tools/server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'}})
let browser
try{
  const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  for(const mode of ['keyboard','touch','courier']){
    const phone=mode!=='keyboard'
    const page=await browser.newPage({viewport:phone?{width:430,height:820}:{width:1320,height:840},isMobile:phone,hasTouch:phone})
    page.on('pageerror',e=>console.error(e))
    let day=18
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.UTC(2026,5,day,16),report:null}}))
    await page.addInitScript(()=>localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'})))
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(()=>walk.freeze())
    const go=(...pose)=>page.evaluate(p=>walk.go(...p),pose)
    const time=minute=>page.evaluate(minute=>{walk.waterloo.set({sky:'Clear',minute});walk.update(0,true);walk.render()},minute)
    const state=()=>page.evaluate(()=>walk.city.state.data.picnic)
    async function press(key='e'){
      if(phone)await page.locator(key==='e'?'#act':'#phonePanel div button:nth-child('+key+')').tap({timeout:3500})
      else await page.keyboard.press(key)
      await page.evaluate(()=>{walk.update(0,true);walk.render()})
      console.log(key,await page.evaluate(()=>[document.querySelector('#act').innerText,walk.city.open&&walk.city.panel.innerText,walk.city.message]))
    }
    const shot=name=>page.screenshot({path:'../'+name+'.jpg',quality:91})
    async function walkToBin(reverse=false){
      await page.keyboard.down('w')
      try{
        await page.evaluate(reverse=>{
          const path=[[1151.414,344.771],[1148.6,343.7],[1146.5,342.94],[1143.1,342.94]]
          if(reverse)path.reverse()
          for(const [x,z] of path.slice(1)){
            const {p,chase}=walk
            for(let i=0;i<140&&Math.hypot(x-p.x,z-p.z)>.16;i++){
              chase.yaw=Math.atan2(p.x-x,p.z-z)
              walk.update(1/30)
            }
            if(Math.hypot(x-p.x,z-p.z)>.25)throw Error('Blocked at '+[p.x,p.z])
          }
        },reverse)
      }finally{await page.keyboard.up('w')}
      await page.evaluate(reverse=>{
        for(let i=0;i<15;i++)walk.update(1/60)
        walk.chase.place(reverse?0:Math.PI/2,.31)
        walk.update(0,true);walk.render()
      },reverse)
    }
    const entrance=()=>go(1151.414,344.771,0,.15)
    await time(1050);await entrance()
    if(mode==='courier'){
      await page.evaluate(()=>{
        walk.freeze()
        if(!walk.city.state.order({id:9804,x:20,z:30,place:'Campus'}))throw Error('Order rejected')
      })
      await press();await press('1')
      assert.equal((await state()).helper,'Dana')
      assert.equal(await page.evaluate(()=>walk.city.state.data.work.customer.id),9804)
      await time(1080);await press()
      assert.equal((await state()).present.length,4)
      await page.close()
      continue
    }
    await shot(phone?'touch':'start')
    await press()
    if(phone){
      await press('2')
      await time(1080)
      assert.equal((await state()).pads,'Dana')
      await press()
      assert.equal((await state()).present.length,5)
      await shot('phone')
      await page.evaluate(()=>{walk.waterloo.set({minute:1100,sky:'Rain'});walk.update(0,true)})
      assert.equal((await state()).permit,'confirmed')
      await page.evaluate(()=>{
        const time=Date.UTC(2026,5,18,16)
        walk.waterloo.report={time,code:95,wind:27,rate:5,cloud:100,celsius:19,direction:240,source:'Open-Meteo'}
        walk.waterloo.set({minute:1101});walk.update(0,true)
      })
      assert.equal((await state()).permit,'cancelled')
      assert.equal((await state()).music,0)
      assert.equal((await state()).loose,4)
      await page.close()
      continue
    }
    await press('1');await press('1')
    await press()
    assert.equal((await state()).pads,'player')
    await walkToBin();await press()
    assert.equal((await state()).liner,'')
    await walkToBin(true);await press()
    assert.equal((await state()).liner,'player')
    await time(1080);await press()
    assert.equal((await state()).present.length,5)
    await go(1151.414,341.95,0,.62);await shot('close')
    await page.evaluate(()=>walk.chase.zoom(-600))
    await go(1149.97,341.62,-.73,.33);await shot('angle')
    await go(1152.91,341.52,.88,.31);await shot('art')
    await page.evaluate(()=>walk.chase.zoom(538))
    await go(1147,345.5,-.55,.25);await shot('wide')
    await go(1152,332,3.14,.2);await shot('reverse')
    await entrance();await time(1140);await press();await press('1')
    assert.equal((await state()).music,1)
    await time(1200);await press()
    await page.evaluate(()=>{walk.chase.place(.2,1.12);walk.update(0,true);walk.render()})
    await shot('papers')
    for(let i=0;i<3;i++)await press()
    assert.equal((await state()).bag,3)
    await page.evaluate(()=>{walk.chase.place(.82,.34);walk.update(0,true);walk.render()})
    await shot('bag')
    await walkToBin()
    await page.evaluate(()=>{walk.chase.place(-1.57,.3);walk.update(0,true)})
    await press()
    assert.equal((await state()).bin,0)
    await page.evaluate(()=>{walk.chase.place(1.57,.57);walk.update(0,true);walk.render()})
    await shot('bin');await press()
    assert.equal((await state()).bin,3)
    await time(1230);await entrance()
    assert.equal((await state()).loose,1)
    // Set the train's starting timetable position, then use the live door, track and passenger physics.
    await page.evaluate(async()=>{
      const {transit,go,update}=walk
      const t=transit.trains.find(t=>!t.path.south)
      t.time=t.schedule.runs[0].end+4
      update(0,true)
      await go(598.764,112.449,t.poses[1].a,.159)
    })
    await shot('platform')
    await page.keyboard.down('w')
    await page.evaluate(()=>{for(let n=0;n<46;n++)walk.update(1/45)})
    await page.keyboard.up('w')
    assert.ok((await state()).train>=0,'boarding missed')
    await page.evaluate(()=>{
      const {transit,p,chase,phys}=walk
      const train=transit.trains[walk.city.state.data.picnic.train]
      for(let n=0;n<4521;n++){
        p.tick(1/45,{right:0,forward:0,run:false,jump:false},chase.yaw,phys)
        phys.vehicles.grid.cells.clear()
        train.step(1/45,p,chase,phys.vehicles)
        if(!train.boarded)throw Error('Lost train')
      }
      if(train.state.at!==0)throw Error('Missed UW')
      chase.place(train.poses[1].a,.159)
      walk.update(0,true)
    })
    await page.keyboard.down('s')
    await page.evaluate(()=>{for(let i=0;i<51;i++)walk.update(1/45)})
    await page.keyboard.up('s')
    await page.evaluate(()=>{walk.update(0,true);walk.render()})
    await shot('campus')
    console.log(await state(),await page.evaluate(()=>[walk.p.x,walk.p.z]))
    assert.equal((await state()).trip,'arrived')
    await entrance()
    day++
    await page.evaluate(async()=>{await walk.waterloo.refresh()})
    await time(540);await press()
    await go(1143.1,342.94,1.57);await press()
    await entrance();await press()
    console.log(await state())
    assert.equal((await state()).checked,true)
    assert.equal((await state()).bin,4)
    await page.close()
  }
}finally{await browser?.close();server.kill()}
