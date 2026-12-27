import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {select} from '../../../src/things/dog-breeds/detail.ts'
import {replay} from './walks.mjs'
import {coverage} from './coverage.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

const args=process.argv.slice(2)
const which=args[args.indexOf('--case')+1]
if(!['1','2','3','4','5','6','7','8','m2','all'].includes(which)||!args.includes('--out'))throw Error('--case 1|2|3|4|5|6|7|8|m2|all --out PATH')
const out=resolve(args[args.indexOf('--out')+1])
if(out===process.cwd()||out.startsWith(process.cwd()+sep))throw Error('Keep evidence outside source')
mkdirSync(out,{recursive:true})
const table=readFileSync('design/specs/dog-breeds.md','utf8').split('\n').filter(s=>/^\|\d+\|/.test(s)).map(s=>s.split('|'))
const offset=args.includes('--offset')?Number(args[args.indexOf('--offset')+1]):0
const count=args.includes('--count')?Number(args[args.indexOf('--count')+1]):Infinity
if(['4','m2','all'].includes(which))writeFileSync(resolve(out,'coverage.json'),JSON.stringify(coverage())+'\n')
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
    for(const check of which==='all'?[1,2,3,4,5,6,7,8]:which==='m2'?[4,3]:[Number(which)]){
      if(check>=5){
        const variants=check===5?['waterloo','kitchener','','absent','late']:check===6?['desktop','mobile']:
          check===7?[...table.map((_,i)=>String(i+1)),'labmix','goldmix','rescue','team']:
          ['loaded','empty','loaded','empty','loaded','empty']
        const results=[],reductions=new Set()
        if(check===7){
          let previous=0
          if([23,24,25,79,80,81].map(n=>select(n)).join()!=='2,2,1,1,1,0'||
            [73,72,22,21,25,81].map(n=>previous=select(n,previous)).join()!=='0,1,1,2,1,0'||
            select(24,undefined,false)!==1)throw Error('Detail hysteresis')
        }
        for(const [i,variant] of [...variants.entries()].slice(offset,offset+count)){
          for(const view of check===7?['follow']:['follow','wide']){
            const key=[check,i,variant,view].join('-')
            const run=await page.evaluate(replay,{check,variant,view,key,images:check!==8||i<2})
            writeFileSync(resolve(out,key+'.json'),JSON.stringify({setup,...run})+'\n')
            if(check===7)for(const sample of run.samples)for(const s of sample.selection)
              if(s.level&&s.triangles>0&&s.triangles<=([12000,8000,4000][s.level]))reductions.add(s.level)
            if(check===8&&view==='follow')results.push(run.samples[0])
            console.log('Replay '+key)
            if(errors.length)throw Error(errors.join('\n'))
          }
        }
        if(check===7&&!offset&&count>=variants.length&&reductions.size!==2)throw Error('Missing actual reduction')
        if(results.length===6){
          for(const [metric,budget] of [['median',4],['maximum',8]]){
            const deltas=[0,2,4].map(i=>results[i][metric]-results[i+1][metric]).sort((a,b)=>a-b)
            console.log(metric,deltas)
            if(deltas[1]>budget)throw Error(metric+' over budget')
          }
        }
        continue
      }
      const runs=check===3?[
        // Group the adult silhouettes before comparing both age variants, so the
        // same neutral catalogue is easy to review in a short capture batch.
        ...table.map((_,i)=>[i+1,'age48',1,48]),
        ...[11,12,95,96].map(months=>[1,'age'+months,1,months]),[15,'min',1,6],[27,'max',1,120],
        ...table.flatMap((_,i)=>[6,120].map(months=>[i+1,'age'+months,1,months]))]:
        check===4?[[1,'labmix'],[2,'goldmix'],[12,'rescue'],[12,'refit']]:check===1?[...Array.from({length:11},(_,i)=>[i+1,'walk']),[5,'mini'],[5,'toy'],[1,'cancel'],
        [1,'block'],[1,'gauge'],[1,'legacy']]:[[1,'walk',1.5],[4,'walk',1.5],[1,'walk',1.501],[1,'walk',3],
        [1,'walk',3.001],[1,'late'],[1,'jaw'],[1,'timeout']]
      for(const [row,variant,speed=1,months=48] of runs.slice(offset,offset+count))for(const view of ['follow','wide']){
        const key=[row,variant,speed,view].join('-')
        const run=await page.evaluate(async({row,variant,speed,view,key,check,months,anchor})=>{
          const q=window.dogBreedsQA,c=walk.chase.camera,original=c.clone(),id='proof'
          const assert=(ok,label)=>{if(!ok)throw Error(key+' '+label)}
          const near=(a,b,t=.001)=>assert(Math.abs(a-b)<=t,a+' expected '+b)
          const held=['late','timeout','jaw'].includes(variant),pair=['legacy','gauge'].includes(variant)
          const rescue=['rescue','refit'].includes(variant)
          const end=rescue?1.2:held&&variant!=='late'?30.75:check===2?.75:.95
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
            const size=variant==='min'?0:variant==='max'?8:4
            const parents=(rescue?[12,13,16,20]:[row,5]).map(row=>({row,parts:1}))
            const draws=rescue?{ear:0,split:0,face:2,'sock/l':0,'sock/r':1,pattern:3}:
              {doodleHair:row===1?0:1,pattern:0}
            input('stage',[check===4?{id,months,parents,kind:rescue?'unknown':'doodle',draws}:{id,row,months,draws:{size}}])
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
              if(check===3){
                const puppy=months<12,scale=(96+size)/100
                const dims=anchor[3].split('/').map(Number)
                for(const [j,value] of [d.H,d.B,d.W,d.M,d.K].entries())
                  near(value,dims[j]/100*scale*(puppy?.65*(j===4?1.2:j===3?.85:1):1))
                near(d.mass,+anchor[4]*scale**3*(puppy?.32:1))
                assert([d.ears.l,d.tail,d.hair,d.pattern,d.gait].join()===anchor.slice(5,10).join(),'traits')
                assert(Object.values(d.silver).flatMap(s=>[...s.l,...s.r]).length===(months>=96?190:0),'silver')
              }
              if(check===4){
                near(d.H,rescue?.445:row===1?.55:.54)
                if(rescue){
                  assert(d.ears.l==='point'&&d.ears.r==='spaniel'&&d.furnishings==='wire'&&d.pattern==='brindle'&&
                    d.socks.l&&!d.socks.r,'mixed markings')
                  const desc=q.describe(id)
                  assert(desc.breed==='mixed'&&!desc.known&&!('parents' in desc)&&!('row' in desc),'private influences')
                }else{
                  near(d.mass,row===1?25.5:25)
                  assert(d.hair===(row===1?'wave':'curl')&&d.pigment===(row===1?'black':'cream'),'doodle')
                }
              }
              if(row===5&&check===1)near(d.H,variant==='mini'?.34:variant==='toy'?.25:.52)
              let horizontal=0,vertical=0
              const stop=check===2?60:84
              for(let i=1;i<=Math.round(end*120);i++){
                q.advance(1/120)
                const state=q.observe().state
                for(const [foot,lock] of Object.entries(state.locks)){
                  const [x,y,z]=state.sockets[foot].position
                  horizontal=Math.max(horizontal,Math.hypot(x-lock[0],z-lock[2]))
                  vertical=Math.max(vertical,Math.abs(y-lock[1]))
                }
                if(variant==='refit'&&i===30)input('setAge',id,96)
                if(variant==='refit'&&i<=84)assert(q.save(id).record.band==='adult','premature age')
                if(i===114&&rescue){
                  await q.ready(id)
                  await snap(view,'-rest')
                  if(variant==='rescue'){
                    const save=JSON.parse(JSON.stringify(input('save',id)))
                    q.bounds(id)
                    const before=q.bounds(id)
                    input('release',id)
                    input('restore',save)
                    await q.ready(id)
                    q.advance(0)
                    assert(JSON.stringify(q.save(id).record)===JSON.stringify(save.record),'restore identity')
                    samples.push({before,description:q.describe(id)})
                    for(const invalid of [[{row:1,parts:1},{row:1,parts:2}],[{row:1,parts:0},{row:2,parts:1}]]){
                      let refused=false
                      try{input('stage',[{id,parents:invalid}])}catch{refused=true}
                      assert(refused&&q.observe().visible===1&&q.save(id).record.name==='mixed','invalid cross')
                    }
                  }
                }
                if(i===42&&variant==='cancel')input('cancel',serial)
                if(i===42&&variant==='block'){
                  near(state.position[0]-q.observe().origin[0],-1)
                  near(state.phase,0)
                  input('gate','accept',1)
                  move(speed)
                }
                if([21,42,60,63,84,114].includes(i))samples.push(state)
                if(check>=3&&[21,42,60,84,114].includes(i)){
                  const anatomy=q.anatomy(id)
                  assert(anatomy.lowest>=-.001&&anatomy.bends.every(n=>n>0),'joint fit '+JSON.stringify(anatomy))
                  samples.push({tick:i,anatomy})
                }
                if(i===60){
                  await snap('close','-close')
                  if(check>=3&&view==='follow')await snap('profile','-profile')
                  if(check===4&&view==='follow')await snap('portrait','-portrait')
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
              if(check>=3)assert(horizontal<=.005&&vertical<=.003,'stance drift')
              if(variant==='refit')assert(q.save(id).record.band==='senior'&&
                final.events.filter(e=>e.kind==='changed').length===1,'age refit')
              if(variant==='rescue'){
                const before=samples.find(s=>s.before).before
                q.bounds(id)
                const after=q.bounds(id)
                for(const edge of ['min','max'])for(const axis of ['x','y','z'])near(after[edge][axis],before[edge][axis])
                samples.push({after})
              }
              if(rescue)await snap('profile','-final')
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
        },{row,variant,speed,view,key,check,months,anchor:table[row-1]})
        writeFileSync(resolve(out,key+'.json'),JSON.stringify({setup,...run},null,2)+'\n')
        console.log('Replay '+key)
        if(errors.length)throw Error(errors.join('\n'))
      }
    }
  }finally{await browser?.close();server.kill()}
})
