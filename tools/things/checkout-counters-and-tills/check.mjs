// Run from the assigned source with a fresh external output directory.
// Use the restaurant-seating probe’s identical build, camera sizes, clock and seed.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {execFileSync} from 'node:child_process'
const n=Number(process.argv[process.argv.indexOf('--case')+1])
assert.ok([0,1,2,3,4,5].includes(n),'Use 1 through 5 or 0 for all cases')
const out=resolve(process.argv[process.argv.indexOf('--out')+1])
mkdirSync(out,{recursive:true})
assert(!((realpathSync(out)+sep).startsWith(realpathSync('.')+sep)))
const rows=[],errors=[],actions=[]
execFileSync(process.execPath,['--test','src/things/checkout-counters-and-tills/equipment.test.mjs'],{stdio:'inherit'})
const frameFile=resolve(out,'frames.json')
if(!n||n>=3)execFileSync(process.execPath,['--test','src/things/checkout-counters-and-tills/lane.test.mjs'],
  {stdio:'inherit',env:{...process.env,CHECKOUT_FRAMES:frameFile}})
const frames=!n||n>=3?JSON.parse(readFileSync(frameFile)):{}
const audit=JSON.parse(execFileSync(process.execPath,['tools/world/findings/spec-checkout-counters-and-tills/audit.mjs'],{maxBuffer:8000000}))
for(const room of audit.rooms.filter(r=>r.navigation)){
  const {components,probes}=room.navigation
  assert.equal(components.length,2)
  assert.equal(probes.length,room.id===555850424?5:9)
  assert.ok(components[0]>0&&[...components,...probes.map(p=>p[1])].every(i=>i===components[0]))
}
writeFileSync(resolve(out,'audit.json'),JSON.stringify(audit))

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const utc='2026-09-17T21:03:00Z'
    const page=await browser.newPage({viewport:{width:1060,height:648},deviceScaleFactor:1})
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    async function start(){
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
    assert.equal(await page.evaluate(n=>walk.checkoutCase.prepare(n!==1),n),7)
    }
    await start()
    const outside=[345.5755,-250.51835,.462,-.08]
    for(const spot of ['nuri','portrait','large','market',...frames['C-return']?['return']:[]]){
      if(spot==='return'){
        await page.evaluate(async outside=>{
          if(!await walk.go(...outside))throw Error('travel N')
          const room=walk.rooms.load(walk.plan.layouts.find(l=>l.b.id===39606026),1)
          await room.ready
          walk.rooms.enter(room)
          walk.update(0,true)
        },outside)
        await start()
      }
      const grocery=spot==='market'||spot==='return',large=spot==='large'
      await page.setViewportSize(spot==='portrait'?{width:392,height:843}:{width:1060,height:648})
      await page.waitForFunction(()=>Math.abs(walk.chase.camera.aspect-innerWidth/innerHeight)<1e-6)
      const pose=await page.evaluate(async({grocery,large,outside})=>{
        const w=walk,id=grocery?555850424:large?225058918:39606026
        if(!await w.go(...(grocery?[564.7285,-312.7126,.45,.14]:large?[320.82624,837.80547,.677,.14]:outside)))throw Error('travel')
        const r=w.rooms.load(w.plan.layouts.find(l=>l.b.id===id),1)
        await r.ready
        await document.fonts.ready
        const [u,v]=grocery?[-2.876,13.83]:large?[-22.466,9.54]:[1.016,3.524]
        const [x,z]=r.world(u,v),a=r.yaw+(grocery?1:-1)*Math.PI/2,pitch=grocery?.27:large?.26:.105
        w.rooms.enter(r)
        w.p.teleport(x,r.y,z,a)
        w.chase.distance=4.5
        w.chase.place(a,pitch)
        w.update(0,true)
        const args=[w.p,w.chase,w.rooms,w.site,w.crowd]
        return {id,level:w.rooms.active?.level,u,v,candidates:w.life.candidates(...args).map(o=>o.label),
          offer:w.life.offer(...args)?.label,prompt:document.querySelector('#act').innerText}
      },{grocery,large,outside})
      console.log(spot,pose)
      const results=Object.keys(frames).filter(k=>spot==='return'?k==='C-return':k!=='C-return'&&(large?k.startsWith('T-'):grocery&&k.startsWith('C-')))
      const stages=n>=3?['zero',...results,...grocery?['restore']:[]]:grocery?['zero',...n===2?[]:['guard','straight','compact','rack','portable'],
        ...n===1?[]:['travel','end','blocked','half','open','shut','reopen','shortRoll','printed'],...results,'restore']:
        large?['zero','assist','closed',...results]:['zero']
      for(const stage of stages){
        if(grocery||large){
          const result=await page.evaluate(({stage,large,state})=>{
            if(state)return {stage,at:walk.checkoutCase.show(walk.rooms.active,large?5:2,Object.assign(walk.checkoutCase.equipment(state.model),state))}
            const api=walk.checkoutCase
            const e=api.equipment(large?'conversion':['rack','straight','compact'].includes(stage)?stage:'short')
            const pack={id:'parcel',width:200,height:200,depth:200,grams:350}
            const check=ok=>{if(!ok)throw Error(stage)}
            if(large){
              check(!e.drawer)
              check(e.present(stage!=='assist')===(stage!=='assist'))
              if(stage==='closed'){e.status='closed';check(!e.present(true))}
            }
            if(stage==='guard'){
              e.guard=true
              check(e.pass(220)&&!e.pass(331))
            }
            if(stage==='rack')for(let i=0;i<25;i++)check(e.load({...pack,id:String(i),width:96,depth:88})===(i<24))
            if(stage==='portable'){e.portable=true;check(e.lift(true))}
            if(['travel','end','blocked'].includes(stage)){
              check(e.load(pack))
              e.tick(stage==='travel'?1:3,stage==='blocked'?300:Infinity)
              check(e.run===(stage==='travel'?450:stage==='end'?1054:100))
            }
            if(['half','open','shut','reopen','shortRoll','printed'].includes(stage)){
              e.count([0,0,0,0,0,1,1,2,0,1])
              check(e.slide(true,true)&&!e.slide(true,true))
              e.tick(.24,Infinity,150)
              check(e.extension===150&&!e.wells.length)
              if(stage!=='half'){
                check(e.slide(true,true));e.tick(.24)
                check(e.extension===300&&e.wells.reduce((a,b)=>a+b,0)===5)
                if(stage==='shut'||stage==='reopen'){e.slide(false,true);e.tick(.48)}
                if(stage==='reopen'){e.slide(true,true);e.tick(.48);check(e.wells.reduce((a,b)=>a+b,0)===5)}
              }
              if(stage==='shortRoll'||stage==='printed'){
                e.paper=119
                check(!e.print())
                if(stage==='printed'){e.paper=120;check(e.print());e.tick(.6);check(e.slips===1&&!e.paper)}
              }
            }
            const at=api.show(walk.rooms.active,large?5:2,e)
            return {stage,at,run:e.run,extension:e.extension,wells:e.wells,paper:e.paper,slips:e.slips}
          },{stage,large,state:frames[stage]})
          assert.ok(Math.abs(result.at[0]-(large?-21.486:-4.146))<1e-6)
          console.log(result)
        }
        if(stage==='restore')continue
        for(const view of grocery?['follow','wide','drawer','reader',...stage==='open'||stage==='printed'||frames[stage]?.extension===300?['wells']:[],...stage==='rack'?['rack']:[]]:large?['follow','wide','reader']:['follow','wide']){
          const row=await page.evaluate(({view,grocery,large,stage})=>{
            const w=walk,r=w.rooms.active,c=w.chase.camera,old=c.clone()
            const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
            try{
              if(view!=='follow'){
                const [eye,aim,fov]=view==='wells'?[at(-5.19,1.49,13.61),at(-4.69,.798,13.647),49]:
                  view==='rack'?[at(-2.92,1.25,14.36),at(-4.146,.64,14.391),58]:
                  view==='drawer'?[at(-5.31,1.54,13.64),at(-4.36,.86,13.66),58]:
                  view==='reader'?(large?[at(-22.58,1.55,9.12),at(-21.486,1.23,9.54),58]:
                  [at(-2.97,1.57,14.03),at(-4.146,1.19,13.647),58]):
                  grocery?[at(-4.1,2.83,19.7),at(-4.146,1.17,14.391),72]:
                  large?[at(-21.5,3.24,15),at(-21.486,1.12,9.54),72]:
                  [at(.58,2.25,6.35),at(2.1,1.77,3.35),72]
                c.position.set(...eye)
                c.lookAt(...aim)
                c.fov=fov
                c.updateProjectionMatrix()
                c.updateMatrixWorld(true)
              }
              const gl=w.renderer.getContext(),pixel=new Uint8Array(4),times=[]
              for(let i=-3;i<(stage==='zero'&&(grocery||large)&&['follow','wide'].includes(view)?20:1);i++){
                const start=performance.now()
                w.render()
                gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
                if(i>=0)times.push(performance.now()-start)
              }
              const {x,y,z,yaw,pitch,blocked,wet,calls,triangles,textures}=w.info()
              return {view,x,y,z,yaw,pitch,blocked,wet,calls,triangles,textures,minute:w.waterloo.value.minute,
                sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),times:times.sort((a,b)=>a-b)}
            }finally{c.copy(old);c.updateMatrixWorld(true)}
          },{view,grocery,large,stage})
          rows.push({spot,stage,...pose,...row})
          await page.screenshot({path:resolve(out,spot+'-'+stage+'-'+view+'.jpg')})
          assert.equal(row.minute,1023)
          assert.equal(row.sky,'Clear')
          assert.ok(!row.blocked&&!row.wet)
          assert.equal(pose.level,1)
        }
      }
    }
    async function read(stage){
      const row=await page.evaluate(()=>{
        const w=walk,{cash,history,item}=w.city.state.data
        return {cash,item:item?.type,portions:item?.left,history:history[0],prompt:document.querySelector('#act').innerText,
          x:w.p.x,z:w.p.z,inside:w.info().inside}
      })
      console.log(stage,row)
      actions.push({stage,...row})
    }
    const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
    await tick(1)
    await read('before')
    await page.keyboard.down('e')
    await tick(1)
    await read('down')
    await page.keyboard.down('e')
    await tick(29)
    await page.keyboard.up('e')
    await tick(30)
    await read('repeat and release')
    await page.keyboard.press('e')
    await tick(60)
    await read('second press')
    await page.evaluate(async loc=>{
      if(!await walk.go(...loc))throw Error('return')
      walk.update(0,true)
      walk.render()
    },outside)
    await read('away')
    assert.deepEqual(actions.map(r=>r.cash),[45,43,43,43,43])
    assert.ok(actions.slice(1).every(r=>r.item==='drink'&&r.history===actions[1].history))
    assert.ok(actions.slice(1).every(r=>r.portions===3))
    assert.equal(actions.at(-1).inside,undefined)
    await page.close()
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify({rows,actions},null,2)+'\n')
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
