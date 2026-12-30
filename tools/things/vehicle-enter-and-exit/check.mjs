import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'

const binding=/^binding-[0-3]$/.test(process.argv[3])?process.argv[3]:undefined
const out=resolve(process.argv[2])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const when='2026-06-16T12:00:00-04:00'
const c={when,seed:317,sky:'Clear',viewport:[960,600],device:'desktop',pose:[255.994428,-245.41275,-1.08041905,.18],wait:[]}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--disable-gpu-watchdog','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({hasTouch:['touch','rearTouch'].includes(process.argv[3]),viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.setDefaultTimeout(90000)
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,1200));if(m.text().includes('Shader Error'))errors.push(m.text())}})
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
    await page.addInitScript({content:'('+prime.toString()+')('+JSON.stringify(c)+')'})
    console.log('Opening game');await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },undefined,{timeout:300000})
    console.log('Game ready');await page.evaluate(settle,c)
    const advance=n=>page.evaluate(n=>walk.vehicleLab.advance(n),n)
    const tap=async key=>{await page.keyboard.down(key);await advance(.05);await page.keyboard.up(key);await advance(.05)}
    async function shot(name){
      const s=await page.evaluate(()=>{
        const {vehicleLab:l,city,p,controls,chase,cabins}=walk
        const {time,cash,offer,grants,driving,bodies,draws,activity,unit,fixture}=l.snapshot()
        const entry=city.passage.attempt
        const ledger=city.passage.fixture?city.passage.service.manifest(city.passage.fixture.id):unit
        const hand=entry&&walk.avatar.bones[entry.choice.sign<0?'HandL':'HandR']
        const error=hand?.getWorldPosition(walk.avatar.group.position.clone()).distanceTo(entry.choice.grip)
        return {...l.snapshot(),error,speed:city.drive.speed,wheel:city.drive.moving?.wheel,engine:unit.condition?.engine,arm:chase.arm,view:window.indoorCameraQA?.observe(0).view,time,cash,offer,grants,driving,bodies,draws,activity,held:ledger.held,seats:ledger.occupants,fixture,
          winner:controls.arbitration.service.current().interact?.label,x:p.x,y:p.y,z:p.z,elapsed:p.elapsed,
          track:city.passage.readPassage('player'),trace:walk.passageLab.trace(),distance:chase.requested?.distance,
          angle:[...cabins.doors.values()].find(d=>d.root.visible)?.hinge.rotation.y}
      })
      console.log(name,s.time,s.cash,s.offer,s.grants,s.driving,s.bodies,s.winner,s.track?.time,s.angle,s.distance,s.activity.support,s.held.length)
      writeFileSync(resolve(out,name+'.json'),JSON.stringify(s,null,2))
      for(const view of ['normal','wide']){
        const data=await page.evaluate(view=>walk.vehicleLab.record(view),view)
        writeFileSync(resolve(out,name+'-'+view+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
      }
      return s
    }
    const reset=()=>page.evaluate(async binding=>{
      await walk.passageLab.reset()
      if(binding){await walk.passageLab.fit(binding);walk.update(0,true)}
    },binding)
    if(['fleet','rearTouch','faults','cost','climb'].includes(process.argv[3])){
      const {fleet}=await import('./fleet.mjs')
      await fleet({page,shot,advance,tap,reset,mode:process.argv[3],out})
      assert.deepEqual(errors,[])
      return
    }
    if(process.argv[3]&&!binding){
      const {exits}=await import('./exits.mjs')
      await exits({page,shot,advance,tap,reset,mode:process.argv[3],settle:()=>page.evaluate(settle,c)})
      assert.deepEqual(errors,[])
      return
    }
    await reset()
    await page.evaluate(()=>walk.city.state.money.adjust(1100))
    await advance(.1);await tap('e');await advance(.1);await tap('1')
    const poor=await shot('insufficient')
    assert(poor.cash===11&&!poor.grants&&!poor.driving&&!poor.track)
    await reset()
    await shot('before')
    await tap('e');const menu=await shot('menu');assert(menu.offer&&menu.cash===45&&!menu.held.length);await advance(.1);await tap('Escape');await advance(.2)
    await tap('e');await advance(.1);await tap('1')
    const approach=await shot('approach')
    assert(approach.cash===45&&approach.held.length===1)
    for(let i=0;i<155;i++){
      if(await page.evaluate(()=>walk.city.passage.readPassage('player')?.stance!==undefined||!walk.city.passage.active))break
      await advance(1/60)
    }
    const start=await shot('stance')
    if(!start.track)throw Error('No entry '+JSON.stringify(start.trace))
    let last=start.track.time
    for(const [t,name] of [[.2,'grip'],[.3,'half'],[.4,'wide'],[.9,'hip'],[1,'blend'],[1.1,'near'],[1.2,'shoe'],[1.39,'pull'],[1.58,'closed']]){
      await advance(t-last);last=t
      const s=await shot(name)
      if(t===.2)assert(s.error<=.005)
      if(t===.3||t===.4)assert(Math.abs(s.angle+(t===.3?.57:1.14))<1e-6)
      if(t>=.9)assert(s.cash===33&&s.grants===1&&s.driving&&!s.bodies&&!s.held.length&&s.seats.length===1&&s.seats[0].place==='driver')
      if(t===.9||t===1||t===1.1)assert(Math.abs(s.distance-(t===.9?4.85:t===1?6:7.15))<1e-6)
      if(t===1.58)assert(!s.activity.action&&s.trace.filter(e=>e.event==='contact').length===1)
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
    assert.equal((await shot('parked')).driving,false)
    for(const barrier of binding?[]:['pane','floor']){
      await reset()
      for(const [i,input] of ['race',barrier,'clear','retry','contact','stale','loss'].entries()){
        await page.evaluate(({i,input})=>{
          const l=walk.vehicleLab
          l.at(i/10,input)
          if(i)l.advance(.1)
        },{i,input})
        const s=await shot('race-'+barrier+i),f=s.fixture
        assert.deepEqual(f.held.map(o=>o.actor),i===0?['R']:i===3?['S']:[])
        assert.deepEqual(f.occupants.map(o=>o.actor),i===4||i===5?['S']:[])
        assert.deepEqual(f.releases,i>=6?[[0,0,0]]:[])
      }
      await page.evaluate(barrier=>{
        const api=walk.city.passage,unit=walk.vehicleLab.snapshot().unit
        const obstacles=[]
        const request=actor=>({actor,id:unit.id,generation:unit.generation,producer:'qa-'+barrier,serial:1,operation:'enter',start:walk.p.elapsed,
          place:'passenger',passage:'front-right',authority:()=>true,access:()=>true,barriers:()=>obstacles})
        const r=api.beginPassage(request('R'))
        if(!r.token||api.beginPassage(request('S')).token)throw Error('Reservation race')
        window.passengerRace={r,request,obstacles,barrier}
      },barrier)
      await advance(.2);await shot('bound-'+barrier+'Grip')
      await advance(.31)
      await page.evaluate(()=>{
        const {obstacles,barrier}=window.passengerRace
        obstacles.push(barrier==='pane'?{min:[.96,0,-1],max:[.97,2,1]}:{min:[0,1,-1],max:[2,1.01,1]})
      })
      await advance(.02)
      assert.equal((await shot('bound-'+barrier+'Return')).held.length,0)
      await page.evaluate(()=>window.passengerRace.obstacles.length=0)
      await advance(.52)
      await page.evaluate(()=>{
        const {request}=window.passengerRace
        if(!walk.city.passage.beginPassage(request('S')).token)throw Error('Retry failed')
      })
      await advance(.9)
      assert.equal((await shot('bound-'+barrier+'Hip')).seats[0]?.actor,'S')
      await advance(.68)
      const released=await page.evaluate(()=>{
        const api=walk.city.passage
        api.cancelPassage(window.passengerRace.r.token)
        const s=api.service.occupant('S'),result=[]
        for(let i=0;i<2;i++)api.service.eject(s,[0,0,0],v=>result.push(v))
        delete window.passengerRace
        return result
      })
      assert.deepEqual(released,[[0,0,0]])
      await shot('bound-'+barrier+'Loss')
    }
    for(const mode of ['lock','cancel','pane','right']){
      await reset()
      await page.evaluate(mode=>{
        const {city,p,phys,fleet,crowd,motors,chase}=walk
        const c=city.drive.nearby(p)
        if(mode==='right'){
          fleet.collide=fleet.draw=()=>{}
          const i=motors.group.children.indexOf(fleet.seller.group)
          for(const obj of motors.group.children.slice(i-2,i+1))obj.visible=false
          for(const f of crowd.selected)if(Math.hypot(f.x-c.x,f.z-c.z)<6)f.actor.person.group.visible=false
          crowd.selected=crowd.selected.filter(f=>Math.hypot(f.x-c.x,f.z-c.z)>=6)
          crowd.tick=()=>{}
          walk.update(0,true)
          const l=city.drive.landing(1,c)
          if(!l)throw Error('No right landing')
          p.teleport(l.x,l.y,l.z,c.a+Math.PI/2)
          chase.place(p.heading,.18)
        }
        walk.passageLab.force(mode)
        walk.update(0,true)
      },mode)
      await shot(mode+'Before');await tap('e')
      if(mode==='pane'){assert(!(await shot('paneRefusal')).track);continue}
      for(let i=0;i<155;i++){
        if(await page.evaluate(()=>walk.city.passage.readPassage('player')?.stance!==undefined||!walk.city.passage.active))break
        await advance(1/60)
      }
      let time=(await shot(mode+'Stance')).track?.time??0
      for(const t of mode==='lock'?[.2,.26,.38,.54]:mode==='cancel'?[.1]:[.2,.4,.9,1.2,1.58]){
        await advance(t-time);time=t
        const s=await shot(mode+Math.round(t*100))
        if(mode==='right'&&t===.4)assert(Math.abs(s.angle-1.14)<1e-6)
        if(mode==='right'&&t===.2)assert(s.error<=.005)
        if(mode==='lock'&&t===.54){
          assert(!s.track&&!s.seats.length&&!s.held.length)
          assert.deepEqual(s.trace.filter(e=>e.event==='rattle').map(e=>e.time),[.26,.38])
        }
      }
      if(mode==='cancel'||mode==='right'){
        const key=mode==='cancel'?'s':'w'
        if(key==='w')await advance(.1)
        await page.keyboard.down(key);await advance(key==='w'?.4:.2);await page.keyboard.up(key)
        const s=await shot(mode+'After')
        assert(!s.driving&&!s.held.length&&s.grants===1&&s.cash===45)
        if(key==='w'){
          assert(s.seats.length===1&&s.seats[0].place==='passenger'&&!s.speed&&!s.wheel&&s.arm>3)
          await tap('e');await advance(1.3)
          assert(!(await shot('rightExit')).seats.length)
        }else assert(!s.track&&s.activity.body==='walking')
      }
    }
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
