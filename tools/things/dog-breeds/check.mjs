import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

const args=process.argv.slice(2)
const which=args[args.indexOf('--case')+1]
if(!['1','2','all'].includes(which)||!args.includes('--out'))throw Error('--case 1|2|all --out PATH')
const out=resolve(args[args.indexOf('--out')+1])
if(out===process.cwd()||out.startsWith(process.cwd()+sep))throw Error('Keep evidence outside source')
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{
      if(m.type()==='error'||m.text().startsWith('Replay '))console.log(m.text().slice(0,1800))
      if(m.text().includes('Shader Error'))errors.push(m.text())
    })
    await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
    await page.addInitScript(()=>{let seed=138;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
    await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:180000})
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready'),null,{timeout:240000})
    await page.exposeFunction('storeDog',(name,uri)=>{
      if(!/^[a-z0-9.-]+$/.test(name))throw Error('Invalid view')
      writeFileSync(resolve(out,name+'.jpg'),Buffer.from(uri.split(',')[1],'base64'))
    })
    const setup=await page.evaluate(async()=>{
      const {freeze,go,controls,p,phys,update}=walk
      await document.fonts.ready
      freeze()
      controls.clear()
      walk.clockQA.pin(Date.parse('2026-06-16T16:00:00Z'),'Clear')
      if(!await go(588.2,172.3,0,.18))throw Error('Pitch arrival')
      await walk.streaming.drain()
      p.phase=p.elapsed=0
      update(0,true)
      const grid=[]
      for(let x=-6;x<=6;x++)for(let z=-9;z<=-2;z++){
        const u=p.x+x,v=p.z+z,y=phys.height(u,v)
        if(phys.blocked(u,y+.18,v,.3,1.6)||phys.wet(u,v))throw Error('Deck obstructed')
        grid.push(y)
      }
      return {origin:[p.x,p.y,p.z],samples:grid.length,min:Math.min(...grid),max:Math.max(...grid)}
    })
    console.log(setup)
    for(const check of which==='all'?[1,2]:[Number(which)]){
      const runs=check===1?[...Array.from({length:11},(_,i)=>[i+1,'walk']),[5,'mini'],[5,'toy'],[1,'cancel'],
        [1,'block'],[1,'gauge'],[1,'legacy']]:[[1,'walk',1.5],[4,'walk',1.5],[1,'walk',1.501],[1,'walk',3],
        [1,'walk',3.001],[1,'late'],[1,'jaw'],[1,'timeout']]
      for(const [row,variant,speed=1] of runs)for(const view of ['follow','wide']){
        const key=[row,variant,speed,view].join('-')
        const run=await page.evaluate(async({row,variant,speed,view,key,check})=>{
          const q=window.dogBreedsQA,c=walk.chase.camera,original=c.clone(),id='proof'
          const assert=(ok,label)=>{if(!ok)throw Error(key+' '+label)}
          const near=(a,b,t=.001)=>assert(Math.abs(a-b)<=t,a+' expected '+b)
          const held=['late','timeout','jaw'].includes(variant),pair=['legacy','gauge'].includes(variant)
          const end=held&&variant!=='late'?30.75:check===1?.95:.75
          const views=[],inputs=[],samples=[]
          const input=(method,...args)=>{
            inputs.push([q.observe().time,method,...args])
            return q[method](...args)
          }
          const snap=async(which=view,suffix='')=>{
            const state=q.observe()
            c.copy(original)
            const name=key+'-'+Math.round(state.time*120)+suffix
            views.push({name,...q.record(which,state.time/end)})
            walk.render()
            await window.storeDog(name,walk.renderer.domElement.toDataURL('image/jpeg',.96))
            c.copy(original)
          }
          try{
            await q.reset(check,138)
            input('force',{poodle:variant==='mini'?5:variant==='toy'?8:0})
            if(held)input('gate',variant==='jaw'?'jaw':'file',variant==='jaw'?'missing':'hold')
            input('stage',[{id,row}])
            if(held){
              const first=q.ready(id).then(()=>true,()=>false)
              if(variant==='jaw')assert(!await first,'missing jaw accepted')
              await snap()
              if(variant==='late'){
                q.advance(.25)
                input('release',id)
                input('gate','file','bypass')
                input('stage',[{id,row:4}])
                await q.ready(id)
                q.advance(.25)
                input('gate','file','resume')
                assert(!await first,'stale generation ready')
                await snap()
                await snap('close','-close')
                q.advance(.25)
              }else{
                q.advance(.5)
                await snap('close','-close')
                q.advance(29.5)
                const failed=q.observe()
                assert(!await first&&failed.events.filter(e=>e.kind==='failed').length===1&&!failed.roots&&!failed.pending,'failed load')
                await snap()
                q.advance(.25)
                input('gate','jaw','valid')
                input('gate','file','resume')
                input('stage',[{id,row}])
                await q.ready(id)
                q.advance(.5)
              }
              assert(q.observe().events.filter(e=>e.kind==='ready').length===1&&q.observe().roots===1,'duplicate ready')
              near(q.observe().records[0].M,variant==='late'?.04:.11)
            }else{
              await q.ready(id)
              if(pair)await q.reference(variant)
              await snap()
              if(pair)await snap('pair','-pair')
              if(variant==='block')input('gate','accept',0)
              const move=v=>input('move',id,[v,0,0])
              const serial=pair?0:move(speed).serial
              const d=q.observe().records[0]
              if(row===5)near(d.H,variant==='mini'?.34:variant==='toy'?.25:.52)
              let horizontal=0,vertical=0
              const stop=check===1?84:60
              for(let i=1;i<=Math.round(end*120);i++){
                q.advance(1/120)
                const state=q.observe().state
                for(const [foot,lock] of Object.entries(state.locks)){
                  const [x,y,z]=state.sockets[foot].position
                  horizontal=Math.max(horizontal,Math.hypot(x-lock[0],z-lock[2]))
                  vertical=Math.max(vertical,Math.abs(y-lock[1]))
                }
                if(i===42&&variant==='cancel')input('cancel',serial)
                if(i===42&&variant==='block'){
                  near(state.position[0]-q.observe().origin[0],-1)
                  near(state.phase,0)
                  input('gate','accept',1)
                  move(speed)
                }
                if([21,42,60,63,84,114].includes(i))samples.push(state)
                if(i===60){
                  await snap('close','-close')
                  if(view==='follow'&&!pair&&check===1)await snap('face','-face')
                  if(check===2){
                    assert(state.gait===(speed<=d.walk?'walk':speed<=2*d.walk?'trot':'gallop'),'gait')
                    if(speed===1.5)near(state.phase,row===1?.775862:.041667,.0001)
                  }
                }
                if(i===stop&&!pair)move(0)
              }
              const final=q.observe(),travel=pair?0:variant==='cancel'||variant==='block'?.35:speed*stop/120
              near(final.state.position[0]-final.origin[0],-1+travel)
              if(row===1&&check===1&&!pair){
                const contacts=final.events.filter(e=>e.kind==='contact'&&e.time<=.70+1e-8)
                const expected=variant==='block'?[.525,.7]:variant==='cancel'?[.175,.35,.45]:[.175,.35,.525,.7]
                expected.forEach((t,i)=>near(contacts[i].time,t,1/120))
                if(variant==='walk'){
                  assert(contacts.map(e=>e.part).join()==='lf,rh,rf,lh','order')
                  assert(horizontal<=.005&&vertical<=.003,'stance drift')
                }
                for(const kind of ['blocked','routeRequired'])assert(final.events.filter(e=>e.kind===kind).length===(variant==='block'?1:0),kind)
              }
              samples.push({horizontal,vertical})
            }
            await snap()
            const final=q.observe()
            input('release',id)
            input('release',id)
            const {roots,owners,handles,pending,binding,users}=q.observe()
            assert(!(roots||owners||handles||pending||binding||users),'leak')
            return {inputs,samples,views,final,cleanup:{roots,owners,handles,pending,binding,users}}
          }finally{q.dispose();c.copy(original)}
        },{row,variant,speed,view,key,check})
        writeFileSync(resolve(out,key+'.json'),JSON.stringify({setup,...run},null,2)+'\n')
        console.log('Replay '+key)
        if(errors.length)throw Error(errors.join('\n'))
      }
    }
  }finally{await browser?.close();server.kill()}
})
