import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {demo} from '../../world/demo.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'},measure:{type:'boolean'}}})
const n=Number(values.case),out=resolve(values.out)
assert([1,2,3,4,5,6,7,8,9,10,11,12].includes(n))
mkdirSync(out,{mode:0o700})
const near=(a,b,e=.001)=>assert(Math.abs(a-b)<=e,a+' expected '+b)
const variants=[[],['','speed','arms'],['','wall','missing','revision'],[''],
  ['walk','','held','cancel'],['','wall','glass','door','floor'],['','decline','seed0','seed4294967295','seed37','seed38','grip0','grip4294967295','grip38'],
  ['','late','miss','before','after','reverse','lift'],[''],['','down','impact','refuse','invalid','stale','equal']][n]
let control,extreme
function validate(frames,variant,idle){
  const last=frames.at(-1),at=t=>frames.find(f=>f.clock===t)
  const plants=last.trace.filter(e=>e.type==='plant')
  console.log(variant||'base',last.trace.map(e=>[e.type,e.side,e.time]),last.failures)
  if(n===1&&!variant){
    assert.deepEqual(plants.map(e=>[e.side,e.time]),[['R',.3],['L',.85],['R',1.4]])
    assert(last.shoes.every(s=>s.locked))
    for(const f of frames)near(f.root[0],17.65)
  }
  if(variant==='arms'){
    const swing=t=>at(t).elbows[0]-at(t).elbows[1]
    assert(swing(0)*swing(.17)<0);near(swing(0),swing(.34))
  }
  if(variant==='speed'){
    for(const [i,[m,r]] of [[0,0],[.5,0],[1,0],[1,0],[1,.5],[1,1]].entries()){
      near(at(i/4).weights[0],m);near(at(i/4).weights[1],r);near(at(i/4).span,1.62+2.17*r)
    }
  }
  if(n===2){
    near(at(1).root[0]-at(.8).root[0],.05)
    assert(Math.abs(at(.5).shoes[0].knee)>Math.abs(at(.5).shoes[1].knee))
    assert.deepEqual(at(1.1).shoes.map(s=>s.locked),[false,true])
    assert.equal(last.trace.filter(e=>e.type==='lost').length,1)
    assert.equal(plants.filter(e=>e.landing).length,1)
    assert(at(1.6).shoes.every(s=>s.locked))
  }
  if(n===3){
    assert.equal(last.aborted,1);assert.equal(last.active,1);assert.equal(last.handles+last.subscriptions,0)
    assert.deepEqual(last.failures,['missing HandR','duplicate ShinL','length ForeR','inverse Root','invalid rotation FootL'])
  }
  const action=t=>at(t).action
  if(n>=8){
    const a=action(.01)
    near(a.velocity[0],variant==='equal'?0:2);near(a.spin[1],variant==='equal'?0:4)
    assert([...a.velocity,...a.spin].every(Number.isFinite))
    const count=type=>last.action.events.filter(e=>e.type===type).length
    assert.equal(count('lost'),variant==='refuse'?0:1)
    assert.equal(count('takeover'),variant==='refuse'?0:variant==='impact'?2:1)
    assert.equal(count('failed'),variant==='invalid'?1:0)
    assert.equal(plants.length,0)
    if(variant==='invalid')assert.deepEqual(at(.01).matrices,last.matrices)
    if(!variant||['impact','down'].includes(variant)){
      for(const [time,angle] of [[.13,.2],[.49,1.4],[.97,Math.PI/2]])near(action(time).angle,variant==='down'?-angle:angle)
      at(.97).matrices.flat().forEach((v,i)=>near(v,at(1.11).matrices.flat()[i],1e-10))
      if(n===9){
        assert.equal(action(1.11).retry,1)
        near(action(1.31).weight,0);near(action(1.46).weight,.5)
        const hit=variant==='impact'
        if(!hit)near(action(1.61).weight,1)
        else assert(last.action.reimpact>0)
        assert.equal(count('returned'),hit?0:1)
        assert.equal(last.action.returned,hit?0:1)
        assert.equal(last.action.controlled,hit)
      }
    }
  }
  if(n===4){
    if(variant==='walk')control=frames
    else{
      for(const [i,f] of frames.entries()){
        const ref=control[i]
        assert.deepEqual(f.trace,ref.trace)
        assert.deepEqual(f.matrices.slice(0,9),ref.matrices.slice(0,9))
        if(variant!=='held')assert.deepEqual(f.action.arm,ref.action.arm)
        if(f.clock===1.08&&variant!=='held')assert.deepEqual(f.matrices,ref.matrices)
      }
      if(variant==='cancel'){
        near(action(.25).fade,.5);near(action(.3).fade,0)
        assert(!last.action.events.some(e=>e.type==='marker'))
      }else{
        near(action(.36).distance,.4)
        assert.equal(action(.36).layer.results[0].status,'fit')
        if(variant==='held'){
          assert(action(.18).rejected)
          assert(frames.every(f=>f.action.left.results[0].status==='fit'))
        }
      }
    }
  }
  if(n===5){
    for(const f of frames){
      const r=f.action.layer.results[0]
      assert.deepEqual(f.action.lengths,idle.action.lengths)
      assert.equal(r.status,f.clock===1.5?'unreachable':variant&&f.clock>=.42&&f.clock<.9?'blocked':'fit')
      if(r.status==='fit')assert(r.error<=.005&&r.angle<=.05236)
    }
    const point=t=>action(t).layer.results[0].point
    if(!variant){
      const gap=t=>Math.hypot(...point(t).map((v,i)=>v-point(0)[i]))
      near(gap(.84),.12);near(gap(1.44),0)
    }
    assert.deepEqual(last.action.events.filter(e=>e.type==='fitted').map(e=>e.time),variant?[0,.9]:[0])
    last.action.limits.forEach((v,i)=>near(v,[.041,.041,.576,.576][i]))
    assert.deepEqual(last.action.thresholds,[true,false,true,false])
  }
  if(n===6){
    if(variant.startsWith('seed')){
      if(variant==='seed0')extreme={idle,last}
      if(variant==='seed4294967295'){
        assert.deepEqual(Object.values(extreme.idle.action.style),[.88,2.4,-.035,0])
        assert.deepEqual(Object.values(idle.action.style),[1.12,2.9,.035,6.25])
        assert.notEqual(idle.action.lean,extreme.idle.action.lean)
        assert.notDeepEqual(last.action.arm,extreme.last.action.arm)
      }
    }else{
      const count=type=>last.action.events.filter(e=>e.type===type).length
      const declined=variant==='decline'
      assert.equal(count('fitted'),declined?0:1);assert.equal(count('lost'),declined?0:2)
      for(const f of frames){
        assert.deepEqual(f.root,idle.root)
        assert.deepEqual(f.action.resident,action(0).resident)
      }
      if(!declined)for(const k of ['layer','partner']){
        assert.equal(action(.36)[k].results[0].status,'fit');assert(action(.6)[k].ended)
      }
    }
  }
  if(n===7){
    const c=t=>action(t).combat
    if(['reverse','lift'].includes(variant)){
      near(c(.11).pending,c(.1).first)
      const lift=variant==='lift',time=lift?1.121:.201
      if(!lift)near(c(.11).reverse,.1)
      assert.equal(c(lift?1.12:.2).start,undefined)
      near(c(time).start,time,1e-8);near(c(time).yaw,c(.1).first)
    }else{
      assert.equal(last.action.combat.hits,!variant||variant==='after'?1:0)
      if(!variant)assert.equal(c(.133).hits,1)
      if(!['before','after'].includes(variant)){
        assert.equal(c(.479).start,0);assert.equal(c(.48).start,.48)
        near(c(.46).recovery,0)
      }
    }
  }
  if(n>=8)return
  for(const f of frames)for(const s of f.shoes)if(s.locked){
    assert(s.drift<=.005,'drift '+f.clock+' '+s.drift)
    assert(Math.min(...s.gaps,s.skinGap)>=-.002,'penetration '+f.clock+' '+JSON.stringify(s))
  }
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,200))})
    const now=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(now)
    await page.route('**/conditions*',r=>r.fulfill({json:{now,report:null,stale:false}}))
    await page.addInitScript(()=>{let seed=37;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)})
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const info=await page.evaluate(async()=>{
      walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})
      if(!await walk.go(17.65,66.70,2.45,.38))throw Error('court unavailable')
      walk.update(0,true);walk.render()
      const {avatar,site,phys,chase,p}=walk
      await walk.characterCourt.ready()
      const bench=site.furniture.items[0]
      window.original=chase.camera.clone()
      return {...walk.info(),heading:p.heading,bones:Object.keys(avatar.bones).length,camera:chase.camera.position.toArray(),
        bench:bench.present&&bench.timber&&bench.finish==='yellow'&&bench.model==='Backed',heights:[17.544,17.756].map(x=>phys.height(x,66.70))}
    })
    if(n===7)await page.waitForFunction(()=>!!walk.city.satchels.model)
    console.log(info)
    near(info.x,17.65);near(info.z,66.7);near(info.y,5.6905);near(info.yaw,2.45);near(info.heading,2.45);near(info.pitch,.38)
    near(info.heights[0],5.68732);near(info.heights[1],5.69368)
    assert(!info.inside&&!info.wet&&!info.blocked&&info.bench&&info.bones===17)
    let demoIndex
    const shots=[]
    async function frame(name,view,lossless=true){
      if(values.measure)return
      const png=await page.evaluate(([view,lossless])=>{
        const camera=walk.chase.camera
        camera.copy(window.original)
        if(view==='W'){camera.position.set(23,10,62);camera.lookAt(16,6.5,68)}
        if(view==='S'){camera.position.set(14.3,7.05,64.5);camera.lookAt(17.43,6.7,66.97)}
        camera.updateMatrixWorld();walk.render()
        return walk.renderer.domElement.toDataURL(lossless?'image/png':'image/jpeg',.92).split(',')[1]
      },[view,lossless])
      const path=join(out,name+'-'+view+(lossless?'.png':'.jpg'))
      writeFileSync(path,Buffer.from(png,'base64'))
      shots.push(path)
      if(name===(n===8?'base-'+demoIndex:n===4?'base-23':'base-18')&&view!=='C')writeFileSync(join(out,view==='W'?'wide.jpg':'close.jpg'),Buffer.from(await demo(path),'base64'))
    }
    if(n===12)return await (await import('./cost.mjs')).cost(page,out,frame)
    if(n>=10)await (await import('./cast.mjs')).cast(page,out,frame,n,values.measure)
    for(const variant of variants??[]){
      const prefix=variant||'base'
      const reset=()=>page.evaluate(([n,v])=>walk.characterCourt.resetCourt(n,v),[n,variant])
      const idle=await reset()
      console.log('idle',idle.shoes.map(s=>s.gaps))
      const events=variant==='arms'?[0,.17,.34]:variant==='speed'?[0,.25,.5,.75,1,1.25,1.5]:
        [[],[0,.3,.85,1.4,1.7,2],[0,.2,.5,.8,1,1.1,1.3,1.6],[0,.1,.2,.3,.4,.5,.6],
        [0,.18,.2,.25,.3,.36,.85,1.08],[0,.42,.84,.9,1.44,1.5],
        variant.startsWith('seed')?[0,.3,.85,1.4]:[0,.35,.36,.6,.7],
        ['reverse','lift'].includes(variant)?[0,.10,.11,.2,.201,1.12,1.121]:[0,.12,.133,.14,.2,.32,.46,.479,.48],
        [0,.01,.13,.49,.97,1.11],['refuse','invalid','stale','equal'].includes(variant)?[0,.01,1/60]:
        [0,.01,.13,.49,.97,1.11,1.31,1.46,1.61,1.65]][n]
      const times=[...new Set([...events,...Array.from({length:Math.floor(events.at(-1)*60)+1},(_,i)=>i/60)])].sort((a,b)=>a-b)
      demoIndex=times.indexOf(.49)
      const replay=()=>page.evaluate(async times=>{
        const frames=[]
        for(const t of times)frames.push(await walk.characterCourt.advanceTo(t))
        return frames
      },times)
      const frames=await replay()
      writeFileSync(join(out,prefix+'.json'),JSON.stringify({info,idle,frames}))
      validate(frames,variant,idle)
      await reset()
      await frame(prefix+'-start','C');await frame(prefix+'-half','W');await frame(prefix+'-return','C')
      if(values.measure){
        const second=await replay()
        if(n<8)assert.deepEqual(second,frames)
        else for(const [i,f] of second.entries()){
          assert.deepEqual(f.action.events.map(e=>[e.type,e.time,e.token]),frames[i].action.events.map(e=>[e.type,e.time,e.token]))
          f.matrices.flat().forEach((v,j)=>near(v,frames[i].matrices.flat()[j],1e-10))
        }
      }
      else for(const [i,t] of times.entries()){
        const actual=await page.evaluate(t=>walk.characterCourt.advanceTo(t),t)
        if(variant==='stale'){
          const relative=a=>({...a,events:a.events.map(e=>({...e,generation:e.generation-a.events[0].generation}))})
          assert.deepEqual(relative(actual.action),relative(frames[i].action))
        }else assert.deepEqual(actual.action,frames[i].action)
        assert.deepEqual(actual.trace,frames[i].trace)
        for(const [j,m] of actual.matrices.entries())m.forEach((v,k)=>near(v,frames[i].matrices[j][k],1e-10))
        actual.shoes.forEach((s,j)=>near(s.skinGap,frames[i].shoes[j].skinGap,1e-10))
        const name=prefix+'-'+i
        await frame(name,'C',events.includes(t))
        if(events.includes(t)){
          await frame(name,'W');await frame(name,'S')
          await page.evaluate(()=>{walk.chase.camera.copy(window.original);walk.render()})
        }
      }
      console.log(prefix,'replayed',times.length)
    }
    for(let i=0;i<shots.length;i+=64){
      const sheet=createCanvas(8*180,8*113),ctx=sheet.getContext('2d')
      for(const [j,path] of shots.slice(i,i+64).entries())ctx.drawImage(await loadImage(path),j%8*180,Math.floor(j/8)*113,180,113)
      writeFileSync(join(out,'sheet'+i+'.jpg'),await sheet.encode('jpeg',90))
    }
    if(n===3)await page.evaluate(async()=>{
      const old=walk.avatar.body
      walk.things.stop()
      if(!old.released||walk.avatar.body||walk.characterCourt)throw Error('retained body')
      await walk.things.restart()
      await walk.characterCourt.ready()
      if(walk.avatar.bindings.active.size!==1||walk.avatar.body===old)throw Error('failed restart')
    })
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
